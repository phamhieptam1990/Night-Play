/* Trạm tin buổi sớm: tường gạch cam ấm, cửa sổ trời nắng, dây bóng đèn vàng, ống đồng, đèn xanh ngọc. Mỗi trạm một phòng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { glow } from "../core/fx.js";
import { built } from "../core/kit-nha-may.js";

export const STEP = 12;

export function light(mat) {
  mat.uniforms.uAmb.value.setRGB(0.76, 0.72, 0.68);
  mat.uniforms.uSun.value.setRGB(0.5, 0.44, 0.34);
}

export function room(b, i, w = STEP, floor = 0) {
  b.box(0, floor - 3.02, 0, w, 6, 5, "#9c5a3d", { r: 0.1 });
  const n = Math.floor(w / 0.8);
  for (let k = 0; k < n; k++) b.box(-w / 2 + (k + 0.5) * (w / n), floor, 0.1, w / n - 0.05, 0.02, 4.4, k % 2 ? "#dba46c" : "#cb935e", { r: 0 });
  b.box(0, floor + 8.5, -2.9, w, 20, 0.3, "#c97c56", { r: 0 });
  /* hàng gạch so le */
  for (let row = 0; row < 9; row++) for (let k = -Math.ceil(w / 3.2); k < Math.ceil(w / 3.2); k++) {
    const x = k * 1.6 + (row % 2) * 0.8;
    if (Math.abs(x) > w / 2 - 0.8) continue;
    if ((k * 7 + row * 3 + i) % 3 === 0) b.box(x, floor + 0.5 + row * 0.82, -2.74, 1.48, 0.7, 0.04, "#da9168", { r: 0.04 });
  }
  /* cửa sổ tròn trời đêm, cột ăng-ten */
  for (const side of [-1, 1]) {
    const x0 = side * (w / 2 - 1.55);
    b.torus(x0, floor + 3.6, -2.6, 0.95, 0.13, "#f0c268", { seg: 30 });
    b.cyl(x0, floor + 3.6, -2.72, 0.95, 0.95, 0.04, "#9fdcf2", { rx: Math.PI / 2, seg: 30 });
    /* nắng sớm và mây trong ô cửa */
    b.ball(x0 - side * 0.36, floor + 3.96, -2.69, 0.2, "#ffd23e", { glow: 1 });
    for (let k = 0; k < 3; k++) b.ball(x0 - 0.3 + k * 0.22, floor + 3.12 + (k % 2) * 0.1, -2.68, 0.17, "#ffffff", { glow: 0.6 });
    b.cyl(x0 + side * 0.15, floor + 3.3, -2.66, 0.025, 0.025, 0.9, "#8aa0b8", { seg: 5 });
    b.ball(x0 + side * 0.15, floor + 3.8, -2.66, 0.07, "#ff6b5a", { glow: 1 });
  }
  for (const y of [0.55, 6.6]) b.cyl(0, floor + y, -2.5, 0.1, 0.1, w, "#f0c268", { rz: Math.PI / 2 });
}

export function lamps(group, b, floor = 0) {
  /* dây bóng đèn vàng võng ngang tường: nguồn sáng nhìn thấy được ở mọi cỡ màn */
  for (let k = -7; k <= 7; k++) {
    const x = k * 0.66, y = floor + 5.72 + Math.pow((((k + 7) % 5) - 2) / 2, 2) * 0.3;
    b.cyl(x, y + 0.14, -2.3, 0.05, 0.05, 0.12, "#5a3a22", { seg: 6 });
    b.ball(x, y, -2.3, 0.11, "#fff2b8", { glow: 1 });
    if (k % 2) continue;
    const g = glow(0xffc860, 1.15, 0.5);
    g.position.set(x, y, -2.1);
    group.add(g);
  }
  b.cyl(0, floor + 6.0, -2.34, 0.012, 0.012, 9.6, "#5a3a22", { rz: Math.PI / 2, seg: 4 });
  for (const x of [-3.5, 3.5]) {
    b.cyl(x, floor + 9.4, -1.6, 0.02, 0.02, 5, "#24120f", { seg: 5 });
    b.cyl(x, floor + 6.7, -1.6, 0.12, 0.46, 0.4, "#2f8a72", { seg: 20 });
    b.ball(x, floor + 6.47, -1.6, 0.18, "#fff1c4", { glow: 1 });
    const halo = glow(0xffd880, 3.4, 0.5);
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
