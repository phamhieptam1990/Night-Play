/* Phòng của cảnh "Điện thoại": tường sáng, dây đèn vàng, sàn gỗ; mỗi bài thêm đồ riêng qua decor(b, i, w, floor, group). */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { glow } from "./fx.js";
import { built } from "./kit-nha-may.js";

export const STEP = 12;

export function light(mat) {
  mat.uniforms.uAmb.value.setRGB(0.76, 0.74, 0.72);
  mat.uniforms.uSun.value.setRGB(0.46, 0.42, 0.34);
}

/* theme = { wall, floor: [a, b], base, rail, decor } */
export function makeRoom(theme) {
  function room(b, group, i, w = STEP, floor = 0) {
    b.box(0, floor - 3.02, 0, w, 6, 5, theme.base, { r: 0.1 });
    const n = Math.floor(w / 0.9);
    for (let k = 0; k < n; k++) b.box(-w / 2 + (k + 0.5) * (w / n), floor, 0.1, w / n - 0.06, 0.02, 4.4, theme.floor[k % 2], { r: 0 });
    b.box(0, floor + 8.5, -2.9, w, 20, 0.3, theme.wall, { r: 0 });
    for (const y of [0.45, 6.75]) b.cyl(0, floor + y, -2.55, 0.09, 0.09, w, theme.rail, { rz: Math.PI / 2 });
    b.cyl(0, floor + 6.34, -2.34, 0.012, 0.012, w * 0.9, "#5a4a3a", { rz: Math.PI / 2, seg: 4 });
    for (let k = -Math.floor(w / 1.4); k <= Math.floor(w / 1.4); k++) {
      const x = k * 0.66, y = floor + 6.05 + Math.pow((((((k + 7) % 5) + 5) % 5) - 2) / 2, 2) * 0.28;
      if (Math.abs(x) > w / 2 - 0.3) continue;
      b.ball(x, y, -2.3, 0.11, "#fff2b8", { glow: 1 });
      if (k % 2 || !group) continue;
      const g = glow(0xffd070, 1.2, 0.5);
      g.position.set(x, y, -2.1);
      group.add(g);
    }
    theme.decor(b, i, w, floor, group);
  }
  function bay(mat, i) {
    const g = new THREE.Group();
    g.add(built(mat, (b) => room(b, g, i)));
    g.position.x = i * STEP;
    return g;
  }
  return { room, bay };
}
