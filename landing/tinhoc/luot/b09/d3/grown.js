/* Người lớn bước vào: mẹ (tóc ngắn, áo len ấm) hoặc cô chủ nhiệm (tóc búi, kính, áo dài tay). */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { part, node } from "./kit.js";

export function grown(parent, mat, teacher) {
  const g = node(parent), coat = teacher ? "#3f6fd8" : "#e07b4f", hair = teacher ? "#241a3c" : "#4a2a24", o = { glow: 0.1 };
  const SKIN = "#e9a57e", cap = (b, x, y, z, r, len, c, k = {}) => b.add(new THREE.CapsuleGeometry(r, len, 5, 14), x, y, z, c, k);
  part(g, mat, (b) => {
    for (const s of [-1, 1]) {
      cap(b, s * 0.15, 0.55, 0, 0.13, 0.8, "#33406e", o);
      b.box(s * 0.15, 0.07, 0.08, 0.22, 0.13, 0.36, "#1d1747", { r: 0.06 });
    }
    cap(b, 0, 1.45, 0, 0.32, 0.5, coat, { kz: 0.8, ...o });
    b.cyl(0, 1.97, 0, 0.1, 0.11, 0.16, SKIN);
    cap(b, 0.4, 1.4, 0.04, 0.095, 0.55, coat, { rz: 0.16, ...o });
    b.ball(0.47, 1.0, 0.06, 0.09, SKIN);
    b.ball(0, 2.3, 0, 0.32, SKIN, { ky: 1.08, glow: 0.14, seg: 20, seg2: 14 });
    b.add(new THREE.SphereGeometry(0.36, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), 0, 2.34, -0.03, hair, { rx: -0.45, ...o });
    b.ball(0, 2.28, -0.12, 0.32, hair, o);
    if (teacher) b.ball(0, 2.62, -0.22, 0.17, hair, o);
    else for (const s of [-1, 1]) b.ball(s * 0.27, 2.14, -0.04, 0.15, hair, o);
    for (const s of [-1, 1]) {
      b.ball(s * 0.11, 2.31, 0.3, 0.037, "#1b1438", { glow: 0.3 });
      b.box(s * 0.11, 2.42, 0.29, 0.11, 0.025, 0.025, hair);
      if (teacher) b.torus(s * 0.12, 2.31, 0.33, 0.085, 0.014, "#ffd27a", { glow: 0.6 });
    }
    b.torus(0, 2.2, 0.3, 0.075, 0.016, "#8a2f4a", { arc: Math.PI, rz: Math.PI, seg: 10 });
  });
  /* cánh tay đặt lên vai em */
  const arm = node(g, -0.34, 1.72, 0);
  part(arm, mat, (b) => { cap(b, 0, -0.32, 0, 0.095, 0.5, coat, o); b.ball(0, -0.68, 0, 0.095, SKIN); });
  return { g, arm };
}
