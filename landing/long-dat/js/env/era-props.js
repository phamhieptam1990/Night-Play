// Cây cỏ, núi, rong và bọ ba thuỳ dựng bằng hình học cho các cảnh "Dựng lại".
import { merge, rng, fbm } from './util.js';

// một tàu lá dương xỉ: sống lá cong + các lá chét
function frond(THREE, len) {
  const parts = [], rib = (t) => [len * t * 0.9, len * (0.85 * t - 0.62 * t * t)];
  for (let i = 1; i < 11; i++) {
    const t = i / 11, [x, y] = rib(t), w = len * 0.2 * (1 - t * 0.8);
    for (const s of [-1, 1]) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([x, y, 0, x + len * 0.1, y - 0.01, s * w, x + len * 0.09, y + 0.02, 0], 3));
      g.computeVertexNormals();
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2));
      parts.push(g);
    }
  }
  return merge(THREE, parts);
}
export function fernGeo(THREE, n = 9, len = 1, seed = 4) {
  const r = rng(seed), parts = [];
  for (let i = 0; i < n; i++) parts.push(frond(THREE, len * r(0.7, 1.15)).rotateZ(r(-0.1, 0.4)).rotateY((i / n) * 6.283 + r(-0.2, 0.2)));
  return merge(THREE, parts);
}
// cây thân cột: thân + vương miện lá
export function palmGeo(THREE) {
  const trunk = new THREE.CylinderGeometry(0.12, 0.2, 3, 7).translate(0, 1.5, 0), crown = fernGeo(THREE, 11, 1.7, 9).translate(0, 2.9, 0);
  return { trunk, crown };
}
export function pineGeo(THREE) {
  const parts = [new THREE.CylinderGeometry(0.08, 0.12, 0.8, 6).translate(0, 0.4, 0)];
  for (let i = 0; i < 4; i++) parts.push(new THREE.ConeGeometry(0.85 - i * 0.17, 1.05, 9).translate(0, 1.05 + i * 0.55, 0));
  return merge(THREE, parts);
}
// dãy núi xa: dải tam giác nhấp nhô
export function ridge(THREE, z, h, color, seed, snow) {
  const n = 90, pos = [], col = [], c = new THREE.Color(color), w = new THREE.Color(snow ?? color);
  for (let i = 0; i < n; i++) {
    const at = (k) => {
      const x = -90 + (k / n) * 180, y = Math.max(0.5, fbm(x * 0.055 + seed, seed) * h * 1.9 - h * 0.4);
      return [x, y];
    };
    const [x0, y0] = at(i), [x1, y1] = at(i + 1);
    pos.push(x0, -3, z, x1, -3, z, x0, y0, z, x1, -3, z, x1, y1, z, x0, y0, z);
    for (const y of [-3, -3, y0, -3, y1, y0]) {
      const k = y > h * 0.55 ? Math.min(1, (y - h * 0.55) / (h * 0.25)) : 0;
      col.push(c.r + (w.r - c.r) * k, c.g + (w.g - c.g) * k, c.b + (w.b - c.b) * k);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
}
// bọ ba thuỳ: khiên đầu, thân nhiều đốt chia ba thuỳ, khiên đuôi (mũi +x, dài 1)
export function trilobiteGeo(THREE) {
  const dome = (rx, ry, rz, x, y = 0) => new THREE.SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(rx, ry, rz).translate(x, y, 0);
  const parts = [dome(0.19, 0.13, 0.3, 0.27), dome(0.11, 0.17, 0.11, 0.28), dome(0.14, 0.09, 0.2, -0.33), dome(0.11, 0.12, 0.07, -0.31)];
  for (let i = 0; i < 9; i++) {
    const x = 0.21 - i * 0.053, w = 0.28 - Math.max(0, i - 4) * 0.02;
    parts.push(dome(0.033, 0.075, w, x), dome(0.033, 0.13, 0.085, x));
    for (const s of [-1, 1]) parts.push(new THREE.ConeGeometry(0.022, 0.09, 5).rotateX((s * Math.PI) / 2).translate(x - 0.02, 0.015, s * (w + 0.025)));
  }
  for (const s of [-1, 1]) {
    parts.push(new THREE.SphereGeometry(0.04, 8, 6).translate(0.3, 0.1, s * 0.14));
    parts.push(new THREE.CylinderGeometry(0.006, 0.012, 0.3, 4).rotateZ(-1.35).rotateY(-s * 0.5).translate(0.56, 0.03, s * 0.16));
  }
  return merge(THREE, parts);
}
