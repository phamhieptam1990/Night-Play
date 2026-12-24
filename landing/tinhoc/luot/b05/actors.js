/* Hai bạn đồng hành: Bit (chim cánh cụt đeo tai nghe) và Mận (mèo mướp hay nằm trúng cầu dao). */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "../core/geo.js";

function walker(ctx, mesh, x, y, z, s) {
  const g = new THREE.Group(), body = new THREE.Group();
  body.add(mesh);
  g.add(body);
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  ctx.group.add(g);
  const from = new THREE.Vector3(), to = g.position.clone();
  let k = 1, dur = 0.5, arc = 0.6, t = Math.random() * 9, joy = 0;
  const api = {
    group: g,
    go(nx, ny, nz, o = {}) {
      from.copy(g.position);
      to.set(nx, ny, nz);
      dur = o.dur || 0.5; arc = o.arc ?? 0.6; k = 0;
      if (ctx.reduce) { g.position.copy(to); k = 1; }
    },
    cheer() { joy = 1; },
    tick(dt) {
      t += dt;
      if (k < 1) {
        k = Math.min(1, k + dt / dur);
        g.position.lerpVectors(from, to, k);
        g.position.y += Math.sin(k * Math.PI) * arc;
      }
      joy = Math.max(0, joy - dt * 0.9);
      const hop = ctx.reduce ? 0 : Math.abs(Math.sin(joy * 14)) * 0.3 * joy;
      const br = ctx.reduce ? 0 : Math.sin(t * 2.2) * 0.022;
      body.position.y = hop;
      body.scale.set(1 - br, 1 + br, 1 - br);
      body.rotation.z = ctx.reduce ? 0 : Math.sin(t * 1.1) * 0.03 + (k < 1 ? Math.sin(k * 22) * 0.12 : 0);
    },
  };
  ctx.tick(api.tick);
  g.userData.pet = true;
  ctx.actors.push(g);
  return api;
}

export function makeBit(ctx, x, y, z, s = 1) {
  const b = new Builder(), ink = "#3f6fd8", e = { glow: 0.22 };
  b.ball(0, 0.52, 0, 0.42, ink, { ky: 1.18, ...e });
  b.ball(0, 0.46, 0.14, 0.33, "#f4f6ff", { ky: 1.1, glow: 0.3 });
  b.ball(0, 1.12, 0, 0.36, ink, e);
  b.ball(-0.12, 1.12, 0.22, 0.17, "#f4f6ff", { glow: 0.35 });
  b.ball(0.12, 1.12, 0.22, 0.17, "#f4f6ff", { glow: 0.35 });
  b.ball(-0.12, 1.15, 0.37, 0.055, "#111433", { seg: 8, seg2: 6 });
  b.ball(0.12, 1.15, 0.37, 0.055, "#111433", { seg: 8, seg2: 6 });
  b.cone(0, 1.02, 0.42, 0.1, 0.2, "#ffb03a", { rx: Math.PI / 2, glow: 0.4 });
  b.torus(0, 1.16, 0, 0.39, 0.045, "#2ee6ff", { arc: Math.PI, glow: 0.85 });
  for (const sx of [-1, 1]) {
    b.ball(sx * 0.39, 1.14, 0, 0.14, "#2ee6ff", { kx: 0.7, glow: 0.8 });
    b.ball(sx * 0.42, 0.56, 0.02, 0.15, ink, { kx: 0.55, ky: 1.7, rz: sx * 0.35, ...e });
    b.ball(sx * 0.17, 0.05, 0.14, 0.13, "#ffb03a", { ky: 0.45, kz: 1.4, glow: 0.3 });
  }
  return walker(ctx, b.mesh(ctx.mat), x, y, z, s);
}

export function makeCat(ctx, x, y, z, s = 1) {
  const b = new Builder(), fur = "#f2a85a", dark = "#c87534", e = { glow: 0.2 };
  b.ball(0, 0.25, 0, 0.3, fur, { kx: 1.45, ky: 0.85, ...e });
  for (const dx of [-0.2, 0, 0.2]) b.torus(dx, 0.25, 0, 0.25, 0.028, dark, { ry: Math.PI / 2, ...e });
  b.ball(0.4, 0.4, 0.08, 0.23, fur, e);
  for (const sx of [-1, 1]) {
    b.cone(0.4 + sx * 0.14, 0.62, 0.08, 0.09, 0.17, dark, { seg: 4, rz: -sx * 0.25, ...e });
    b.box(0.4 + sx * 0.09, 0.43, 0.3, 0.09, 0.022, 0.02, "#3a2015");
    b.ball(0.4 + sx * 0.14, 0.04, 0.22, 0.085, "#ffe3c2", { ky: 0.6, glow: 0.25 });
  }
  b.ball(0.4, 0.34, 0.29, 0.035, "#ff7f8f", { seg: 8, seg2: 6, glow: 0.4 });
  b.torus(-0.34, 0.17, 0.1, 0.26, 0.07, dark, { rx: -Math.PI / 2, arc: Math.PI * 1.25, rz: 1.6, ...e });
  return walker(ctx, b.mesh(ctx.mat), x, y, z, s);
}
