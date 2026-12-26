// Địa hình và bố cục rạn: gò đá (bommie) theo quần xã, vách rạn lùi xa, lối cát ở giữa cho sinh vật; san hô mọc thành cụm theo sinh thái.
import { rng, fbm, ridge, noise2, smooth } from './noise.js';

export const FLOOR = -3.6;
// quần xã: [loại, trọng số, cỡ nhỏ, cỡ lớn (m, cạnh dài nhất)]
const KINDS = {
  cành: [['canh-hai-ly', 5, 0.8, 2.0], ['sung-huou', 3, 1.2, 2.8], ['ban', 2, 0.8, 1.7], ['khoi-nao', 1, 0.5, 1.1]],
  khối: [['khoi-sao', 3, 1.2, 2.8], ['khoi-nao', 3, 0.7, 1.8], ['porites', 3, 1.0, 2.4], ['canh-hai-ly', 1, 0.6, 1.2]],
  phiến: [['la', 1, 0.6, 1.3], ['sung-huou', 5, 1.0, 2.4], ['quat', 2, 1.6, 2.8], ['khoi-sao', 1, 0.8, 1.6]],
  mềm: [['quat', 4, 1.6, 3.2], ['canh-hai-ly', 2, 0.8, 1.6], ['khoi-nao', 2, 0.6, 1.2], ['canh-hai-ly', 2, 0.6, 1.4]]
};
// màu nhuộm nhân lên ảnh quét: trầm, tự nhiên (nâu vàng, ô-liu, kem, tím nhạt, hồng đất)
export const TINTS = {
  'canh-hai-ly': [0xe8cca8, 0xc4a878, 0xa89898, 0xd0bc94], 'sung-huou': [0xe4d4ac, 0xc8b088, 0xb4b088], 'khoi-sao': [0xd0bc88, 0xb0a880, 0xa0a48c, 0xc0a080],
  'khoi-nao': [0xc0b080, 0xa0a884, 0xc0a488], la: [0xb0a490, 0x9c9094, 0xb4a680], porites: [0xd8ccb8, 0xb4a8b0, 0xc8bc98], ban: [0xb8a480, 0x949c80, 0xac9498],
  quat: [0xb48878, 0xa07864, 0x9c8c9c]
};
export const LUM = { 'canh-hai-ly': 2.7, 'sung-huou': 1.9, 'khoi-sao': 3.4, 'khoi-nao': 2.5, la: 1.9, porites: 1.5, ban: 2.3, quat: 1.8 };
const SQUASH = { ban: 0.62, 'khoi-nao': 0.9 };

// gò chính [x, z, bán kính, cao, quần xã]
const MAIN = [
  [-9.5, -3, 4.2, 1.7, 'cành'], [10.5, -7, 5, 2.3, 'khối'], [-6.5, -15, 4.5, 1.8, 'phiến'], [5.5, -20, 6, 2.7, 'cành'], [-16, -13, 7, 4.2, 'khối'], [16.5, -1, 5.5, 2.6, 'mềm'],
  [-1, -30, 6.5, 2.4, 'khối'], [-20, -29, 9, 6, 'phiến'], [21, -23, 9, 5.5, 'cành'], [-13, 3, 3.4, 1.4, 'mềm'], [12, 4, 2.8, 1.1, 'phiến'],
  [9, -38, 9, 5, 'mềm'], [-9, -47, 11, 6.5, 'cành']
];
export function layout() {
  const rnd = rng(71), B = MAIN.map(([x, z, r, h, k]) => ({ x, z, r, h, k }));
  const names = Object.keys(KINDS);
  for (let i = 0; i < 26; i++) {   // gò phụ phía xa và hai bên
    const z = -18 - rnd() * 75, side = rnd() < 0.5 ? -1 : 1, x = side * (6 + rnd() * (18 - z * 0.7));
    B.push({ x, z, r: 3 + rnd() * 6, h: 1.2 + rnd() * 3.5 - z * 0.025, k: names[Math.floor(rnd() * names.length)] });
  }
  return B;
}
export function makeHeight(B) {
  const mound = (x, z) => {
    let m = 0;
    for (const b of B) {
      const dx = x - b.x, dz = z - b.z; if (Math.abs(dx) > b.r * 1.4 || Math.abs(dz) > b.r * 1.4) continue;
      const d = Math.hypot(dx, dz) / b.r * (1 + 0.32 * noise2(x * 0.55 + b.x, z * 0.55));
      if (d < 1) m = Math.max(m, b.h * Math.pow(1 - d * d, 0.8));
    }
    return m;
  };
  const wall = (x, z) => smooth(26, 66, -z + Math.abs(x) * 0.35 + 9 * fbm(x * 0.045, z * 0.045)) ;
  const h = (x, z) => {
    const m = mound(x, z), w = wall(x, z), edge = smooth(9, 30, Math.abs(x) + Math.max(0, -z - 14) * 0.8);
    let y = FLOOR + fbm(x * 0.11, z * 0.11) * (0.35 + edge * 2.2) + fbm(x * 0.6, z * 0.6, 2) * 0.09;
    y += m * (0.62 + 0.62 * ridge(x * 0.42, z * 0.42, 3)) + (m > 0.3 ? fbm(x * 1.4, z * 1.4, 2) * 0.35 : 0);
    y += w * (3 + 11 * ridge(x * 0.05 + 3, z * 0.06, 4) + fbm(x * 0.3, z * 0.3) * 2.2) - smooth(105, 185, -z) * 22;
    return y;
  };
  const rock = (x, z) => Math.min(1, mound(x, z) * 1.6 + wall(x, z) * 1.4 + Math.max(0, fbm(x * 0.17 + 9, z * 0.17) - 0.12) * 2.4);
  return { h, rock, mound, wall };
}
// rải san hô: mỗi gò một quần xã, thêm mảng nhỏ trên cát; lối giữa (|x| < 7, z > -10) chỉ có thứ thấp
export function plant(B, H, density) {
  const rnd = rng(113), list = [];
  const push = (kind, x, z, s, sink = 0.1) => {
    const lane = Math.abs(x) < 7 && z > -10;
    if (lane) s = Math.min(s, 0.85);
    const col = TINTS[kind];
    list.push({ kind, x, z, y: H.h(x, z) - s * sink * 0.6, s, sy: SQUASH[kind] || 1, ry: rnd() * 6.28, tx: (rnd() - 0.5) * 0.22, tz: (rnd() - 0.5) * 0.22,
      color: col[Math.floor(rnd() * col.length)], lum: LUM[kind] * (0.85 + rnd() * 0.3) });
  };
  const pick = (k) => { const set = KINDS[k], sum = set.reduce((a, e) => a + e[1], 0); let r = rnd() * sum; for (const e of set) { r -= e[1]; if (r <= 0) return e; } return set[0]; };
  for (const b of B) {
    const n = Math.round(b.r * (b.z > -34 ? 7.5 : 2.5) * density);
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.28, d = Math.pow(rnd(), 0.62) * b.r * 0.92, [kind, , s0, s1] = pick(b.k);
      push(kind, b.x + Math.cos(a) * d, b.z + Math.sin(a) * d, (s0 + (s1 - s0) * rnd() * rnd()) * (b.z < -34 ? 1.7 : 1.25), 0.14);
    }
  }
  for (let i = 0; i < 30 * density; i++) {   // mảng nhỏ rải trên nền, gom 1–3 cụm
    const x = (rnd() - 0.5) * 34, z = 7 - rnd() * 34, names = Object.keys(KINDS), k = names[Math.floor(rnd() * 4)];
    for (let j = 0; j < 1 + rnd() * 2.4; j++) { const [kind] = pick(k); push(kind, x + (rnd() - 0.5) * 1.6, z + (rnd() - 0.5) * 1.6, 0.3 + rnd() * 0.5, 0.16); }
  }
  return list;
}
