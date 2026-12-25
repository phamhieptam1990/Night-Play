/* Trang bảng cộng một cột, trang cộng từng cột 1011 + 110, đề cộng 11011 + 11010. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, fit, round, puffs, squash } from "../../core/kit-nha-may.js";
import { beads, screen, bin, GOLD, TEAL, PINK } from "../parts.js";
import { adder } from "../adder.js";
import { shop, sfx } from "./world.js";

export function ruleScene(ctx) {
  shop(ctx);
  ctx.b.box(0, 2.0, -0.35, 4.3, 3.0, 0.25, "#8a4a62", { r: 0.1 });
  ctx.b.box(0, 1.75, -0.14, 4.0, 0.09, 0.12, "#fff0d6", { r: 0.03 });
  for (const x of [-0.9, 0.9]) ctx.b.torus(x, 2.65, -0.18, 0.46, 0.05, "#c98fb0", { seg: 24 });
  const in1 = beads(ctx.group, ctx.mat, 1, 0.4, TEAL), in2 = beads(ctx.group, ctx.mat, 1, 0.4, PINK);
  const low = beads(ctx.group, ctx.mat, 1, 0.4, GOLD), up = beads(ctx.group, ctx.mat, 1, 0.34, GOLD);
  const boom = puffs(ctx.group, "#ffe27a", 24);
  const digit = [-0.9, 0.9].map((x) => {
    const p = panel(0.85, 0.75);
    p.position.set(x, 0.35, 0.2);
    ctx.group.add(p);
    return p;
  });
  const out = screen(3.9, 1.0);
  out.position.set(0, 4.55, 0);
  ctx.group.add(out);
  const paintDigit = (k, v) => digit[k].redraw((c, W, H) => {
    round(c, 0, 0, W, H, H * 0.28, v === undefined ? "#3a1a44" : GOLD);
    if (v !== undefined) fit(c, String(v), W / 2, H / 2 + 3, W * 0.8, H * 0.84, "#2a1030");
  });
  function show(id) {
    ctx.stopTimers();
    const [a, b] = (id || "1+1").split("+").map(Number), s = a + b;
    a ? in1.set(0, -0.9, 2.65, 0.1) : in1.hide(0);
    b ? in2.set(0, 0.9, 2.65, 0.1) : in2.hide(0);
    low.hide(0); up.hide(0);
    paintDigit(0); paintDigit(1);
    out.show([`${a} + ${b} = ${bin(s)}`]);
    out.pop();
    const done = () => { paintDigit(1, s & 1); squash(digit[1], 0.25); if (s > 1) { paintDigit(0, 1); squash(digit[0], 0.25); } };
    if (id === null) return done();
    ctx.later(350, () => {
      if (a) in1.to(0, -0.2, 1.1, 0.4, { ms: 380 });
      if (b) in2.to(0, 0.2, 1.1, 0.4, { ms: 380 });
      sfx.marble(ctx, 2);
    });
    ctx.later(850, () => {
      in1.hide(0); in2.hide(0);
      if (s > 1) { boom(0, 1.1, 0.7); sfx.burst(ctx); up.set(0, 0, 1.1, 0.5); up.to(0, -0.9, 1.1, 0.4, { ms: 480, up: 1.0 }); }
      else if (s === 1) { low.set(0, 0, 1.1, 0.5); low.to(0, 0.9, 1.1, 0.4, { ms: 300, up: 0.2 }); }
      done();
      ctx.sound.bit(s & 1);
    });
  }
  return {
    box: [-2.25, 0, -0.6, 2.25, 5.2, 0.6], view: { yaw: 0.05, pitch: 0.15 },
    set(id) { show(id); },
    why(on) { if (on) out.show(["1 + 1 = 2", ["2 viết là 10", "#8a3f00"]], { big: 1 }); else out.show(["1 + 1 = 10"]); },
  };
}

const ADD = [-2.45, 0, -0.6, 2.45, 6.05, 0.6];
function board(ctx, a, b) {
  shop(ctx);
  const sum = adder(ctx.group, ctx.mat, a, b);
  const out = screen(4.0, 1.0);
  out.position.set(0, 5.5, 0);
  ctx.group.add(out);
  return { sum, out };
}
const snd = (ctx) => (name) => (name === "burst" ? sfx.burst(ctx) : sfx.marble(ctx, name === "tray" ? 5 : 1));

export function addScene(ctx) {
  const r = board(ctx, "1011", "110");
  let cur = 0, job = 0;
  const paint = (k) => r.out.show(k >= 5 ? [["1011 + 110 = 10001", "#2a1030"], ["11 + 6 = 17", "#0f6b55"]]
    : ["1011 + 110", [k ? "…" + r.sum.result() : "= ?", "#8a3f00"]]);
  return {
    box: ADD, view: { yaw: 0.05, pitch: 0.14 },
    set(k, o = {}) {
      k = k || 0;
      const me = ++job;
      if (!o.instant && k === cur + 1) {
        r.sum.show(cur);
        r.sum.step(snd(ctx), () => me === job).then(() => me === job && paint(k));
      } else { r.sum.show(k); paint(k); }
      cur = k;
    },
    why(on) { if (on) r.out.show(["cột phải trước", ["nhớ 1 sang trái", "#8a3f00"]]); else paint(cur); },
  };
}

export function quizAdd(ctx) {
  const r = board(ctx, "11011", "11010");
  let job = 0;
  const reset = () => { job++; ctx.stopTimers(); r.sum.reset(); r.out.show(["11011 + 11010", ["= ?", "#8a3f00"]]); };
  return {
    box: ADD, view: { yaw: -0.05, pitch: 0.16 }, set: reset,
    run(done) {
      reset();
      const me = job;
      /* sáu cột: cột cuối chỉ còn số nhớ */
      (async () => {
        for (let k = 0; k < 6 && me === job; k++) await r.sum.step(snd(ctx), () => me === job);
        if (me !== job) return;
        r.out.show([["= 110101", "#2a1030"], ["27 + 26 = 53", "#0f6b55"]]);
        sfx.done(ctx);
        done();
      })();
    },
  };
}
