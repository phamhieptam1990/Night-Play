// Hồ sơ âm thanh nền cho từng thiên thể (dữ liệu thuần). Mỗi hồ sơ = mẫu (archetype) + tham số riêng,
// dựng dựa trên tính chất thật để nghe "đoán" được nơi đó.
// Lược đồ: g (mức chung), drone {f[], t, lp, g, lfo:[Hz, độ sâu Hz]}, air [{f, q, g, ty, lfo:[Hz, độ sâu 0..1]}] (nhiễu lọc: gió/khí quyển/mưa),
// pad {n[], g, lp, trem}, ev [{k, r (lần/giây), f:[lo,hi], d:[lo,hi], g, up}] với k = tick | crack | ping | chirp | boom | puff | warble.
// Giới hạn: ≤ 12 nguồn dao động/nhiễu thường trực mỗi hồ sơ (kiểm bằng sources()).
const ARCH = {
  plasma: { drone: { f: [62, 124, 186], t: 'sawtooth', lp: 420, g: 0.3, lfo: [0.09, 60] }, air: [{ f: 320, q: 0.6, g: 0.7, lfo: [0.13, 0.5] }, { f: 800, q: 0.7, g: 0.2, lfo: [0.3, 0.6] }],
    ev: [{ k: 'boom', r: 0.1, f: [110, 140], d: [2, 3], g: 0.06 }, { k: 'crack', r: 1.6, f: [500, 1400], g: 0.02 }] },
  dry: { air: [{ f: 900, q: 0.7, g: 0.1, lfo: [0.06, 0.6] }], ev: [{ k: 'tick', r: 1.4, f: [1800, 2800], g: 0.02 }] },
  dense: { drone: { f: [92, 138], t: 'sawtooth', lp: 330, g: 0.3, lfo: [0.05, 30] }, air: [{ f: 330, q: 0.5, g: 0.8, lfo: [0.05, 0.4] }], ev: [{ k: 'boom', r: 0.08, f: [100, 130],
    d: [3, 4], g: 0.04 }] },
  earth: { air: [{ f: 620, q: 0.5, g: 0.25, lfo: [0.07, 0.6] }, { f: 420, q: 0.5, g: 0.4, lfo: [0.11, 0.85] }],
    pad: { n: [261.6, 329.6, 392, 493.9], g: 0.03, lp: 900, trem: 0.05 }, ev: [{ k: 'ping', r: 0.12, f: [1500, 2200], d: [0.4, 0.8], g: 0.006 }] },
  silent: { drone: { f: [220], t: 'sine', lp: 500, g: 0.02, lfo: [0.03, 40] }, ev: [{ k: 'tick', r: 0.3, f: [1800, 2400], g: 0.015 }] },
  thin: { air: [{ f: 700, q: 1.3, g: 0.3, lfo: [0.08, 0.5] }, { f: 2600, q: 0.6, g: 0.03, lfo: [0.2, 0.5] }], ev: [{ k: 'tick', r: 3, f: [2500, 3500], g: 0.008 }] },
  tiny: { air: [{ f: 420, q: 1, g: 0.05, lfo: [0.04, 0.6] }], ev: [{ k: 'tick', r: 0.6, f: [2400, 3400], g: 0.02 }, { k: 'ping', r: 0.08, f: [700, 1100], d: [0.8, 1.4], g: 0.012 }] },
  jovian: { drone: { f: [90, 135], t: 'sawtooth', lp: 320, g: 0.2, lfo: [0.06, 40] }, air: [{ f: 420, q: 0.8, g: 0.6, lfo: [0.06, 0.6] }, { f: 1100, q: 1, g: 0.08, lfo: [0.17, 0.7] }],
    ev: [{ k: 'chirp', r: 0.35, f: [2200, 2600], d: [0.7, 1.3], g: 0.015, f1: [300, 500] }, { k: 'boom', r: 0.1, f: [110, 150], d: [2, 3], g: 0.04 }] },
  volcanic: { drone: { f: [96], t: 'sawtooth', lp: 260, g: 0.25, lfo: [0.08, 20] }, air: [{ f: 380, q: 0.6, g: 0.6, lfo: [0.09, 0.5] }, { f: 2000, q: 0.8, g: 0.08, lfo: [0.2, 0.7] }],
    ev: [{ k: 'crack', r: 2.5, f: [700, 1600], g: 0.035 }, { k: 'boom', r: 0.2, f: [100, 140], d: [1.4, 2.2], g: 0.06 }] },
  europa: { pad: { n: [220, 329.6, 441.2], g: 0.05, lp: 700, trem: 0.06 }, ev: [{ k: 'crack', r: 0.5, f: [1800, 3500], g: 0.025 }, { k: 'ping', r: 0.4, f: [600, 900], d: [0.8, 1.6], g: 0.015 }] },
  icy: { air: [{ f: 1100, q: 1.2, g: 0.1, lfo: [0.05, 0.6] }], ev: [{ k: 'crack', r: 0.15, f: [1200, 2600], g: 0.02 }, { k: 'tick', r: 0.4, f: [2200, 3200], g: 0.012 }] },
  ringed: { pad: { n: [220, 329.6, 440, 554.4, 660], g: 0.05, lp: 900, trem: 0.07 }, air: [{ f: 1800, q: 4, g: 0.05, lfo: [0.2, 0.6] }],
    ev: [{ k: 'chirp', r: 0.3, f: [500, 800], d: [1.2, 2], g: 0.012, f1: [1200, 1700] }] },
  titan: { drone: { f: [150], t: 'sine', lp: 400, g: 0.08, lfo: [0.05, 30] }, air: [{ f: 500, q: 0.5, g: 0.4, lfo: [0.05, 0.4] }, { f: 3000, q: 0.5, g: 0.05, lfo: [0.3, 0.7] }],
    ev: [{ k: 'ping', r: 4, f: [800, 1100], d: [0.1, 0.2], g: 0.006 }] },
  jet: { air: [{ f: 3200, q: 0.5, g: 0.06, lfo: [0.12, 0.5] }, { f: 600, q: 0.8, g: 0.08, lfo: [0.07, 0.6] }],
    ev: [{ k: 'puff', r: 0.3, f: [1800, 2800], d: [1.2, 1.8], g: 0.04 }, { k: 'ping', r: 0.2, f: [1400, 2000], d: [0.6, 1], g: 0.006 }] },
  iceGiant: { air: [{ f: 1400, q: 2, g: 0.1, lfo: [0.1, 0.7] }], pad: { n: [392, 587.3], g: 0.02, lp: 1200, trem: 0.1 },
    ev: [{ k: 'ping', r: 0.15, f: [1200, 1800], d: [0.8, 1.4], g: 0.008 }] },
  // thiên thể xa: không drone, không nốt giữ; chỉ hơi sương rất khẽ + chuông băng ngắn, thưa
  far: { air: [{ f: 800, q: 1.4, g: 0.04, lfo: [0.05, 0.8] }], ev: [{ k: 'ping', r: 0.14, f: [1100, 1600], d: [0.5, 0.9], g: 0.01 }, { k: 'tick', r: 0.15, f: [2800, 3600], g: 0.008 }] },
  comet: { air: [{ f: 1200, q: 1, g: 0.06, lfo: [0.09, 0.7] }],
    ev: [{ k: 'warble', r: 0.3, f: [300, 520], d: [0.7, 1.2], g: 0.022 }, { k: 'tick', r: 2, f: [2600, 3600], g: 0.01 }, { k: 'crack', r: 0.4, f: [1200, 2200], g: 0.012 }] },
};
const O = (a, o) => ({ ...ARCH[a], ...o });
const tick = (r, lo, hi, g) => ({ k: 'tick', r, f: [lo, hi], g });
const bell = (r, lo, hi, g) => ({ k: 'ping', r, f: [lo, hi], d: [0.5, 0.9], g });
const P = {
  'mat-troi': O('plasma'),
  'sao-thuy': O('dry'),
  'sao-kim': O('dense'),
  'trai-dat': O('earth'),
  'mat-trang': O('silent'),
  'sao-hoa': O('thin'),
  ceres: O('tiny', { ev: [tick(0.7, 2600, 3400, 0.02), bell(0.06, 1200, 1700, 0.01)] }),
  vesta: O('tiny', { drone: { f: [196], t: 'sine', lp: 400, g: 0.015, lfo: [0.05, 30] } }),
  bennu: O('tiny', { ev: [tick(1.1, 3000, 4200, 0.016)] }),
  phobos: O('tiny', { drone: { f: [165], t: 'sine', lp: 400, g: 0.02, lfo: [0.12, 40] } }),
  deimos: O('tiny', { drone: { f: [147], t: 'sine', lp: 400, g: 0.015, lfo: [0.03, 30] }, ev: [tick(0.4, 3000, 4000, 0.016)] }),
  'sao-moc': O('jovian'),
  io: O('volcanic'),
  europa: O('europa'),
  ganymede: O('icy', { drone: { f: [165, 247], t: 'sine', lp: 500, g: 0.04, lfo: [0.04, 40] } }),
  callisto: O('icy', { ev: [tick(0.25, 2200, 3000, 0.012)] }),
  'sao-tho': O('ringed'),
  titan: O('titan'),
  enceladus: O('jet'),
  'sao-thien-vuong': O('iceGiant'),
  'sao-hai-vuong': O('iceGiant', { air: [{ f: 700, q: 1.5, g: 0.2, lfo: [0.12, 0.8] }, { f: 1900, q: 2, g: 0.04, lfo: [0.2, 0.8] }] }),
  'sao-diem-vuong': O('far'),
  charon: O('far', { ev: [bell(0.12, 880, 1200, 0.01)] }),
  triton: O('far', { air: [{ f: 1500, q: 1, g: 0.035, lfo: [0.1, 0.8] }], ev: [{ k: 'puff', r: 0.1, f: [1800, 2600], d: [1.5, 2.5], g: 0.014 }, tick(0.12, 2800, 3600, 0.008)] }),
  eris: O('far', { ev: [bell(0.07, 1500, 2100, 0.008)] }),
  haumea: O('far', { ev: [tick(0.5, 2800, 3600, 0.01), bell(0.12, 1800, 2300, 0.006)] }),
  makemake: O('far', { ev: [bell(0.13, 700, 1000, 0.012)] }),
  'sao-choi-67p': O('comet'),
};
// Mức phần thường trực của từng nơi (cân bằng check-loudness.js).
const LEVEL = {
  'mat-troi': 0.095, 'sao-thuy': 1, 'sao-kim': 0.11, 'trai-dat': 0.23, 'mat-trang': 1, 'sao-hoa': 0.6,
  ceres: 1, vesta: 1, bennu: 1, phobos: 1, deimos: 1, 'sao-moc': 0.16, io: 0.14, europa: 0.37, ganymede: 0.53, callisto: 0.8,
  'sao-tho': 0.29, titan: 0.26, enceladus: 0.8, 'sao-thien-vuong': 0.8, 'sao-hai-vuong': 0.6,
  'sao-diem-vuong': 1, charon: 1, triton: 1, eris: 1, haumea: 1, makemake: 1, 'sao-choi-67p': 1,
};
for (const id of Object.keys(P)) P[id].g = LEVEL[id];
export const sources = (p) => (p.drone ? p.drone.f.length + (p.drone.lfo ? 1 : 0) : 0) + (p.air || []).reduce((n, a) => n + 1 + (a.lfo ? 1 : 0), 0) + (p.pad ? p.pad.n.length + 1 : 0);
export const profile = (id) => P[id] || null;
export const ids = () => Object.keys(P);
