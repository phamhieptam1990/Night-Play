// Bus âm thanh chung của Khám Phá Titanic: MỘT AudioContext (tạo sau cử chỉ người dùng), ba bus Nhạc / Hiệu ứng / Tường thuật + vang + nén, ducking nhạc khi đọc tường thuật.
// Lỗi/bị chặn thì im lặng (ensure() trả false). Không phụ thuộc three.js.
import { S } from './tt-state.js';

let ctx = null, B = null, noiseBuf = null;
const AC = () => window.AudioContext || window.webkitAudioContext;
export const hasCtx = () => !!ctx;
export const getBus = () => B;
export function impulse(c, sec = 2.2) {
  const n = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.8); }
  return b;
}
export function noise(c = ctx) {   // nhiễu hồng (lọc thấp đơn giản) lặp 4 giây, dùng chung
  if (noiseBuf) return noiseBuf;
  const n = c.sampleRate * 4, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let a = 0;
  for (let i = 0; i < n; i++) { a = a * 0.9 + (Math.random() * 2 - 1) * 0.35; d[i] = a; }
  const xf = Math.floor(c.sampleRate * 0.08); for (let i = 0; i < xf; i++) { const k = i / xf; d[n - xf + i] = d[n - xf + i] * (1 - k) + d[i] * k; }   // nối đầu-cuối mượt
  return (noiseBuf = b);
}
export function ensure() {
  if (B) return true;
  try {
    const A = AC(); if (!A) return false;
    ctx = new A({ latencyHint: 'interactive' });
    const master = ctx.createGain(), comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.01; comp.release.value = 0.3;
    comp.connect(master); master.connect(ctx.destination);
    const mk = (v) => { const g = ctx.createGain(); g.gain.value = v; g.connect(comp); return g; };
    const duck = ctx.createGain(), music = ctx.createGain(), ambient = ctx.createGain(), sfx = ctx.createGain(), narr = ctx.createGain();   // music/ambient đi qua duck
    duck.connect(comp); music.connect(duck); ambient.connect(duck); sfx.connect(comp); narr.connect(comp);
    const rev = ctx.createConvolver(); rev.buffer = impulse(ctx); const wet = ctx.createGain(); wet.gain.value = 0.3; rev.connect(wet); wet.connect(comp);
    B = { ctx, master, music, ambient, sfx, narr, duck, rev, mk };
    apply(); return true;
  } catch { ctx = null; B = null; return false; }
}
const clamp = (v) => Math.max(0, Math.min(1, +v || 0));
export function apply() {   // đọc S.audio + thanh trượt → bus (gọi lại khi đổi cài đặt / Tiết kiệm pin / tab ẩn)
  if (!B) return; const t = ctx.currentTime, on = S.audio !== false, sf = (g, v) => g.gain.setTargetAtTime(v, t, 0.08);
  sf(B.master, on ? 0.9 : 0); sf(B.music, clamp(S.vMusic) * (S.battery ? 0.5 : 1)); sf(B.ambient, clamp(S.vSfx) * 0.8); sf(B.sfx, clamp(S.vSfx)); sf(B.narr, clamp(S.vNarr));
}
export function duck(on) { if (B) B.duck.gain.setTargetAtTime(on ? 0.3 : 1, ctx.currentTime, on ? 0.15 : 0.7); }
export const resume = () => { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); };
export const suspend = () => { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); };
// nguồn nhiễu lặp qua bộ lọc → gain; trả { g, f, stop }
export function noiseLayer(out, { type = 'lowpass', freq = 500, q = 0.7, gain = 0 } = {}) {
  const s = ctx.createBufferSource(); s.buffer = noise(); s.loop = true; s.playbackRate.value = 0.9 + Math.random() * 0.2;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ctx.createGain(); g.gain.value = gain;
  s.connect(f); f.connect(g); g.connect(out); s.start(0, Math.random() * 3); return { g, f, s, stop: () => { try { s.stop(); } catch { /* đã dừng */ } } };
}
export function lfo(param, rate, depth, base) {   // lfo gắn vào AudioParam
  const o = ctx.createOscillator(), d = ctx.createGain(); o.frequency.value = rate; d.gain.value = depth; if (base != null) param.value = base; o.connect(d); d.connect(param); o.start(); return o;
}
