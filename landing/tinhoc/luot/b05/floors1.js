/* Cảnh 1–3: công tắc (Đúng/Sai), nối tiếp (AND), song song (OR). */
import { knife, pendant, sourceBox, plant } from "./props.js";
import { shell, windowAt } from "./house.js";
import { makeBit, makeCat } from "./actors.js";
import { CAP, record, finish } from "./logic.js";
import { sfx } from "../core/sound.js";

const Z = -2.4;
const p = (x, y, z = Z) => [x, y, z];

export function living(ctx) {
  const b = ctx.b;
  shell(b, { wall: "#c9a6c9", floor: "#b98a68", trim: "#6d5a8c", spots: [[0.9, -1.7, 1.5, 0.8], [-2.5, 1.5, 0.45, 0.45]], stripes: 0.5 });
  windowAt(b, -3.04, 1.9, 0.5, "left", "#efe4ff", 1.7, 1.4);
  b.box(0.8, 0.02, 0.35, 3.4, 0.05, 2.3, "#e0607a", { r: 0.02 });
  b.box(0.8, 0.06, 0.35, 2.8, 0.02, 1.8, "#f4c9a0", { r: 0 });
  b.box(0.95, 0.36, -1.78, 2.5, 0.46, 1.05, "#4f7fd0", { r: 0.18 });
  b.box(0.95, 0.82, -2.19, 2.5, 0.72, 0.3, "#5a8cdc", { r: 0.14 });
  for (const x of [-0.35, 2.25]) b.box(x, 0.62, -1.75, 0.34, 0.5, 1.12, "#5a8cdc", { r: 0.15 });
  b.box(0.3, 0.72, -1.93, 0.62, 0.5, 0.18, "#ffcb6b", { rz: 0.16, r: 0.09 });
  b.cyl(2.35, 0.3, 0.9, 0.55, 0.55, 0.08, "#efd3a8");
  b.cyl(2.35, 0.15, 0.9, 0.07, 0.07, 0.3, "#7a5c48");
  b.cyl(2.2, 0.45, 0.9, 0.13, 0.1, 0.2, "#f4f6ff");
  b.box(-3.03, 2.45, -1.55, 0.06, 0.7, 0.9, "#ffd9a0");
  b.box(-2.99, 2.45, -1.55, 0.02, 0.5, 0.7, "#e0607a", { r: 0 });
  plant(b, -2.55, 1.65, 1.25);
  sourceBox(b, -2.6, 1.65);

  const wire = ctx.wire([[p(-2.38, 1.65), p(-1.5, 1.65)], [p(-0.5, 1.65), p(2.4, 1.65), p(2.4, 3.3), p(1.5, 3.38, -0.7)]]);
  const sw = knife(ctx, -1.0, 1.65, Z, { span: 1.0 });
  const lamp = pendant(ctx, 1.5, 2.6, -0.7, 0, { power: 2.5 });
  const bit = makeBit(ctx, -1.7, 0, 0.55, 1.05);
  const cat = makeCat(ctx, -1.05, 2.0, -2.3, 0.85);
  const t1 = ctx.label("ĐÚNG · 1", -1.0, 2.6, -2.1, { size: 0.62 });
  const t0 = ctx.label("SAI · 0", -1.0, 2.6, -2.1, { size: 0.58, color: "#b9c6ff", halo: "rgba(90,120,255,.9)" });
  let on = 0, flips = 0;
  function flip() {
    on ^= 1;
    flips++;
    sw.set(on);
    wire.flow([on]);
    lamp.set(on);
    sfx.clack(on);
    if (on) { sfx.power(); bit.cheer(); } else sfx.off();
    if (flips === 1) { sfx.meow(); cat.go(1.55, 0.6, -1.65, { dur: 0.7, arc: 1.4 }); }
    t1.show(on);
    t0.show(!on);
    ctx.city(0, on);
    hot.el.setAttribute("aria-pressed", String(!!on));
    hot.el.classList.remove("hint");
    ctx.say(CAP.s1[on ? 1 : 2]);
    if (flips >= 2 && finish("s1")) ctx.solved();
    else if (flips === 1) ctx.nudge();
  }
  const hot = ctx.hot({ label: "Cầu dao phòng khách", at: [-1.0, 1.65, -2.15], size: 1.5, tap: flip, key: "s1", hint: true });
  hot.el.setAttribute("aria-pressed", "false");
  wire.flow([0]);
  return { cap: () => CAP.s1[flips ? (on ? 1 : 2) : 0] };
}

export function kitchen(ctx) {
  const b = ctx.b;
  shell(b, { wall: "#8fc0b4", floor: "#d8b48a", trim: "#3f6f78", spots: [[-0.4, -2.1, 2.8, 0.6], [0.2, 0.7, 1.1, 0.9]] });
  windowAt(b, -3.04, 2.0, 0.3, "left", "#e7fff6", 1.5, 1.2);
  b.box(-0.7, 0.42, -2.12, 4.4, 0.84, 0.74, "#f0e2cd", { r: 0.08 });
  b.box(-0.7, 0.89, -2.1, 4.5, 0.1, 0.82, "#7a5c78");
  for (let x = -2.3; x < 1.4; x += 1.05) b.box(x, 0.5, -1.73, 0.4, 0.07, 0.05, "#7a5c78");
  b.box(2.45, 1.15, -2.05, 1.0, 2.3, 0.85, "#e9eeff", { r: 0.2 });
  b.box(2.05, 1.55, -1.6, 0.06, 0.6, 0.06, "#8f9ad0");
  b.cyl(-1.9, 1.1, -2.05, 0.28, 0.24, 0.32, "#e8735a");
  b.cyl(-0.2, 1.03, -2.05, 0.18, 0.18, 0.18, "#ffcb6b");
  b.cyl(0.25, 1.12, -2.05, 0.11, 0.13, 0.36, "#4fae7e");
  b.cyl(0.4, 0.72, 0.75, 0.95, 0.95, 0.1, "#efd3a8", { seg: 24 });
  b.cyl(0.4, 0.36, 0.75, 0.09, 0.2, 0.72, "#7a5c48");
  for (const [x, z] of [[-1.0, 0.95], [1.85, 0.4]]) {
    b.cyl(x, 0.45, z, 0.3, 0.3, 0.1, "#e0607a");
    b.cyl(x, 0.22, z, 0.06, 0.12, 0.42, "#6d5a8c");
  }
  b.cyl(0.25, 0.86, 0.7, 0.3, 0.2, 0.16, "#f4f6ff");
  b.ball(0.18, 0.98, 0.7, 0.13, "#ff8a4c");
  b.ball(0.39, 0.96, 0.75, 0.12, "#ffc23a");
  sourceBox(b, -2.68, 1.7);

  const wire = ctx.wire([
    [p(-2.46, 1.7), p(-1.65, 1.7)],
    [p(-0.85, 1.7), p(0.25, 1.7)],
    [p(1.05, 1.7), p(1.7, 1.7), p(1.7, 3.3), p(2.05, 3.6, -1.6)],
  ], { count: 40 });
  const sws = [knife(ctx, -1.25, 1.7, Z), knife(ctx, 0.65, 1.7, Z)];
  const lamp = pendant(ctx, 2.05, 3.2, -1.6, 0, { power: 2.4, shade: "#4f7fd0", top: 3.8 });
  const bit = makeBit(ctx, -2.0, 0, 0.9, 1.0);
  makeCat(ctx, 2.4, 2.3, -1.9, 0.9);
  const tag = ctx.label("AND", -0.3, 2.5, -2.2, { size: 0.82 });
  const st = [0, 0];
  let learned = false, touched = 0;
  function apply(quiet) {
    const all = wire.flow(st);
    lamp.set(all);
    ctx.city(1, all);
    record("AND", st[0], st[1]);
    hots.forEach((h, k) => h.el.setAttribute("aria-pressed", String(!!st[k])));
    if (all) {
      learned = true;
      tag.show(true);
      if (!quiet) { sfx.power(); bit.cheer(); }
      if (finish("s2")) ctx.solved();
    } else if (!quiet && (st[0] || st[1])) sfx.fizz();
    ctx.say(text(all));
  }
  const text = (all) => CAP.s2[all ? 2 : !touched ? 0 : learned ? 3 : st[0] || st[1] ? 1 : 0];
  function flip(k) {
    touched++;
    record("AND", st[0], st[1]);
    st[k] ^= 1;
    sws[k].set(st[k]);
    sfx.clack(st[k]);
    hots.forEach((h) => h.el.classList.remove("hint"));
    apply();
  }
  const hots = [-1.25, 0.65].map((x, k) =>
    ctx.hot({ label: `Cầu dao ${"AB"[k]} trên dây nối tiếp`, at: [x, 1.7, -2.15], size: 1.3, tap: () => flip(k), key: "s2" + "ab"[k], hint: true }));
  hots.forEach((h) => h.el.setAttribute("aria-pressed", "false"));
  wire.flow(st);
  return {
    cap: () => text(st[0] && st[1]),
    set(a, c) { [a, c].forEach((v, k) => { st[k] = v; sws[k].set(v); }); sfx.clack(1); apply(); },
  };
}

export function bedroom(ctx) {
  const b = ctx.b;
  shell(b, { wall: "#9aa4e6", floor: "#a9826a", trim: "#4c4f94", spots: [[1.5, 0.9, 1.4, 1.2], [-2.5, -0.6, 0.6, 1.1]] });
  windowAt(b, -3.04, 1.95, 0.9, "left", "#e8e9ff", 1.4, 1.3);
  b.box(1.55, 0.25, 0.95, 2.5, 0.38, 1.85, "#6d5a8c", { r: 0.08 });
  b.box(1.55, 0.54, 0.95, 2.4, 0.26, 1.75, "#f4f6ff", { r: 0.12 });
  b.box(1.95, 0.66, 0.95, 1.65, 0.2, 1.82, "#ff7f8f", { r: 0.1 });
  b.box(0.65, 0.76, 0.95, 0.5, 0.2, 1.2, "#ffe3c2", { r: 0.1 });
  b.box(2.85, 0.75, 0.95, 0.16, 1.1, 1.85, "#6d5a8c");
  b.box(-2.7, 0.7, -0.6, 0.7, 0.1, 1.7, "#c9925c");
  for (const z of [-1.35, 0.15]) b.box(-2.7, 0.33, z, 0.6, 0.66, 0.08, "#6d5a8c");
  b.box(-2.8, 1.04, -0.75, 0.1, 0.5, 0.75, "#2b3470", { glow: 0.3 });
  b.cyl(-2.55, 0.83, 0, 0.1, 0.08, 0.17, "#ffcb6b");
  b.box(-3.03, 2.6, -1.0, 0.04, 0.85, 0.65, "#2ec4b6");
  b.ball(-3.0, 2.7, -1.0, 0.18, "#ffd23f", { kx: 0.2, glow: 0.5 });
  b.box(-0.9, 0.03, 0.9, 1.6, 0.05, 1.5, "#2ec4b6", { r: 0.02 });
  sourceBox(b, -2.68, 1.75);

  const branch = (y) => ctx.wire([
    [p(-2.46, 1.75), p(-1.8, 1.75), p(-1.8, y), p(-0.9, y)],
    [p(-0.1, y), p(0.85, y), p(0.85, 1.75), p(2.5, 1.75), p(2.5, 3.3), p(1.95, 3.38, -0.8)],
  ], { count: 26 });
  const wires = [branch(2.5), branch(1.0)];
  const sws = [knife(ctx, -0.5, 2.5, Z), knife(ctx, -0.5, 1.0, Z)];
  const lamp = pendant(ctx, 1.95, 2.55, -0.8, 0, { power: 2.4, color: "#ffb8a0", shade: "#2ec4b6" });
  const bit = makeBit(ctx, -1.6, 0, 0.9, 1.0);
  makeCat(ctx, 1.9, 0.76, 1.1, 1.05);
  const tag = ctx.label("OR", 0.25, 1.75, -2.2, { size: 0.82 });
  const st = [0, 0];
  let touched = 0, one = false, both = false;
  function apply() {
    const any = st[0] | st[1];
    wires.forEach((w, k) => w.flow([st[k]]));
    /* đường hở vẫn thấy sáng phần dây sau chỗ nối khi đường kia thông */
    if (any) wires.forEach((w, k) => { if (!st[k] && st[1 - k]) w.meshes[1].mat.color.setHex(0x4b5585); });
    lamp.set(any);
    ctx.city(2, any);
    record("OR", st[0], st[1]);
    hots.forEach((h, k) => h.el.setAttribute("aria-pressed", String(!!st[k])));
    if (st[0] && st[1]) both = true;
    if (any) {
      one = true;
      tag.show(true);
      if (finish("s3")) ctx.solved();
    }
    ctx.say(text());
  }
  const text = () => (!touched ? CAP.s3[0] : st[0] && st[1] ? CAP.s3[2] : st[0] | st[1] ? CAP.s3[1] : CAP.s3[one || both ? 3 : 0]);
  function flip(k) {
    touched++;
    record("OR", st[0], st[1]);
    const was = st[0] | st[1];
    st[k] ^= 1;
    sws[k].set(st[k]);
    sfx.clack(st[k]);
    if (!was && (st[0] | st[1])) { sfx.power(); bit.cheer(); }
    hots.forEach((h) => h.el.classList.remove("hint"));
    apply();
  }
  const hots = [2.5, 1.0].map((y, k) =>
    ctx.hot({ label: `Cầu dao ${k ? "dưới" : "trên"}, một trong hai đường`, at: [-0.5, y, -2.15], size: 1.15, tap: () => flip(k), key: "s3" + "ab"[k], hint: true }));
  hots.forEach((h) => h.el.setAttribute("aria-pressed", "false"));
  wires.forEach((w) => w.flow([0]));
  return {
    cap: text,
    set(a, c) { [a, c].forEach((v, k) => { st[k] = v; sws[k].set(v); }); sfx.clack(1); apply(); },
  };
}
