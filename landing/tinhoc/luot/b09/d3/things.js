/* Vật dùng lại giữa các cảnh: con virus, sâu nhỏ, khiên. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { part, node } from "./kit.js";

export function eyes(b, x, y, z, r, gap) {
  for (const s of [-1, 1]) {
    b.ball(x + s * gap, y, z, r, "#ffffff", { glow: 0.8, seg: 10, seg2: 8 });
    b.ball(x + s * gap, y - r * 0.1, z + r * 0.75, r * 0.52, "#16103a", { glow: 0.5, seg: 8, seg2: 6 });
  }
}
export function virusBall(parent, mat, s = 1) {
  const g = node(parent);
  part(g, mat, (b) => {
    b.ball(0, 0, 0, 0.22, "#5fd03f", { glow: 0.3 });
    const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, -1], [0.7, 0.7, 0], [-0.7, 0.7, 0], [0.7, -0.7, 0], [-0.7, -0.7, 0], [0, 0.7, -0.7]]) {
      const v = new THREE.Vector3(...d).normalize();
      e.setFromQuaternion(q.setFromUnitVectors(up, v));
      b.cyl(v.x * 0.26, v.y * 0.26, v.z * 0.26, 0.035, 0.045, 0.13, "#7ee05a", { rx: e.x, ry: e.y, rz: e.z, seg: 7, glow: 0.35 });
      b.ball(v.x * 0.34, v.y * 0.34, v.z * 0.34, 0.058, "#c6ff9a", { glow: 0.65, seg: 8, seg2: 6 });
    }
    eyes(b, 0, 0.05, 0.18, 0.062, 0.078);
    b.torus(0, -0.055, 0.21, 0.065, 0.017, "#16103a", { arc: Math.PI, rz: Math.PI, seg: 10, glow: 0.3 });
  });
  g.scale.setScalar(s);
  return g;
}
export function wormMini(parent, mat, s = 1) {
  const g = node(parent);
  part(g, mat, (b) => {
    for (let i = 4; i > 0; i--) b.ball(-i * 0.14, i % 2 ? 0.05 : 0, 0, 0.13 - i * 0.012, i % 2 ? "#b47cff" : "#9257e8", { glow: 0.3, seg: 12, seg2: 8 });
    b.ball(0.02, 0.07, 0, 0.16, "#a466f5", { glow: 0.3 });
    eyes(b, 0.02, 0.13, 0.13, 0.052, 0.06);
    for (const k of [-1, 1]) b.cyl(0.02 + k * 0.07, 0.25, 0, 0.012, 0.012, 0.14, "#c99bff", { rz: -k * 0.5, seg: 6, glow: 0.5 });
  });
  g.scale.setScalar(s);
  return g;
}

/* khiên ghép từ ba miếng giáp: miếng trên, miếng trái dưới, miếng phải dưới */
export function shieldPieces(parent, mat) {
  const slab = (pts, color) => part(parent, mat, (b) => {
    const s = new THREE.Shape();
    s.moveTo(...pts[0]);
    pts.slice(1).forEach((p) => (p.length === 4 ? s.quadraticCurveTo(...p) : s.lineTo(...p)));
    b.add(new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 2 }), 0, 0, -0.07, color, { glow: 0.3 });
  });
  return [
    slab([[0, 0.92], [0.76, 0.66], [0.76, 0.2], [-0.76, 0.2], [-0.76, 0.66]], "#4be3b4"),
    slab([[-0.76, 0.15], [-0.025, 0.15], [-0.025, -0.95], [-0.72, -0.55, -0.76, 0.15]], "#2fcf9f"),
    slab([[0.025, 0.15], [0.76, 0.15], [0.72, -0.55, 0.025, -0.95]], "#1fae86"),
  ];
}
export function tick(parent, mat) {
  return part(parent, mat, (b) => {
    b.box(-0.2, -0.08, 0, 0.36, 0.13, 0.08, "#ffffff", { rz: -0.75, glow: 0.95 });
    b.box(0.13, 0.04, 0, 0.66, 0.13, 0.08, "#ffffff", { rz: 0.82, glow: 0.95 });
  });
}
