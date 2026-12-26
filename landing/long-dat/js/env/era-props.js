// Bọ ba thuỳ dựng bằng hình học cho cảnh biển "Dựng lại".
import { merge } from './util.js';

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
