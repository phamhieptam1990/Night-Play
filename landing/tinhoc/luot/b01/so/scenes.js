/* Cảnh các trang sổ bài 1: thẻ dữ liệu, phông nền, máy xử lí, điểm thiếu, bit, thùng đơn vị, ba đề. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { panel, round, fit, squash, machine, textCrate } from "../../core/kit-nha-may.js";
import { screen } from "../../b04/parts.js";
import { DATA, chip, belt, backdrop, SCENE_SAY, stepsLamp, SCORES, avg, num, bits } from "../kit.js";
import { UNITS, box3 } from "../st6.js";
import { shop, sfx } from "./world.js";

const BOX = [-2.3, 0.2, -0.3, 2.3, 5.7, 0.5], VIEW = { yaw: 0.04, pitch: 0.13 };
function base(ctx, y = 4.9) {
  shop(ctx);
  const out = screen(4.2, 1.2);
  out.position.set(0, y, 0);
  ctx.group.add(out);
  const show = (a, b, col = "#8a3f00") => { out.show([a, [b, col]]); out.pop(); };
  return { out, show };
}

export function dataScene(ctx) {
  const s = base(ctx);
  const list = DATA.map((d, i) => {
    const c = chip(ctx.mat, d, 1.35);
    c.position.set(i % 2 ? 0.95 : -0.95, i < 2 ? 3.05 : 1.25, 0.2);
    ctx.group.add(c);
    return c;
  });
  const NAME = { so: "số", chu: "chữ", am: "âm thanh", hinh: "hình ảnh" };
  return {
    box: BOX, view: VIEW,
    set(id) {
      list.forEach((c, i) => { const on = !id || DATA[i].id === id; c.scale.setScalar(on ? 1 : 0.72); if (id && on) squash(c, 0.2); });
      s.show(id ? "Dữ liệu " + NAME[id] : "Dữ liệu", id ? "còn rời rạc" : "số, chữ, âm, hình");
      if (id) ctx.sound.tick();
    },
    why(on) { if (on) s.show("kí hiệu", "cũng là dữ liệu"); },
  };
}

function staged(ctx) {
  const s = base(ctx);
  const back = backdrop(4.2, 2.95);
  back.position.set(0, 2.55, -0.4);
  const stand = belt(ctx.mat, 2.8);
  stand.position.set(0, 0.95, 0.1);
  const c = chip(ctx.mat, DATA[0], 1.1);
  c.position.set(0, 1.65, 0.3);
  ctx.group.add(back, stand, c);
  return { s, back, c };
}
export function infoScene(ctx) {
  const t = staged(ctx);
  const paint = (k) => { t.back.show(k); t.s.show(SCENE_SAY[k][1], SCENE_SAY[k][0]); };
  return {
    box: BOX, view: VIEW,
    set(id) { paint(id || "trong"); if (id) { sfx.flip(ctx); squash(t.back, 0.08); } },
    why(on) { if (on) t.s.show("ý nghĩa", "giúp em quyết định"); },
  };
}

export function procScene(ctx) {
  const s = base(ctx);
  const m = machine(ctx.mat, { color: "#2f8a72", ico: "plus", w: 2.1, h: 1.5, screen: false });
  m.group.position.set(0, 0.35, 0);
  const lamp = stepsLamp(4.4);
  lamp.position.set(0, 3.75, 0);
  const crates = SCORES.map((v, i) => {
    const c = textCrate(ctx.mat, String(v), { w: 0.72, h: 0.72, color: "#ffe2b0" });
    c.position.set((i - 1.5) * 0.95, 2.9, 0.2);
    ctx.group.add(c);
    return c;
  });
  ctx.group.add(m.group, lamp);
  return {
    box: BOX, view: VIEW,
    set(k, o = {}) {
      k = k || 0;
      crates.forEach((c) => (c.visible = k === 0));
      lamp.show(k + 1);
      if (k === 0) s.show("7, 9, 6, 8", "dữ liệu vào máy");
      else if (k === 1) s.show("(7+9+6+8) : 4", "tính trung bình");
      else s.show("7,5 · học khá", "thông tin đưa ra", "#0f6b55");
      if (!o.instant) { m.shake(); ctx.sound.note(k * 2); }
    },
    why(on) { if (on) s.show("xử lí", "tính, so sánh, sắp xếp"); },
  };
}

export function ctxScene(ctx) {
  const s = base(ctx);
  const crates = SCORES.map((v, i) => { const c = textCrate(ctx.mat, String(v), { w: 0.95, h: 0.95, color: "#ffe2b0" }); ctx.group.add(c); return c; });
  const m = machine(ctx.mat, { color: "#2f8a72", ico: "plus", w: 2.1, h: 1.4, screen: false });
  m.group.position.set(0, 0.35, -0.4);
  ctx.group.add(m.group);
  return {
    box: BOX, view: VIEW,
    set(id) {
      const gone = id === "thieu" ? 1 : id === "het" ? 4 : 0;
      const list = gone === 4 ? [] : SCORES.filter((v, i) => !(gone && i === 1));
      crates.forEach((c, i) => c.position.set((i - 1.5) * 1.1, gone === 4 || (gone && i === 1) ? 3.55 : 2.65, gone && i === 1 ? 0.5 : 0.2));
      const a = avg(list);
      s.show(a === null ? "? ? ?" : `trung bình ${num(a)}`, a === null ? "không xác định" : gone ? "thiếu điểm 9" : "đủ bốn điểm", gone ? "#b3261e" : "#0f6b55");
      if (id) { m.shake(!!gone); ctx.sound.tick(); }
    },
    why(on) { if (on) s.show("thiếu dữ liệu", "thông tin có thể sai"); },
  };
}

export function bitScene(ctx) {
  const s = base(ctx, 4.5);
  const key = textCrate(ctx.mat, "h", { w: 1.6, h: 1.6, d: 0.7, color: "#fff0d6" });
  key.position.set(0, 2.55, 0.1);
  const row = panel(4.4, 0.75, null, { px: 140 });
  row.position.set(0, 0.95, 0.2);
  ctx.group.add(key, row);
  const paint = (ch) => {
    key.userData.face.redraw((g, W, H) => fit(g, ch, W / 2, H / 2, W * 0.8, H * 0.7, "#2a1a14"));
    row.redraw((g, W, H) => [...bits(ch)].forEach((v, i) => {
      round(g, (i * W) / 8 + 4, 4, W / 8 - 8, H - 8, 18, v === "1" ? "#ffd65a" : "#2b1613");
      fit(g, v, (i + 0.5) * (W / 8), H / 2 + 2, W / 10, H * 0.66, v === "1" ? "#2a1a14" : "#ffe6c8");
    }));
    s.show(`"${ch}" = 8 bit`, bits(ch));
  };
  return {
    box: BOX, view: VIEW,
    set(id) { paint(id || "h"); if (id) { squash(key, 0.2); ctx.sound.note(3); } },
    why(on) { if (on) s.show("8 bit = 1 byte", "một kí tự ở đây: 1 byte"); },
  };
}

export function unitScene(ctx) {
  const s = base(ctx, 4.7);
  ctx.b.cyl(0, 0.6, 0, 1.75, 1.9, 0.3, "#c99a4e", { seg: 32 });
  const list = UNITS.map((u, i) => { const g = box3(ctx.mat, i); g.position.set(0, 0.75, 0); ctx.group.add(g); return g; });
  return {
    box: BOX, view: VIEW,
    set(k, o = {}) {
      k = k || 0;
      list.forEach((g, i) => (g.visible = i === k));
      s.show(`1 ${UNITS[k].name}`, UNITS[k].line);
      if (!o.instant) { squash(list[k], 0.18); ctx.sound.note(k); }
    },
    why(on) { if (on) s.show("1024", "= 2 mũ 10"); },
  };
}

/* đề: hai thùng, chạy xong thì màn trả lời */
function quizBoxes(ctx, i, q, ans, sub) {
  const s = base(ctx, 4.7);
  const g = box3(ctx.mat, i);
  g.position.set(0, 0.6, 0);
  ctx.group.add(g);
  ctx.b.cyl(0, 0.45, 0, 1.75, 1.9, 0.3, "#c99a4e", { seg: 32 });
  const reset = () => { ctx.stopTimers(); s.show(q, "?"); };
  return {
    box: BOX, view: VIEW, set: reset,
    run(done) {
      reset();
      for (let k = 1; k <= 3; k++) ctx.later(k * 320, () => { squash(g, 0.22); ctx.sound.note(k); });
      ctx.later(1400, () => { s.show(ans, sub, "#0f6b55"); sfx.done(ctx); done(); });
    },
  };
}
export const quizKB = (ctx) => quizBoxes(ctx, 2, "1 KB = ? byte", "1024 byte", "2 mũ 10");
export const quizMB = (ctx) => quizBoxes(ctx, 3, "2 MB = ? KB", "2 048 KB", "2 × 1024");
export function quizCtx(ctx) {
  const t = staged(ctx);
  const reset = () => { ctx.stopTimers(); t.back.show("trong"); t.s.show("39", "dữ liệu hay thông tin?"); };
  return {
    box: BOX, view: VIEW, set: reset,
    run(done) {
      reset();
      ["troi", "kham", "trong"].forEach((k, i) => ctx.later(300 + i * 600, () => { t.back.show(k); sfx.flip(ctx); }));
      ctx.later(2200, () => { t.s.show("Dữ liệu", "chưa có bối cảnh", "#0f6b55"); sfx.done(ctx); done(); });
    },
  };
}
