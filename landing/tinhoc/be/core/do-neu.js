/* Đồ cho bài "Nếu... thì..." (và món đồ trong nhà): ô che mưa, mũ rộng vành, đám mây, mặt trời. */
import { THREE, shape, group, at } from "./world.js";

const INK = "#35436e";
/* ô mở: gốc ở đáy cán, đỉnh ô ở y = 2.6; userData.open(k) xếp (0) hay xoè (1) */
export function umbrella(a = "#ff5d73", c = "#ffd23f") {
  const top = group(shape((b) => {
    for (let i = 0; i < 8; i++) b.add(new THREE.SphereGeometry(1.3, 5, 8, (i * Math.PI) / 4, Math.PI / 4, 0, Math.PI / 2), 0, 0, 0, i % 2 ? c : a, { ky: 0.6, glow: 0.12 });
    b.add(new THREE.CircleGeometry(1.29, 32), 0, 0.005, 0, "#c43c58", { rx: Math.PI / 2 });
    b.cyl(0, 0.86, 0, 0.04, 0.05, 0.18, INK, { seg: 8 });
  }));
  top.position.y = 1.85;
  const stick = shape((b) => {
    b.cyl(0, 1.12, 0, 0.055, 0.055, 2.0, INK, { seg: 10 });
    b.torus(0.17, 0.16, 0, 0.17, 0.065, "#8a5a36", { arc: Math.PI, rz: Math.PI });
  });
  const g = group(stick, top);
  g.userData.open = (k) => { top.scale.set(0.24 + k * 0.76, 1 + (1 - k) * 0.9, 0.24 + k * 0.76); top.position.y = 1.85 - (1 - k) * 0.5; };
  return g;
}
/* mũ cói rộng vành, gốc ở mặt dưới vành */
export function sunHat() {
  return group(shape((b) => {
    b.cyl(0, 0.04, 0, 0.82, 0.86, 0.08, "#f4c46a", { seg: 36 });
    b.add(new THREE.SphereGeometry(0.47, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0, 0.07, 0, "#ffd98a", { ky: 0.95 });
    b.cyl(0, 0.13, 0, 0.485, 0.485, 0.13, "#ff5d73", { seg: 32 });
    b.ball(0.45, 0.14, 0.22, 0.09, "#ffffff", { kz: 0.5 });
    b.ball(0.45, 0.14, 0.27, 0.04, "#ffd23f");
  }));
}
export function cloud(c = "#9fb0cc") {
  return group(shape((b) => {
    for (const [x, y, r] of [[-0.55, 0, 0.34], [-0.15, 0.17, 0.46], [0.33, 0.09, 0.4], [0.68, -0.04, 0.27], [0.05, -0.07, 0.38]]) b.ball(x, y, 0, r, c, { kz: 0.6, glow: 0.2 });
  }));
}
/* mặt trời có tia; userData.rays quay được */
export function sunny() {
  const rays = group(shape((b) => {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      b.box(Math.cos(a) * 0.66, Math.sin(a) * 0.66, 0, 0.26, 0.1, 0.08, "#ff9f2e", { rz: a, r: 0.035, glow: 0.8 });
    }
  }));
  const g = group(rays, shape((b) => {
    b.ball(0, 0, 0, 0.45, "#ffd23f", { kz: 0.55, glow: 0.75 });
    for (const s of [-1, 1]) b.ball(s * 0.15, 0.06, 0.26, 0.05, INK, { ky: 1.2 });
    b.torus(0, -0.06, 0.25, 0.12, 0.028, INK, { arc: Math.PI, rz: Math.PI });
  }));
  g.userData.rays = rays;
  return g;
}
