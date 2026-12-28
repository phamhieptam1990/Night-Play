/* Đồ cho b03-b05: nút tròn có hình, người lớn, ghế, đèn bàn, cốc, chim, bong bóng, cá, ao, ong, tổ, hoa, chậu cây. Gốc toạ độ ở đáy, mặt quay ra +z. */
import { THREE, shape, group, at, panel, blob } from "./world.js";

const INK = "#35436e";
const shadow = (g, w, d = w * 0.7) => { const s = blob(w, d, 0.28); s.position.y = 0.015; g.add(s); return g; };
export const flat = (w, h, draw, px = 180) => panel(w, h, draw, { px });

/* nút bấm tròn to, gốc ở TÂM; draw(g, W, H) vẽ hình trên mặt nút */
export function roundButton(draw, rim = "#4cb2fa", r = 0.42) {
  const g = group(shape((b) => {
    b.cyl(0, 0, 0, r, r, 0.14, rim, { rx: Math.PI / 2, seg: 30 });
    b.cyl(0, 0, 0.08, r * 0.82, r * 0.82, 0.05, "#ffffff", { rx: Math.PI / 2, seg: 30 });
  }));
  const face = flat(r * 1.4, r * 1.4, draw);
  face.position.z = 0.115;
  g.add(face);
  return g;
}
/* người lớn: hair "mom" | "dad" | "grandma" | "grandpa" | "teacher" */
export function person(shirt = "#ff7a85", hair = "mom") {
  const skin = "#ffd2ac", col = hair === "grandma" || hair === "grandpa" ? "#dfe3ee" : "#4a2f22";
  const man = hair === "dad" || hair === "grandpa", glass = hair === "grandma" || hair === "grandpa" || hair === "teacher";
  const g = group(shape((b) => {
    for (const x of [-0.17, 0.17]) b.cyl(x, 0.22, 0, 0.11, 0.12, 0.44, INK, { seg: 12 });
    b.cyl(0, 0.78, 0, 0.27, man ? 0.33 : 0.46, 0.76, shirt, { seg: 20 });
    for (const s of [-1, 1]) { b.cyl(s * 0.39, 0.83, 0, 0.085, 0.085, 0.58, shirt, { rz: s * 0.28, seg: 10 }); b.ball(s * 0.48, 0.52, 0, 0.1, skin); }
    b.ball(0, 1.5, 0, 0.36, skin, { seg: 22 });
    /* ông hói đỉnh, còn tóc hai bên và ria */
    if (hair !== "grandpa") b.ball(0, 1.62, -0.06, 0.39, col, { ky: 0.85, seg: 22 });
    else {
      b.ball(0, 1.53, -0.12, 0.34, col, { ky: 0.8 });
      for (const x of [-0.31, 0.31]) b.ball(x, 1.55, 0.02, 0.13, col);
      for (const x of [-0.08, 0.08]) b.ball(x, 1.39, 0.35, 0.075, col, { ky: 0.5, kz: 0.5 });
    }
    if (hair === "teacher") {
      b.ball(0, 1.92, -0.16, 0.18, col);
      b.box(0, 0.8, 0.45, 0.38, 0.3, 0.07, "#4cb2fa", { r: 0.03 });
      b.box(0, 0.8, 0.49, 0.04, 0.3, 0.02, "#fff", { r: 0.008 });
    }
    if (hair === "mom") for (const x of [-0.32, 0.32]) b.ball(x, 1.38, -0.04, 0.17, col, { ky: 1.5 });
    if (hair === "grandma") b.ball(0, 1.98, -0.05, 0.17, col);
    for (const x of [-0.13, 0.13]) b.ball(x, 1.5, 0.34, 0.045, "#20143a");
    for (const x of [-0.22, 0.22]) b.ball(x, 1.39, 0.29, 0.055, "#ff9bb0", { kz: 0.35 });
    if (hair !== "grandpa") b.torus(0, 1.4, 0.34, 0.09, 0.022, "#c4455f", { arc: Math.PI, rz: Math.PI });
    if (glass) for (const x of [-0.13, 0.13]) b.torus(x, 1.5, 0.37, 0.095, 0.016, "#5b4a6e");
  }));
  return shadow(g, 1);
}
export function chair(c = "#62b4ff") {
  const g = group(shape((b) => {
    b.box(0, 0.5, 0, 0.8, 0.14, 0.75, c, { r: 0.06 });
    b.box(-0.36, 1.0, 0, 0.12, 0.95, 0.72, c, { r: 0.05 });
    for (const x of [-0.32, 0.32]) for (const z of [-0.28, 0.28]) b.box(x, 0.23, z, 0.1, 0.46, 0.1, "#c88a52", { r: 0.03 });
  }));
  return shadow(g, 1);
}
/* đèn bàn: userData.light(bật) */
export function deskLamp(c = "#ffb13d") {
  const g = group(shape((b) => {
    b.cyl(0, 0.05, 0, 0.3, 0.34, 0.1, c, { seg: 24 });
    b.cyl(0, 0.52, 0, 0.045, 0.045, 0.9, INK, { seg: 8 });
    b.cone(0, 1.06, 0.02, 0.38, 0.38, c, { seg: 24 });
  }));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 10), new THREE.MeshBasicMaterial({ color: "#8a93b5" }));
  bulb.position.set(0, 0.84, 0.06);
  const halo = flat(1.7, 1.7, (x, W) => {
    const r = x.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
    r.addColorStop(0, "rgba(255,225,120,.85)"); r.addColorStop(1, "rgba(255,225,120,0)");
    x.fillStyle = r; x.fillRect(0, 0, W, W);
  }, 80);
  halo.position.set(0, 0.8, 0.2);
  halo.visible = false;
  g.add(bulb, halo);
  g.userData.light = (on) => { halo.visible = on; bulb.material.color.set(on ? "#fff2a8" : "#8a93b5"); };
  return shadow(g, 0.8);
}
export function cup(c = "#ff7a85") {
  const g = group(shape((b) => {
    b.cyl(0, 0.27, 0, 0.23, 0.19, 0.54, c, { seg: 22 });
    b.cyl(0, 0.545, 0, 0.19, 0.19, 0.02, "#8fd8ff", { seg: 22 });
    b.torus(0.25, 0.28, 0, 0.13, 0.045, c);
  }));
  return shadow(g, 0.7);
}
export function plant() {
  const g = group(shape((b) => {
    b.cyl(0, 0.2, 0, 0.27, 0.2, 0.4, "#e8765a", { seg: 18 });
    for (const [x, y, r] of [[0, 0.72, 0.27], [-0.23, 0.57, 0.19], [0.23, 0.6, 0.2], [0.06, 0.94, 0.15]]) b.ball(x, y, 0, r, "#4fbf72");
  }));
  return shadow(g, 0.7);
}
/* chim: gốc ở tâm thân; userData.wings vỗ */
export function bird(c = "#ff7a85") {
  const g = group(shape((b) => {
    b.ball(0, 0, 0, 0.24, c, { kz: 0.85 });
    b.ball(0.16, 0.2, 0.02, 0.16, c);
    b.cone(0.34, 0.19, 0.02, 0.06, 0.14, "#ff9f2e", { rz: -Math.PI / 2 });
    b.ball(0.2, 0.25, 0.16, 0.035, "#20143a");
    b.cone(-0.28, 0.03, 0, 0.1, 0.22, c, { rz: Math.PI / 2 });
  }));
  const wing = group(shape((b) => b.ball(-0.06, -0.04, 0, 0.15, "#ffffff", { ky: 0.55, kz: 0.3 })));
  at(wing, -0.02, 0.02, 0.22);
  g.add(wing);
  g.userData.wing = wing;
  return g;
}
export function bubble(r, c, inside, opacity = 0.5) {
  const g = new THREE.Group();
  const skin = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity, depthWrite: false }));
  const shine = new THREE.Mesh(new THREE.SphereGeometry(r * 0.18, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
  shine.position.set(-r * 0.4, r * 0.4, r * 0.82);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.05, 8, 36), new THREE.MeshBasicMaterial({ color: c }));
  g.add(skin, rim, shine);
  if (inside) g.add(inside);
  return g;
}
export function fish(c = "#ff9f2e") {
  const g = group(shape((b) => {
    b.ball(0, 0.26, 0, 0.3, c, { ky: 0.82, kz: 0.6 });
    b.cone(-0.36, 0.26, 0, 0.2, 0.26, c, { rz: -Math.PI / 2, kz: 0.3 });
    b.ball(0.15, 0.33, 0.17, 0.07, "#ffffff");
    b.ball(0.17, 0.33, 0.23, 0.038, "#20143a");
    b.cone(-0.02, 0.52, 0, 0.11, 0.16, "#ffd23f", { kz: 0.3 });
    b.torus(0.24, 0.2, 0.13, 0.05, 0.018, "#c4455f", { arc: Math.PI, rz: Math.PI });
  }));
  return g;
}
export function pond(rx = 1.5, rz = 0.9) {
  const k = rz / rx;
  return group(shape((b) => {
    b.cyl(0, 0.03, 0, rx + 0.16, rx + 0.22, 0.1, "#d9c3a0", { kz: k, seg: 40 });
    b.cyl(0, 0.085, 0, rx, rx, 0.02, "#57c4f2", { kz: k, seg: 40, glow: 0.2 });
    for (const [x, z, r] of [[-0.6, 0.4, 0.2], [0.7, -0.35, 0.16]]) b.cyl(x * rx, 0.105, z * rz, r, r, 0.02, "#4fbf72", { seg: 16 });
  }));
}
/* ong: gốc ở tâm thân, đầu quay sang phải */
export function bee() {
  const g = group(shape((b) => {
    b.ball(-0.04, 0, 0, 0.27, "#ffd23f", { ky: 0.85 });
    for (const x of [-0.16, 0.02]) b.torus(x, 0, 0, 0.21, 0.045, "#35264a", { ry: Math.PI / 2 });
    b.ball(0.25, 0.04, 0, 0.18, "#ffe27a");
    for (const z of [-0.07, 0.11]) b.ball(0.36, 0.08, z, 0.04, "#20143a");
    b.torus(0.33, -0.04, 0.06, 0.05, 0.015, "#c4455f", { arc: Math.PI, rz: Math.PI });
    b.cone(-0.34, 0, 0, 0.05, 0.12, "#35264a", { rz: Math.PI / 2 });
  }));
  const wings = [-0.1, 0.1].map((z) => at(group(shape((b) => b.ball(0, 0.16, 0, 0.16, "#dff4ff", { ky: 1.3, kz: 0.25, glow: 0.5 }))), -0.05, 0.14, z));
  g.add(...wings);
  g.userData.wings = wings;
  return g;
}
export function hive() {
  const g = group(shape((b) => {
    [[0.14, 0.42], [0.38, 0.52], [0.62, 0.48], [0.84, 0.34], [1.0, 0.18]].forEach(([y, r], i) => b.ball(0, y, 0, r, i % 2 ? "#e9a93c" : "#ffc34d", { ky: 0.45 }));
    b.ball(0, 0.36, 0.48, 0.15, "#5a3a1c", { kz: 0.35 });
  }));
  return g;
}
export function flower(c = "#ff8fd0") {
  return group(shape((b) => {
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; b.ball(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0, 0.14, c, { kz: 0.4 }); }
    b.ball(0, 0, 0.05, 0.12, "#ffd23f", { kz: 0.6 });
  }));
}
/* bình tưới (gốc ở giữa thân) và chùm giọt nước */
export function can() {
  return group(shape((b) => {
    b.cyl(-0.05, 0, 0, 0.2, 0.22, 0.34, "#39b6e8", { seg: 20 });
    b.cyl(0.25, 0.06, 0, 0.035, 0.065, 0.36, "#39b6e8", { rz: -0.95, seg: 10 });
    b.cyl(0.4, 0.18, 0, 0.09, 0.05, 0.07, "#2a95c4", { rz: -0.95, seg: 12 });
    b.torus(-0.07, 0.18, 0, 0.15, 0.038, "#2a95c4", { arc: Math.PI });
  }));
}
export const drops = () => group(shape((b) => {
  for (const [x, y] of [[0, 0], [0.1, -0.12], [-0.08, -0.2], [0.03, -0.3]]) b.ball(x, y, 0, 0.045, "#57c4f2", { ky: 1.5, glow: 0.5 });
}));
export { INK };
