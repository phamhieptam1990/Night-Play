// Ống khói thuỷ nhiệt: khối khoáng sunfua đặc, xù xì, nhiều ngọn mọc chung một đế, có gờ kết tủa. Cao 1 đơn vị; trả về cả vị trí các miệng.
import { rng, noise3 } from './noise.js';

export function chimneyGeometry(THREE, seed, mobile) {
  const rnd = rng(seed * 131 + 7), SEG = mobile ? 13 : 22, RING = mobile ? 22 : 40, pos = [], idx = [], mouths = [];
  const spire = (ox, oz, height, r0, lean, phase) => {
    const start = pos.length / 3, ledges = Array.from({ length: 4 }, () => 0.12 + rnd() * 0.75);
    for (let j = 0; j <= RING; j++) {
      const t = j / RING, y = t * height;
      const cx = ox + lean[0] * t * t + noise3(phase, t * 4, 0) * 0.05, cz = oz + lean[1] * t * t + noise3(0, t * 4, phase) * 0.05;
      const ledge = ledges.reduce((m, l) => Math.max(m, Math.max(0, 1 - Math.abs(t - l) * 18)), 0);
      const radius = r0 * (1 - 0.68 * t + 0.55 * (1 - t) ** 4) * (1 + 0.42 * ledge);
      for (let i = 0; i < SEG; i++) {
        const a = (i / SEG) * 6.2832, x = Math.cos(a), z = Math.sin(a);
        const k = 1 + 0.5 * noise3(x * 1.7 + phase, y * 7, z * 1.7) + 0.3 * noise3(x * 4 + phase, y * 19, z * 4) + 0.18 * noise3(x * 9, y * 47 + phase, z * 9);
        pos.push(cx + x * radius * k, y + noise3(x * 3, y * 9 + phase, z * 3) * 0.028 - (j === 0 ? 0.04 : 0), cz + z * radius * k);
      }
      if (j === RING) {   // miệng hơi lõm
        pos.push(cx, y - 0.035, cz); mouths.push([cx, y, cz]);
      }
    }
    for (let j = 0; j < RING; j++) for (let i = 0; i < SEG; i++) {
      const a = start + j * SEG + i, b = start + j * SEG + ((i + 1) % SEG), c = a + SEG, d = b + SEG;
      idx.push(a, c, b, b, c, d);
    }
    const top = start + RING * SEG, mid = start + (RING + 1) * SEG;
    for (let i = 0; i < SEG; i++) idx.push(top + i, mid, top + ((i + 1) % SEG));
  };
  spire(0, 0, 1, 0.13, [(rnd() - 0.5) * 0.12, (rnd() - 0.5) * 0.1], rnd() * 20);
  const side = 3 + Math.floor(rnd() * 2);
  for (let s = 0; s < side; s++) {
    const a = (s / side) * 6.28 + rnd() * 1.2, d = 0.1 + rnd() * 0.11;
    spire(Math.cos(a) * d, Math.sin(a) * d, 0.22 + rnd() * 0.5, 0.055 + rnd() * 0.05, [Math.cos(a) * 0.07 * rnd(), Math.sin(a) * 0.07 * rnd()], rnd() * 20);
  }
  const indexed = new THREE.BufferGeometry(); indexed.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); indexed.setIndex(idx); indexed.computeVertexNormals();
  const g = indexed.toNonIndexed(), smooth = g.attributes.normal.array.slice(); g.computeVertexNormals();   // trộn pháp tuyến phẳng + mịn cho bề mặt sần
  const n = g.attributes.normal.array;
  for (let i = 0; i < n.length; i++) n[i] = n[i] * 0.45 + smooth[i] * 0.55;
  g.setAttribute('aRock', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1));
  indexed.dispose();
  return { geometry: g, mouths };
}
