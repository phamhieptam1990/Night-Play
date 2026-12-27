/* Đồ của bài 9, gốc ở đáy, mặt quay ra +z: bàn chải, tuýp kem, lát bánh, trứng, rau, tất, ủng, áo mưa, mũ. */
import { shape, group } from "../core/world.js";

const INK = "#35436e";
export const brush = () => group(shape((b) => {
  b.box(0, 0.45, 0, 0.14, 0.9, 0.1, "#4cb2fa", { r: 0.05 });
  b.box(0, 1.0, 0, 0.19, 0.34, 0.1, "#2f8fe0", { r: 0.045 });
  for (let i = 0; i < 5; i++) b.box(0, 0.88 + i * 0.06, 0.11, 0.15, 0.045, 0.14, "#ffffff", { r: 0.012 });
}));
/* kem: một cuộn trắng có sọc đỏ */
export const paste = () => group(shape((b) => {
  b.ball(-0.08, 0, 0, 0.08, "#ffffff", { glow: 0.3 });
  b.ball(0.02, 0.03, 0, 0.095, "#ff6f7f");
  b.ball(0.11, 0.07, 0, 0.075, "#ffffff", { glow: 0.3 });
}));
export const tube = () => group(shape((b) => {
  b.cyl(0, 0.16, 0, 0.11, 0.11, 0.2, "#ffffff", { seg: 18 });
  b.cyl(0, 0.62, 0, 0.3, 0.12, 0.72, "#ff5d73", { seg: 22, kz: 0.55 });
  b.box(0, 1.01, 0, 0.62, 0.1, 0.07, "#e0405a", { r: 0.02 });
  b.cyl(0, 0.04, 0, 0.13, 0.13, 0.08, INK, { seg: 16 });
  b.ball(0, 0.66, 0.15, 0.11, "#ffffff", { kz: 0.25 });
}));
export const FILL = {
  banh: () => group(shape((b) => {
    b.cyl(0, 0.11, 0, 0.62, 0.62, 0.2, "#d99a4e", { seg: 30, kz: 0.72 });
    b.cyl(0, 0.15, 0, 0.55, 0.57, 0.16, "#ffd892", { seg: 30, kz: 0.72 });
  })),
  trung: () => group(shape((b) => {
    b.cyl(0, 0.04, 0, 0.58, 0.6, 0.08, "#ffffff", { seg: 22, kz: 0.72, glow: 0.3 });
    b.ball(0.06, 0.09, 0, 0.21, "#ffbf1f", { ky: 0.6, glow: 0.2 });
  })),
  rau: () => group(shape((b) => {
    b.cyl(0, 0.04, 0, 0.55, 0.55, 0.07, "#59c85f", { seg: 18, kz: 0.72 });
    for (let i = 0; i < 9; i++) b.ball(Math.cos(i * 0.7) * 0.55, 0.06, Math.sin(i * 0.7) * 0.4, 0.14, i % 2 ? "#59c85f" : "#7fdc6c", { ky: 0.45 });
  })),
};
export const plate = () => group(shape((b) => {
  b.cyl(0, 0.04, 0, 0.86, 0.66, 0.08, "#ffffff", { seg: 40, kz: 0.75 });
  b.torus(0, 0.085, 0, 0.82, 0.03, "#4cb2fa", { rx: Math.PI / 2, ky: 0.75, seg: 44 });
}));
const sock = (b, x, c) => {
  b.cyl(x, 0.42, 0, 0.13, 0.12, 0.5, c, { seg: 16 });
  b.cyl(x, 0.66, 0, 0.14, 0.14, 0.09, "#ffffff", { seg: 16 });
  b.ball(x + 0.02, 0.15, 0.1, 0.15, c, { ky: 0.75, kz: 1.45 });
};
export const socks = () => group(shape((b) => { sock(b, -0.19, "#ff6f91"); sock(b, 0.19, "#ff6f91"); }));
const boot = (b, x) => {
  b.cyl(x, 0.45, 0, 0.19, 0.17, 0.5, "#ffc400", { seg: 18 });
  b.cyl(x, 0.71, 0, 0.215, 0.215, 0.07, "#e59c00", { seg: 18 });
  b.ball(x, 0.19, 0.13, 0.21, "#ffc400", { ky: 0.85, kz: 1.55 });
  b.box(x, 0.04, 0.11, 0.4, 0.08, 0.62, INK, { r: 0.03 });
};
export const boots = () => group(shape((b) => { boot(b, -0.23); boot(b, 0.23); }));
export const coat = () => group(shape((b) => {
  b.cyl(0, 0.52, 0, 0.26, 0.55, 0.9, "#3ec46d", { seg: 24, kz: 0.6 });
  for (const s of [-1, 1]) b.cyl(s * 0.42, 0.66, 0, 0.1, 0.13, 0.6, "#3ec46d", { rz: s * 0.55, seg: 12 });
  b.torus(0, 0.98, 0, 0.17, 0.07, "#2a9d54", { rx: 1.1 });
  for (let i = 0; i < 3; i++) b.ball(0, 0.75 - i * 0.2, 0.25 + i * 0.05, 0.05, "#ffe27a", { glow: 0.3 });
}));
export const hat = () => group(shape((b) => {
  b.ball(0, 0.2, 0, 0.42, "#ff5d5d", { ky: 0.78 });
  b.cyl(0, 0.17, 0, 0.58, 0.62, 0.09, "#e04545", { seg: 30 });
  b.ball(0, 0.55, 0, 0.09, "#ffffff");
}));
