/* Cảnh AND (hai cầu dao nối tiếp, nhìn thẳng) và OR (hai làn đua song song, nhìn từ trên xuống). */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { glow } from "../../core/fx.js";
import { knife } from "../props.js";
import { P, TAG, room, bigKnife, bigLamp, source, circuit, xray, pets } from "./room.js";

export function andScene(ctx) {
  room(ctx, { wall: "#8fc0b4", floor: "#d8b48a", trim: "#3f6f78", spots: [[0, -1.9, 2.6, 0.7]], seed: 2 });
  source(ctx, -2.1, 2.45);
  const wire = ctx.wire([
    [P(-2.0, 2.45), P(-1.6, 2.45)],
    [P(-0.4, 2.45), P(0.4, 2.45)],
    [P(1.6, 2.45), P(2.05, 2.45), P(2.05, 5.1), P(0, 5.1, -1.7)],
  ], { count: 40 });
  const sws = [-1, 1].map((x) => bigKnife(ctx, x, 2.45, { span: 0.75, k: 1.3 }));
  const lamp = bigLamp(ctx, 0, 3.95, -1.7, { shade: "#4f7fd0", k: 2 });
  ctx.label("p", -1, 3.35, -2.2, TAG);
  ctx.label("q", 1, 3.35, -2.2, TAG);
  const run = circuit(ctx, lamp, pets(ctx));
  const inside = xray(ctx, [wire]);
  let st = [0, 0];
  return {
    box: [-2.15, 0, -2.4, 2.15, 5.1, -1.0],
    view: { yaw: 0.1, pitch: 0.2 },
    spots: [-1, 1].map((x, k) => ({ key: "pq"[k], v: k, at: [x, 2.45, -2.1], size: 1.6, hint: !k, label: `Cầu dao ${"pq"[k]}. Chạm để gạt` })),
    set(v, { instant } = {}) {
      v.forEach((b, k) => {
        sws[k].set(b, instant);
        if (!instant && b !== st[k]) ctx.sound.clack(b);
      });
      st = [...v];
      run(wire.flow(st), instant);
    },
    why: inside,
  };
}

/* cầu dao đặt nằm trên sàn, cần gạt chạy dọc làn; mở thì xoè ra phía ngoài */
function laneSwitch(ctx, x, side) {
  const g = new THREE.Group();
  g.position.set(x, 0.14, 0);
  g.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  ctx.group.add(g);
  return knife({ ...ctx, group: g }, 0, 0, 0, { span: 1.0, angles: [-side * 0.9, 0] });
}

export function orScene(ctx) {
  room(ctx, { wall: "#8b93dd", floor: "#8a6f8e", trim: "#3f417c", seed: 3 });
  const b = ctx.b, Y = 0.24;
  b.box(0, Y, 2.3, 0.8, 0.5, 0.5, "#5fd3a8", { glow: 0.3 });
  b.box(0, Y + 0.27, 2.3, 0.14, 0.04, 0.34, "#fff7b0", { ry: 0.5, glow: 1 });
  /* hai làn đường sơn trên sàn */
  for (const x of [-1.4, 1.4]) b.box(x, 0.04, 0.0, 0.85, 0.04, 4.8, "#343a78", { r: 0.02 });
  for (const z of [2.3, -1.9]) b.box(0, 0.035, z, 3.65, 0.04, 0.75, "#343a78", { r: 0.02 });
  b.box(0, 1.3, -2.3, 0.14, 2.6, 0.14, "#c4cbe8");
  b.box(0, 2.6, -2.1, 0.12, 0.1, 0.5, "#c4cbe8");
  const lanes = [-1, 1].map((s) => ctx.wire([
    [[0, Y, 2.3], [s * 1.4, Y, 2.3], [s * 1.4, Y, 0.57]],
    [[s * 1.4, Y, -0.57], [s * 1.4, Y, -1.9], [0, Y, -1.9], [0, Y, -2.25], [0, 2.3, -2.2]],
  ], { count: 26, speed: 3.2 }));
  const sws = [-1, 1].map((s) => laneSwitch(ctx, s * 1.4, s));
  const lamp = bigLamp(ctx, 0, 2.15, -1.95, { shade: "#2ec4b6", color: "#ffd9a0", k: 1.5, top: 0.45 });
  ctx.label("p", -2.05, 0.55, 0.95, TAG);
  ctx.label("q", 2.05, 0.55, 0.95, TAG);
  const run = circuit(ctx, lamp, pets(ctx, { bit: [-1.85, 0, 2.3], cat: [1.7, 0, 2.4], k: 0.68 }));
  const inside = xray(ctx, lanes);
  /* đầu đoàn: đốm sáng lớn đua trên mỗi làn, gặp chỗ hở thì đứng lại nhấp nháy */
  const heads = lanes.map(() => { const s = glow(0xffd36b, 1.1, 0.95); ctx.group.add(s); return { s, d: 0 }; });
  const st = [0, 0];
  ctx.tick((dt, t) => heads.forEach((h, k) => {
    const w = lanes[k];
    h.d += dt * (ctx.reduce ? 0 : 2.6);
    if (h.d > w.total) h.d = 0;
    const stuck = h.d > w.stop;
    w.at(stuck ? w.stop : h.d, h.s.position);
    h.s.position.y += 0.08;
    h.s.material.opacity = stuck ? 0.35 + 0.3 * Math.abs(Math.sin(t * 6)) : 0.95;
    if (stuck && h.d > w.stop + 1.6) h.d = 0;
  }));
  function apply(instant) {
    lanes.forEach((w, k) => w.flow([st[k]]));
    run(!!(st[0] | st[1]), instant);
  }
  return {
    box: [-2.2, 0, -2.3, 2.2, 3.0, 2.7],
    view: { yaw: 0, pitch: 1.05, lift: 0 },
    spots: [-1, 1].map((s, k) => ({ key: "pq"[k], v: k, at: [s * 1.4, 0.35, 0], size: 1.6, hint: !k, label: `Cầu dao ${"pq"[k]} trên làn. Chạm để gạt` })),
    set(v, { instant } = {}) {
      if (v) v.forEach((x, k) => { st[k] = x; sws[k].set(x, instant); });
      apply(instant);
    },
    tap(k) {
      st[k] ^= 1;
      sws[k].set(st[k]);
      ctx.sound.clack(st[k]);
      if (st[k]) ctx.later(120, () => ctx.sound.zip(k));
      apply();
      const [p, q] = st;
      if (p && q) return "p = 1, q = 1: cả hai làn thông, đèn sáng.";
      if (p | q) return `p = ${p}, q = ${q}: bịt một làn, điện vẫn tới.`;
      return "p = 0, q = 0: bịt cả hai làn, đèn tắt.";
    },
    why: inside,
  };
}
