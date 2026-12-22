// Hiệu ứng ngắn bằng WebAudio: bước chân (gỗ / thảm / thép), chuông quan sát viên, va chạm, mã Morse CQD, pháo hiệu, điện tắt, ván kẽo kẹt.
// Không dùng âm thanh của phim; mọi tiếng đều tổng hợp. Cầu cứu (morse, rocket) bị bỏ khi Chế độ nhẹ nhàng bật.
import { getBus, noise } from './tt-audio-bus.js';

function nz(b, t, dur, type, freq, q, vol, to) {
  const c = b.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0007, t + dur);
  s.connect(f); f.connect(g); g.connect(to || b.sfx); if (to === b.rev) g.connect(b.sfx); s.start(t, Math.random() * 3, dur + 0.05);
}
function tone(b, t, f, dur, vol, type = 'sine', to, f2) {
  const c = b.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); o.connect(g); g.connect(to || b.sfx); if (to === b.rev) g.connect(b.sfx); o.start(t); o.stop(t + dur + 0.05);
}
let foot = 0;
export function step(surface, run) {
  const b = getBus(); if (!b || b.ctx.state !== 'running') return; const t = b.ctx.currentTime + 0.01, side = (foot++ & 1) ? 1 : 0.9, v = (run ? 1.25 : 1) * (0.9 + Math.random() * 0.2);
  if (surface === 'carpet') { nz(b, t, 0.11, 'lowpass', 420 * side, 0.7, 0.22 * v); tone(b, t, 70, 0.08, 0.1 * v, 'sine'); }
  else if (surface === 'steel') { nz(b, t, 0.08, 'bandpass', 1400 * side, 3, 0.2 * v); tone(b, t, 640 * side, 0.18, 0.05 * v, 'triangle'); tone(b, t, 95, 0.1, 0.14 * v); }
  else { nz(b, t, 0.07, 'bandpass', 320 * side, 2.2, 0.3 * v); tone(b, t, 95 * side, 0.09, 0.17 * v); nz(b, t + 0.012, 0.03, 'highpass', 2800, 1, 0.05 * v); }   // gỗ: thịch + lạch cạch
}
export function oneShot(name, opt = {}) {
  const b = getBus(); if (!b || b.ctx.state !== 'running') return false; const t = b.ctx.currentTime + 0.05, gentle = !!opt.gentle;
  if (name === 'bell3') { [0, 0.7, 1.4].forEach((d) => { [880, 1320, 2210].forEach((f, i) => tone(b, t + d, f, 1.6 - i * 0.4, 0.22 / (i + 1), 'sine', b.rev)); }); return true; }
  if (name === 'impact') { tone(b, t, 62, 0.9, 0.5, 'sine', null, 32); nz(b, t, 1.8, 'lowpass', 280, 0.8, 0.35); nz(b, t + 0.15, 1.2, 'bandpass', 160, 1.5, 0.3); [0.3, 0.9, 1.5].forEach((d) => tone(b, t + d, 90 + d * 30, 0.5, 0.08, 'sawtooth', b.rev)); return true; }
  if (name === 'creak') { const f = 150 + Math.random() * 60; tone(b, t, f, 1.5, 0.07, 'sawtooth', b.rev, f * 0.6); nz(b, t, 1.2, 'bandpass', 220, 5, 0.05); return true; }
  if (name === 'lightsout') { tone(b, t, 120, 1.4, 0.18, 'sawtooth', null, 40); nz(b, t, 1.2, 'lowpass', 400, 0.7, 0.2); return true; }
  if (name === 'morse' && !gentle) {   // CQD: -.-. --.- -..  (chấm 80 ms), tín hiệu kiểu tia lửa, nhỏ vừa
    const seq = '-.-.  --.-  -..', dot = 0.08; let x = t; for (const ch of seq) { if (ch === ' ') { x += dot * 2; continue; } const d = ch === '.' ? dot : dot * 3; tone(b, x, 720, d, 0.1, 'square'); x += d + dot; } return true;
  }
  if (name === 'rocket' && !gentle) { tone(b, t, 400, 1.2, 0.08, 'sawtooth', null, 1800); nz(b, t, 1.2, 'highpass', 1500, 0.6, 0.1); nz(b, t + 1.25, 1.4, 'lowpass', 500, 0.6, 0.25, b.rev); return true; }
  return false;
}
