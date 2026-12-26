/* Phố mạng ban ngày: trời xanh, mây, đồi, bãi cỏ; sa bàn mạng dựng trên đó. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built } from "../core/kit-nha-may.js";
import { light } from "../core/phone-room.js";

export const STEP = 12;
export { light };

function room(b, group, i, w = STEP) {
  b.box(0, -3.02, 0, w, 6, 5, "#7cc96f", { r: 0.1 });
  b.box(0, 0.0, 0.1, w, 0.03, 4.4, "#93d77f", { r: 0 });
  b.box(0, 9, -3.2, w, 22, 0.2, "#9fdcff", { r: 0 });
  b.ball(3.6 - (i % 3), 8.6, -2.9, 0.55, "#ffe066", { glow: 1 });
  for (let k = 0; k < 4; k++) {
    const x = -4.5 + k * 3 + (i % 2), y = 7.4 + ((k + i) % 3) * 1.3;
    for (const [dx, dy, r] of [[-0.42, 0, 0.3], [0, 0.16, 0.44], [0.44, 0, 0.32]]) b.ball(x + dx, y + dy, -2.9, r, "#ffffff", { glow: 0.55 });
  }
  for (let k = 0; k < 5; k++) b.ball(-5 + k * 2.5, -0.5, -2.8, 1.7 - (k % 2) * 0.4, k % 2 ? "#6cc47c" : "#86d18c", { kz: 0.2 });
  /* dãy nhà nhỏ và cây hai bên */
  for (const s of [-1, 1]) {
    for (let k = 0; k < 2; k++) {
      const x = s * (3.3 + k * 1.25), h = 1.1 + ((k + i) % 2) * 0.7;
      b.box(x, h / 2, -1.9, 0.95, h, 0.7, ["#ffd9a0", "#ffb8c6", "#c9d6ff"][(k + i + (s > 0 ? 1 : 0)) % 3], { r: 0.06 });
      b.cone(x, h + 0.3, -1.9, 0.78, 0.6, "#e8734a", { seg: 4, ry: Math.PI / 4, kz: 0.7 });
      for (let j = 0; j < 2; j++) b.box(x - 0.2 + j * 0.4, h * 0.55, -1.53, 0.22, 0.26, 0.03, "#fff7d0", { glow: 0.6 });
    }
    const tx = s * 2.95;
    b.cyl(tx, 0.3, -0.6, 0.08, 0.1, 0.6, "#a06a45");
    b.ball(tx, 0.82, -0.6, 0.4, "#4fae6a");
    b.ball(tx + 0.16, 1.1, -0.5, 0.26, "#6cc47c");
  }
}

export const ROOM = { room };
export function bay(mat, i) {
  const g = new THREE.Group();
  g.add(built(mat, (b) => room(b, g, i)));
  g.position.x = i * STEP;
  return g;
}
