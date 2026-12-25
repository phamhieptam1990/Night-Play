/* Đồ vật của vườn while: bồn nước có vạch 10, ao tràn, ô đất, chìa khoá. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { mesh, tag } from "../b19/world.js";

export { mesh, tag, ground, makeLamp } from "../b19/world.js";
export { mover, basic } from "../b17/world.js";
const flat = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });

/* bồn kính: nước dâng theo số, vạch đỏ ở 10. max = mức cao nhất vẽ được */
export function makeTank(parent, mat, x, z, o = {}) {
  const g = new THREE.Group(), H = 1.3, R = 0.5, max = o.max || 16, lv = (v) => Math.max(0.001, (Math.min(v, max) / max) * H);
  g.position.set(x, -0.3, z);
  parent.add(g);
  g.add(mesh(mat, (b) => {
    b.cyl(0, 0.04, 0, R + 0.08, R + 0.12, 0.1, "#c98a4b", { seg: 24 });
    b.torus(0, H + 0.08, 0, R + 0.02, 0.05, "#e8b26f", { rx: Math.PI / 2 });
    for (const a of [-2.5, -0.64, 0.64, 2.5]) b.cyl(Math.sin(a) * (R + 0.02), H / 2 + 0.08, Math.cos(a) * (R + 0.02), 0.03, 0.03, H, "#c98a4b", { seg: 6 });
  }));
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 24, 1, true), flat("#ffffff", { transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
  glass.position.y = 0.08 + H / 2;
  const water = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.03, R - 0.03, 1, 24), flat("#35a8ee"));
  g.add(water, glass);
  const mark = new THREE.Mesh(new THREE.TorusGeometry(R + 0.01, 0.028, 8, 32), flat("#e0245e"));
  mark.rotation.x = Math.PI / 2;
  mark.position.y = 0.08 + lv(10);
  g.add(mark);
  tag(g, 0.3, "#9a0f3f").move(R + 0.24, 0.08 + lv(10), 0.1).set("10");
  const num = tag(g, 0.46).move(0, H + 0.42, 0);
  let want = 0, shown = 0;
  const api = {
    group: g, top: [x, H - 0.3, z], at: [x, 0.4, z], get value() { return want; },
    set(v, instant) {
      want = v;
      if (instant) shown = v;
      num.set(String(v));
    },
    tick(dt) {
      shown += (want - shown) * Math.min(1, dt * 7);
      water.scale.y = lv(shown);
      water.position.y = 0.08 + water.scale.y / 2;
    },
  };
  api.set(0, true);
  return api;
}

/* ao tràn ra vườn: set(0..1) */
export function makePond(parent, x, z, r = 1.9) {
  const g = new THREE.Group();
  g.position.set(x, -0.3, z);
  parent.add(g);
  for (const [dx, dz, s, c, y] of [[0, 0, 1, "#4bbcf0", 0], [0.55, 0.2, 0.62, "#6accf7", 0.004], [-0.6, -0.15, 0.55, "#6accf7", 0.008]]) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r * s, 36), flat(c));
    m.rotation.x = -Math.PI / 2;
    m.scale.y = 0.55;
    m.position.set(dx, y + 0.01, dz);
    g.add(m);
  }
  let want = 0, shown = 0;
  g.visible = false;
  return {
    set(v, instant) { want = v; if (instant) shown = v; },
    tick(dt) {
      shown += (want - shown) * Math.min(1, dt * 3);
      g.visible = shown > 0.02;
      g.scale.set(shown, 1, shown);
    },
  };
}

/* ô đất: mô đất có số; dig() thành hố */
export function makePlot(parent, mat, x, z, n) {
  const g = new THREE.Group();
  g.position.set(x, -0.3, z);
  parent.add(g);
  g.add(mesh(mat, (b) => b.box(0, 0.05, 0, 0.82, 0.12, 0.74, "#c98a55", { r: 0.05 })));
  const mound = mesh(mat, (b) => b.ball(0, 0.1, 0, 0.29, "#8a5a3c", { ky: 0.55, seg: 14, seg2: 8, glow: 0.2 }));
  const hole = mesh(mat, (b) => {
    b.cyl(0, 0.12, 0, 0.27, 0.27, 0.02, "#3a2116", { seg: 18 });
    b.torus(0, 0.13, 0, 0.28, 0.06, "#8a5a3c", { rx: Math.PI / 2 });
  });
  g.add(mound, hole);
  tag(g, 0.3, "#3a1800").move(0, 0.13, 0.42).set(String(n));
  const api = { group: g, x, z, at: [x, -0.12, z], dig(on) { hole.visible = on; mound.visible = !on; } };
  api.dig(false);
  return api;
}

export function makeKey(parent, mat) {
  return mesh(mat, (b) => {
    b.torus(-0.14, 0, 0, 0.11, 0.045, "#ffc21f", { glow: 0.6 });
    b.box(0.09, 0, 0, 0.3, 0.07, 0.07, "#ffc21f", { r: 0.02, glow: 0.6 });
    for (const x of [0.14, 0.22]) b.box(x, -0.07, 0, 0.05, 0.1, 0.06, "#ffc21f", { r: 0.01, glow: 0.6 });
  });
}
