// Tiền cảnh: hai mỏm đá có san hô ở hai góc dưới khung (gần máy quay, hơi tối), đặt theo bề ngang màn hình, không che giữa khung.
import { rng } from './noise.js';
import { halfW } from './build.js';

// [loại, x (dương = vào giữa), y, z, cỡ, màu, độ sáng, dùng bản chi tiết trên máy tính]
const CORALS = [['khoi-sao', 0.2, 0.55, -0.2, 1.9, 0xc8c89c, 2.4, true], ['canh-hai-ly', -0.5, 0.95, 0.3, 1.5, 0xd8b890, 1.6, true], ['quat', -0.9, 0.8, -0.9, 2.4, 0xb08878, 1.1, false],
  ['canh-hai-ly', 0.9, 0.35, 0.5, 1.2, 0xbca888, 1.6, false], ['khoi-nao', -0.2, 0.5, 1.0, 0.8, 0xc0ac84, 2.0, false]];
// [loại, độ sáng, màu] cho cụm trung cảnh
const MID = [['canh-hai-ly', 2.2, 0xd8b488], ['khoi-sao', 3.2, 0xc4ac84], ['ban', 1.9, 0xb49c94], ['khoi-sao', 2.8, 0xc8b084], ['khoi-nao', 2.4, 0xb8a484], ['canh-hai-ly', 2.0, 0xb89888]];
// [x, y, z, cỡ, cao, màu]
const ROCKS = [[0, -0.2, 0, 1.5, 0.75, 0x9a9a92], [-1.4, -0.1, -1, 1.2, 1.1, 0x8a8a84], [1.1, -0.15, 0.9, 0.55, 1, 0xa0a098]];

export function foreground(H, aspect) {
  const rnd = rng(31), hw = halfW(8, aspect), k = Math.min(1, Math.max(0.55, hw / 6.5));   // màn dọc hẹp: thu nhỏ mỏm cho khỏi lấn giữa khung
  const stones = [], corals = [];
  for (const side of [-1, 1]) {
    const cx = side * (hw + 0.25), cy = H.h(cx, 8);
    const at = (x, y, z) => ({ x: cx - side * x * k, y: cy + y * k, z: 8 + z * k });
    for (const [x, y, z, s, sy, color] of ROCKS) stones.push({ ...at(x, y, z), s: s * k, sy, ry: rnd() * 6.28, color });
    for (const [kind, x, y, z, s, color, lum, hi] of CORALS) corals.push({ kind, ...at(x, y - 0.2, z), s: s * k * (side > 0 ? 0.9 : 1), ry: rnd() * 6.28, color, lum: lum * 0.8, hi });
  }
  // màn dọc: khung chỉ rộng vài mét nên thêm cụm san hô trung cảnh hai bên và cụm thấp ở tiền cảnh, giữa vẫn chừa lối
  if (aspect < 0.9) {
    for (const [z, at, n, s0] of [[5, 0.66, 4, 1.7], [1, 0.58, 5, 2.3], [-4, 0.46, 4, 2.6], [8.6, 0.5, 2, 0.8]]) for (const side of [-1, 1]) {
      const cx = side * halfW(z, aspect) * at * (side > 0 ? 1.08 : 1);
      stones.push({ x: cx + side * 0.3, y: H.h(cx, z) - s0 * 0.2, z, s: s0 * 0.6, sy: 0.8, ry: rnd() * 6.28, color: 0x989284 });
      for (let i = 0; i < n; i++) {
        const [kind, lum, color] = MID[(i + (side > 0 ? 2 : 0) + Math.round(z + 9)) % MID.length];
        const x = cx + side * (rnd() - 0.3) * s0 * 1.3, zz = z + (rnd() - 0.5) * 1.6, s = s0 * (0.55 + rnd() * 0.55);
        corals.push({ kind, x, z: zz, y: H.h(x, zz) - s * 0.06 + (i ? 0 : s0 * 0.3), s, ry: rnd() * 6.28, color, lum: lum * 0.85 });
      }
    }
  }
  return { stones, corals };
}
