/* Mục lục bài 4: tủ mười ngăn kéo đựng bi; xem rồi thì ngăn sáng và viên bi hiện ra. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { beads, GOLD } from "../parts.js";
import { light } from "../world.js";
import { lanterns } from "../world.js";

export function tocScene(ctx) {
  /* màn ngang thấp: tủ 4 cột cho ngăn đủ cao để chạm */
  const flat = innerHeight < 500 && innerWidth > innerHeight;
  const N = flat ? 4 : 2, W = flat ? 1.8 : 2.3, H = flat ? 1.5 : 1.18, TOP = flat ? 4.9 : 5.75;
  light(ctx.mat);
  const b = ctx.b;
  b.box(0, 3.3, -1.0, 40, 40, 0.3, "#4c2048", { r: 0 });
  for (const y of [-0.55, 7.0]) b.cyl(0, y, -0.55, 0.14, 0.14, 30, "#d9a35a", { rz: Math.PI / 2 });
  for (let i = -5; i <= 5; i++) b.box(i * 3.4 + 1.7, 3.3, -0.8, 0.22, 9, 0.2, "#6d3550", { r: 0.05 });
  b.box(0, TOP - ((Math.ceil(10 / N) - 1) * (H + 0.08)) / 2, -0.62, N * (W + 0.06) + 0.24, Math.ceil(10 / N) * (H + 0.08) + 0.3, 0.3, "#b9854a", { r: 0.12 });
  lanterns(ctx.group, ctx.b);
  const marbles = beads(ctx.group, ctx.mat, 10, 0.12, GOLD);
  const cells = [], doors = [];
  const dark = new THREE.Color("#3a1a44"), warm = new THREE.Color("#ffe3a6");
  for (let i = 0; i < 10; i++) {
    const x = ((i % N) - (N - 1) / 2) * (W + 0.06), y = TOP - Math.floor(i / N) * (H + 0.08);
    b.box(x, y, -0.45, W, H, 0.1, "#6d3550", { r: 0.04 });
    const door = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.14, H - 0.14), new THREE.MeshBasicMaterial({ color: dark.clone() }));
    door.position.set(x, y, -0.37);
    ctx.group.add(door);
    doors.push(door);
    cells.push({ at: [x, y, -0.35], w: W - 0.1, h: H - 0.06 });
  }
  let lit = new Set();
  ctx.tick((dt) => {
    const k = ctx.reduce ? 1 : Math.min(1, dt * 7);
    doors.forEach((m, i) => m.material.color.lerp(lit.has(i) ? warm : dark, k));
  });
  return {
    box: flat ? [-3.85, 1.0, -0.4, 3.85, 5.8, -0.3] : [-2.5, -0.7, -0.4, 2.5, 6.5, -0.3], view: { yaw: 0, pitch: 0.04 }, cells,
    light(list) {
      lit = new Set(list);
      cells.forEach((c, i) => (lit.has(i) ? marbles.set(i, c.at[0] + c.w / 2 - 0.2, c.at[1] + c.h / 2 - 0.2, -0.25) : marbles.hide(i)));
    },
  };
}
