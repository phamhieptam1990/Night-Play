/* Tiếng của trạm tin: rè sóng, gạt phông, cối xay, phím gõ, bơm hơi. Máy phát: ../core/factory-audio.js. */
import { createAudio } from "../core/factory-audio.js";

const NOTE = [523, 587, 659, 784, 880, 1046, 1175, 1318];
const audio = createAudio({
  tap: ["tick", (k, v) => { k.tone(NOTE[v % 8], 0, 0.14, { type: "triangle", vol: 0.1 }); k.hiss(2000, 0, 0.02, { vol: 0.08, q: 5 }); }],
  tick: ["tick", (k) => k.tone(760, 0, 0.05, { vol: 0.07 })],
  flip: ["mach", (k) => { k.hiss(500, 0, 0.3, { vol: 0.14, q: 1, to: 2600 }); k.tone(180, 0.28, 0.1, { vol: 0.14, to: 90 }); }],
  drop: ["hit", (k, v) => { k.tone(240 + v * 30, 0, 0.12, { vol: 0.14, to: 110 }); k.hiss(900, 0, 0.04, { vol: 0.1, q: 3 }); }],
  grind: ["mach", (k) => { for (let i = 0; i < 9; i++) k.hiss(300 + (i % 3) * 140, i * 0.09, 0.07, { vol: 0.14, q: 2 }); k.tone(90, 0, 0.8, { type: "sawtooth", vol: 0.035, to: 140 }); }],
  pull: ["hit", (k) => { k.tone(620, 0, 0.18, { type: "triangle", vol: 0.1, to: 240 }); }],
  key: ["tick", (k) => { k.hiss(1800, 0, 0.03, { vol: 0.16, q: 2 }); k.tone(150, 0, 0.07, { vol: 0.14, to: 80 }); }],
  bit: ["hit", (k, v) => k.tone(v ? 1100 : 600, 0, 0.08, { type: "triangle", vol: 0.08 })],
  pump: ["mach", (k, i) => { k.hiss(800, 0, 0.22, { vol: 0.14, q: 1.4, to: 2400 }); k.tone(180 + i * 45, 0.08, 0.35, { type: "triangle", vol: 0.1, to: 360 + i * 90 }); }],
  good: ["tune", (k) => [392, 523, 784].forEach((f, i) => k.tone(f, i * 0.07, 0.35, { type: "triangle", vol: 0.07 }))],
  win: ["tune", (k) => [523, 659, 784, 1046].forEach((f, i) => k.tone(f, i * 0.09, 0.45, { type: "triangle", vol: 0.08 }))],
}, { cut: 340, every: 3100, tick: (k, n) => { k.tone(n % 2 ? 880 : 1175, 0, 0.05, { vol: 0.008 }); if (n % 3 === 0) k.tone(880, 0.16, 0.05, { vol: 0.007 }); } });

export const play = audio.play, hush = audio.hush, audioState = audio.state;
