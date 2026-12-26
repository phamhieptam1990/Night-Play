// Cụm giun ống ở chân ống khói: ống trắng ngà hơi cong, chùm mang đỏ ở ngọn. Cao 1 đơn vị, tô màu theo đỉnh.
import { rng } from './noise.js';

export function wormGeometry(THREE, seed, tubes) {
  const rnd = rng(seed), pos = [], col = [], idx = [], SIDE = 6, SEG = 5;
  const white = new THREE.Color(0xb9b2a2), root = new THREE.Color(0x4a4238), red = new THREE.Color(0x8c1c1a), tip = new THREE.Color(0xc0433a), c = new THREE.Color();
  const ring = (cx, cy, cz, r, color) => {
    for (let i = 0; i < SIDE; i++) { const a = (i / SIDE) * 6.2832; pos.push(cx + Math.cos(a) * r, cy, cz + Math.sin(a) * r); col.push(color.r, color.g, color.b); }
  };
  const join = (from, rings) => {
    for (let j = 0; j < rings - 1; j++) for (let i = 0; i < SIDE; i++) {
      const a = from + j * SIDE + i, b = from + j * SIDE + ((i + 1) % SIDE);
      idx.push(a, a + SIDE, b, b, a + SIDE, b + SIDE);
    }
  };
  for (let t = 0; t < tubes; t++) {
    const a = rnd() * 6.28, d = Math.sqrt(rnd()) * 0.34, x0 = Math.cos(a) * d, z0 = Math.sin(a) * d;
    const h = 0.4 + rnd() * 0.6 - d * 0.5, lx = x0 * (0.5 + rnd()) + (rnd() - 0.5) * 0.2, lz = z0 * (0.5 + rnd()) + (rnd() - 0.5) * 0.2, r = 0.022 + rnd() * 0.012;
    const at = (k) => [x0 + lx * k * k, h * k, z0 + lz * k * k];
    let from = pos.length / 3;
    for (let j = 0; j <= SEG; j++) { const k = j / SEG; ring(...at(k), r * (1 + 0.12 * (j % 2)), c.copy(root).lerp(white, Math.min(1, k * 1.8))); }
    join(from, SEG + 1);
    from = pos.length / 3;   // chùm mang: hình thoi đỏ
    const [px, py, pz] = at(1);
    ring(px, py, pz, r * 0.9, red); ring(px + lx * 0.04, py + 0.05, pz + lz * 0.04, r * 1.7, red); ring(px + lx * 0.09, py + 0.13, pz + lz * 0.09, r * 0.15, tip);
    join(from, 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
