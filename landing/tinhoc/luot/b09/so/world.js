/* Thế giới sổ bài 9: phòng ngủ đêm của bài (bản tường rộng tràn màn), em học sinh, bộ đồ vật d3/sets.js và tiếng riêng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { buildRoom, lightRoom } from "../d3/room.js";
import { makeStudent } from "../d3/student.js";
import { SETS } from "../d3/sets.js";

const clamp = (v) => Math.max(0, Math.min(1, v));

export function room(ctx) {
  const b = ctx.b;
  b.grid(48, 16, 120, 10, "#7b72b4", (u, v) => [u, v + 8, -2.55, 0, 0, 1],
    (u, v) => (0.6 + 0.4 * clamp((v + 8) / 0.8)) * (1 + 0.06 * (Math.floor((u + 30) / 0.52) % 2)));
  b.grid(48, 18, 100, 30, "#8d6660", (u, v) => [u, 0, v + 6.45, 0, 1, 0], (u, v) =>
    Math.min(1, 0.6 + 0.4 * clamp((v + 9) / 0.9)) * (1 + 0.07 * (Math.floor((u + 30) / 0.62) % 2)));
  b.box(0, 0.09, -2.5, 48, 0.18, 0.09, "#54497f");
  const r = buildRoom(ctx.group, ctx.mat, { wide: true });
  const tint = lightRoom(ctx.lamps);
  for (let i = 0; i < 40; i++) ctx.lamps.tick(0.1);
  if (!ctx.reduce) ctx.tick((dt, t) => r.tick(t));
  return tint;
}

/* một màn diễn: các bộ đồ vật trong kinds, mỗi lúc một bộ; show(bộ, trạng thái, nhánh, đứng yên) */
export function play(ctx, camera, kinds, { student: withStudent = true } = {}) {
  const tint = room(ctx);
  const student = makeStudent(ctx.group, ctx.mat);
  student.root.visible = withStudent;
  const made = {};
  for (const k of kinds) {
    const holder = new THREE.Group();
    ctx.group.add(holder);
    made[k] = { set: SETS[k]({ group: holder, mat: ctx.mat, student, camera }), holder };
    holder.visible = false;
  }
  let cur = null, state = "idle", art = "", t0 = 0, now = 0, n = 0;
  const pose = (dt) => {
    if (!cur) return;
    const t = ctx.reduce ? 60 : now - t0;
    student.set(cur.set.pose(t, state, art, ctx.reduce ? 0 : now, ctx.reduce, n) || {});
    student.tick(dt, now, ctx.reduce);
  };
  ctx.tick((dt, t) => { now = t; pose(dt); });
  return {
    box: (k) => made[k].set.box,
    show(kind, next, variant = "", count = 0, instant) {
      if (cur) cur.holder.visible = false;
      cur = made[kind];
      cur.holder.visible = true;
      state = next; art = variant; n = count;
      tint(next);
      now = performance.now() / 1000;
      t0 = now - (instant ? 30 : 0);
      pose(0.016);
    },
  };
}

const fx = (ctx, name, gap, make) => ctx.sound.fx(name, gap, make, 0.35);
export const sfx = {
  ting: (ctx) => fx(ctx, "ting", 120, ({ tone }) => { tone(1175, 0, 0.22, "sine", 0.08); tone(1568, 0.09, 0.3, "sine", 0.07); }),
  glitch: (ctx, k = 0) => fx(ctx, "glitch", 90, ({ tone, hiss }) => {
    for (let i = 0; i < 4; i++) tone(180 + ((i * 7 + k * 3) % 5) * 130, i * 0.045, 0.04, "square", 0.04);
    hiss(0, 0.16, 0.06, "bandpass", 1900, 500, 6);
  }),
  bloop: (ctx, k = 0) => fx(ctx, "bloop", 80, ({ tone }) => { for (let i = 0; i < 3; i++) tone(200 + i * 60 + k * 40, i * 0.13, 0.14, "sine", 0.11, 520 + i * 80); }),
  crawl: (ctx) => fx(ctx, "crawl", 300, ({ tone }) => { for (let i = 0; i < 9; i++) tone(330 + i * 45, i * 0.11, 0.08, "triangle", 0.06, 260 + i * 45); }),
  creak: (ctx) => fx(ctx, "creak", 300, ({ tone, hiss }) => {
    tone(95, 0, 0.55, "sawtooth", 0.05, 160);
    hiss(0.1, 0.4, 0.07, "bandpass", 500, 900, 9);
    for (let i = 0; i < 6; i++) tone(1400 - i * 90, 0.75 + i * 0.14, 0.04, "square", 0.025);
  }),
  hook: (ctx) => fx(ctx, "hook", 250, ({ tone, hiss }) => { hiss(0, 0.35, 0.1, "bandpass", 500, 3200, 2); tone(740, 0.38, 0.2, "triangle", 0.08, 1480); }),
  blips: (ctx, k = 0) => fx(ctx, "blips", 200, ({ tone }) => { for (let i = 0; i < 5; i++) tone(620 + ((i + k) % 3) * 180, i * 0.085, 0.06, "triangle", 0.055); }),
  calm: (ctx) => fx(ctx, "calm", 200, ({ tone }) => [392, 494, 587].forEach((f, i) => tone(f, i * 0.1, 0.55, "sine", 0.07))),
  air: (ctx) => fx(ctx, "air", 200, ({ tone, hiss }) => { hiss(0, 0.7, 0.08, "bandpass", 1200, 4200, 7); tone(1318, 0.15, 0.08, "sine", 0.04); tone(1661, 0.32, 0.08, "sine", 0.04); }),
  clink: (ctx, k = 0) => fx(ctx, "clink", 90, ({ tone, hiss }) => {
    tone(523 * 2 ** (k / 6), 0, 0.3, "triangle", 0.09); tone(1568 * 2 ** (k / 6), 0.01, 0.2, "sine", 0.04); hiss(0, 0.05, 0.07, "highpass", 4000);
  }),
  sweep: (ctx, long) => fx(ctx, "sweep", 200, ({ tone }) => {
    const n = long ? 12 : 5;
    for (let i = 0; i < n; i++) tone(520 + i * 70, i * 0.17, 0.09, "sine", 0.06, 620 + i * 70);
  }),
  found: (ctx) => fx(ctx, "found", 200, ({ tone, hiss }) => { hiss(0, 0.14, 0.1, "bandpass", 2600, 600, 3); [880, 1108, 1320].forEach((f, i) => tone(f, 0.08 + i * 0.07, 0.25, "triangle", 0.06)); }),
  stamp: (ctx, k = 0) => fx(ctx, "stamp", 100, ({ tone, hiss }) => {
    tone(120 - k * 12, 0, 0.22, "sine", 0.14, 60); hiss(0, 0.07, 0.12, "lowpass", 900); tone(660 + k * 110, 0.12, 0.2, "triangle", 0.05);
  }),
};
