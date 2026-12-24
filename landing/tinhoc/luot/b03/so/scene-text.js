/* Chém câu chữ thành kí tự, máy dập mã ASCII, và đề đếm mã tới G. */
import { textCrate, built, panel, fit, round, puffs } from "../../core/kit-nha-may.js";
import { chars, code } from "../types.js";
import { TEXT } from "../st4.js";
import { shop, movers, sfx } from "./world.js";

const board = (ctx, w, h, x, y, z) => {
  const p = panel(w, h);
  p.position.set(x, y, z);
  ctx.group.add(p);
  p.show = (text, bg = "#f4fffc", ink = "#0d3138") => p.redraw((g, W, H) => {
    round(g, 0, 0, W, H, H * 0.24, bg);
    fit(g, text, W / 2, H / 2, W * 0.9, H * 0.64, ink, 900, true);
  });
  return p;
};
const name = (c) => (c === " " ? "Dấu cách" : `“${c}”`);

export function charScene(ctx) {
  shop(ctx);
  const mv = movers(ctx), dust = puffs(ctx.group, "#fff1cf", 14);
  const list = chars(TEXT), got = new Set();
  const top = board(ctx, 3.6, 0.8, 0, 5.05, 0.3);
  const tiles = list.map((c) => {
    const t = textCrate(ctx.mat, c === " " ? "␣" : c, { w: 0.86, h: 0.86, color: c === " " ? "#bfeee0" : "#fff1cf" });
    ctx.group.add(t);
    return t;
  });
  const saw = built(ctx.mat, (b) => {
    b.cyl(0, 0, 0, 0.42, 0.42, 0.06, "#e3eef0", { rx: Math.PI / 2, seg: 24 });
    for (let i = 0; i < 12; i++) b.cone(Math.cos(i * 0.5236) * 0.47, Math.sin(i * 0.5236) * 0.47, 0, 0.08, 0.18, "#c2d4d8", { rz: i * 0.5236 - Math.PI / 2, seg: 4 });
    b.cyl(0, 0, 0.06, 0.11, 0.11, 0.08, "#ff9f43", { rx: Math.PI / 2 });
  });
  saw.position.set(0, 0.62, 0.5);
  ctx.group.add(saw);
  let spin = 1;
  ctx.tick((dt) => { if (!ctx.reduce) saw.rotation.z -= dt * spin; spin += (1 - spin) * Math.min(1, dt * 3); });
  /* đứng sát thành một câu; đếm tới khối nào khối đó nhích ra trước */
  const at = (i) => {
    const out = got.has(i), gap = out ? 1.12 : 0.9;
    return [((i % 3) - 1) * gap, 3.9 - Math.floor(i / 3) * gap, out ? 0.55 : 0.1];
  };
  const place = (instant) => tiles.forEach((t, i) => mv.go(t, at(i), instant));
  const title = () => top.show(got.size ? `${got.size} / ${list.length} kí tự` : `“${TEXT}”`);
  const spread = () => at;
  return {
    box: [-2.0, 0.1, -0.5, 2.0, 5.55, 0.8], view: { yaw: 0.06, pitch: 0.14 },
    spots: [
      ...list.map((c, i) => ({ key: "c" + i, v: i, at: () => [tiles[i].position.x, tiles[i].position.y, 0.6], size: 0.9, label: `Khối ${i + 1}: ${name(c)}` })),
      { key: "saw", v: "all", at: [0, 0.62, 0.7], size: 1.2, label: "Cưa: chém cả câu thành từng kí tự", hint: true },
    ],
    set() {
      ctx.stopTimers();
      got.clear();
      place(true);
      title();
    },
    tap(v) {
      if (v === "all") {
        spin = 16;
        const rest = list.map((_, i) => i).filter((i) => !got.has(i));
        if (!rest.length) { got.clear(); place(false); title(); sfx.belt(ctx); return "Dồn lại thành một câu. Chém nữa nhé."; }
        rest.forEach((i, k) => ctx.later(k * 90, () => {
          got.add(i);
          mv.go(tiles[i], at(i), false, 0.25);
          title();
          sfx.chop(ctx, i);
          if (k === rest.length - 1) sfx.done(ctx);
        }));
        return `len("${TEXT}") = ${list.length}, kể cả dấu cách.`;
      }
      got.add(v);
      mv.go(tiles[v], at(v), false, 0.4);
      title();
      dust(...at(v));
      sfx.chop(ctx, v);
      if (got.size === list.length) sfx.done(ctx);
      return list[v] === " " ? "Dấu cách cũng là một kí tự!" : `${name(list[v])} là một kí tự.`;
    },
    why(on) {
      [5, 6].forEach((i) => { got[on ? "add" : "delete"](i); mv.go(tiles[i], at(i), false, on ? 0.5 : 0); });
      if (on) { top.show("1 0 ≠ số 10"); sfx.chop(ctx, 3); } else title();
    },
  };
}

export function asciiScene(ctx) {
  shop(ctx);
  const mv = movers(ctx), spark = puffs(ctx.group, "#ffe27a", 18);
  const b = ctx.b;
  b.box(0, 0.35, 0, 2.6, 0.7, 1.3, "#e9c58b", { r: 0.12 });
  for (const x of [-1.25, 1.25]) b.cyl(x, 2.4, -0.55, 0.1, 0.1, 4.1, "#8fb3b8");
  b.box(0, 4.42, -0.4, 2.9, 0.24, 0.7, "#31535c", { r: 0.1 });
  const press = built(ctx.mat, (c) => {
    c.box(0, 0, 0, 1.3, 0.36, 0.8, "#ff6b6b", { r: 0.12 });
    c.cyl(0, 0.55, 0, 0.14, 0.14, 0.8, "#d7e8ea");
    c.box(0, -0.24, 0, 0.95, 0.16, 0.6, "#c94b4b", { r: 0.05 });
  });
  press.position.set(0, 3.55, 0.1);
  ctx.group.add(press);
  const KEYS = ["A", "a", "0", " "];
  const tiles = KEYS.map((c) => {
    const t = textCrate(ctx.mat, c === " " ? "␣" : c, { w: 1.2, h: 1.2, color: c === " " ? "#bfeee0" : "#fff1cf" });
    t.position.set(0, 1.32, 0.15);
    ctx.group.add(t);
    return t;
  });
  const screen = board(ctx, 3.5, 0.95, 0, 5.15, 0.1);
  const strip = board(ctx, 3.9, 0.55, 0, 0.36, 0.72);
  const lever = built(ctx.mat, (c) => { c.cyl(0, 0.42, 0, 0.07, 0.07, 0.85, "#d7e8ea"); c.ball(0, 0.9, 0, 0.24, "#ff9f43"); });
  lever.position.set(1.62, 0.75, 0.4);
  ctx.group.add(lever);
  ctx.b.box(1.62, 0.75, 0.4, 0.6, 0.34, 0.55, "#31535c", { r: 0.1 });
  ctx.label("a ⇄ A", 1.6, 2.15, 0.4, { size: 0.36, color: "#ffffff", halo: "rgba(5,30,36,.9)" });
  let cur = "A";
  const row = "A65 B66 C67 … G71 … K75";
  function show(c, instant, text) {
    cur = c;
    const i = KEYS.indexOf(c);
    tiles.forEach((t, k) => (t.visible = k === i));
    screen.show(text || `${c === " " ? "␣" : c} = ${code(c)}`);
    strip.show("A=65  a=97  0=48  ␣=32", "#10323a", "#ffe9a8");
    if (instant) return;
    mv.go(press, [0, 2.3, 0.1]);
    ctx.later(150, () => { sfx.stamp(ctx, code(c)); mv.pop(tiles[i]); mv.pop(screen); spark(0, 1.9, 0.7); mv.go(press, [0, 3.55, 0.1]); });
  }
  return {
    box: [-2.0, 0, -0.7, 2.1, 5.65, 0.9], view: { yaw: -0.07, pitch: 0.18 },
    spots: [{ key: "flip", v: "flip", at: [1.62, 1.4, 0.5], size: 1.15, label: "Cần gạt đổi chữ hoa, chữ thường", hint: true }],
    set(id, o = {}) {
      ctx.stopTimers();
      mv.go(press, [0, 3.55, 0.1], true);
      show(id ?? "A", o.instant || id === null);
    },
    tap() {
      lever.rotation.z = lever.rotation.z ? 0 : -0.7;
      const low = cur === "a", to = low ? "A" : "a";
      sfx.lever(ctx, !low);
      show(to, false, `${low ? "97 − 32" : "65 + 32"} = ${code(to)}`);
      return low ? "Đổi sang chữ hoa: bớt đúng 32." : "Đổi sang chữ thường: thêm đúng 32.";
    },
    why(on) { on ? (strip.show(row, "#fff3c4"), sfx.voice(ctx, 1)) : strip.show("A=65  a=97  0=48  ␣=32", "#10323a", "#ffe9a8"); mv.pop(strip); },
  };
}

export function quizAscii(ctx) {
  shop(ctx);
  const mv = movers(ctx);
  const tiles = [..."ABCDEFG"].map((c, i) => {
    const x = i < 4 ? (i - 1.5) * 1.05 : (i - 5) * 1.05, y = i < 4 ? 3.55 : 1.55;
    const t = textCrate(ctx.mat, c, { w: 0.86, h: 0.86 });
    t.position.set(x, y, 0.2);
    ctx.group.add(t);
    const n = board(ctx, 0.9, 0.46, x, y - 0.78, 0.4);
    return { t, n, x, y };
  });
  ctx.b.box(0, 2.32, 0, 4.4, 0.16, 1.1, "#e9c58b", { r: 0.06 });
  ctx.b.box(0, 0.32, 0, 4.4, 0.16, 1.1, "#e9c58b", { r: 0.06 });
  const top = board(ctx, 2.6, 0.75, 0, 4.85, 0.2);
  const light = (i, instant) => {
    const d = tiles[i];
    d.n.show(String(65 + i), i === 6 ? "#ffd36b" : "#f4fffc");
    d.n.visible = true;
    mv.go(d.t, [d.x, d.y, 0.55], instant, 0.3);
    top.show(`${"ABCDEFG"[i]} = ${65 + i}`);
  };
  const reset = () => {
    ctx.stopTimers();
    tiles.forEach((d, i) => { d.n.visible = false; mv.go(d.t, [d.x, d.y, 0.2], true); });
    light(0, true);
  };
  return {
    box: [-2.15, 0, -0.5, 2.15, 5.35, 0.9], view: { yaw: 0.06, pitch: 0.16 },
    set: reset,
    run(done) {
      reset();
      for (let i = 1; i < 7; i++) ctx.later(i * 380, () => { light(i); ctx.sound.note(i); });
      ctx.later(7 * 380 + 100, () => { sfx.done(ctx); done(); });
    },
  };
}
