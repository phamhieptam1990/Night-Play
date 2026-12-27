/* Đồ cảnh 4-5 bài 9: hố đất, túi hạt, vòi nước và bàn tay, khăn, xà phòng, đồng hồ báo thức, bát, cặp sách. */
import { shape, group, panel } from "../core/world.js";

const INK = "#35436e";
export const soil = () => group(shape((b) => {
  b.cyl(0, 0.12, 0, 0.48, 0.58, 0.24, "#a0673c", { seg: 24 });
  b.torus(0, 0.25, 0, 0.24, 0.09, "#7d4c2a", { rx: Math.PI / 2 });
  b.cyl(0, 0.245, 0, 0.19, 0.19, 0.01, "#3d2415", { seg: 20 });
}));
export function seeds() {
  const g = group(shape((b) => {
    b.box(0, 0.4, 0, 0.58, 0.72, 0.24, "#f2c48c", { r: 0.1 });
    b.box(0, 0.78, 0, 0.62, 0.1, 0.16, "#d9a066", { r: 0.04 });
    for (const [x, y] of [[0.3, 0.06], [0.42, 0.04], [0.36, 0.14]]) b.ball(x, y, 0.14, 0.055, "#8a5a2b", { ky: 0.7 });
  }));
  const f = panel(0.4, 0.4, (c, W) => {
    c.strokeStyle = c.fillStyle = "#2f9b52"; c.lineWidth = W * 0.09; c.lineCap = "round";
    c.beginPath(); c.moveTo(W / 2, W * 0.9); c.lineTo(W / 2, W * 0.4); c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(W / 2 + s * W * 0.2, W * 0.34, W * 0.2, W * 0.11, s * -0.5, 0, 7); c.fill(); }
  }, { px: 170 });
  f.position.set(0, 0.4, 0.125);
  g.add(f);
  return g;
}
/* bàn tay dưới vòi: userData.clean() gột hết vết bẩn */
export function tap() {
  const g = group(shape((b) => {
    b.cyl(-0.36, 0.55, -0.1, 0.09, 0.11, 1.1, "#aebbd8", { seg: 14 });
    b.cyl(-0.13, 1.08, -0.1, 0.085, 0.085, 0.5, "#aebbd8", { rz: Math.PI / 2 });
    b.cyl(0.11, 1.0, -0.1, 0.085, 0.085, 0.16, "#aebbd8");
    b.cyl(0.11, 0.72, -0.1, 0.035, 0.05, 0.42, "#6fcdf5", { glow: 0.4 });
    b.ball(0.11, 0.3, 0, 0.23, "#ffd2ac", { ky: 0.65 });
    for (let i = 0; i < 4; i++) b.ball(-0.06 + i * 0.115, 0.43, 0.02, 0.063, "#ffd2ac", { ky: 1.8 });
    b.ball(0.36, 0.3, 0.02, 0.07, "#ffd2ac", { ky: 1.5, rz: -0.8 });
  }));
  const dirt = shape((b) => { for (const [x, y] of [[0.02, 0.32], [0.18, 0.26], [0.13, 0.42]]) b.ball(x, y, 0.19, 0.065, "#7a4a22", { kz: 0.4 }); });
  g.add(dirt);
  g.userData.clean = () => (dirt.visible = false);
  return g;
}
export const towel = () => group(shape((b) => {
  b.cyl(0, 0.95, 0, 0.04, 0.04, 0.9, "#c88a52", { rz: Math.PI / 2 });
  for (const x of [-0.4, 0.4]) b.cyl(x, 0.48, 0, 0.035, 0.035, 0.95, "#c88a52");
  b.box(0, 0.62, 0.04, 0.6, 0.68, 0.09, "#62b4ff", { r: 0.04 });
  b.box(0, 0.42, 0.095, 0.6, 0.09, 0.01, "#ffffff", { r: 0.004 });
}));
export const soap = () => group(shape((b) => {
  b.box(0, 0.19, 0, 0.66, 0.34, 0.42, "#ff9fd0", { r: 0.15 });
  for (const [x, y, r] of [[-0.18, 0.46, 0.13], [0.08, 0.54, 0.09], [0.24, 0.42, 0.07]]) b.ball(x, y, 0.05, r, "#eaf8ff", { glow: 0.45 });
}));
export const clock = () => {
  const g = group(shape((b) => {
    b.cyl(0, 0.46, 0, 0.38, 0.38, 0.24, "#ff6f61", { rx: Math.PI / 2, seg: 28 });
    b.cyl(0, 0.46, 0.125, 0.3, 0.3, 0.02, "#ffffff", { rx: Math.PI / 2, seg: 28 });
    for (const s of [-1, 1]) { b.ball(s * 0.27, 0.82, 0, 0.14, "#ffc53d"); b.cyl(s * 0.22, 0.07, 0, 0.04, 0.05, 0.16, INK, { rz: s * 0.5 }); }
    b.box(0, 0.54, 0.145, 0.04, 0.18, 0.02, INK, { r: 0.006 });
    b.box(0.07, 0.46, 0.145, 0.16, 0.04, 0.02, INK, { r: 0.006 });
  }));
  return g;
};
export const bowl = () => group(shape((b) => {
  b.cyl(0, 0.24, 0, 0.45, 0.24, 0.4, "#4cb2fa", { seg: 26 });
  b.ball(0, 0.43, 0, 0.38, "#fff3d0", { ky: 0.4 });
  for (const [x, c] of [[-0.14, "#ff5d73"], [0.12, "#3ec46d"]]) b.ball(x, 0.56, 0.08, 0.09, c);
  b.cyl(0.3, 0.64, 0, 0.035, 0.035, 0.5, "#cfd9ee", { rz: -0.7 });
}));
export const bag = () => group(shape((b) => {
  b.box(0, 0.46, 0, 0.72, 0.84, 0.38, "#a98bff", { r: 0.17 });
  b.box(0, 0.32, 0.21, 0.5, 0.36, 0.1, "#8c6df0", { r: 0.05 });
  b.torus(0, 0.9, 0, 0.15, 0.045, "#6f52d0", { arc: Math.PI });
  b.ball(0, 0.47, 0.27, 0.055, "#ffc53d", { glow: 0.3 });
}));
