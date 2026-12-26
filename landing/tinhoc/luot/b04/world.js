/* Kho bi ban đêm: tường mận chín, kệ lọ bi, ống đồng, đèn lồng tròn. Mỗi trạm một nhịp nhà. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { glow } from "../core/fx.js";
import { built } from "../core/kit-nha-may.js";

export const STEP = 12;
const JAR = ["#ffcf5c", "#5fe0c8", "#ff6f9c", "#6fb4ff"];

export function light(mat) {
  mat.uniforms.uAmb.value.setRGB(0.68, 0.64, 0.72);
  mat.uniforms.uSun.value.setRGB(0.46, 0.38, 0.32);
}

/* đồ tĩnh của một nhịp nhà, dựng vào Builder b; dùng cả cho sổ tay */
export function room(b, i, w = STEP, floor = 0, shelf = w / 2 - 2.1) {
  b.box(0, floor - 3.02, 0, w, 6, 5, "#6d3550", { r: 0.1 });
  const n = Math.floor(w / 0.9);
  for (let k = 0; k < n; k++) b.box(-w / 2 + (k + 0.5) * (w / n), floor, 0.1, w / n - 0.06, 0.02, 4.4, k % 2 ? "#8a4a62" : "#7b3f58", { r: 0 });
  b.box(0, floor + 8.5, -2.9, w, 20, 0.3, "#4c2048", { r: 0 });
  /* kệ gỗ xếp lọ bi ở hai bên */
  for (const side of [-1, 1]) {
    const x0 = side * shelf;
    for (const y of [1.5, 3.4, 5.3]) {
      b.box(x0, floor + y, -2.55, 2.6, 0.14, 0.55, "#a9684a", { r: 0.05 });
      for (let k = -1; k <= 1; k++) {
        const c = JAR[(i + k + 5 + Math.round(y)) % 4];
        b.cyl(x0 + k * 0.8, floor + y + 0.45, -2.55, 0.28, 0.28, 0.7, "#7b5a80", { seg: 14 });
        b.cyl(x0 + k * 0.8, floor + y + 0.86, -2.55, 0.2, 0.2, 0.14, "#d9a35a", { seg: 12 });
        for (let j = 0; j < 3; j++) b.ball(x0 + k * 0.8 + (j - 1) * 0.11, floor + y + 0.24 + (j % 2) * 0.14, -2.27, 0.09, c, { glow: 0.2 });
      }
    }
  }
  for (const y of [0.55, 6.5]) b.cyl(0, floor + y, -2.45, 0.11, 0.11, w, "#d9a35a", { rz: Math.PI / 2 });
  for (const x of [-w / 2 + 0.6, w / 2 - 0.6]) {
    b.cyl(x, floor + 3.5, -2.45, 0.13, 0.13, 6, "#b9854a");
    for (const y of [1.1, 3.9, 6.5]) b.torus(x, floor + y, -2.45, 0.18, 0.06, "#ffd08a", { rx: Math.PI / 2 });
  }
}

export function lanterns(group, b, floor = 0) {
  for (const x of [-3.6, 3.6]) {
    b.cyl(x, floor + 9.2, -1.6, 0.02, 0.02, 5, "#2a1030", { seg: 5 });
    b.ball(x, floor + 6.45, -1.6, 0.34, "#ffb36b", { glow: 0.85, ky: 0.82 });
    for (const dy of [-0.3, 0.3]) b.cyl(x, floor + 6.45 + dy, -1.6, 0.17, 0.17, 0.07, "#d9a35a", { seg: 14 });
    const halo = glow(0xffb36b, 2.4, 0.45);
    halo.position.set(x, floor + 6.45, -1.4);
    group.add(halo);
  }
}

export function bay(mat, i) {
  const g = new THREE.Group();
  g.add(built(mat, (b) => { room(b, i); lanterns(g, b); }));
  g.position.x = i * STEP;
  return g;
}
