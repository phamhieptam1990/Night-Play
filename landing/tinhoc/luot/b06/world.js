/* Xưởng ảnh đêm: tường xanh cổ vịt, dây phơi phim, khung ảnh, đèn chụp toả vàng. Mỗi trạm một gian. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { glow } from "../core/fx.js";
import { built } from "../core/kit-nha-may.js";

export const STEP = 12;
const CARD = ["#ffd65a", "#ff7a8a", "#6fe0c8", "#8fb4ff"];

export function light(mat) {
  mat.uniforms.uAmb.value.setRGB(0.66, 0.68, 0.74);
  mat.uniforms.uSun.value.setRGB(0.44, 0.38, 0.34);
}

export function room(b, i, w = STEP, floor = 0) {
  b.box(0, floor - 3.02, 0, w, 6, 5, "#1f4a5c", { r: 0.1 });
  const n = Math.floor(w / 1.2);
  for (let k = 0; k < n; k++) b.box(-w / 2 + (k + 0.5) * (w / n), floor, 0.1, w / n - 0.07, 0.02, 4.4, k % 2 ? "#2c5d70" : "#245062", { r: 0 });
  b.box(0, floor + 8.5, -2.9, w, 20, 0.3, "#173a52", { r: 0 });
  /* dây phơi ảnh */
  b.cyl(0, floor + 7.05, -2.6, 0.025, 0.025, w, "#d9c7a0", { rz: Math.PI / 2, seg: 5 });
  for (let k = 0; k < Math.floor(w / 1.5); k++) {
    const x = -w / 2 + 0.8 + k * 1.5;
    b.box(x, floor + 6.6, -2.6, 0.8, 0.9, 0.04, "#fff6e4", { r: 0.02 });
    b.box(x, floor + 6.65, -2.57, 0.64, 0.56, 0.03, CARD[(i + k + 8) % 4], { r: 0.02 });
    b.box(x, floor + 7.07, -2.56, 0.1, 0.2, 0.08, "#c98d4a", { r: 0.02 });
  }
  /* khung ảnh trống hai bên và chân đèn */
  for (const side of [-1, 1]) {
    const x0 = side * (w / 2 - 1.5);
    for (const y of [1.6, 3.5]) {
      b.box(x0, floor + y, -2.65, 1.5, 1.4, 0.16, "#d9a35a", { r: 0.08 });
      b.box(x0, floor + y, -2.55, 1.2, 1.1, 0.06, "#10283c", { r: 0.04 });
      b.ball(x0 - 0.2, floor + y + 0.14, -2.5, 0.16, CARD[(i + Math.round(y)) % 4], { glow: 0.35 });
      b.box(x0, floor + y - 0.34, -2.5, 1.0, 0.2, 0.04, "#2f7d6a", { r: 0.06 });
    }
  }
}

export function lamps(group, b, floor = 0) {
  for (const x of [-3.5, 3.5]) {
    b.cyl(x, floor + 9.4, -1.6, 0.02, 0.02, 5, "#0d2030", { seg: 5 });
    b.cyl(x, floor + 6.6, -1.6, 0.14, 0.5, 0.5, "#e86b5a", { seg: 20 });
    b.ball(x, floor + 6.33, -1.6, 0.17, "#fff1c4", { glow: 1 });
    const halo = glow(0xffd58a, 2.6, 0.4);
    halo.position.set(x, floor + 6.2, -1.4);
    group.add(halo);
  }
}

export function bay(mat, i) {
  const g = new THREE.Group();
  g.add(built(mat, (b) => { room(b, i); lamps(g, b); }));
  g.position.x = i * STEP;
  return g;
}
