/* Đồ vật của kho giỏ bài 17: giỏ có bảng tên, củ cải mang số, vật bay theo cung. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { mesh, tag } from "../b19/world.js";

export { mesh, tag, ground } from "../b19/world.js";
export const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });

/* vật bay theo cung tới chỗ mới; fly trả Promise khi tới nơi (bay mới thì chuyến cũ bỏ) */
export function mover(obj, reduce) {
  const from = new THREE.Vector3(), to = new THREE.Vector3().copy(obj.position);
  let k = 1, dur = 0.4, arc = 0, spin = 0, done = null;
  return {
    get busy() { return k < 1; },
    put(x, y, z) { to.set(x, y, z); obj.position.copy(to); obj.rotation.z = 0; k = 1; done?.(); done = null; },
    fly(x, y, z, o = {}) {
      done?.();
      from.copy(obj.position);
      to.set(x, y, z);
      dur = o.dur || 0.45; arc = o.arc ?? 0.8; spin = o.spin || 0; k = 0;
      if (reduce) { this.put(x, y, z); return Promise.resolve(); }
      return new Promise((r) => (done = r));
    },
    tick(dt) {
      if (k >= 1) return;
      k = Math.min(1, k + dt / dur);
      obj.position.lerpVectors(from, to, k);
      obj.position.y += Math.sin(k * Math.PI) * arc;
      obj.rotation.z = spin * k * Math.PI * 2;
      if (k >= 1) { done?.(); done = null; }
    },
  };
}

const SKIN = { 5: "#ff5d8f", 6: "#8a5cf6", 7: "#ff8a1f", 10: "#e8456c", 12: "#3aa0e8" };
/* củ cải mang một số (hoặc chữ); ẩn được */
export function makeRadish(parent, mat, reduce, o = {}) {
  const g = new THREE.Group(), body = new THREE.Group();
  g.add(body);
  parent.add(g);
  const paint = (color) => mesh(mat, (b) => {
    b.ball(0, 0, 0, 0.25, color, { ky: 0.95, glow: 0.25, seg: 14, seg2: 10 });
    b.ball(0, -0.15, 0, 0.15, "#fff4ec", { ky: 0.9, glow: 0.35, seg: 10, seg2: 8 });
    b.cone(0, -0.32, 0, 0.04, 0.12, "#fff4ec", { rx: Math.PI, seg: 6 });
    for (const s of [-1, 0, 1]) b.ball(s * 0.11, 0.32 - Math.abs(s) * 0.05, 0, 0.09, "#35a653", { ky: 1.9, rz: -s * 0.6, seg: 8, seg2: 6, glow: 0.2 });
  });
  const meshes = {};
  let key = null;
  const num = tag(g, o.size || 0.36).move(0, -0.02, 0.34);
  const move = mover(g, reduce);
  const api = {
    group: g, value: null,
    set(v) {
      api.value = v;
      g.visible = v !== null && v !== undefined;
      if (!g.visible) return api;
      const color = o.color || SKIN[v] || "#ff6b4a";
      if (color !== key) {
        if (key) meshes[key].visible = false;
        if (!meshes[color]) { meshes[color] = paint(color); meshes[color].layers.mask = g.layers.mask; body.add(meshes[color]); }
        meshes[color].visible = true;
        key = color;
      }
      num.set(String(v));
      return api;
    },
    put: (...a) => { move.put(...a); return api; },
    fly: (...a) => move.fly(...a),
    tick(dt, t) {
      move.tick(dt);
      body.position.y = reduce ? 0 : Math.sin(t * 2 + g.position.x * 3) * 0.015;
    },
  };
  api.set(o.value ?? null);
  return api;
}

/* giỏ mây có bảng tên đằng trước. top = chỗ đặt củ */
export function makeBasket(parent, mat, x, z, o = {}) {
  const g = new THREE.Group(), r = o.r || 0.46;
  g.position.set(x, -0.32, z);
  parent.add(g);
  g.add(mesh(mat, (b) => {
    b.cyl(0, 0.2, 0, r, r * 0.76, 0.4, "#c98a4b", { seg: 18 });
    for (const y of [0.1, 0.24]) b.torus(0, y, 0, r * (0.8 + y * 0.5), 0.028, "#a96d36", { rx: Math.PI / 2 });
    b.torus(0, 0.41, 0, r, 0.055, "#e8b26f", { rx: Math.PI / 2 });
    b.cyl(0, 0.385, 0, r * 0.9, r * 0.9, 0.02, "#7a4a28", { seg: 18 });
    if (!o.bare) b.box(0, 0.14, r + 0.02, r * 1.5, 0.34, 0.05, "#fff3d8", { r: 0.02, glow: 0.45 });
  }));
  const name = tag(g, o.size || 0.34, "#7a2f00").move(0, 0.14, r + 0.1);
  if (o.name) name.set(o.name);
  return { group: g, x, z, top: [x, 0.36, z], name: (t) => name.set(t), tick() {} };
}
