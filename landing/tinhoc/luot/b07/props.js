/* Đồ vật 3D của bài 7: bốn linh kiện, nút nguồn, chú mèo, thẻ ứng dụng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, fit, round } from "../core/kit-nha-may.js";

const group = (mat, fn) => { const g = new THREE.Group(); g.add(built(mat, fn)); return g; };
function tag(g, text, y = -0.56) {
  const p = panel(0.92, 0.34, (c, W, H) => { round(c, 0, 0, W, H, H / 2, "#1d2a55"); fit(c, text, W / 2, H / 2 + 2, W * 0.86, H * 0.76, "#fff"); });
  p.position.set(0, y, 0.3);
  g.add(p);
  return g;
}

export const PART = {
  pin: (mat) => tag(group(mat, (b) => {
    b.box(0, 0, 0, 0.55, 0.72, 0.26, "#3fbf73", { r: 0.1, glow: 0.2 });
    b.box(0, 0.43, 0, 0.22, 0.12, 0.18, "#dfe8f0", { r: 0.03 });
    b.box(0, 0.02, 0.15, 0.26, 0.08, 0.04, "#fff", { r: 0.02, glow: 0.6 });
    b.box(0, 0.02, 0.15, 0.08, 0.26, 0.04, "#fff", { r: 0.02, glow: 0.6 });
  }), "Pin"),
  cam: (mat) => tag(group(mat, (b) => {
    b.box(0, 0, 0, 0.7, 0.62, 0.22, "#3a3560", { r: 0.14 });
    b.torus(0, 0, 0.14, 0.2, 0.06, "#cfd6ff");
    b.ball(0, 0, 0.14, 0.15, "#1b1440", { kz: 0.6 });
    b.ball(0.05, 0.06, 0.24, 0.05, "#9ff3ff", { glow: 1 });
  }), "Camera"),
  loa: (mat) => tag(group(mat, (b) => {
    b.cyl(0, 0, 0, 0.36, 0.36, 0.24, "#ff7a9c", { rx: Math.PI / 2, seg: 24 });
    b.torus(0, 0, 0.13, 0.22, 0.05, "#fff0f4");
    b.ball(0, 0, 0.13, 0.11, "#4a2040", { kz: 0.5 });
  }), "Loa"),
  sim: (mat) => tag(group(mat, (b) => {
    b.box(0, 0, 0, 0.52, 0.68, 0.12, "#eef2ff", { r: 0.07, glow: 0.3 });
    b.box(0, -0.06, 0.08, 0.32, 0.36, 0.05, "#ffc83d", { r: 0.05, glow: 0.3 });
    for (const y of [-0.15, 0.03]) b.box(0, y, 0.11, 0.3, 0.03, 0.02, "#9a6a00", { r: 0 });
  }), "SIM"),
};

export function power(mat) {
  const g = group(mat, (b) => b.cyl(0, 0, -0.08, 0.55, 0.6, 0.2, "#4a4478", { rx: Math.PI / 2, seg: 28 }));
  const cap = group(mat, (b) => {
    b.cyl(0, 0, 0.08, 0.42, 0.42, 0.18, "#ff6f61", { rx: Math.PI / 2, seg: 28, glow: 0.2 });
    b.torus(0, -0.01, 0.2, 0.17, 0.035, "#fff", {});
    b.box(0, 0.15, 0.21, 0.07, 0.22, 0.04, "#fff", { r: 0.02, glow: 0.8 });
  });
  g.add(cap);
  g.userData.cap = cap;
  return tag(g, "Nguồn", -0.78);
}

export function cat(mat) {
  const g = group(mat, (b) => {
    const fur = "#f2a54a";
    b.ball(0, 0.02, 0, 0.42, fur, { ky: 0.9, glow: 0.15 });
    b.ball(0, 0.55, 0.12, 0.33, fur, { glow: 0.2 });
    for (const s of [-1, 1]) {
      b.cone(s * 0.2, 0.86, 0.12, 0.13, 0.26, fur, { rz: -s * 0.25 });
      b.ball(s * 0.12, 0.6, 0.42, 0.055, "#24304f");
      b.ball(s * 0.18, -0.3, 0.28, 0.13, "#fff1da", { ky: 0.6 });
    }
    b.ball(0, 0.48, 0.44, 0.045, "#e2557a");
    b.cyl(0.45, 0.1, -0.1, 0.07, 0.09, 0.62, fur, { rz: -0.6 });
  });
  return g;
}

/* thẻ ứng dụng cầm được */
export function tile() {
  const p = panel(1.0, 1.0, null, { px: 190 });
  const g = new THREE.Group();
  g.add(p);
  g.userData.face = p;
  return g;
}
