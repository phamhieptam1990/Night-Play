/* Ga tàu dữ liệu: trời, đồi, cây, nhà ga, đường ray, đầu máy, cột tín hiệu (dùng chung b22-b25). */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "./geo.js";

export const mesh = (mat, build) => { const b = new Builder(); build(b); return b.mesh(mat); };
export const flat = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });

/* cảnh nền: bãi cỏ rộng, đồi hai lớp, mây, cây, nhà ga; không nằm trong khung đo nên tràn mép màn là đúng ý */
export function scenery(parent, mat) {
  let s = 4177;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const g = mesh(mat, (b) => {
    b.box(0, -0.55, -0.6, 40, 0.5, 6.4, "#8ad06a", { r: 0.2 });
    b.box(0, -0.9, -0.6, 40, 0.3, 6.6, "#c9905c", { r: 0.1 });
    for (let i = 0; i < 9; i++) {
      b.ball(-16 + i * 4 + rnd() * 2, -1.2, -7 - rnd() * 2, 2.4 + rnd(), i % 2 ? "#7fc98a" : "#96d67c", { ky: 0.75, seg: 18, seg2: 10, glow: 0.25 });
    }
    for (let i = 0; i < 16; i++) {
      const x = -13 + i * 1.75 + rnd(), z = -3 - rnd() * 0.5, k = 0.8 + rnd() * 0.5;
      if (Math.abs(x + 4.4) < 1.6) continue;
      b.cyl(x, -0.05, z, 0.07, 0.1, 0.55, "#b9783f", { seg: 6 });
      b.ball(x, 0.45 * k, z, 0.42 * k, i % 3 ? "#3fae5a" : "#5cc46a", { seg: 10, seg2: 8, glow: 0.15 });
      b.ball(x + 0.22, 0.28 * k, z + 0.12, 0.27 * k, "#4fbb62", { seg: 8, seg2: 6, glow: 0.15 });
    }
    /* nhà ga mái đỏ ở góc sau */
    b.box(-4.4, 0.32, -3.1, 2.3, 1.2, 0.8, "#fff1d2", { r: 0.06, glow: 0.2 });
    b.box(-4.4, 1.02, -3.1, 2.7, 0.24, 1.15, "#e8545f", { r: 0.08, glow: 0.2 });
    for (const dx of [-0.7, 0, 0.7]) b.box(-4.4 + dx, 0.38, -2.68, 0.4, 0.5, 0.04, "#4aa8d8", { r: 0.05, glow: 0.5 });
    for (let i = 0; i < 46; i++) {
      const x = -9 + rnd() * 18, z = 1.1 + rnd() * 1.2;
      b.ball(x, -0.27, z, 0.05, ["#ff5d8f", "#ffd23f", "#ffffff", "#8a5cf6"][i % 4], { glow: 0.3, seg: 6, seg2: 4 });
    }
  });
  /* mây và dãy núi xa chỉ có ban ngày: trời tối thì chữ sáng nằm trên nền sẫm */
  const clouds = mesh(mat, (b) => {
    for (let i = 0; i < 9; i++) b.ball(-14 + i * 4, -1.6, -11, 3.6, "#a9d8ee", { ky: 0.85, seg: 16, seg2: 9, glow: 0.45 });
    for (const [x, y] of [[-6, 3.9], [-0.5, 4.7], [5.4, 3.6], [10, 4.8], [-11, 4.6]]) {
      for (const [dx, r] of [[0, 0.5], [-0.5, 0.34], [0.52, 0.36]]) b.ball(x + dx, y, -7.5, r, "#ffffff", { ky: 0.6, glow: 0.9, seg: 10, seg2: 7 });
    }
  });
  /* trời tối: cảnh nền ngả xanh đêm (chữ sáng đọc được), đoàn tàu vẫn sáng */
  const night = mat.clone(), dark = matchMedia("(prefers-color-scheme: dark)");
  g.material = night;
  const sky = () => {
    clouds.visible = !dark.matches;
    night.uniforms.uAmb.value.setRGB(...(dark.matches ? [0.22, 0.4, 0.72] : [0.76, 0.76, 0.76]));
    night.uniforms.uSun.value.setRGB(...(dark.matches ? [0.1, 0.18, 0.34] : [0.48, 0.43, 0.3]));
    night.uniforms.uDim.value = dark.matches ? 0.8 : 1;
  };
  dark.addEventListener?.("change", sky);
  sky();
  parent.add(g, clouds);
  return g;
}

/* một đoạn ray từ x0 tới x1; y > 0 thì đặt trên cầu cạn có trụ */
export function track(b, x0, x1, y, z) {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  for (const dz of [-0.24, 0.24]) b.box(cx, y - 0.15, z + dz, w, 0.07, 0.07, "#5d7f92", { r: 0.02, glow: 0.15 });
  for (let x = x0 + 0.18; x < x1; x += 0.36) b.box(x, y - 0.22, z, 0.14, 0.07, 0.72, "#c7884e", { r: 0.02 });
  if (y <= 0.1) return;
  b.box(cx, y - 0.33, z, w, 0.14, 0.82, "#f2c27b", { r: 0.04, glow: 0.15 });
  for (let x = x0 + 0.3; x < x1; x += 2.3) b.box(x, (y - 0.7) / 2, z - 0.2, 0.2, y - 0.1, 0.2, "#e0a765", { r: 0.04 });
}

export function loco(mat) {
  return mesh(mat, (b) => {
    b.box(0, 0.06, 0, 0.92, 0.12, 0.66, "#2d4b63", { r: 0.04 });
    b.cyl(-0.08, 0.38, 0, 0.27, 0.27, 0.66, "#e8545f", { rz: Math.PI / 2, seg: 18, glow: 0.2 });
    b.box(0.27, 0.5, 0, 0.36, 0.76, 0.62, "#ffc53d", { r: 0.09, glow: 0.2 });
    b.box(0.27, 0.92, 0, 0.48, 0.1, 0.72, "#2d4b63", { r: 0.04 });
    b.box(0.27, 0.6, 0.32, 0.22, 0.26, 0.02, "#bdeeff", { r: 0.04, glow: 0.8 });
    b.cyl(-0.3, 0.74, 0, 0.11, 0.07, 0.28, "#2d4b63", { seg: 12 });
    b.ball(-0.45, 0.38, 0, 0.11, "#fff3b0", { glow: 1 });
    for (const x of [-0.3, 0.02, 0.3]) for (const z of [-0.3, 0.3]) b.cyl(x, -0.02, z, 0.13, 0.13, 0.08, "#233243", { rx: Math.PI / 2, seg: 14 });
  });
}

/* cột tín hiệu: set("" | "red" | "green"); đèn đỏ thì nháy */
export function signal(parent, mat) {
  const g = new THREE.Group();
  parent.add(g);
  g.add(mesh(mat, (b) => {
    b.cyl(0, 0.55, 0, 0.05, 0.07, 1.5, "#2d4b63", { seg: 8 });
    b.box(0, 1.42, 0, 0.36, 0.56, 0.22, "#233243", { r: 0.1 });
  }));
  const lamp = (y) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), flat("#5a6b7a"));
    m.position.set(0, y, 0.12);
    g.add(m);
    return m;
  };
  const red = lamp(1.55), green = lamp(1.29);
  let state = "";
  return {
    group: g,
    set(v) { state = v; red.material.color.set(v === "red" ? "#ff2d3d" : "#5a6b7a"); green.material.color.set(v === "green" ? "#28e06b" : "#5a6b7a"); },
    tick(t) { red.scale.setScalar(state === "red" ? 1.2 + 0.35 * Math.sin(t * 9) : 1); green.scale.setScalar(state === "green" ? 1.35 : 1); },
  };
}
