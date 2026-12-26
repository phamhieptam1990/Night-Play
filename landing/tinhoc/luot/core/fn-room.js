/* Phòng xưởng sáng dùng chung: sàn, vách lưới treo đồ phía sau, nhóm vật, chữ nổi, viên giá trị. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "./geo.js";
import { label } from "./fx.js";
import { el } from "./ui.js";
import { tokens } from "./fn-machine.js";

export const mesh = (mat, fn) => { const b = new Builder(); fn(b); return b.mesh(mat); };

/* chữ trong cảnh, đổi được; chữ đã dùng thì không vẽ lại */
export function fnTag(group, size = 0.3, color = "#123c34") {
  const cache = new Map(), at = new THREE.Vector3();
  let cur = null;
  const api = {
    set(text) {
      if (cur) group.remove(cur);
      cur = null;
      if (text === "" || text === null || text === undefined) return api;
      if (!cache.has(text)) cache.set(text, label(String(text), { size, color, halo: "rgba(255,255,255,1)" }));
      cur = cache.get(text);
      cur.layers.mask = group.layers.mask;
      cur.position.copy(at);
      group.add(cur);
      return api;
    },
    move(x, y, z) { at.set(x, y, z); cur?.position.copy(at); return api; },
  };
  return api;
}

/* sàn + vách lưới. w = bề ngang, z0 = mép sau, z1 = mép trước */
export function workshop(group, mat, { w = 4.6, z0 = -1, z1 = 1.2, wall = 2.3, x = 0 } = {}) {
  group.add(mesh(mat, (b) => {
    const d = z1 - z0, cz = (z0 + z1) / 2;
    b.box(x, -0.17, cz, w, 0.26, d, "#f0c48a", { r: 0.1 });
    for (let i = 1; i < 6; i++) b.box(x - w / 2 + (w * i) / 6, -0.033, cz, 0.025, 0.01, d - 0.12, "#d9a566", { r: 0 });
    if (!wall) return;
    b.box(x, wall / 2 - 0.1, z0 - 0.12, w - 0.2, wall, 0.14, "#9fd8d2", { r: 0.07 });
    b.box(x, wall - 0.06, z0 - 0.1, w - 0.1, 0.14, 0.22, "#2f8f86", { r: 0.05 });
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++)
      b.ball(x - w / 2 + 0.45 + (i * (w - 0.9)) / 8, 0.35 + j * (wall / 3.4), z0 - 0.045, 0.025, "#5cb5ab", { seg: 6, seg2: 4 });
    for (const [dx, y, r, c] of [[-w * 0.36, wall * 0.66, 0.24, "#ffd23f"], [-w * 0.27, wall * 0.5, 0.15, "#ff8a5c"], [w * 0.38, wall * 0.7, 0.2, "#8a7cf6"]]) {
      b.torus(x + dx, y, z0 - 0.02, r, 0.065, c);
      for (let k = 0; k < 8; k++) b.box(x + dx + Math.cos(k * 0.785) * r * 1.3, y + Math.sin(k * 0.785) * r * 1.3, z0 - 0.02, 0.08, 0.08, 0.06, c, { r: 0.02 });
    }
  }));
}

/* khung một cảnh */
export function base(env, room) {
  const group = new THREE.Group();
  group.visible = false;
  env.scene.add(group);
  if (room) workshop(group, env.mat, room);
  const items = [];
  return {
    group, hots: [], bin: tokens(group, env.mat), view: { yaw: 0.1, pitch: 0.34 },
    add(x) { items.push(x); return x; },
    machine(m, x = 0, y = 0, z = 0, k = 1) {
      m.group.position.set(x, y, z);
      m.group.scale.setScalar(k);
      group.add(m.group);
      m.at = (p) => [x + p[0] * k, y + p[1] * k, z + p[2] * k];
      return m;
    },
    tick(dt, t) { items.forEach((i) => i.tick(dt, t)); },
  };
}

/* hàng chip chạm chọn ở thanh đáy: [{ k, text, aria, on, cls }] */
export function chips(list, label) {
  const btns = list.map((c) => el("button", { type: "button", class: "pick " + (c.cls || ""), "data-k": c.k, text: c.text, "aria-label": c.aria || c.text, on: { click: c.on } }));
  return { el: el("div", { class: "picks", role: "group", "aria-label": label }, btns), btns, press(test) { btns.forEach((b, i) => b.setAttribute("aria-pressed", String(!!test(i)))); } };
}
