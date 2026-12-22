// Thân tàu dựng bằng profile mặt cắt (loft): mũi nhọn nghiêng, đuôi tròn kiểu cruiser, mạn đen, sơn đỏ dưới nước, cửa tròn phát sáng.
// Số đo (facts.json): dài 269,1 m, rộng 28,2 m, mớn nước ~10,5 m. 1 đơn vị = 1 m, mực nước y = 0, mũi ở +x.
import * as THREE from 'three';
import { hullTextures, deckTexture, HULL_U, HULL_V0, HULL_VH } from './tt-tex.js';

export const L = 269.1, HB = 14.1, DRAFT = 10.5, XB = 130.1, XS = 132.2;      // XB/XS: mũi/đuôi ở mực nước trước khi nghiêng thêm
export const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function halfBeam(x) {                                                   // nửa chiều rộng ở mép boong
  if (x > 45) { const u = Math.min(1, (x - 45) / (XB - 45)); return HB * Math.pow(Math.max(0, 1 - Math.pow(u, 2.2)), 0.9); }
  if (x < -60) { const u = Math.min(1, (-60 - x) / (XS - 60)); return HB * Math.pow(Math.max(0, 1 - Math.pow(u, 2.5)), 0.55); }
  return HB;
}
export const keelY = (x) => (x > 100 ? -DRAFT + 9.3 * Math.pow((x - 100) / (XB - 100), 1.8) : x < -100 ? -DRAFT + 5.5 * Math.pow((-100 - x) / (XS - 100), 1.5) : -DRAFT);
export const sheerY = (x) => 12.4 + 3.1 * Math.pow(ss(88, XB, x), 1.3) + 1.4 * ss(-95, -XS, x);
const shear = (x, y) => x + (x > 60 ? 0.42 * (y + DRAFT) * ss(95, XB, x) : x < -60 ? -0.22 * (y + DRAFT) * ss(-100, -XS, x) : 0);
export const worldX = shear;
const section = (p, k) => { const q = Math.min(1, p / 0.34); return Math.pow(1 - Math.pow(1 - q, 2.6), 1 / 2.6) * (1 - k * (1 - p)); };

export const stations = (n) => Array.from({ length: n + 1 }, (_, k) => -XS + (XB + XS) * (0.5 - 0.5 * Math.cos((Math.PI * k) / n)));

function hullGeometry(N, M) {
  const xs = stations(N), pos = [], uv = [], idx = [], row = M * 2 + 1;
  xs.forEach((x) => {
    const hw = halfBeam(x), yk = keelY(x), ys = sheerY(x), k = 0.34 * ss(55, XB, x) + 0.2 * ss(-70, -XS, x);
    for (let s = -M; s <= M; s++) {                                              // từ mạn trái (-) qua keel (0) tới mạn phải (+)
      const side = Math.sign(s), j = Math.abs(s) / M, p = Math.pow(j, 1.5), y = yk + p * (ys - yk), z = side * hw * section(p, k);
      pos.push(shear(x, y), y, z); uv.push(x / HULL_U, (y - HULL_V0) / HULL_VH);
    }
  });
  for (let i = 0; i < N; i++) for (let c = 0; c < row - 1; c++) { const a = i * row + c, b = a + 1, d = a + row, e = d + 1; idx.push(a, d, b, b, d, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
// mặt boong + thành chắn sóng (chỉ ở mũi và đuôi; phần giữa được nhà boong che)
function deckGeometry(N, xa, xb, steps = 4) {
  const xs = stations(N).filter((x) => x >= xa && x <= xb), pos = [], uv = [], idx = [];
  xs.forEach((x) => { const hw = halfBeam(x) * 0.985, y = sheerY(x); for (let s = 0; s <= steps; s++) { const z = -hw + (2 * hw * s) / steps; pos.push(shear(x, y), y, z); uv.push(shear(x, y) / 4, z / 4); } });
  for (let i = 0; i < xs.length - 1; i++) for (let c = 0; c < steps; c++) { const a = i * (steps + 1) + c, d = a + steps + 1; idx.push(a, d, a + 1, a + 1, d, d + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function ribbon(points, h, y0fn) {                                       // dải đứng dọc một đường (cho thành chắn, lan can)
  const pos = [], uv = [], idx = []; let acc = 0;
  points.forEach((p, i) => { if (i) acc += Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]); const y0 = y0fn(p[0]); pos.push(p[0], y0, p[1], p[0], y0 + h, p[1]); uv.push(acc, 0, acc, 1); });
  for (let i = 0; i < points.length - 1; i++) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function buildHull(lit, q) {
  const g = new THREE.Group(), t = hullTextures(), N = q.mobile ? 56 : 80, M = q.mobile ? 14 : 20;
  const mat = new THREE.MeshStandardMaterial({ map: t.map, emissiveMap: t.emissive, emissive: '#ff9a40', emissiveIntensity: 0, roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide });
  lit.push({ mat, k: 2.2 });
  g.add(new THREE.Mesh(hullGeometry(N, M), mat));
  const dt = deckTexture(); dt.repeat.set(1, 1);
  const deck = new THREE.MeshStandardMaterial({ map: dt, roughness: 0.9, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(deckGeometry(N, 66, XB), deck), new THREE.Mesh(deckGeometry(N, -XS, -83), deck));
  const bul = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.55, metalness: 0.15, side: THREE.DoubleSide });
  const side = (a, b, sgn) => stations(N).filter((x) => x >= a && x <= b).map((x) => [shear(x, sheerY(x)), sgn * (halfBeam(x) - 0.12)]);
  [[66, XB], [-XS, -83]].forEach(([a, b]) => [1, -1].forEach((sg) => {
    const pts = side(a, b, sg); g.add(new THREE.Mesh(ribbon(pts, 1.15, (x) => sheerY(x)), bul));
  }));
  g.userData.anchors = [1, -1].map((sg) => {                                     // vị trí neo ở hai mạn mũi (đặt ở tt-rig)
    const x = 114, yk = keelY(x), y = 6.5, p = (y - yk) / (sheerY(x) - yk), z = sg * (halfBeam(x) * section(p, 0.34 * ss(55, XB, x)) + 0.15);
    return [shear(x, y), y, z];
  });
  return g;
}
