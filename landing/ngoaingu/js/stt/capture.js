/* Thu micro DÙNG CHUNG cho nhận dạng giọng trên máy: một luồng + một AudioContext, giữ mở ít giây giữa các lượt nghe (iPhone hay hỏi lại quyền nếu mở/đóng liên tục;
   AudioContext phải tạo trong cử chỉ bấm). open(fn) → fn(pcm16k: Float32Array, rms 0..1) cho mỗi khung ~85 ms; trả hàm huỷ. Nhả micro sau KEEP_MS không ai nghe. */
const KEEP_MS = 15000;
let cur = null, timer = 0;
const down = (d, rate) => {   // hạ mẫu về 16 kHz bằng trung bình từng ô (đủ cho giọng nói)
  const ratio = rate / 16000, n = Math.floor(d.length / ratio), o = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.floor(i * ratio), b = Math.min(d.length, Math.floor((i + 1) * ratio));
    let s = 0;
    for (let j = a; j < b; j++) s += d[j];
    o[i] = s / Math.max(1, b - a);
  }
  return o;
};
export const supported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext));
export function release() {
  clearTimeout(timer);
  if (!cur) return;
  const c = cur;
  cur = null;
  try { c.proc.disconnect(); c.src.disconnect(); c.stream.getTracks().forEach((t) => t.stop()); c.ctx.close(); } catch (e) {}
}
export async function open(fn) {
  clearTimeout(timer);
  if (!cur || !cur.stream.active) {
    release();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }),
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume && ctx.resume();
    const src = ctx.createMediaStreamSource(stream), proc = ctx.createScriptProcessor(4096, 1, 1), mute = ctx.createGain(), sinks = new Set();
    proc.onaudioprocess = (e) => {
      const d = e.inputBuffer.getChannelData(0);
      let s = 0;
      for (let i = 0; i < d.length; i++) s += d[i] * d[i];
      const pcm = down(d, ctx.sampleRate), rms = Math.sqrt(s / d.length);
      sinks.forEach((f) => f(pcm, rms));
    };
    mute.gain.value = 0;   // ScriptProcessor chỉ chạy khi nối tới đích; tắt tiếng để không nghe lại chính mình
    src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);
    cur = { stream, ctx, src, proc, sinks };
  } else if (cur.ctx.state === "suspended") cur.ctx.resume();
  const c = cur;
  c.sinks.add(fn);
  return () => {
    c.sinks.delete(fn);
    if (!c.sinks.size && cur === c) timer = setTimeout(release, KEEP_MS);
  };
}
