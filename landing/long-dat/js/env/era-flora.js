// Cây có khối cho cảnh "Dựng lại": thân + tàu lá cong (thẻ alpha) nhiều tầng — tùng bách, bách tán (Araucaria), tuế, dương xỉ thân gỗ, cỏ khô; san hô/bọt biển/huệ biển kỷ Devon.
import { merge, rng } from './util.js';

// tàu lá: dải cong từ gốc (0,0,0) theo +x, rũ dần; droop > 0 rũ xuống, lift = độ ngóc ban đầu
function blade(THREE, len, width, lift, droop, segs = 4) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, x = len * t * Math.cos(lift * 0.6), y = len * (Math.sin(lift) * t - droop * t * t);
    for (const s of [-1, 0, 1]) {
      pos.push(x, y - Math.abs(s) * width * 0.18, (s * width) / 2);
      uv.push(t, (s + 1) / 2);
    }
    if (i < segs) {
      const a = i * 3;
      for (const k of [0, 1]) idx.push(a + k, a + k + 3, a + k + 1, a + k + 1, a + k + 3, a + k + 4);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// một vòng tàu lá quanh trục đứng tại độ cao y
function whorl(THREE, r, parts, n, y, len, width, lift, droop, segs) {
  for (let i = 0; i < n; i++) parts.push(blade(THREE, len * r(0.8, 1.15), width * r(0.85, 1.1), lift + r(-0.12, 0.12), droop, segs).rotateY((i / n) * 6.283 + r(-0.25,
    0.25) + y * 2.4).translate(0, y + r(-0.08, 0.08), 0));
}
const trunkGeo = (THREE, rb, rt, h, sides = 7) => new THREE.CylinderGeometry(rt, rb, h, sides, 4).translate(0, h / 2, 0);
// mỗi hàm trả { trunk, crown } để vẽ bằng InstancedMesh
export function conifer(THREE, seed = 2) {
  const r = rng(seed), parts = [];
  for (let i = 0; i < 8; i++) whorl(THREE, r, parts, 6, 0.9 + i * 0.5, 1.55 - i * 0.16, 0.85 - i * 0.06, -0.05 + i * 0.04, 0.28, 3);
  whorl(THREE, r, parts, 4, 4.7, 0.45, 0.3, 1.2, 0.2, 2);
  return { trunk: trunkGeo(THREE, 0.2, 0.03, 4.9), crown: merge(THREE, parts) };
}
export function araucaria(THREE, seed = 5) {
  const r = rng(seed), parts = [];
  [[5.4, 2.4, 0.05], [6.3, 2.1, 0.2], [7.1, 1.6, 0.4], [7.7, 1.0, 0.7]].forEach(([y, len, lift]) => whorl(THREE, r, parts, 7, y, len, len * 0.36, lift, lift * 0.3 - 0.22, 4));
  return { trunk: trunkGeo(THREE, 0.3, 0.08, 7.8), crown: merge(THREE, parts) };
}
export function cycad(THREE, seed = 7) {
  const r = rng(seed), parts = [];
  whorl(THREE, r, parts, 9, 1.05, 1.7, 0.55, 0.45, 0.62, 5);
  whorl(THREE, r, parts, 7, 1.15, 1.5, 0.5, 1.0, 0.55, 5);
  whorl(THREE, r, parts, 4, 1.2, 0.9, 0.35, 1.35, 0.2, 3);
  return { trunk: trunkGeo(THREE, 0.34, 0.24, 1.15, 9), crown: merge(THREE, parts) };
}
export function treeFern(THREE, seed = 9) {
  const r = rng(seed), parts = [];
  whorl(THREE, r, parts, 10, 4.2, 2.2, 0.8, 0.55, 0.7, 6);
  whorl(THREE, r, parts, 5, 4.3, 1.5, 0.55, 1.2, 0.4, 4);
  return { trunk: trunkGeo(THREE, 0.17, 0.12, 4.25), crown: merge(THREE, parts) };
}
// cụm cỏ khô / tảo: các dải mảnh cong
export function tuft(THREE, n, h, seed = 11) {
  const r = rng(seed), parts = [];
  for (let i = 0; i < n; i++) parts.push(blade(THREE, h * r(0.6, 1.2), h * 0.055, r(1.0, 1.5), r(0.25, 0.7), 3).rotateY(r(0, 6.28)).translate(r(-0.12, 0.12), 0, r(-0.12, 0.12)));
  return merge(THREE, parts);
}
// đá ngầm kỷ Devon: san hô vòm gồ ghề, san hô sừng, ống bọt biển, huệ biển
export function moundGeo(THREE) {
  const g = new THREE.IcosahedronGeometry(0.6, 3), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + Math.sin(x * 17) * Math.sin(y * 19) * Math.sin(z * 15) * 0.16 + Math.sin(x * 5 + z * 4) * 0.12;
    p.setXYZ(i, x * k, Math.max(-0.1, y * k * 0.7), z * k);
  }
  g.computeVertexNormals();
  return g;
}
export function hornGeo(THREE) {
  const g = new THREE.CylinderGeometry(0.24, 0.05, 0.8, 12, 6, true).translate(0, 0.4, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), k = 1 + Math.sin(y * 34) * 0.07;
    p.setXYZ(i, p.getX(i) * k + y * y * 0.32, y, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}
export function crinoid(THREE, seed = 13) {
  const r = rng(seed), parts = [];
  whorl(THREE, r, parts, 10, 1.7, 0.6, 0.16, 1.05, -0.15, 4);
  return { trunk: new THREE.CylinderGeometry(0.03, 0.05, 1.72, 6, 6).translate(0, 0.86, 0), crown: merge(THREE, parts) };
}
