/* Tiếng của kho bi: bi lách cách, đĩa lật, dao chém, két sắt. Máy phát: ../core/factory-audio.js. */
import { createAudio } from "../core/factory-audio.js";

const NOTE = [523, 587, 659, 784, 880, 1046, 1175, 1318];
/* một viên bi thuỷ tinh chạm: tiếng gõ cao, tắt nhanh */
const marble = ({ tone, hiss }, t, f, vol = 0.09) => { tone(f, t, 0.09, { type: "triangle", vol, to: f * 0.86 }); hiss(f * 2.6, t, 0.018, { vol: vol * 0.7, q: 8 }); };

const audio = createAudio({
  flip: ["tick", (k, bit) => { k.hiss(2600, 0, 0.03, { vol: 0.11, q: 4 }); k.tone(NOTE[bit % 8], 0.02, 0.18, { type: "triangle", vol: 0.1 }); }],
  unflip: ["tick", (k, bit) => { k.hiss(1500, 0, 0.03, { vol: 0.1, q: 4 }); k.tone(NOTE[bit % 8] / 2, 0.02, 0.14, { type: "triangle", vol: 0.08 }); }],
  drop: ["hit", (k, v) => marble(k, 0, 900 + ((v * 137) % 600), 0.11)],
  pour: ["move", (k, n) => { for (let i = 0; i < Math.min(12, n || 6); i++) marble(k, i * 0.05 + (i % 3) * 0.012, 850 + ((i * 263) % 700), 0.07); }],
  chop: ["move", (k) => { k.hiss(3200, 0.02, 0.16, { vol: 0.17, q: 1.4, to: 600 }); k.tone(150, 0.18, 0.12, { vol: 0.18, to: 60 }); }],
  belt: ["move", (k) => { for (let i = 0; i < 5; i++) { k.hiss(700, i * 0.08, 0.035, { vol: 0.09, q: 3 }); k.tone(95, i * 0.08, 0.05, { type: "triangle", vol: 0.07 }); } }],
  tray: ["hit", (k, one) => { if (one) { marble(k, 0, 1320, 0.13); marble(k, 0.09, 1760, 0.08); } else k.tone(230, 0, 0.11, { vol: 0.12, to: 170 }); }],
  rise: ["rise", (k, i) => { k.tone(NOTE[i % 8], 0, 0.3, { type: "triangle", vol: 0.09 }); k.hiss(2400, 0, 0.025, { vol: 0.08, q: 5 }); }],
  burst: ["mach", (k) => { k.hiss(1800, 0, 0.14, { vol: 0.16, q: 1, to: 4200 }); k.tone(330, 0, 0.16, { type: "triangle", vol: 0.12, to: 880 }); }],
  hop: ["hop", (k) => { k.tone(420, 0, 0.14, { type: "triangle", vol: 0.1, to: 980 }); marble(k, 0.42, 1500, 0.08); }],
  carry: ["rise", (k, bit) => { k.tone(1046 - bit * 70, 0, 0.1, { type: "square", vol: 0.035 }); k.hiss(3000 - bit * 200, 0, 0.03, { vol: 0.12, q: 5 }); }],
  over: ["mach", (k) => { k.tone(260, 0, 0.7, { vol: 0.1, to: 1500 }); k.hiss(500, 0, 0.7, { vol: 0.1, q: 2, to: 3500 }); marble(k, 0.8, 2100, 0.07); }],
  dial: ["tick", (k, v) => { k.hiss(2200, 0, 0.025, { vol: 0.13, q: 6 }); k.tone(v ? 660 : 440, 0.015, 0.09, { type: "triangle", vol: 0.07 }); }],
  door: ["mach", (k) => { [0, 0.09, 0.18].forEach((t) => k.hiss(1200, t, 0.04, { vol: 0.14, q: 7 })); k.tone(95, 0.25, 0.8, { type: "sawtooth", vol: 0.04, to: 160 }); k.tone(1568, 0.9, 0.4, { vol: 0.08 }); }],
  grow: ["mach", (k) => { k.tone(300, 0, 0.35, { vol: 0.08, to: 900 }); marble(k, 0.33, 1400, 0.08); }],
  tick: ["tick", (k) => k.tone(760, 0, 0.05, { vol: 0.07 })],
  good: ["tune", (k) => [392, 523, 784].forEach((f, i) => k.tone(f, i * 0.07, 0.35, { type: "triangle", vol: 0.07 }))],
  win: ["tune", (k) => [523, 659, 784, 1046].forEach((f, i) => k.tone(f, i * 0.09, 0.45, { type: "triangle", vol: 0.08 }))],
}, { cut: 300, every: 2900, tick: (k, n) => { marble(k, 0, n % 2 ? 1180 : 940, 0.012); if (n % 3 === 0) marble(k, 0.16, 1420, 0.008); } });

export const play = audio.play, hush = audio.hush, audioState = audio.state;
