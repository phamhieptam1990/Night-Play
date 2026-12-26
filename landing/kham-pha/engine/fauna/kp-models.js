// Mô hình low-poly mẫu cho mỗi kiểu di chuyển, tự dựng bằng hình học three.js (không tải mô hình ngoài).
// Quy ước: thân dài ~2 đơn vị, mũi hướng +x, đỉnh +y. Thuộc tính aM = (mặt nạ chuyển động, pha, trục xoay) để shader uốn/vỗ/đi (xem kp-motion.js).
import * as THREE from '../lib/three.module.min.js';

// gộp nhiều hình học (không chỉ số) thành một; mỗi phần: [geometry, mask, phase, pivot]
function merge(parts) {
  const P = [], N = [], M = [];
  for (const [g0, mask = 0, ph = 0, pv = 0] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); }
    for (let i = 0; i < p.length / 3; i++) M.push(mask, ph, pv);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  out.setAttribute('aM', new THREE.Float32BufferAttribute(M, 3));
  return out;
}
const ell = (sx, sy, sz, x = 0, y = 0, z = 0, w = 10, hh = 7) => new THREE.SphereGeometry(1, w, hh).scale(sx, sy, sz).translate(x, y, z);
const cyl = (r, len, x, y, z, rx = 0, rz = 0) => new THREE.CylinderGeometry(r * 0.8, r, len, 5).rotateX(rx).rotateZ(rz).translate(x, y, z);

function fish() {
  const tail = new THREE.ConeGeometry(0.5, 0.8, 4).rotateZ(-Math.PI / 2).scale(1, 1, 0.25).translate(-1.25, 0, 0);
  const dorsal = new THREE.ConeGeometry(0.28, 0.5, 3).scale(1.3, 1, 0.2).translate(-0.1, 0.5, 0);
  return merge([[ell(1, 0.42, 0.28), 1], [tail, 1], [dorsal, 1]]);
}
function bird() {
  const wing = new THREE.PlaneGeometry(0.9, 3.6, 1, 6).rotateX(-Math.PI / 2).translate(-0.1, 0.05, 0);
  const tail = new THREE.PlaneGeometry(0.7, 0.5, 1, 1).rotateX(-Math.PI / 2).translate(-1.1, 0, 0);
  return merge([[ell(0.9, 0.28, 0.28), 0], [ell(0.28, 0.22, 0.22, 0.95, 0.08, 0), 0], [wing, 1], [tail, 0]]);
}
function walker() {
  const parts = [[ell(1, 0.5, 0.42, 0, 0.98, 0), 0], [ell(0.38, 0.32, 0.3, 1.08, 1.2, 0), 0], [cyl(0.06, 0.6, -1.1, 1.0, 0, 0, 1.0), 0]];
  [[0.55, 0.26, 0], [0.55, -0.26, Math.PI], [-0.55, 0.26, Math.PI], [-0.55, -0.26, 0]].forEach(([x, z, ph]) => parts.push([cyl(0.09, 0.8, x, 0.4, z), 1, ph, 0.8]));
  return merge(parts);
}
function crawler() {
  const parts = [[ell(0.9, 0.28, 0.65, 0, 0.4, 0, 10, 6), 0], [ell(0.22, 0.2, 0.22, 0.85, 0.4, 0.38), 0], [ell(0.22, 0.2, 0.22, 0.85, 0.4, -0.38), 0]];
  [-0.5, 0, 0.5].forEach((x, i) => [1, -1].forEach((s) => parts.push([cyl(0.05, 0.9, x, 0.28, s * 0.82, Math.PI / 2 - 0.5 * s, 0), 1, (i + (s > 0 ? 0 : 1)) * 2.1, 0.5])));
  return merge(parts);
}
function hopper() {
  const parts = [[ell(0.8, 0.55, 0.6, 0, 0.55, 0), 1], [ell(0.42, 0.34, 0.4, 0.8, 0.75, 0), 1], [ell(0.12, 0.12, 0.12, 1.0, 1.05, 0.2), 1], [ell(0.12, 0.12, 0.12, 1.0, 1.05, -0.2), 1]];
  [0.34, -0.34].forEach((z) => parts.push([cyl(0.14, 0.8, -0.5, 0.25, z, 0, 0.9), 1]));
  return merge(parts);
}
const BUILD = { swim: fish, school: fish, fly: bird, walk4: walker, crawl: crawler, hop: hopper };
const cache = {};
export function modelGeometry(kind) { return (cache[kind] ||= BUILD[kind]()); }
export const MODEL_KINDS = Object.keys(BUILD);
