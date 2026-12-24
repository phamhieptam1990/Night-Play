/* Đạo cụ: cầu dao to, đèn treo, hộp nguồn. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "../core/geo.js";
import { glow } from "../core/fx.js";

const spring = (o, key, target, dt) => {
  const v = (o.userData.v || 0) + (target - o.rotation[key]) * 260 * dt;
  o.userData.v = v * Math.exp(-dt * 17);
  o.rotation[key] += o.userData.v * dt;
};

/* cầu dao: cần gạt xoay quanh cọc trái. Đóng = nằm ngang nối hai cọc; hở = vểnh lên. */
export function knife(ctx, x, y, z, { span = 0.8, dir = 1, angles = [0.95, 0], two = false } = {}) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(1.14);
  const base = new Builder();
  base.box(0, 0.02, 0, span + 0.46, 0.66, 0.1, "#353d78", { r: 0.1, glow: 0.3 });
  const posts = two ? [[(-dir * span) / 2, 0], [(dir * span) / 2, 0.3], [(dir * span) / 2, -0.3]] : [[-span / 2, 0], [span / 2, 0]];
  for (const [sx, sy] of posts) base.cyl(sx, sy, 0.11, 0.1, 0.1, 0.14, "#e7a84a", { rx: Math.PI / 2, glow: 0.35 });
  if (two) base.box((dir * span) / 2, 0, 0.02, 0.34, 0.92, 0.09, "#353d78", { r: 0.1, glow: 0.3 });
  g.add(base.mesh(ctx.mat));
  const arm = new THREE.Group();
  arm.position.set((-dir * span) / 2, 0, 0.22);
  const a = new Builder();
  a.box((dir * span) / 2, 0, 0, span + 0.06, 0.11, 0.09, "#ffc45e", { glow: 0.45 });
  a.box(dir * (span + 0.02), 0, 0.02, 0.3, 0.26, 0.24, "#ff6b57", { r: 0.11, glow: 0.45 });
  a.ball(0, 0, 0.05, 0.11, "#8f9ad0", { glow: 0.3 });
  arm.add(a.mesh(ctx.mat));
  arm.rotation.z = dir * angles[0];
  g.add(arm);
  const halo = glow(0xffa94d, 1.6, 0.28);
  halo.position.set(0, 0, 0.05);
  g.add(halo);
  ctx.group.add(g);
  let on = 0, press = 0;
  const api = {
    group: g,
    set(v, instant) { on = v; press = 1; if (instant || ctx.reduce) arm.rotation.z = dir * angles[v]; },
    tick(dt) {
      spring(arm, "z", dir * angles[on], dt);
      press = Math.max(0, press - dt * 5);
      g.position.z = z - Math.sin(press * Math.PI) * 0.08;
      halo.material.opacity = on ? 0.1 : 0.3;
    },
  };
  ctx.tick(api.tick);
  return api;
}

/* đèn treo trần: bóng sáng dần, hào quang, và đèn thật trong shader (slot) */
export function pendant(ctx, x, y, z, slot, { color = "#ffc477", shade = "#e8735a", power = 2.2, top = 3.45 } = {}) {
  const b = new Builder();
  b.cyl(x, (y + top) / 2 + 0.15, z, 0.02, 0.02, top - y - 0.3, "#20254a", { seg: 6 });
  b.add(new THREE.CylinderGeometry(0.14, 0.5, 0.36, 18, 1, true), x, y + 0.2, z, shade, { glow: 0.2 });
  b.cyl(x, y + 0.4, z, 0.15, 0.15, 0.08, "#c4cbe8");
  ctx.group.add(b.mesh(ctx.mat));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshBasicMaterial({ color: 0x4a5288 }));
  bulb.position.set(x, y - 0.02, z);
  const halo = glow(color, 3.2, 0), core = glow(0xfff4d6, 1.0, 0);
  halo.position.copy(bulb.position);
  core.position.copy(bulb.position);
  ctx.group.add(bulb, halo, core);
  ctx.lamps.place(slot, x, y - 0.25, z + 0.25, color, power);
  const off = new THREE.Color(0x4a5288), hot = new THREE.Color(0xfff6d8);
  let on = 0, k = 0, pop = 0;
  const api = {
    bulb,
    set(v) { if (v && !on) pop = 1; on = v ? 1 : 0; ctx.lamps.set(slot, on); },
    color(c) { halo.material.color.set(c); ctx.lamps.place(slot, x, y - 0.25, z + 0.25, c, power); },
    tick(dt) {
      k += (on - k) * Math.min(1, dt * 12);
      pop = Math.max(0, pop - dt * 2.4);
      bulb.material.color.copy(off).lerp(hot, k);
      bulb.scale.setScalar(1 + Math.sin(pop * Math.PI) * 0.45);
      halo.material.opacity = 0.62 * k;
      core.material.opacity = 0.9 * k;
      halo.scale.setScalar(3.2 + pop * 1.8);
    },
  };
  ctx.tick(api.tick);
  return api;
}

export function sourceBox(b, x, y) {
  b.box(x, y, -2.42, 0.42, 0.56, 0.2, "#5fd3a8", { glow: 0.3 });
  b.box(x + 0.02, y + 0.04, -2.31, 0.08, 0.26, 0.04, "#fff7b0", { rz: -0.5, glow: 1 });
  b.box(x - 0.02, y - 0.08, -2.31, 0.08, 0.22, 0.04, "#fff7b0", { rz: -0.5, glow: 1 });
}

export function plant(b, x, z, s = 1) {
  b.cyl(x, 0.22 * s, z, 0.24 * s, 0.17 * s, 0.44 * s, "#d9825c");
  [[0, 0.78, 0, 0.3], [0.2, 0.62, 0.08, 0.22], [-0.19, 0.64, -0.05, 0.22], [0.03, 1.02, 0.03, 0.18]].forEach(([dx, y, dz, r]) =>
    b.ball(x + dx * s, y * s, z + dz * s, r * s, "#4fae7e", { seg: 9, seg2: 7 }));
}
