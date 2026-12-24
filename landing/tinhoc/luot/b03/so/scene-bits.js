/* Dàn đèn bit trên hai kệ: bảy đèn là 128 mã, gắn đèn thứ tám thì có 256. Và đề bật hết đèn. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, fit, round, puffs } from "../../core/kit-nha-may.js";
import { bitChar } from "../types.js";
import { glow } from "../../core/fx.js";
import { shop, movers, sfx } from "./world.js";

const spot = (bit) => [(1.5 - (bit % 4)) * 1.08, bit > 3 ? 3.3 : 1.35, 0.1];

function rack(ctx) {
  shop(ctx);
  const mv = movers(ctx), spark = puffs(ctx.group, "#ffe27a", 22);
  for (const y of [2.6, 0.65]) ctx.b.box(0, y, -0.1, 4.45, 0.22, 0.85, "#31535c", { r: 0.09 });
  for (const x of [-2.18, 2.18]) ctx.b.box(x, 1.6, -0.35, 0.18, 3.2, 0.3, "#23424a");
  const lamps = Array.from({ length: 8 }, (_, bit) => {
    const g = new THREE.Group();
    const off = built(ctx.mat, (b) => b.ball(0, 0, 0, 0.4, "#5c7f86", { seg: 18, seg2: 14 }));
    const on = built(ctx.mat, (b) => b.ball(0, 0, 0, 0.43, "#ffe27a", { seg: 18, seg2: 14, glow: 1 }));
    const halo = glow(0xffd65a, 1.8, 0.8);
    g.add(built(ctx.mat, (b) => b.cyl(0, -0.48, 0, 0.24, 0.27, 0.28, "#d7e8ea")), off, on, halo);
    const w = panel(0.82, 0.34, (c, W, H) => { round(c, 0, 0, W, H, H / 2, "#10323a"); fit(c, String(1 << bit), W / 2, H / 2, W * 0.9, H * 0.8, "#ffe9a8"); });
    w.position.set(0, -0.92, 0.45);
    g.add(w);
    g.position.set(spot(bit)[0], spot(bit)[1] + 0.45, 0.1);
    ctx.group.add(g);
    return { g, on, off, halo };
  });
  const plus = built(ctx.mat, (b) => {
    b.torus(0, 0, 0, 0.36, 0.06, "#7ff0c0");
    b.box(0, 0, 0, 0.4, 0.1, 0.1, "#7ff0c0", { glow: 0.6 });
    b.box(0, 0, 0, 0.1, 0.4, 0.1, "#7ff0c0", { glow: 0.6 });
  });
  plus.position.set(spot(7)[0], spot(7)[1] + 0.45, 0.1);
  ctx.group.add(plus);
  const screen = panel(4.1, 1.15);
  screen.position.set(0, 5.1, 0);
  ctx.group.add(screen);
  const api = {
    value: 0, n: 7, spark,
    paint(second) {
      lamps.forEach((l, bit) => {
        const lit = !!(api.value & (1 << bit));
        l.g.visible = bit < api.n;
        l.on.visible = l.halo.visible = lit;
        l.off.visible = !lit;
      });
      plus.visible = api.n === 7;
      screen.redraw((c, W, H) => {
        round(c, 0, 0, W, H, H * 0.2, "#f4fffc");
        fit(c, api.value.toString(2).padStart(api.n, "0"), W / 2, H * 0.3, W * 0.9, H * 0.42, "#0d3138", 900, true);
        fit(c, second || `= ${api.value}  →  ${bitChar(api.value)}`, W / 2, H * 0.74, W * 0.92, H * 0.34, "#8a3f00", 900, true);
      });
    },
    pop(bit) { mv.pop(lamps[bit].g); },
  };
  return api;
}
const BOX = [-2.25, 0, -0.6, 2.25, 5.7, 0.7];

export function bitScene(ctx) {
  const r = rack(ctx);
  const spots = Array.from({ length: 7 }, (_, bit) => ({ key: "bit" + bit, v: bit, at: [spot(bit)[0], spot(bit)[1] + 0.3, 0.4], size: 1.0,
    label: `Đèn giá trị ${1 << bit}`, hint: bit === 6 }));
  spots.push({ key: "plus", v: "plus", at: [spot(7)[0], spot(7)[1] + 0.3, 0.4], size: 1.0, label: "Đèn thứ tám, giá trị 128" });
  return {
    box: BOX, view: { yaw: 0.05, pitch: 0.16 }, spots,
    set() { ctx.stopTimers(); r.value = 0; r.n = 7; r.paint(); },
    tap(v) {
      if (v === "plus" && r.n === 7) {
        r.n = 8;
        r.paint();
        r.pop(7);
        r.spark(...spot(7));
        sfx.done(ctx);
        return "Thêm 1 đèn: gấp đôi, 8 bit được 256 kí tự.";
      }
      const bit = v === "plus" ? 7 : v;
      r.value ^= 1 << bit;
      const on = !!(r.value & (1 << bit));
      r.paint();
      r.pop(bit);
      ctx.sound.bit(on);
      if (r.value === 65) { ctx.later(160, () => { sfx.done(ctx); r.spark(0, 4.6, 0.4); }); return "A = 1000001: hai đèn 64 và 1."; }
      return `Đang là ${r.value}. ${r.value > 127 ? "Trên 127: phần mở rộng." : "Ghép cho đủ 65 để ra A."}`;
    },
    why(on) { on ? (r.paint("1 đèn = 1 bit: 0 hoặc 1"), sfx.voice(ctx, 1)) : r.paint(); },
  };
}

export function quizBits(ctx) {
  const r = rack(ctx);
  const reset = () => { ctx.stopTimers(); r.value = 0; r.n = 7; r.paint(); };
  return {
    box: BOX, view: { yaw: -0.08, pitch: 0.18 }, set: reset,
    run(done) {
      reset();
      for (let k = 0; k < 7; k++) ctx.later(200 + k * 270, () => { r.value |= 1 << (6 - k); r.paint(); r.pop(6 - k); ctx.sound.note(k); });
      ctx.later(2300, () => { r.paint("0 → 127: 128 mã"); sfx.done(ctx); r.spark(0, 4.6, 0.4); done(); });
    },
  };
}
