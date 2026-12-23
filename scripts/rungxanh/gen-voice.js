#!/usr/bin/env node
// Sinh mp3 tường thuật Rừng Xanh: đọc data/narration-<lang>.json, gọi tts-server của repo (Kokoro en, VieNeu vi) POST /tts.wav, đổi sang mp3 mono 32 kbps bằng wav2mp3.py.
//   node scripts/rungxanh/gen-voice.js [--lang vi|en] [--force] [--only id1,id2] [--vi "Trúc Ly"] [--en af_sarah]
// Bỏ qua câu đã có mp3 (trừ --force). Dừng nếu dịch vụ không phản hồi (không tự bật dịch vụ). Khoá: env TTS_KEY nếu server đặt. Ghi landing/rung-xanh/audio/<lang>/<id>.mp3.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), SITE = path.join(ROOT, 'landing', 'rung-xanh'), URL = process.env.TTS_URL || 'http://127.0.0.1:8787';
const A = process.argv.slice(2), opt = (n, d) => (A.includes('--' + n) ? A[A.indexOf('--' + n) + 1] : d);
const VOICE = { vi: opt('vi', 'Trúc Ly'), en: opt('en', 'af_sarah') }, FORCE = A.includes('--force'), ONLY = opt('only') ? opt('only').split(',') : null, LANGS = opt('lang') ? [opt('lang')] : ['vi', 'en'];
const PY = path.join(ROOT, 'tts-server', '.venv', 'bin', 'python'), ENC = path.join(__dirname, '..', 'titanic', 'wav2mp3.py'), H = { 'content-type': 'application/json', ...(process.env.TTS_KEY ? { 'x-tts-key': process.env.TTS_KEY } : {}) };
async function alive() { try { const r = await fetch(URL + '/health', { signal: AbortSignal.timeout(4000) }); return r.ok; } catch { return false; } }
(async () => {
  if (!(await alive())) { console.error('Dịch vụ giọng không phản hồi ở ' + URL + '. Không tự bật; bật bằng "start tts" rồi chạy lại.'); process.exit(2); }
  let made = 0, skip = 0, bytes = 0, fail = 0;
  for (const lang of LANGS) {
    const items = JSON.parse(fs.readFileSync(path.join(SITE, 'data', 'narration-' + lang + '.json'), 'utf8')).items; fs.mkdirSync(path.join(SITE, 'audio', lang), { recursive: true });
    for (const it of items) {
      if (ONLY && !ONLY.includes(it.id)) continue; const out = path.join(SITE, it.file);
      if (!FORCE && fs.existsSync(out) && fs.statSync(out).size > 500) { skip++; bytes += fs.statSync(out).size; continue; }
      try {
        const r = await fetch(URL + '/tts.wav', { method: 'POST', headers: H, body: JSON.stringify({ text: it.text, lang, voice: VOICE[lang] }), signal: AbortSignal.timeout(120000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const p = spawnSync(PY, [ENC], { input: Buffer.from(await r.arrayBuffer()), maxBuffer: 1 << 26, timeout: 60000 });
        if (p.status !== 0 || p.stdout.length < 500) throw new Error('mã hoá: ' + String(p.stderr).slice(-200));
        fs.writeFileSync(out + '.part', p.stdout); fs.renameSync(out + '.part', out); made++; bytes += p.stdout.length; process.stdout.write('.');
      } catch (e) { fail++; console.error('\nLỖI', lang, it.id, e.message); if (!(await alive())) { console.error('Dịch vụ giọng ngừng phản hồi, dừng.'); process.exit(2); } }
    }
  }
  console.log('\nmới ' + made + ', bỏ qua ' + skip + ', lỗi ' + fail + ', tổng ' + (bytes / 1048576).toFixed(2) + ' MB (mp3 mono 32 kbps; giọng vi=' + VOICE.vi + ', en=' + VOICE.en + ')');
})();
