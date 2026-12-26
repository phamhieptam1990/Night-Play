/* Mục lục bài 1: tủ chín ô radio trong trạm; ô nào xem rồi thì đèn sáng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { light, lamps } from "../world.js";

export function tocScene(ctx) {
  const flat = innerHeight < 500 && innerWidth > innerHeight;
  const N = flat ? 5 : 3, W = flat ? 1.7 : 1.62, H = flat ? 2.0 : 1.6, TOP = flat ? 4.6 : 5.0;
  light(ctx.mat);
  const b = ctx.b;
  b.box(0, 3.3, -1.0, 40, 40, 0.3, "#47231f", { r: 0 });
  for (const y of [-0.5, 7.0]) b.cyl(0, y, -0.55, 0.12, 0.12, 30, "#c99a4e", { rz: Math.PI / 2 });
  lamps(ctx.group, b);
  const cells = [], sheets = [];
  const dark = new THREE.Color("#3a1c17"), lit0 = new THREE.Color("#ffe3a6");
  for (let i = 0; i < 9; i++) {
    const x = ((i % N) - (N - 1) / 2) * (W + 0.06), y = TOP - Math.floor(i / N) * (H + 0.08);
    b.box(x, y, -0.45, W, H, 0.1, "#8a5a3c", { r: 0.04 });
    b.ball(x + W * 0.36, y - H * 0.36, -0.36, 0.07, "#2f8a72", { glow: 0.6 });
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.14, H - 0.14), new THREE.MeshBasicMaterial({ color: dark.clone() }));
    sheet.position.set(x, y, -0.39);
    ctx.group.add(sheet);
    sheets.push(sheet);
    cells.push({ at: [x, y, -0.35], w: W - 0.08, h: H - 0.06 });
  }
  let lit = new Set();
  ctx.tick((dt) => {
    const k = ctx.reduce ? 1 : Math.min(1, dt * 7);
    sheets.forEach((m, i) => m.material.color.lerp(lit.has(i) ? lit0 : dark, k));
  });
  return {
    box: flat ? [-4.45, 1.0, -0.4, 4.45, 5.8, -0.3] : [-2.55, 0.6, -0.4, 2.55, 5.9, -0.3], view: { yaw: 0, pitch: 0.04 }, cells,
    light(list) { lit = new Set(list); },
  };
}
