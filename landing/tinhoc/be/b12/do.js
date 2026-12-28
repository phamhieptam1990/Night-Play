/* Đồ của bài 12: quả táo, quả chuối, giỏ, máy phân loại, chuông, ông trăng. */
import { THREE, shape, group } from "../core/world.js";

export const apple = () => group(shape((b) => {
  b.ball(0, 0, 0, 0.2, "#ff4d5e", { ky: 0.95, seg: 20, seg2: 14 });
  b.cyl(0, 0.22, 0, 0.022, 0.022, 0.12, "#7a4a2a", { seg: 8 });
  b.ball(0.09, 0.23, 0, 0.085, "#3ec46d", { ky: 0.4, rz: 0.5 });
}));
export const banana = () => group(shape((b) => {
  b.torus(0, 0.2, 0, 0.27, 0.085, "#ffd21f", { arc: 2.1, rz: -Math.PI / 2 - 1.05, seg: 24 });
  for (const s of [-1, 1]) b.ball(s * 0.235, 0.065, 0, 0.055, "#8a5a2a");
  b.cyl(0.28, 0.1, 0, 0.028, 0.028, 0.09, "#8a5a2a", { rz: -0.9, seg: 8 });
}));
/* giỏ mây, gốc ở đáy trong; legs = độ cao chân đỡ xuống đất */
export function basket(legs) {
  return group(shape((b) => {
    b.cyl(0, 0.14, 0, 0.52, 0.4, 0.3, "#d99a4e", { seg: 24, kz: 0.7 });
    b.torus(0, 0.29, 0, 0.52, 0.045, "#b9773a", { rx: Math.PI / 2, ky: 0.7, seg: 32 });
    b.torus(0, 0.14, 0, 0.47, 0.025, "#f0b968", { rx: Math.PI / 2, ky: 0.7, seg: 32 });
    b.cyl(0, -legs / 2, -0.1, 0.07, 0.09, legs, "#c88a52", { seg: 10 });
  }));
}
/* thân máy ở giữa, hai máng trượt xuống giỏ; point(-1 | 1) gạt cần */
export function sorter(ctx, y, bx, by) {
  const ang = Math.atan2(y - by - 0.45, bx - 0.35), len = Math.hypot(bx - 0.35, y - by - 0.45);
  ctx.add(shape((b) => {
    for (const s of [-1, 1]) b.box(s * (0.2 + (bx - 0.35) / 2), y - 0.12 - (y - by - 0.45) / 2, 0.05, len, 0.09, 0.42, "#8fa5d4", { rz: -s * ang, r: 0.03 });
    b.box(0, y - 0.22, 0, 0.82, 0.62, 0.6, "#7b56e8", { r: 0.14 });
    for (const s of [-1, 1]) b.ball(s * 0.2, y - 0.16, 0.31, 0.085, "#ffffff", { glow: 0.5, kz: 0.5 });
    for (const s of [-1, 1]) b.ball(s * 0.2, y - 0.16, 0.36, 0.038, "#20143a");
    b.cyl(0, (y - 0.5 + G0) / 2, -0.1, 0.11, 0.13, y - 0.5 - G0, "#c88a52", { seg: 12 });
  }));
  /* tấm gạt nằm ngang trên nóc máy, nghiêng như bập bênh về phía giỏ */
  const lever = ctx.add(group(shape((b) => {
    b.box(0, 0, 0, 0.96, 0.09, 0.56, "#ff9f43", { r: 0.035, glow: 0.2 });
    for (const x of [-0.46, 0.46]) b.box(x, 0.07, 0, 0.07, 0.13, 0.56, "#ffc53d", { r: 0.03, glow: 0.3 });
  })), 0, y + 0.17, 0.12);
  return { top: y + 0.42, point: (s) => ctx.tween(180, (k) => (lever.rotation.z = -s * 0.42 * k)) };
}
const G0 = -0.73;
export const bell = () => group(shape((b) => {
  b.add(new THREE.SphereGeometry(0.36, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0, 0, 0, "#ffc53d", { ky: 1.15, glow: 0.25 });
  b.cyl(0, -0.02, 0, 0.36, 0.47, 0.14, "#ffc53d", { seg: 24, glow: 0.25 });
  b.torus(0, -0.09, 0, 0.45, 0.045, "#e59c00", { rx: Math.PI / 2, seg: 32 });
  b.ball(0, -0.18, 0, 0.11, "#b97700");
  b.torus(0, 0.46, 0, 0.1, 0.035, "#e59c00");
}));
/* trăng khuyết: hai cung tròn khép lại thành hình lưỡi liềm, có hai đầu nhọn */
function crescent(R = 0.45, r = 0.37, dx = 0.22, dy = 0.14) {
  const d = Math.hypot(dx, dy), a = (R * R - r * r + d * d) / (2 * d), h = Math.sqrt(R * R - a * a);
  const base = Math.atan2(dy, dx), half = Math.atan2(h, a), s = new THREE.Shape();
  const p = (k) => [R * Math.cos(base + k * half), R * Math.sin(base + k * half)];
  const q = (k) => { const [x, y] = p(k); return Math.atan2(y - dy, x - dx); };
  s.absarc(0, 0, R, base + half, base - half + Math.PI * 2, false);
  s.absarc(dx, dy, r, q(-1), q(1), true);
  return new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2, curveSegments: 28 });
}
export const moon = () => group(shape((b) => {
  b.add(crescent(), 0, 0, -0.07, "#ffd93b", { glow: 0.55 });
  b.ball(-0.29, 0.04, 0.13, 0.035, "#35436e");
  b.torus(-0.25, -0.1, 0.12, 0.05, 0.015, "#35436e", { arc: Math.PI, rz: Math.PI });
  for (const [x, y, k] of [[0.34, 0.2, 0.07], [0.46, -0.12, 0.045]]) b.ball(x, y, 0, k, "#ffd93b", { glow: 1 });
}));
