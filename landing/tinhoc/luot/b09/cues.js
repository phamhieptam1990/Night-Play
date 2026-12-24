/* Bản phổ tiếng cho từng hậu quả; mốc giây khớp với chuyển động trong d3/. */
const seq = (n, f) => { for (let i = 0; i < n; i++) f(i); };
const chime = (k, t, notes = [659, 880, 1175], vol = 0.045) => notes.forEach((f, i) => k.tone(f, t + i * 0.09, 0.5, { type: "triangle", vol }));
const clack = (k, t, vol = 0.07) => { k.tone(180, t, 0.07, { type: "square", vol: vol * 0.6, to: 80 }); k.hiss(t, 0.04, 2400, { vol, attack: 0.004 }); };
const thud = (k, t, vol = 0.07) => { k.tone(110, t, 0.16, { vol, to: 55 }); k.hiss(t, 0.09, 300, { vol: vol * 0.7, type: "lowpass", attack: 0.006 }); };
const scan = (k, a, b) => seq(Math.floor((b - a) / 0.28), (i) => k.tone(i % 2 ? 700 : 560, a + i * 0.28, 0.14, { vol: 0.028 }));
const snore = (k, t) => k.hiss(t, 0.9, 260, { to: 420, q: 3, vol: 0.035, attack: 0.4 });

export const CUES = {
  "phish-bad"(k) {
    k.hiss(0, 0.8, 3200, { to: 700, q: 4, vol: 0.05 });
    k.tone(1400, 0, 0.8, { vol: 0.018, to: 520 });
    k.tone(1320, 1.0, 0.25, { type: "triangle", vol: 0.06 });
    seq(9, (i) => k.hiss(1.3 + i * 0.11, 0.03, 1800 + i * 160, { q: 6, vol: 0.06, attack: 0.004 }));
    k.tone(420, 1.3, 1.0, { vol: 0.03, to: 1100, attack: 0.1 });
  },
  "phish-look"(k) { k.tone(520, 0.2, 1.3, { vol: 0.022, to: 940, wob: 7, attack: 0.3 }); chime(k, 1.65, [988, 1319]); },
  "phish-bin"(k) { k.hiss(0.25, 1.0, 900, { to: 3000, vol: 0.04, attack: 0.3 }); thud(k, 1.45); clack(k, 1.82); chime(k, 1.95); },
  "worm-bad"(k) {
    seq(13, (i) => k.tone(150 + (i % 3) * 30, 0.2 + i * 0.2, 0.15, { vol: 0.045, to: 260, wob: 16 }));
    [1.0, 1.9, 2.8].forEach((t, i) => k.tone(520 - i * 70, t, 0.22, { type: "triangle", vol: 0.055, to: 190 }));
  },
  "worm-call"(k) {
    [0, 0.55].forEach((t) => [0, 0.13].forEach((d) => k.tone(740, t + d, 0.1, { vol: 0.035, wob: 24 })));
    chime(k, 1.3);
  },
  "worm-keep"(k) { thud(k, 0.15); snore(k, 0.9); snore(k, 2.2); },
  "trojan-bad"(k) {
    k.hiss(0, 0.75, 170, { type: "lowpass", vol: 0.09, attack: 0.2 });
    seq(5, (i) => clack(k, 0.08 + i * 0.13, 0.025));
    k.tone(190, 0.8, 0.45, { type: "sawtooth", vol: 0.022, to: 320, wob: 21, attack: 0.1 });
    seq(7, (i) => { clack(k, 1.55 + i * 0.22, 0.05); k.tone(900 + i * 90, 1.8 + i * 0.22, 0.2, { vol: 0.02, to: 1700 }); });
  },
  "trojan-store"(k) { chime(k, 0.3, [523, 659, 784]); clack(k, 1.1, 0.08); chime(k, 1.2, [1046], 0.04); },
  "virus-bad"(k) {
    seq(4, (i) => {
      k.tone(300, 0.2 + i * 0.6, 0.45, { vol: 0.045, to: 760, attack: 0.05 });
      k.tone(520, 0.75 + i * 0.6, 0.12, { type: "square", vol: 0.018, to: 130 });
    });
  },
  "virus-quick"(k) { scan(k, 0.2, 2.2); k.tone(330, 2.35, 0.35, { type: "triangle", vol: 0.04, to: 262 }); },
  "virus-custom"(k) { scan(k, 0.2, 2.0); k.tone(880, 2.15, 0.12, { type: "square", vol: 0.03, to: 180 }); k.hiss(2.15, 0.25, 1500, { vol: 0.05 }); chime(k, 2.35); },
  "virus-full"(k) { scan(k, 0.2, 3.2); k.tone(880, 3.35, 0.12, { type: "square", vol: 0.03, to: 180 }); k.hiss(3.35, 0.25, 1500, { vol: 0.05 }); chime(k, 3.55); },
  "wifi-bad"(k) {
    seq(3, (i) => k.tone(1200 + i * 200, i * 0.14, 0.12, { vol: 0.022 }));
    seq(12, (i) => k.hiss(0.45 + i * 0.14, 0.09, 2200 + (i % 3) * 500, { vol: 0.03, attack: 0.02 }));
    clack(k, 2.1, 0.08);
    [2.55, 2.72, 2.89].forEach((t, i) => k.tone(620 - i * 40, t, 0.12, { type: "triangle", vol: 0.035, to: 820 - i * 40 }));
  },
  "wifi-4g"(k) { k.tone(330, 0.2, 1.8, { vol: 0.028, to: 990, attack: 0.4 }); chime(k, 2.05, [784, 1175]); },
  "wifi-home"(k) { k.hiss(0.2, 0.9, 1400, { to: 2800, vol: 0.03, attack: 0.2 }); clack(k, 1.7, 0.08); snore(k, 2.1); },
  "stranger-bad"(k) {
    seq(4, (i) => k.tone(1568 + i * 196, i * 0.1, 0.18, { vol: 0.018 }));
    k.hiss(0.7, 0.6, 500, { to: 1900, vol: 0.055, attack: 0.15 });
    thud(k, 1.35, 0.05);
    [1.45, 2.0].forEach((t) => { clack(k, t, 0.045); k.hiss(t + 0.1, 0.5, 2000, { to: 800, vol: 0.022 }); });
  },
  "stranger-check"(k) { k.tone(520, 0.3, 1.1, { vol: 0.022, to: 900, wob: 7, attack: 0.3 }); k.hiss(1.6, 0.5, 1200, { to: 300, vol: 0.04 }); thud(k, 2.1); chime(k, 2.25); },
  "stranger-no"(k) { k.hiss(0.2, 0.8, 700, { to: 2400, vol: 0.05, attack: 0.2 }); clack(k, 1.05, 0.08); chime(k, 1.15); },
  "bully-bad"(k) {
    seq(4, (i) => k.tone(420 + i * 60, 0.2 + i * 0.3, 0.12, { vol: 0.045, to: 900 + i * 60 }));
    seq(10, (i) => k.tone(1900 - (i % 4) * 170, 0.7 + i * 0.27, 0.05, { type: "triangle", vol: 0.02 }));
  },
  "bully-shot"(k) { clack(k, 0.42, 0.08); clack(k, 0.5, 0.05); seq(8, (i) => k.hiss(0.62 + i * 0.075, 0.05, 1100, { q: 5, vol: 0.035, attack: 0.008 })); chime(k, 1.3, [880, 1319], 0.035); },
  "bully-mom"(k) {
    seq(4, (i) => thud(k, 0.2 + i * 0.27, 0.045));
    k.tone(700, 1.05, 0.9, { vol: 0.025, to: 180 });
    [392, 494, 587].forEach((f) => k.tone(f, 1.5, 1.2, { type: "triangle", vol: 0.028, attack: 0.25 }));
  },
  "bully-block"(k) {
    seq(5, (i) => k.tone(990, 0.55 + i * 0.09, 0.06, { vol: 0.025 }));
    seq(4, (i) => thud(k, 0.2 + i * 0.27, 0.045));
    [349, 440, 523].forEach((f) => k.tone(f, 1.5, 1.2, { type: "triangle", vol: 0.028, attack: 0.25 }));
  },
  armor(k) { clack(k, 0.45, 0.09); k.tone(523, 0.47, 0.18, { type: "triangle", vol: 0.04 }); },
  "shield-good"(k) {
    clack(k, 0.45, 0.09);
    chime(k, 0.6, [523, 659, 784, 1046], 0.05);
    [1.5, 2.4, 3.3].forEach((t) => k.tone(240, t, 0.25, { vol: 0.035, to: 520 }));
  },
};
