/* Mục lục bài 6: mười tấm ảnh treo trên dây phơi; xem rồi thì tấm ảnh "rửa" ra màu. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { light, lamps } from "../world.js";

export function tocScene(ctx) {
  const flat = innerHeight < 500 && innerWidth > innerHeight;
  const N = flat ? 5 : 2, W = flat ? 1.7 : 2.3, H = flat ? 2.0 : 1.18, TOP = flat ? 4.6 : 5.75, rows = Math.ceil(10 / N);
  light(ctx.mat);
  const b = ctx.b;
  b.box(0, 3.3, -1.0, 40, 40, 0.3, "#173a52", { r: 0 });
  for (let r = 0; r < rows; r++) b.cyl(0, TOP - r * (H + 0.08) + H / 2 - 0.04, -0.5, 0.025, 0.025, 30, "#d9c7a0", { rz: Math.PI / 2, seg: 5 });
  lamps(ctx.group, b);
  const cells = [], sheets = [];
  const dark = new THREE.Color("#2b556b"), lit0 = new THREE.Color("#fff0cc");
  for (let i = 0; i < 10; i++) {
    const x = ((i % N) - (N - 1) / 2) * (W + 0.06), y = TOP - Math.floor(i / N) * (H + 0.08);
    b.box(x, y, -0.45, W, H, 0.1, "#d9a35a", { r: 0.04 });
    b.box(x, y + H / 2, -0.34, 0.14, 0.2, 0.1, "#c98d4a", { r: 0.03 });
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.14, H - 0.14), new THREE.MeshBasicMaterial({ color: dark.clone() }));
    sheet.position.set(x, y, -0.37);
    ctx.group.add(sheet);
    sheets.push(sheet);
    cells.push({ at: [x, y, -0.35], w: W - 0.1, h: H - 0.06 });
  }
  let lit = new Set();
  ctx.tick((dt) => {
    const k = ctx.reduce ? 1 : Math.min(1, dt * 7);
    sheets.forEach((m, i) => m.material.color.lerp(lit.has(i) ? lit0 : dark, k));
  });
  return {
    box: flat ? [-4.45, 1.0, -0.4, 4.45, 5.8, -0.3] : [-2.5, -0.7, -0.4, 2.5, 6.5, -0.3], view: { yaw: 0, pitch: 0.04 }, cells,
    light(list) { lit = new Set(list); },
  };
}
