/* Cảnh 7 (trùm): cắm cổng để cửa hầm mở đúng khi (A và B) hoặc C. Tám đom đóm = tám trường hợp. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "../core/geo.js";
import { knife } from "./props.js";
import { shell } from "./house.js";
import { makeBit, makeCat } from "./actors.js";
import { gateBoard, fireflies } from "./gates.js";
import { CAP, OPS, circuit, finish } from "./logic.js";
import { glow } from "../core/fx.js";
import { sfx } from "../core/sound.js";
import { announce } from "../core/ui.js";

const GOAL = { g1: "AND", g2: "OR", neg: false };

export function cellar(ctx) {
  const b = ctx.b;
  shell(b, { wall: "#a4677a", floor: "#6d6f9e", trim: "#4a2f55", spots: [[2.2, -2.2, 1.0, 0.6]] });
  for (let y = 0.35, n = 0; y < 3.3; y += 0.36, n++)
    for (let x = -2.9 + (n % 2) * 0.4; x < 3; x += 0.8) if ((x * 7 + n * 3) % 2 > -0.6) b.box(x, y, -2.53, 0.72, 0.3, 0.03, "#b57486", { r: 0 });
  b.box(2.2, 1.18, -2.45, 1.36, 2.36, 0.16, "#3a2547");
  b.box(2.2, 1.1, -2.36, 1.08, 2.14, 0.04, "#ffd978", { glow: 0.95, r: 0 });
  /* phần thưởng sau cửa: con cá khô */
  b.ball(2.15, 1.05, -2.28, 0.25, "#e8603c", { kx: 1.4, ky: 0.75, kz: 0.3, glow: 0.8 });
  b.cone(2.55, 1.05, -2.28, 0.2, 0.28, "#e8603c", { rz: Math.PI / 2, seg: 4, glow: 0.8 });
  b.ball(2.0, 1.1, -2.19, 0.04, "#2a1020", { glow: 0.9 });

  const hinge = new THREE.Group();
  hinge.position.set(2.74, 0, -2.2);
  const d = new Builder();
  d.box(-0.55, 1.12, 0, 1.1, 2.18, 0.12, "#8a5a3c", { r: 0.05, glow: 0.12 });
  for (const y of [0.5, 1.75]) d.box(-0.55, y, 0.07, 0.95, 0.12, 0.04, "#3a2547", { glow: 0.2 });
  d.ball(-0.93, 1.1, 0.12, 0.09, "#ffe28a", { glow: 0.8 });
  hinge.add(d.mesh(ctx.mat));
  ctx.group.add(hinge);
  const lockLamp = glow(0x7fffc0, 1.2, 0);
  lockLamp.position.set(2.2, 2.7, -2.2);
  ctx.group.add(lockLamp);

  const inputs = [0, 0, 0], circ = { g1: null, g2: null, neg: false };
  const levers = [2.75, 1.8, 0.85].map((y) => knife(ctx, -2.3, y, -2.4, { span: 0.55 }));
  const names = ["A", "B", "C"];
  names.forEach((n, k) => {
    const t = ctx.label(n, -2.8, [2.75, 1.8, 0.85][k], -1.9, { size: 0.52, color: "#fff", halo: "rgba(10,10,50,1)" });
    t.show(true);
  });

  const Z = -2.36, P = (x, y) => [x, y, Z];
  const wire = (pts) => ctx.wire([pts], { count: Math.max(8, pts.length * 4), speed: 1.7 });
  const wires = {
    a: wire([P(-1.9, 2.75), P(-1.35, 2.75), P(-1.35, 2.5), P(-0.9, 2.5)]),
    b: wire([P(-1.9, 1.8), P(-1.35, 1.8), P(-1.35, 2.1), P(-0.9, 2.1)]),
    c: wire([P(-1.9, 0.85), P(0.05, 0.85), P(0.05, 1.35), P(0.3, 1.35)]),
    g1: wire([P(-0.2, 2.3), P(0.12, 2.3), P(0.12, 1.75), P(0.3, 1.75)]),
    out: wire([P(1.0, 1.55), P(1.35, 1.55), P(1.35, 2.7), P(2.05, 2.7)]),
  };
  const flies = fireflies(ctx, 3.55, -1.6);
  let solved = false, open = 0, tried = 0;
  const gates = gateBoard(ctx, {
    circ, key: "s7",
    sockets: [[-0.55, 2.3, -2.2], [0.65, 1.55, -2.2]],
    tray: [[-0.95, 0.42, 0.85], [0.2, 0.42, 0.85], [1.35, 0.42, 0.85]],
    change: () => { tried++; apply(); },
  });
  makeBit(ctx, -1.95, 0, 0.9, 0.9);
  const cat = makeCat(ctx, 2.3, 0, 0.2, 0.95);

  const want = (a, bb, c) => circuit(GOAL, a, bb, c);
  function apply(quiet) {
    const [a, bb, c] = inputs, full = circ.g1 && circ.g2;
    const v1 = circ.g1 ? OPS[circ.g1](a, bb) : 0, out = full ? OPS[circ.g2](v1, c) : 0;
    wires.a.flow([], !!a); wires.b.flow([], !!bb); wires.c.flow([], !!c);
    wires.g1.flow([], !!v1); wires.out.flow([], !!out);
    let ok = 0;
    flies.paint((x, y, z) => {
      const good = full && circuit(circ, x, y, z) === want(x, y, z);
      ok += good ? 1 : 0;
      return good ? 1 : 0;
    }, a * 4 + bb * 2 + c);
    const was = solved;
    solved = ok === 8;
    open = solved && want(a, bb, c) ? 1 : 0;
    if (solved && !was) {
      open = 1;
      showFor = 4;
      sfx.win();
      cat.go(1.9, 0, -1.55, { dur: 0.8, arc: 1.1 });
      if (finish("s7")) ctx.solved();
      ctx.city(6, 1);
    }
    ctx.lamps.set(0, open);
    ctx.lamps.set(1, out);
    hotsIn.forEach((h, k) => h.el.setAttribute("aria-pressed", String(!!inputs[k])));
    if (!quiet) { ctx.say(text()); announce(`${ok} trên 8 đom đóm sáng. Cửa ${open ? "mở" : "đóng"}`); }
  }
  const text = () => (solved ? CAP.s7[2] : circ.g1 && circ.g2 ? CAP.s7[1] : CAP.s7[0]);
  const hotsIn = [2.75, 1.8, 0.85].map((y, k) => ctx.hot({
    label: `Cầu dao ${names[k]}`, at: [-2.3, y, -2.1], size: 0.94, key: "s7" + "abc"[k],
    tap: () => { inputs[k] ^= 1; levers[k].set(inputs[k]); sfx.clack(inputs[k]); showFor = 0; apply(); },
  }));
  ctx.lamps.place(0, 2.2, 1.4, -1.4, "#ffd27a", 2.4);
  ctx.lamps.place(1, 0.2, 3.0, -0.6, "#9fd8ff", 1.3);
  let showFor = 0, swing = 0;
  ctx.tick((dt) => {
    if (showFor > 0) showFor -= dt;
    const o = open || showFor > 0 ? 1 : 0;
    swing += (o - swing) * Math.min(1, dt * 4);
    hinge.rotation.y = swing * 1.95;
    lockLamp.material.opacity = swing;
  });
  apply(true);
  return { cap: text, zoom: 0.96, enter: gates.enter };
}
