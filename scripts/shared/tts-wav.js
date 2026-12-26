// Gọi tts-server cho MỘT mục lời kể (giọng cũ). Server nhận tối đa 300 ký tự: đọc từng đoạn (dài quá thì tách theo câu), ghép WAV với khoảng nghỉ.
const MAX = 300, GAP_PARA = 0.32, GAP_SENT = 0.12;
function chunks(text) { // [[chữ, nghỉ trước (giây)]]
  const out = [];
  for (const [p, para] of text.trim().split(/\n\s*\n/).entries()) {
    const whole = para.replace(/\s+/g, ' ').trim(); let cur = '', first = true;
    const push = () => { if (cur) { out.push([cur, !out.length ? 0 : first && p ? GAP_PARA : GAP_SENT]); first = false; cur = ''; } };
    for (const s of whole.length <= MAX ? [whole] : whole.split(/(?<=[.!?…])\s+/)) { if (cur && cur.length + s.length + 1 > MAX) push(); cur = cur ? cur + ' ' + s : s; }
    push();
  }
  return out;
}
async function ttsWav(url, headers, text, lang, voice) {
  const parts = []; let head = null;
  for (const [c, gap] of chunks(text)) {
    const r = await fetch(url + '/tts.wav', { method: 'POST', headers, body: JSON.stringify({ text: c, lang, voice }), signal: AbortSignal.timeout(120000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const w = Buffer.from(await r.arrayBuffer()); head = head || Buffer.from(w.subarray(0, 44));
    if (gap) parts.push(Buffer.alloc(Math.round(head.readUInt32LE(24) * gap) * 2));
    parts.push(w.subarray(44));
  }
  const data = Buffer.concat(parts); head.writeUInt32LE(36 + data.length, 4); head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}
module.exports = { ttsWav, chunks };
