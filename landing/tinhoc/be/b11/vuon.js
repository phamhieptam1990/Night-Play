/* Đồ của bài 11: chậu cây (héo rồi nở hoa), bóng bay, dây nhảy, bục một chân. */
import { shape, group, at } from "../core/world.js";

export function pot(color = "#ff8fd0") {
  const base = shape((b) => {
    b.cyl(0, 0.19, 0, 0.26, 0.19, 0.38, "#e8765a", { seg: 18 });
    b.cyl(0, 0.39, 0, 0.29, 0.29, 0.08, "#f08a6c", { seg: 18 });
  });
  const dry = shape((b) => {
    b.cyl(0.02, 0.52, 0, 0.022, 0.028, 0.22, "#a58b45", { seg: 8 });
    b.cyl(0.11, 0.64, 0, 0.02, 0.022, 0.2, "#a58b45", { rz: -1.1, seg: 8 });
    b.ball(0.23, 0.63, 0.02, 0.1, "#c9ab55", { ky: 0.5, rz: -0.7 });
    b.ball(-0.09, 0.47, 0.05, 0.1, "#c9ab55", { ky: 0.45, rz: 0.5 });
  });
  const wet = shape((b) => {
    b.cyl(0, 0.63, 0, 0.028, 0.028, 0.44, "#35a85c", { seg: 8 });
    for (const s of [-1, 1]) b.ball(s * 0.13, 0.57, 0, 0.12, "#4fbf72", { ky: 0.45, rz: s * 0.5 });
    for (let i = 0; i < 6; i++) b.ball(Math.cos((i * Math.PI) / 3) * 0.14, 0.93 + Math.sin((i * Math.PI) / 3) * 0.14, 0.02, 0.1, color, { kz: 0.45 });
    b.ball(0, 0.93, 0.07, 0.09, "#ffd23f");
  });
  wet.visible = false;
  const g = group(base, dry, wet);
  g.userData.water = (on = true) => { wet.visible = on; dry.visible = !on; };
  return g;
}
export function balloon(c) {
  return group(shape((b) => {
    b.ball(0, 0, 0, 0.26, c, { ky: 1.18, glow: 0.25 });
    b.ball(-0.09, 0.11, 0.2, 0.055, "#ffffff", { glow: 1 });
    b.cone(0, -0.33, 0, 0.06, 0.09, c);
    b.cyl(0, -0.55, 0, 0.008, 0.008, 0.4, "#35436e", { seg: 5 });
  }));
}
/* dây nhảy: cung tròn quay quanh trục ngang */
export function rope(r = 0.66) {
  const arc = shape((b) => {
    b.torus(0, 0, 0, r, 0.025, "#ff4d6d", { arc: Math.PI, rz: Math.PI, seg: 30 });
    for (const s of [-1, 1]) b.box(s * r, 0.07, 0, 0.09, 0.16, 0.09, "#ffc53d", { r: 0.03 });
  });
  return at(group(arc), 0, 0, 0);
}
/* bục một chân: mặt ván ở độ cao y, trụ giữa nấp sau bảng điều khiển */
export function stand(w, y, ground) {
  const h = y - ground - 0.16;
  return group(shape((b) => {
    b.box(0, y - 0.09, 0, w, 0.18, 0.9, "#f2c48c", { r: 0.07 });
    b.cyl(0, ground + h / 2, -0.15, 0.13, 0.15, h, "#c88a52", { seg: 12 });
    b.cyl(0, ground + 0.06, -0.15, 0.42, 0.5, 0.12, "#c88a52", { seg: 24 });
  }));
}
