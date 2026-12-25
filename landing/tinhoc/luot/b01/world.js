/* Trạm tin đêm: tường gạch nâu đỏ, cửa sổ trời sao có cột ăng-ten, ống đồng, đèn xanh ngọc. Mỗi trạm một phòng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { glow } from "../core/fx.js";
import { built } from "../core/kit-nha-may.js";

export const STEP = 12;

export function light(mat) {
  mat.uniforms.uAmb.value.setRGB(0.68, 0.64, 0.66);
  mat.uniforms.uSun.value.setRGB(0.46, 0.4, 0.32);
}

export function room(b, i, w = STEP, floor = 0) {
  b.box(0, floor - 3.02, 0, w, 6, 5, "#5a3326", { r: 0.1 });
  const n = Math.floor(w / 0.8);
  for (let k = 0; k < n; k++) b.box(-w / 2 + (k + 0.5) * (w / n), floor, 0.1, w / n - 0.05, 0.02, 4.4, k % 2 ? "#7a4a33" : "#6d412e", { r: 0 });
  b.box(0, floor + 8.5, -2.9, w, 20, 0.3, "#47231f", { r: 0 });
  /* hàng gạch so le */
  for (let row = 0; row < 9; row++) for (let k = -Math.ceil(w / 3.2); k < Math.ceil(w / 3.2); k++) {
    const x = k * 1.6 + (row % 2) * 0.8;
    if (Math.abs(x) > w / 2 - 0.8) continue;
    if ((k * 7 + row * 3 + i) % 3 === 0) b.box(x, floor + 0.5 + row * 0.82, -2.74, 1.48, 0.7, 0.04, "#562b23", { r: 0.04 });
  }
  /* cửa sổ tròn trời đêm, cột ăng-ten */
  for (const side of [-1, 1]) {
    const x0 = side * (w / 2 - 1.55);
    b.torus(x0, floor + 3.6, -2.6, 0.95, 0.13, "#c99a4e", { seg: 30 });
    b.cyl(x0, floor + 3.6, -2.72, 0.95, 0.95, 0.04, "#162a4a", { rx: Math.PI / 2, seg: 30 });
    for (let k = 0; k < 6; k++) b.ball(x0 + Math.cos(k * 2.4 + i) * 0.68, floor + 3.6 + Math.sin(k * 1.7 + side) * 0.62, -2.68, 0.035, "#fff6c8", { glow: 1 });
    b.cyl(x0 + side * 0.15, floor + 3.3, -2.66, 0.025, 0.025, 0.9, "#8aa0b8", { seg: 5 });
    b.ball(x0 + side * 0.15, floor + 3.8, -2.66, 0.07, "#ff6b5a", { glow: 1 });
  }
  for (const y of [0.55, 6.6]) b.cyl(0, floor + y, -2.5, 0.1, 0.1, w, "#c99a4e", { rz: Math.PI / 2 });
}

export function lamps(group, b, floor = 0) {
  for (const x of [-3.5, 3.5]) {
    b.cyl(x, floor + 9.4, -1.6, 0.02, 0.02, 5, "#24120f", { seg: 5 });
    b.cyl(x, floor + 6.7, -1.6, 0.12, 0.46, 0.4, "#2f8a72", { seg: 20 });
    b.ball(x, floor + 6.47, -1.6, 0.18, "#fff1c4", { glow: 1 });
    const halo = glow(0xffe0a0, 2.5, 0.4);
    halo.position.set(x, floor + 6.35, -1.4);
    group.add(halo);
  }
}

export function bay(mat, i) {
  const g = new THREE.Group();
  g.add(built(mat, (b) => { room(b, i); lamps(g, b); }));
  g.position.x = i * STEP;
  return g;
}
