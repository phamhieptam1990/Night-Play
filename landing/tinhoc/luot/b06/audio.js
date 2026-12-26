/* Tiếng của xưởng ảnh: tách màu, cần trượt, máy ép, cọc đo và tiếng sóng dựng lại từ mẫu. Máy phát: ../core/factory-audio.js. */
import { createAudio } from "../core/factory-audio.js";

const NOTE = [523, 587, 659, 784, 880, 1046, 1175, 1318];
/* sóng đang cần nghe: hàm pha 0..1 -> -1..1 (trạm 5 và sổ đặt trước khi gọi play("wave")) */
export const voice = { fn: (x) => Math.sin(x * Math.PI * 2) };

const audio = createAudio({
  probe: ["tick", (k, v) => { k.tone(NOTE[v % 8], 0, 0.12, { type: "triangle", vol: 0.09 }); k.hiss(2600, 0, 0.02, { vol: 0.08, q: 6 }); }],
  slide: ["tick", (k, v) => k.tone(260 + (v || 0) * 2.4, 0, 0.07, { type: "triangle", vol: 0.07 })],
  tick: ["tick", (k) => k.tone(760, 0, 0.05, { vol: 0.07 })],
  snap: ["hit", (k) => { k.hiss(3000, 0, 0.05, { vol: 0.16, q: 2 }); k.hiss(1400, 0.09, 0.05, { vol: 0.13, q: 2 }); }],
  stake: ["hit", (k, v) => { k.tone(200 + v * 500, 0, 0.14, { type: "triangle", vol: 0.12 }); k.hiss(900, 0, 0.03, { vol: 0.12, q: 3 }); }],
  press: ["mach", (k) => { k.tone(120, 0, 0.5, { type: "sawtooth", vol: 0.05, to: 60 }); k.hiss(600, 0.3, 0.2, { vol: 0.16, q: 1, to: 200 }); }],
  open: ["mach", (k) => { k.tone(260, 0, 0.35, { vol: 0.09, to: 880 }); k.hiss(900, 0, 0.3, { vol: 0.08, q: 2, to: 3200 }); }],
  paint: ["tick", (k, v) => k.tone(NOTE[v % 8], 0, 0.09, { vol: 0.09, to: NOTE[v % 8] * 1.2 })],
  wave: ["tune", (k) => k.wave((x) => voice.fn(x), 0, 1.3, { hz: 196, vol: 0.16 })],
  good: ["tune", (k) => [392, 523, 784].forEach((f, i) => k.tone(f, i * 0.07, 0.35, { type: "triangle", vol: 0.07 }))],
  win: ["tune", (k) => [523, 659, 784, 1046].forEach((f, i) => k.tone(f, i * 0.09, 0.45, { type: "triangle", vol: 0.08 }))],
}, { cut: 280, every: 3400, tick: (k, n) => { k.hiss(2400, 0, 0.012, { vol: 0.012, q: 8 }); if (n % 4 === 0) k.hiss(1600, 0.2, 0.05, { vol: 0.01, q: 4 }); } });

export const play = audio.play, hush = audio.hush, audioState = audio.state;
