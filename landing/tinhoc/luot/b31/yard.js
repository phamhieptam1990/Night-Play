/* Bãi giao hàng ngoài trời của bài 31: cỏ, hàng rào, biển đơn, xe tải chở hàng đi khi xong đơn. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, mesh } from "../core/fn-room.js";
import { board } from "../core/order-kit.js";
import { tween } from "../core/kit-nha-may.js";

export function yard(env, { w = 4.2, z0 = -1, z1 = 1.3, x = 0 } = {}) {
  const s = base(env), { mat } = env;
  s.group.add(mesh(mat, (b) => {
    const d = z1 - z0, cz = (z0 + z1) / 2;
    b.box(x, -0.2, cz, w, 0.32, d, "#7fd06a", { r: 0.14 });
    b.box(x, -0.42, cz, w - 0.16, 0.2, d - 0.16, "#3f9fb8", { r: 0.08 });
    b.box(x, -0.035, cz + d * 0.16, w - 0.3, 0.02, d * 0.46, "#ffe9b0", { r: 0.005 });
    for (let i = 0; i <= 10; i++) {
      const px = x - w / 2 + 0.2 + (i * (w - 0.4)) / 10;
      b.box(px, 0.2, z0 + 0.06, 0.09, 0.5, 0.06, "#ffffff", { r: 0.03 });
    }
    b.box(x, 0.28, z0 + 0.04, w - 0.3, 0.07, 0.04, "#ffffff", { r: 0.02 });
    for (const [dx, r, c] of [[-w / 2 + 0.3, 0.26, "#3fae55"], [-w / 2 + 0.66, 0.17, "#56c468"], [w / 2 - 0.34, 0.22, "#3fae55"]])
      b.ball(x + dx, 0.12, z0 + 0.3, r, c);
    for (let i = 0; i < 9; i++) b.ball(x - w / 2 + 0.25 + i * 0.47, 0.0, z1 - 0.14, 0.045, ["#ff6b8a", "#ffd23f", "#8a7cf6"][i % 3]);
  }));
  return s;
}

/* biển đơn: hai dòng, treo trên hai cọc */
export function ticket(s, mat, { x = 0, y = 2.5, z = -0.75, w = 3, h = 0.7, pole = true } = {}) {
  const t = board(mat, w, h, { frame: "#c2410c", bg: "#fffaf0", ink: "#5a2406" });
  t.group.position.set(x, y, z);
  s.group.add(t.group);
  if (pole) s.group.add(mesh(mat, (b) => {
    for (const dx of [-w / 2 + 0.15, w / 2 - 0.15]) b.cyl(x + dx, (y - h / 2) / 2, z - 0.1, 0.045, 0.045, y - h / 2, "#8f9aa3");
  }));
  return t;
}

export function truck(s, mat, { x = 1.5, z = 0.7, k = 0.8 } = {}) {
  const g = new THREE.Group();
  g.add(mesh(mat, (b) => {
    b.box(-0.18, 0.34, 0, 0.8, 0.3, 0.55, "#ffd23f", { r: 0.06 });
    b.box(0.46, 0.43, 0, 0.42, 0.5, 0.55, "#2f7de1", { r: 0.12 });
    b.box(0.56, 0.54, 0.02, 0.24, 0.2, 0.55, "#dff4ff", { r: 0.04 });
    for (const wx of [-0.42, 0.42]) for (const wz of [-0.27, 0.27]) b.cyl(wx, 0.15, wz, 0.14, 0.14, 0.09, "#273742", { rx: Math.PI / 2 });
  }));
  g.position.set(x, 0, z);
  g.scale.setScalar(k);
  s.group.add(g);
  return {
    group: g,
    home() { g.position.x = x; },
    async go(env) {
      env.sfx.swoosh();
      await tween(900, (t) => (g.position.x = x + Math.sin(t * Math.PI) * -0.55));
    },
  };
}
