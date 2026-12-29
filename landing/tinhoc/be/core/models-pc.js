/* Đồ công nghệ: máy bàn, laptop, máy tính bảng, điện thoại, thân máy, bàn phím, chuột, loa, máy in. Gốc toạ độ ở đáy, mặt quay ra +z.
   Máy có màn: o.userData.screen (panel) và o.userData.show(hàm vẽ). */
import { THREE, shape, group, at, panel, blob } from "./world.js";
import { off, powerIcon } from "./draw2d.js";
import { corded } from "./mouse3d.js";

export const CASE = { grey: "#cfd9ee", red: "#ff7a85", blue: "#62b4ff", green: "#5fd08a", yellow: "#ffcf4a", purple: "#a98bff" };
const INK = "#35436e";

export function screen(g, w, h, x, y, z) {
  const s = panel(w, h, off, { px: 190, alpha: false });
  s.position.set(x, y, z);
  g.add(s);
  g.userData.screen = s;
  g.userData.show = (draw) => s.redraw(draw || off);
  return s;
}
const shadow = (g, w, d = w * 0.6) => { const s = blob(w, d, 0.28); s.position.y = 0.015; g.add(s); return s; };
/* cụm camera ở mặt lưng (chỉ thấy khi úp máy) */
const lens = (b, x, y, z, r) => {
  b.cyl(x, y, z, r, r, 0.04, "#eef2fb", { rx: Math.PI / 2, seg: 20 });
  b.cyl(x, y, z - 0.02, r * 0.62, r * 0.62, 0.02, "#20143a", { rx: Math.PI / 2, seg: 20 });
};

export function monitor(c = CASE.grey) {
  const g = group(shape((b) => {
    b.box(0, 0.05, 0, 0.7, 0.1, 0.45, c, { r: 0.04 });
    b.box(0, 0.24, -0.06, 0.17, 0.34, 0.1, c);
    b.box(0, 0.88, 0, 1.6, 1.08, 0.14, c, { r: 0.07 });
    b.box(0, 0.88, 0.07, 1.45, 0.93, 0.02, INK, { r: 0.008 });
  }));
  screen(g, 1.38, 0.86, 0, 0.88, 0.085);
  shadow(g, 1.1, 0.6);
  return g;
}
export function tower(c = CASE.grey) {
  const g = group(shape((b) => {
    b.box(0, 0.65, 0, 0.62, 1.3, 0.8, c, { r: 0.09 });
    b.box(0, 1.02, 0.41, 0.46, 0.09, 0.02, INK);
    b.box(0, 0.86, 0.41, 0.46, 0.09, 0.02, INK);
    b.cyl(0, 0.52, 0.41, 0.23, 0.23, 0.07, "#fff", { rx: Math.PI / 2, seg: 28 });
    for (let i = 0; i < 2; i++) b.box(0, 0.19 - i * 0.09, 0.41, 0.4, 0.03, 0.02, INK);
  }));
  /* nút nguồn: biểu tượng xanh lá khi máy bật */
  const key = panel(0.38, 0.38, (c, W, H) => powerIcon(c, W, H, "#7a83a8"), { px: 190 });
  key.position.set(0, 0.52, 0.452);
  g.add(key);
  g.userData.power = (on) => key.redraw((c, W, H) => powerIcon(c, W, H, on ? "#12a84e" : "#7a83a8"));
  shadow(g, 0.8, 0.9);
  return g;
}
export function keyboard(c = CASE.grey) {
  const g = group(shape((b) => {
    b.box(0, 0.08, 0, 1.6, 0.13, 0.62, c, { r: 0.05 });
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) b.box(-0.66 + k * 0.165, 0.17, -0.2 + r * 0.155, 0.125, 0.07, 0.115, r === 0 && k === 8 ? "#ff9f2e" : "#ffffff", { r: 0.02 });
    b.box(0, 0.165, 0.26, 0.7, 0.06, 0.09, "#ffffff", { r: 0.02 });
  }));
  shadow(g, 1.6, 0.7);
  return g;
}
export function mouse(c = CASE.grey) {
  /* xoay chéo để thấy rõ thân dài, hai nút và dây */
  const turn = group(corded(c));
  turn.rotation.y = -0.6;
  turn.scale.setScalar(0.92);
  const g = group(turn);
  shadow(g, 0.6, 0.95);
  return g;
}
export function desktop(c = CASE.grey) {
  const m = monitor(c), t = tower(c), k = keyboard(c), ms = mouse(c);
  at(m, -0.28, 0, -0.3); at(t, 0.92, 0, -0.35); at(k, -0.35, 0, 0.45); at(ms, 0.7, 0, 0.45);
  t.scale.setScalar(0.82); k.scale.setScalar(0.72); ms.scale.setScalar(0.72); m.scale.setScalar(0.92);
  const g = group(m, t, k, ms);
  g.userData = { screen: m.userData.screen, show: m.userData.show, power: t.userData.power };
  return g;
}
export function laptop(c = CASE.grey) {
  const lid = group(shape((b) => {
    b.box(0, 0.55, 0, 1.55, 1.08, 0.09, c, { r: 0.04 });
    b.box(0, 0.55, 0.045, 1.42, 0.95, 0.02, INK, { r: 0.008 });
    /* logo ở lưng nắp */
    b.cyl(0, 0.55, -0.048, 0.14, 0.14, 0.012, "#ffffff", { rx: Math.PI / 2, seg: 28 });
  }));
  screen(lid, 1.34, 0.87, 0, 0.55, 0.06);
  at(lid, 0, 0.1, -0.5);
  lid.rotation.x = -0.14;
  const g = group(shape((b) => {
    b.box(0, 0.07, 0, 1.55, 0.11, 1.05, c, { r: 0.045 });
    for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) b.box(-0.56 + k * 0.16, 0.13, -0.24 + r * 0.16, 0.12, 0.03, 0.11, "#fff", { r: 0.012 });
    b.box(0, 0.128, 0.3, 0.44, 0.012, 0.26, "#aab8d8", { r: 0.004 });
  }), lid);
  g.userData = { screen: lid.userData.screen, show: lid.userData.show };
  shadow(g, 1.6, 1.1);
  return g;
}
export function tablet(c = CASE.yellow) {
  const g = group(shape((b) => {
    b.box(0, 0.74, 0, 1.08, 1.44, 0.11, c, { r: 0.05 });
    b.box(0, 0.74, 0.056, 0.95, 1.3, 0.012, INK, { r: 0.004 });
    b.ball(0, 0.035, 0.065, 0.028, "#fff");
    lens(b, -0.32, 1.22, -0.07, 0.11);
    b.cyl(0, 0.74, -0.06, 0.13, 0.13, 0.012, "#ffffff", { rx: Math.PI / 2, seg: 28 });
  }));
  /* chân chống và bóng đổ: chỉ khi máy dựng đứng */
  const stand = shape((b) => b.box(0, 0.3, -0.26, 0.4, 0.08, 0.5, c, { rx: 0.9, r: 0.03 }));
  g.add(stand);
  screen(g, 0.9, 1.2, 0, 0.75, 0.066);
  const sh = shadow(g, 1.1, 0.6);
  g.userData.upright = (on) => (stand.visible = sh.visible = on);
  return g;
}
export function phone(c = CASE.red) {
  const g = group(shape((b) => {
    b.box(0, 0.63, 0, 0.68, 1.26, 0.13, c, { r: 0.06 });
    b.box(0, 0.63, 0.062, 0.58, 1.14, 0.014, INK, { r: 0.004 });
    lens(b, -0.18, 1.08, -0.08, 0.09);
    lens(b, -0.18, 0.86, -0.08, 0.09);
  }));
  screen(g, 0.54, 0.98, 0, 0.62, 0.074);
  g.add(at(shape((b) => b.box(0, 0, 0, 0.2, 0.045, 0.012, INK, { r: 0.004 })), 0, 1.16, 0.078));
  const sh = shadow(g, 0.75, 0.45);
  g.userData.upright = (on) => (sh.visible = on);
  return g;
}
export function speaker(c = CASE.purple) {
  const g = group(shape((b) => {
    b.box(0, 0.55, 0, 0.66, 1.1, 0.55, c, { r: 0.12 });
    for (const [y, r] of [[0.36, 0.24], [0.83, 0.13]]) {
      b.cyl(0, y, 0.28, r, r, 0.04, INK, { rx: Math.PI / 2, seg: 24 });
      b.ball(0, y, 0.29, r * 0.45, "#fff", { kz: 0.4 });
    }
  }));
  shadow(g, 0.8, 0.6);
  return g;
}
export function printer(c = CASE.grey) {
  const g = group(shape((b) => {
    b.box(0, 0.34, 0, 1.3, 0.62, 0.8, c, { r: 0.12 });
    b.box(0, 0.68, -0.2, 0.86, 0.3, 0.1, "#fff", { rx: -0.3, r: 0.02 });
    b.box(0, 0.28, 0.41, 0.9, 0.1, 0.02, INK);
    b.ball(0.5, 0.5, 0.4, 0.05, "#27e06a", { glow: 1 });
  }));
  const sheet = panel(0.72, 0.62, null, { px: 190, alpha: false });
  sheet.visible = false;
  sheet.position.set(0, 0.27, 0.43);
  g.add(sheet);
  g.userData.sheet = sheet;
  shadow(g, 1.4, 0.9);
  return g;
}
