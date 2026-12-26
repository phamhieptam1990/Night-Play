/* Vỏ nhà máy: mỗi trạm một nhịp sàn, có ống, đèn treo, băng chuyền nối sang trạm sau. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { glow } from "../core/fx.js";
import { built } from "../core/kit-nha-may.js";

export const STEP = 9;
const PIPE = ["#ff9f43", "#4d94ff", "#22c99a", "#f0609e"];

export function bay(mat, i) {
  const g = new THREE.Group();
  g.add(built(mat, (b) => {
    b.box(0, -0.3, 0.1, STEP - 0.25, 0.58, 4.2, "#3f7680", { r: 0.22 });
    for (let x = -4; x <= 3; x++) b.box(x + 0.5, 0.0, 0.1, 0.94, 0.02, 3.9, x % 2 ? "#4f8b93" : "#5a969d", { r: 0 });
    b.box(0, 0.09, -1.55, STEP, 0.16, 0.6, "#23424a", { r: 0.07 });
    for (let x = -8; x <= 8; x++) b.box(x * 0.52, 0.18, -1.55, 0.08, 0.02, 0.5, "#ffd65a", { r: 0 });
    b.cyl(0, 0.62, -1.9, 0.09, 0.09, STEP, PIPE[i % 4], { rz: Math.PI / 2 });
    for (const x of [-3.9, 3.9]) {
      b.cyl(x, 2.4, -1.9, 0.11, 0.11, 4.8, "#2a5660");
      b.torus(x, 3.4, -1.9, 0.16, 0.05, PIPE[(i + 1) % 4], { rx: Math.PI / 2 });
    }
  }));
  const LAMPS = [-3.2, 3.2];
  for (const x of LAMPS) {
    const halo = glow(0xffdf8c, 2.6, 0.55);
    halo.position.set(x, 5.1, -1.3);
    g.add(halo);
  }
  g.add(built(mat, (b) => {
    backdrop(b, i);
    for (const x of LAMPS) {
      b.cyl(x, 7.4, -1.4, 0.02, 0.02, 4, "#1c4048", { seg: 5 });
      b.cone(x, 5.35, -1.4, 0.42, 0.36, "#ffd65a", { seg: 18 });
      b.ball(x, 5.15, -1.4, 0.13, "#fff6c9", { glow: 1 });
    }
  }));
  g.userData.gears = [[-2.9, 3.0, 0.78], [-1.72, 2.2, 0.52]].map(([x, y, r], n) => {
    const gear = built(mat, (b) => cog(b, r, n ? "#3f7f86" : "#4a8a8d"));
    gear.position.set(i % 2 ? -x : x, y, -2.55 + n * 0.02);
    g.add(gear);
    return gear;
  });
  g.position.x = i * STEP;
  return g;
}

function cog(b, r, color) {
  b.torus(0, 0, 0, r * 0.72, r * 0.2, color, { seg: 28 });
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    b.box(Math.cos(a) * r, Math.sin(a) * r, 0, r * 0.3, r * 0.22, 0.14, color, { rz: a, r: 0.03 });
  }
  for (let i = 0; i < 3; i++) b.box(0, 0, 0, r * 1.3, r * 0.14, 0.1, color, { rz: (i * Math.PI) / 3 });
  b.ball(0, 0, 0.08, r * 0.18, "#c79d5c");
}

/* chiều sâu: cửa sổ sáng mờ, ống chạy dọc tường, thùng hàng xếp góc. Màu trầm để đồ chính nổi. */
function backdrop(b, i) {
  const flip = i % 2 ? -1 : 1;
  for (const x of [-0.95, 0.55, 2.05]) {
    b.box(x, 3.9, -2.9, 1.22, 1.62, 0.12, "#1f4c55", { r: 0.2 });
    for (const dx of [-0.27, 0.27]) for (const dy of [-0.37, 0.37]) {
      const lit = (i + Math.round(x + dx * 4 + dy * 3)) % 3;
      b.box(x + dx, 3.9 + dy, -2.82, 0.45, 0.63, 0.03, lit ? "#3c7880" : "#a9a56f", { r: 0.07, glow: lit ? 0 : 0.35 });
    }
    b.box(x, 3.02, -2.75, 1.34, 0.1, 0.25, "#2f6670", { r: 0.04 });
  }
  b.cyl(0, 5.55, -2.6, 0.17, 0.17, STEP, "#2d626b", { rz: Math.PI / 2 });
  b.cyl(0, 1.45, -2.7, 0.12, 0.12, STEP, "#2d626b", { rz: Math.PI / 2 });
  for (const x of [-4.4, 3.35 * flip]) {
    b.cyl(x, 3.5, -2.6, 0.14, 0.14, 4.1, "#2d626b");
    for (const y of [1.45, 3.6, 5.55]) b.torus(x, y, -2.6, 0.19, 0.06, "#c79d5c", { rx: Math.PI / 2 });
  }
  const cx = 3.45 * flip;
  for (const [dx, y, s, c] of [[-0.45, 0.42, 0.84, "#8a7656"], [0.45, 0.36, 0.72, "#766a52"], [-0.1, 1.17, 0.66, "#97805c"]]) {
    b.box(cx + dx, y, -2.15, s, s, 0.6, c, { r: 0.08 });
    b.box(cx + dx, y, -1.84, s * 0.12, s * 0.9, 0.02, "#5e503a", { r: 0 });
  }
}
