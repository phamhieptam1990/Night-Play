// Âm thanh đám đông nhẹ theo khu (W4), TỔNG HỢP bằng Web Audio (không dùng mẫu thu nên không có giấy phép cần ghi):
// tiếng rì rầm (nhiễu qua hai dải lọc giọng nói,
// nhịp âm tiết chập chờn), thêm tiếng chạm dao dĩa/ly ở phòng ăn và quán. Mức theo mật độ người đang hiện (tt-crowd-data.js) nên tự im dần khi khuya.
// Nối qua bus chung (kênh ambient: theo thanh trượt Hiệu ứng và Tắt âm). Tiết kiệm pin: không phát.
import { getBus, noiseLayer, lfo, noise } from './tt-audio-bus.js';
import { S } from './tt-state.js';

const GAIN = { dining: 1, lounge: 0.8, smoke: 0.8, deck: 0.45, gather3: 1, galley: 0.5, gym: 0.3, bath: 0.4, mail: 0.2 };
let L = null, level = 0, kind = 'lounge', due = 0, timer = 0;
function build() {
  const b = getBus(); if (!b) return false; const c = b.ctx, out = c.createGain(); out.gain.value = 0; out.connect(b.ambient);
  const lay = [noiseLayer(out, { type: 'bandpass', freq: 520, q: 1.1, gain: 0.5 }), noiseLayer(out, { type: 'bandpass', freq: 1450, q: 1.4, gain: 0.32 })];
  lay.forEach((l, i) => { const am = c.createGain(); am.gain.value = 0.7; l.g.disconnect(); l.g.connect(am); am.connect(out); lfo(am.gain, 3.1 + i * 1.9,
    0.28); lfo(am.gain, 0.37 + i * 0.21, 0.22); lfo(l.f.frequency, 0.11 + i * 0.07, 160 + i * 300); });
  L = { c, b, out }; return true;
}
function clink(t) {                                                                     // dao dĩa/ly chạm nhau: hai tiếng chuông ngắn
  const { c, b } = L, f = 2200 + Math.random() * 2600; [1, 1.52].forEach((m, i) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.value = f * m;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.035 * level * (i ? 0.6 : 1), t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0003, t + 0.12 + i * 0.1); o.connect(g); g.connect(L.out); if (i === 0 && b.rev) g.connect(b.rev); o.start(t); o.stop(t + 0.3);
  });
}
function laugh(t) {                                                                     // tiếng cười xa: loạt xung nhiễu ngắn qua dải giọng
  const { c } = L, s = c.createBufferSource();
  s.buffer = noise(c);
  const f = c.createBiquadFilter(), g = c.createGain();
  f.type = 'bandpass';
  f.frequency.value = 700 + Math.random() * 500;
  f.Q.value = 2.2;
  g.gain.setValueAtTime(0, t); for (let i = 0; i < 4; i++) { g.gain.linearRampToValueAtTime(0.1 * level, t + i * 0.13 + 0.03); g.gain.linearRampToValueAtTime(0.01, t + i * 0.13 + 0.1); }
  g.gain.linearRampToValueAtTime(0, t + 0.6); s.connect(f); f.connect(g); g.connect(L.out); s.start(t, Math.random() * 3, 0.7);
}
function pulse() {
  if (!L || L.c.state !== 'running' || level < 0.05 || S.battery) return; const t = L.c.currentTime + 0.05; if (t < due) return;
  const dining = kind === 'dining' || kind === 'galley'; due = t + (dining ? 0.5 + Math.random() * 1.6 : 2.5 + Math.random() * 4) / Math.max(0.3, level);
  if (dining || Math.random() < 0.4) clink(t); else if (kind !== 'deck' && Math.random() < 0.5) laugh(t);
}
// density 0..1 (tt-crowd-data), k: loại khu; gọi mỗi ~1 giây
export function setCrowdSound(density, k) {
  kind = k || kind; level = S.battery || S.audio === false ? 0 : density;
  if (!L && (level < 0.02 || !build())) return; if (!timer) timer = setInterval(pulse, 300);
  L.out.gain.setTargetAtTime(Math.min(0.2, 0.2 * level * (GAIN[kind] ?? 0.6)), L.c.currentTime, 1.2);          // đổi mức mượt: im dần/đông dần trong ~3 giây
}
export const crowdSoundLevel = () => level;
