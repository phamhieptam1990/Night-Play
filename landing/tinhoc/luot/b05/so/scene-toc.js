/* Mục lục bài 5: mặt cắt toà nhà ban đêm, mười hai ô cửa to nhỏ khác nhau, ban công, rèm, mèo; ô đã xem thì sáng đèn. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { glow, stars } from "../../core/fx.js";
import { makeCat } from "../actors.js";

/* [số ô, rộng, cách giữa] từ trên xuống */
const FLOORS = [[2, 2.35, 2.55], [3, 1.66, 1.76], [2, 2.35, 2.55], [3, 1.66, 1.76], [2, 2.35, 2.55]];
const H = 1.3, STEP = 1.6, TOP = 7.3;
const DRAPE = ["#ff8a65", "#d58cff", "#4fd0b0", "#ffd36b"];

export function tocScene(ctx) {
  const b = ctx.b;
  b.box(0, 4.05, -2.9, 5.45, 8.1, 0.6, "#5a5aa8", { r: 0.1 });
  b.box(0, 8.22, -2.9, 5.85, 0.26, 0.95, "#8d7ac4", { r: 0.08 });
  b.box(1.7, 8.65, -2.9, 0.8, 0.6, 0.6, "#6d5a8c", { r: 0.12 });
  b.box(-1.6, 8.8, -2.9, 0.08, 0.9, 0.08, "#c4cbe8");
  b.ball(-1.6, 9.3, -2.9, 0.11, "#ff6b57", { glow: 1 });
  b.box(0, -0.2, -2.6, 60, 0.4, 3.2, "#2d3566", { r: 0.05 });
  /* phố hai bên: nhà xa gần, cửa sổ lác đác sáng (lộ ra ở màn rộng) */
  let seed = 5;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (const side of [-1, 1]) {
    let x = side * 4.3;
    for (let n = 0; n < 5; n++) {
      const w = 2 + rnd() * 1.4, h = 3.5 + rnd() * 5.5, cx = x + (side * w) / 2;
      b.box(cx, h / 2, -4, w, h, 1, ["#3d477c", "#46508a", "#343d70"][n % 3], { r: 0.1 });
      b.box(cx, h + 0.1, -4, w + 0.2, 0.2, 1.2, "#2a315c");
      for (let y = h - 0.8; y > 0.8; y -= 1.15)
        for (const dx of [-0.45, 0.45]) b.box(cx + dx, y, -3.45, 0.45, 0.6, 0.04, rnd() < 0.35 ? "#e9b566" : "#20295c", { r: 0, glow: 0.6 });
      x += side * (w + 0.35);
    }
    b.box(side * 3.5, 0.9, -2.2, 0.1, 1.8, 0.1, "#c4cbe8");
    b.ball(side * 3.5, 1.9, -2.2, 0.2, "#ffe3a0", { glow: 1 });
  }
  const cells = [], panes = [];
  FLOORS.forEach(([n, w, gap], f) => {
    const y = TOP - f * STEP;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * gap;
      b.box(x, y, -2.58, w + 0.14, H + 0.14, 0.1, "#cfc6f2", { r: n === 2 ? 0.05 : 0.16, glow: 0.25 });
      if (n === 2) b.box(x, y + H / 2 + 0.14, -2.45, w + 0.2, 0.12, 0.3, DRAPE[(f + i) % 4], { r: 0.05, glow: 0.2 });
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, H), new THREE.MeshBasicMaterial({ color: 0x1b2352 }));
      pane.position.set(x, y, -2.51);
      ctx.group.add(pane);
      panes.push(pane);
      for (const sx of [-1, 1]) b.box(x + sx * (w / 2 - 0.035), y, -2.48, 0.07, H, 0.05, DRAPE[(f * 2 + i) % 4], { r: 0.02, glow: 0.3 });
      b.box(x, y - H / 2 - 0.08, -2.4, w + 0.22, 0.1, 0.3, "#e8d9ff", { r: 0.03 });
      if (n === 2) for (let k = 0; k <= 10; k++) b.box(x - w / 2 + (k * w) / 10, y - H / 2 - 0.14, -2.27, 0.035, 0.22, 0.035, "#8d7ac4");
      if (n === 2) b.box(x, y - H / 2 - 0.03, -2.27, w + 0.12, 0.05, 0.05, "#e8d9ff", { r: 0.01 });
      cells.push({ at: [x, y, -2.45], w, h: H });
    }
  });
  makeCat(ctx, 2.35, TOP - 2 * STEP - 0.5, -2.1, 0.55);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24), new THREE.MeshBasicMaterial({ color: 0xfff1c9 }));
  moon.position.set(4.4, 8.8, -5);
  const halo = glow(0x9fb8ff, 3.6, 0.45);
  halo.position.copy(moon.position);
  ctx.group.add(halo, moon, stars(160, { x0: -24, w: 48, y0: 3, h: 16, z: -8 }));
  ctx.lamps.place(0, 0, 0.6, 0, "#ffb86b", 1.4);
  ctx.lamps.set(0, 1);
  let lit = new Set();
  const dark = new THREE.Color("#1b2352"), warm = new THREE.Color("#ffc861");
  ctx.tick((dt) => panes.forEach((p, i) => p.material.color.lerp(lit.has(i) ? warm : dark, ctx.reduce ? 1 : Math.min(1, dt * 7))));
  return {
    box: [-2.6, 0.2, -2.6, 2.6, 8.15, -2.5],
    view: { yaw: 0, pitch: 0.05 },
    cells,
    light(list) { lit = new Set(list); },
  };
}
