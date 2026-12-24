// Lớp phủ dày trên gò đá: bụi san hô cành, san hô bàn, đầu san hô khối (dựng bằng mã, ít tam giác, mỗi loại một lệnh vẽ).
import { rng, noise2 } from './noise.js';
import { rockGeometry, instanced } from './build.js';
import { lifeMaterial } from './materials.js';
import { bushGeometry, tableGeometry } from './flora.js';

// màu trầm tự nhiên (nâu vàng, ô-liu, đất nung, kem xám): không pastel
const BUSH = [0x9a7c54, 0x7c6a62, 0x6e7448, 0x8a6456, 0xa08c68, 0x6c746a], TABLE = [0x8c7a56, 0x767650, 0x80685c, 0x968668];

export function cover({ THREE, patch, time, B, H, seen, mob, thin, rockMat }) {
  const rnd = rng(207), bush = [], table = [], head = [];
  const spot = () => {   // điểm ngẫu nhiên trên gò, ưu tiên gò gần
    for (let k = 0; k < 8; k++) {
      const b = B[Math.floor(rnd() ** 1.8 * B.length)], a = rnd() * 6.28, d = Math.pow(rnd(), 0.6) * b.r * 0.95, x = b.x + Math.cos(a) * d, z = b.z + Math.sin(a) * d;
      if (z > -48 && seen({ x, z, s: 1 }) && noise2(x * 0.45, z * 0.45) > -0.25 && !(Math.abs(x) < 6 && z > -10)) return { x, z, b };
    }
    return null;
  };
  const fill = (list, n, s0, s1, pal, lum, sink, extra) => {
    for (let i = 0; i < n * 2 && list.length < n; i++) {
      const p = spot(); if (!p) continue;
      const s = s0 + (s1 - s0) * rnd() * rnd();
      list.push({ x: p.x, z: p.z, y: H.h(p.x, p.z) - s * sink, s, ry: rnd() * 6.28, tx: (rnd() - 0.5) * 0.35, tz: (rnd() - 0.5) * 0.35, color: pal[Math.floor(rnd() * pal.length)],
        lum: lum * (0.8 + rnd() * 0.45), ...extra?.() });
    }
  };
  fill(bush, Math.floor((mob ? 34 : 215) * thin), 0.45, 1.5, BUSH, 1.05, 0.08);
  fill(table, Math.floor((mob ? 13 : 58) * thin), 0.9, 2.6, TABLE, 1.0, 0.12);
  fill(head, Math.floor((mob ? 22 : 130) * thin), 0.12, 0.5, [0xffffff], 0.8, 0.12, () => ({ sy: 0.5 + rnd() * 0.35 }));   // đá vụn nhám, cùng chất đá nền
  const mat = lifeMaterial(THREE, patch, { vertexColors: true, foot: 0.45, time, double: false });
  const hg = rockGeometry(THREE, 17, mob ? 1 : 2);
  return [instanced(THREE, bushGeometry(THREE, rng(4)), mat, bush), instanced(THREE, tableGeometry(THREE, rng(6)), mat, table), instanced(THREE, hg, rockMat, head)];
}
