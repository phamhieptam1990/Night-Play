/* Sáu bạn con vật của bàn phím: gốc ở đáy, mặt quay ra +z, cao khoảng 0.95. */
import { shape, group } from "../core/world.js";
import { fish } from "../core/models-more.js";

const DARK = "#20143a";
const eyes = (b, x, y, z, r = 0.05) => { for (const s of [-1, 1]) { b.ball(s * x, y, z, r, DARK); b.ball(s * x + 0.016, y + 0.02, z + r * 0.8, r * 0.34, "#fff", { glow: 1 }); } };

function bo() {
  return group(shape((b) => {
    b.ball(0, 0.45, 0, 0.4, "#ffffff", { ky: 1.05, kz: 0.85 });
    b.ball(-0.22, 0.66, 0.2, 0.17, "#3a3550", { kz: 0.7 });
    b.ball(0, 0.27, 0.27, 0.27, "#ffb0bd", { ky: 0.68, kz: 0.75 });
    for (const s of [-1, 1]) {
      b.ball(s * 0.09, 0.29, 0.47, 0.035, "#a8475c");
      b.ball(s * 0.45, 0.62, 0, 0.14, "#ffffff", { ky: 0.55, kz: 0.45, rz: s * 0.4 });
      b.cone(s * 0.2, 0.93, 0, 0.075, 0.23, "#e8b45a", { rz: -s * 0.45 });
    }
    eyes(b, 0.15, 0.56, 0.33);
  }));
}
function ga() {
  return group(shape((b) => {
    b.ball(0, 0.34, 0, 0.34, "#fff3d0", { kz: 0.85 });
    b.ball(0, 0.66, 0.05, 0.27, "#fff3d0");
    for (const [x, y, r] of [[-0.11, 0.94, 0.08], [0.02, 0.99, 0.1], [0.14, 0.93, 0.08]]) b.ball(x, y, 0.05, r, "#ff4d5e");
    b.cone(0, 0.62, 0.36, 0.09, 0.2, "#ffa31a", { rx: Math.PI / 2 });
    b.ball(0, 0.5, 0.3, 0.065, "#ff4d5e", { ky: 1.4 });
    for (const s of [-1, 1]) { b.ball(s * 0.32, 0.34, 0, 0.17, "#ffdf8a", { ky: 0.8, kz: 0.6, rz: s * 0.5 }); b.box(s * 0.13, 0.02, 0.1, 0.12, 0.04, 0.2, "#ffa31a", { r: 0.012 }); }
    eyes(b, 0.11, 0.72, 0.29);
  }));
}
function meo() {
  return group(shape((b) => {
    b.ball(0, 0.45, 0, 0.42, "#ffa63d", { ky: 0.9, kz: 0.8 });
    for (const s of [-1, 1]) {
      b.cone(s * 0.26, 0.86, 0, 0.16, 0.32, "#ffa63d", { rz: -s * 0.35, kz: 0.5 });
      b.cone(s * 0.25, 0.84, 0.07, 0.08, 0.2, "#ff8fb3", { rz: -s * 0.35, kz: 0.4 });
      for (const [y, a] of [[0.36, 0.12], [0.27, -0.1]]) b.box(s * 0.42, y, 0.3, 0.34, 0.018, 0.018, "#5a3a2a", { rz: s * a, r: 0.004 });
    }
    b.ball(0, 0.32, 0.28, 0.18, "#fff3e0", { ky: 0.7, kz: 0.55 });
    b.ball(0, 0.39, 0.39, 0.05, "#e8557a", { ky: 0.7 });
    eyes(b, 0.16, 0.54, 0.32, 0.065);
  }));
}
function voi() {
  const C = "#9fb2d4", P = "#ffb0bd";
  return group(shape((b) => {
    b.ball(0, 0.56, 0, 0.34, C, { kz: 0.85 });
    for (const s of [-1, 1]) {
      b.ball(s * 0.43, 0.58, -0.08, 0.31, C, { kz: 0.22 });
      b.ball(s * 0.45, 0.58, -0.005, 0.21, P, { kz: 0.18 });
      b.cone(s * 0.17, 0.3, 0.27, 0.04, 0.2, "#fff", { rz: s * 2.7 });
    }
    [[0.45, 0.3, 0.12], [0.33, 0.35, 0.105], [0.22, 0.39, 0.092], [0.13, 0.45, 0.082], [0.12, 0.54, 0.072]].forEach(([y, z, r]) => b.ball(0, y, z, r, C));
    eyes(b, 0.15, 0.64, 0.26);
  }));
}
function heo() {
  const C = "#ff9fb8";
  return group(shape((b) => {
    b.ball(0, 0.45, 0, 0.42, C, { ky: 0.95, kz: 0.8 });
    for (const s of [-1, 1]) b.cone(s * 0.3, 0.84, 0, 0.15, 0.26, "#f57a9a", { rz: -s * 0.7, kz: 0.45 });
    b.cyl(0, 0.34, 0.34, 0.19, 0.19, 0.14, "#f57a9a", { rx: Math.PI / 2, seg: 22 });
    for (const s of [-1, 1]) b.ball(s * 0.07, 0.34, 0.42, 0.038, "#8a2f4c", { ky: 1.4, kz: 0.4 });
    eyes(b, 0.17, 0.58, 0.31);
  }));
}
function ca() {
  const f = fish("#4cb2fa");
  f.scale.setScalar(1.3);
  f.position.set(0.06, 0.08, 0);
  return group(f);
}
export const CON = {
  b: { make: bo, label: "con bò" }, c: { make: ca, label: "con cá" }, g: { make: ga, label: "con gà" },
  m: { make: meo, label: "con mèo" }, v: { make: voi, label: "con voi" }, h: { make: heo, label: "con heo" },
};
