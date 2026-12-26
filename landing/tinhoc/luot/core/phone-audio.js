/* Tiếng của cảnh "Điện thoại": gõ, gửi, khoá, xu rơi. Máy phát: ./factory-audio.js. Không giọng đọc. */
import { createAudio } from "./factory-audio.js";

const audio = createAudio({
  tap: ["tick", (k) => { k.tone(880, 0, 0.09, { type: "triangle", vol: 0.1 }); k.hiss(2000, 0, 0.02, { vol: 0.08, q: 5 }); }],
  tick: ["tick", (k) => k.tone(760, 0, 0.05, { vol: 0.07 })],
  flip: ["mach", (k) => { k.hiss(500, 0, 0.26, { vol: 0.13, q: 1, to: 2600 }); }],
  send: ["mach", (k) => { k.tone(420, 0, 0.18, { type: "triangle", vol: 0.1, to: 1300 }); k.hiss(1400, 0, 0.14, { vol: 0.08, to: 3000 }); }],
  lock: ["hit", (k) => { k.tone(190, 0, 0.12, { vol: 0.16, to: 90 }); k.hiss(1100, 0.1, 0.05, { vol: 0.14, q: 3 }); }],
  coin: ["hit", (k) => { k.tone(1320, 0, 0.1, { type: "triangle", vol: 0.08 }); k.tone(1760, 0.08, 0.3, { type: "triangle", vol: 0.07 }); }],
  good: ["tune", (k) => [392, 523, 784].forEach((f, i) => k.tone(f, i * 0.07, 0.35, { type: "triangle", vol: 0.07 }))],
  win: ["tune", (k) => [523, 659, 784, 1046].forEach((f, i) => k.tone(f, i * 0.09, 0.45, { type: "triangle", vol: 0.08 }))],
}, { cut: 340, every: 3100, tick: (k, n) => { if (n % 4 === 0) k.tone(988, 0, 0.05, { vol: 0.007 }); } });

export const play = audio.play, hush = audio.hush, audioState = audio.state;
