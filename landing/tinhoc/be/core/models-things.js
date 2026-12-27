/* Đồ vật quanh nhà: gấu bông, đồng hồ, robot hút bụi, máy giặt, bóng, khối gỗ, khăn, phích cắm, bà/tranh/phim, hộp quà, bàn, kệ. */
import { THREE, shape, group, at, panel, blob } from "./world.js";
import { screen } from "./models-pc.js";
import { heart, star } from "./draw2d.js";

const INK = "#35436e";
const shadow = (g, w, d = w * 0.7) => { const s = blob(w, d, 0.28); s.position.y = 0.015; g.add(s); return g; };

export function teddy(c = "#c98a4e") {
  const g = group(shape((b) => {
    b.ball(0, 0.45, 0, 0.4, c, { ky: 1.1 });
    b.ball(0, 1.12, 0.02, 0.38, c);
    for (const x of [-0.3, 0.3]) { b.ball(x, 1.45, 0, 0.15, c); b.ball(x, 1.45, 0.09, 0.08, "#f3c9a0"); b.ball(x * 1.5, 0.55, 0.12, 0.15, c, { ky: 1.5, rz: x });
      b.ball(x, 0.13, 0.28, 0.18, c, { kz: 1.2 }); }
    b.ball(0, 1.02, 0.33, 0.17, "#f3c9a0", { ky: 0.8, kz: 0.7 });
    b.ball(0, 1.07, 0.46, 0.055, "#3a2016");
    for (const x of [-0.14, 0.14]) b.ball(x, 1.21, 0.35, 0.05, "#20143a");
    b.ball(0, 0.42, 0.3, 0.24, "#f3c9a0", { kz: 0.5 });
    b.box(0, 0.8, 0.34, 0.42, 0.13, 0.08, "#ff5d73", { r: 0.04 });
  }));
  return shadow(g, 1);
}
export function watch() {
  const g = group(shape((b) => {
    for (const s of [-1, 1]) {
      b.box(0, 0.62 + s * 0.52, 0.2, 0.46, 0.42, 0.12, "#ff7a85", { rx: -s * 0.22, r: 0.05 });
      for (let i = 0; i < 2; i++) b.ball(0, 0.62 + s * (0.55 + i * 0.13), 0.3 - i * 0.03, 0.035, "#a83a4c", { kz: 0.4 });
    }
    b.box(0, 0.62, 0.26, 0.82, 0.76, 0.24, "#44507e", { r: 0.11 });
    b.cyl(0.46, 0.7, 0.26, 0.07, 0.07, 0.12, "#cfd9ee", { rz: Math.PI / 2 });
  }));
  screen(g, 0.64, 0.58, 0, 0.62, 0.386);
  return shadow(g, 0.9, 0.5);
}
export function vacuum() {
  const top = group(shape((b) => {
    b.cyl(0, 0.2, 0, 0.66, 0.7, 0.28, "#e9eefb", { seg: 30 });
    b.cyl(0, 0.36, 0, 0.3, 0.34, 0.06, "#62b4ff", { seg: 26 });
    b.torus(0, 0.2, 0, 0.69, 0.05, "#44507e", { rx: Math.PI / 2, seg: 30 });
    for (const x of [-0.19, 0.19]) b.ball(x, 0.25, 0.65, 0.075, "#20143a", { kz: 0.5 });
  }));
  const brushes = [-0.45, 0.45].map((x) => at(shape((b) => { for (let i = 0; i < 3; i++) b.box(0, 0, 0, 0.34, 0.03, 0.04, "#8fa5d4", { ry: (i * Math.PI) / 3, r: 0.008 }); }), x, 0.05, 0.56));
  const g = group(top, ...brushes);
  g.userData.brushes = brushes;
  return shadow(g, 1.4, 1.4);
}
export function washer() {
  const g = group(shape((b) => {
    b.box(0, 0.75, 0, 1.15, 1.5, 0.85, "#f1f5ff", { r: 0.11 });
    b.box(0, 1.33, 0.43, 0.98, 0.2, 0.02, "#b9c8ea");
    b.cyl(-0.3, 1.33, 0.45, 0.07, 0.07, 0.06, "#ff9f2e", { rx: Math.PI / 2 });
    b.cyl(0, 0.63, 0.43, 0.43, 0.43, 0.05, INK, { rx: Math.PI / 2, seg: 30 });
    b.torus(0, 0.63, 0.47, 0.43, 0.075, "#8fa5d4", { seg: 30 });
  }));
  const drum = at(shape((b) => {
    b.cyl(0, 0, 0, 0.35, 0.35, 0.02, "#7fd0ff", { rx: Math.PI / 2, seg: 26 });
    [["#ff5d73", 0.14, 0.1], ["#ffc53d", -0.16, -0.02], ["#3ec46d", 0.03, -0.17]].forEach(([c, x, y]) => b.ball(x, y, 0.03, 0.13, c, { kz: 0.3 }));
  }), 0, 0.63, 0.47);
  g.add(drum);
  g.userData.drum = drum;
  const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), new THREE.MeshBasicMaterial({ color: "#8a93b5" }));
  lamp.position.set(0.34, 1.33, 0.45);
  g.add(lamp);
  g.userData.lamp = lamp;
  return shadow(g, 1.3, 1);
}
export function ball() {
  const g = group(shape((b) => {
    b.ball(0, 0.42, 0, 0.42, "#ff5d73", { seg: 26, seg2: 18 });
    b.torus(0, 0.42, 0, 0.415, 0.045, "#fff", { rx: Math.PI / 2, seg: 30 });
    b.torus(0, 0.42, 0, 0.415, 0.045, "#ffc53d", { ry: 0.6, seg: 30 });
  }));
  return shadow(g, 0.8);
}
export function block() {
  const g = group(shape((b) => b.box(0, 0.4, 0, 0.8, 0.8, 0.8, "#e0a45c", { r: 0.09 })));
  const face = panel(0.56, 0.56, (c, W, H) => star(c, W / 2, H / 2, W * 0.46, "#fff6dc"), { px: 150 });
  face.position.set(0, 0.4, 0.405);
  g.add(face);
  return shadow(g, 1);
}
/* khăn caro che màn */
export function cloth() {
  const p = panel(0.9, 0.75, (g, W, H) => {
    const n = 5;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? "#ff8f9f" : "#fff1f3"; g.fillRect((i * W) / n, (j * H) / n, W / n + 1, H / n + 1); }
  }, { px: 150, alpha: false });
  p.position.y = 0.4;
  return group(p);
}
/* khung ảnh bà, bảng màu vẽ, bảng clap phim */
export function photo(draw) {
  const g = group(shape((b) => b.box(0, 0.5, 0, 0.9, 1, 0.1, "#c98a4e", { r: 0.04 })));
  const p = panel(0.74, 0.84, draw, { px: 180, alpha: false });
  p.position.set(0, 0.5, 0.056);
  g.add(p);
  return shadow(g, 0.9, 0.4);
}
export function palette() {
  const g = group(shape((b) => {
    b.cyl(0, 0.5, 0, 0.55, 0.55, 0.1, "#eab676", { rx: Math.PI / 2, seg: 30 });
    ["#ff5d73", "#ffc53d", "#3ec46d", "#4cb2fa"].forEach((c, i) => { const a = 0.35 + i * 0.8; b.ball(Math.cos(a) * 0.32, 0.5 + Math.sin(a) * 0.32, 0.07, 0.11, c, { kz: 0.5 }); });
    b.ball(0, 0.3, 0.06, 0.09, "#8a5a30", { kz: 0.3 });
    b.cyl(0.36, 0.45, 0.16, 0.04, 0.04, 0.95, "#7a4a2a", { rz: -0.7 });
    b.cone(0.69, 0.85, 0.16, 0.08, 0.22, "#ff5d73", { rz: -0.7 });
  }));
  return shadow(g, 1.1, 0.4);
}
export function clapper() {
  const g = group(shape((b) => {
    b.box(0, 0.36, 0, 1, 0.68, 0.14, INK, { r: 0.03 });
    b.box(0, 0.8, 0, 1.02, 0.17, 0.15, "#fff", { rz: 0.16, r: 0.02 });
    for (let i = -2; i <= 2; i++) b.box(i * 0.21, 0.8 + i * 0.033, 0.005, 0.09, 0.18, 0.155, INK, { rz: -0.35, r: 0.01 });
    b.cone(0.04, 0.36, 0.09, 0.19, 0.3, "#ffc53d", { rz: -Math.PI / 2, kz: 0.2, seg: 3 });
  }));
  return shadow(g, 1.1, 0.4);
}
export function gift(c = "#a98bff", ribbon = "#ffe27a", open = false) {
  const g = group(shape((b) => {
    b.box(0, 0.32, 0, 0.8, 0.64, 0.66, c, { r: 0.07 });
    b.box(0, 0.32, 0, 0.16, 0.66, 0.68, ribbon, { r: 0.02 });
    if (!open) {
      b.box(0, 0.69, 0, 0.9, 0.17, 0.76, c, { r: 0.05 });
      b.box(0, 0.7, 0, 0.17, 0.19, 0.78, ribbon, { r: 0.02 });
      for (const s of [-1, 1]) b.torus(s * 0.15, 0.86, 0, 0.13, 0.05, ribbon, { rz: s * 0.5 });
    } else {
      b.box(0, 0.645, 0, 0.68, 0.02, 0.54, "#5a2a55", { r: 0.008 });
      for (const [x, y] of [[-0.55, 0.95], [0.58, 0.8], [-0.46, 0.4]]) {
        b.box(x, y, 0.2, 0.045, 0.2, 0.045, "#ffe27a", { glow: 1, r: 0.012 });
        b.box(x, y, 0.2, 0.2, 0.045, 0.045, "#ffe27a", { glow: 1, r: 0.012 });
      }
    }
  }));
  return shadow(g, 1);
}
/* h mặc định: chân chạm sàn phòng (core/phong.js) */
export function table(w, d, h = 0.57, c = "#f2c48c") {
  return group(shape((b) => {
    b.box(0, -0.09, 0, w, 0.18, d, c, { r: 0.07 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(x * (w / 2 - 0.18), -0.18 - h / 2, z * (d / 2 - 0.18), 0.16, h, 0.16, "#c88a52", { r: 0.04 });
  }));
}
export function sticker(kind) {
  const draw = {
    star: (g, W) => star(g, W / 2, W / 2, W * 0.47),
    heart: (g, W) => heart(g, W / 2, W * 0.5, W * 0.38),
    flower: (g, W) => {
      g.fillStyle = "#ff8fd0";
      for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; g.beginPath(); g.arc(W / 2 + Math.cos(a) * W * 0.27, W / 2 + Math.sin(a) * W * 0.27, W * 0.19, 0, 7); g.fill(); }
      g.fillStyle = "#ffdd4a"; g.beginPath(); g.arc(W / 2, W / 2, W * 0.18, 0, 7); g.fill();
    },
    sun: (g, W) => { star(g, W / 2, W / 2, W * 0.49, "#ff9f2e"); g.fillStyle = "#ffdd4a"; g.beginPath(); g.arc(W / 2, W / 2, W * 0.28, 0, 7); g.fill(); },
  }[kind];
  return group(panel(0.6, 0.6, draw, { px: 150 }));
}
