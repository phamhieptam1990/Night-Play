/* Gửi tin qua ống với hai bảng mã, cân byte của UTF-8, và đề cân chữ Đ. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, fit, round, textCrate, puffs } from "../../core/kit-nha-may.js";
import { toAscii, bytes, code } from "../types.js";
import { MSG } from "../st7.js";
import { shop, movers, sfx } from "./world.js";

function screen(ctx, w, h, x, y, z) {
  const p = panel(w, h);
  p.position.set(x, y, z);
  ctx.group.add(p);
  p.show = (head, text, bg = "#f4fffc") => p.redraw((g, W, H) => {
    round(g, 0, 0, W, H, Math.min(H * 0.24, 50), bg);
    if (head) fit(g, head, W / 2, H * 0.24, W * 0.9, H * 0.24, "#4a2a38", 800);
    fit(g, text, W / 2, head ? H * 0.66 : H / 2, W * 0.92, head ? H * 0.46 : H * 0.6, "#10323a");
  });
  return p;
}

export function pipeScene(ctx) {
  shop(ctx);
  const mv = movers(ctx), spark = puffs(ctx.group, "#ffe27a", 22);
  const b = ctx.b;
  b.box(0, 4.5, -0.35, 4.3, 1.65, 0.35, "#f0609e", { r: 0.17 });
  b.box(0, 0.78, -0.35, 4.3, 1.25, 0.35, "#4d94ff", { r: 0.17 });
  b.cyl(0, 2.5, -0.45, 0.28, 0.28, 2.4, "#a8d8dc", { seg: 18 });
  for (const y of [1.75, 2.55, 3.35]) b.torus(0, y, -0.45, 0.31, 0.06, "#e9c58b", { rx: Math.PI / 2 });
  const theirs = screen(ctx, 4.0, 1.4, 0, 4.5, -0.15), mine = screen(ctx, 4.0, 1.0, 0, 0.78, -0.15);
  const capsule = built(ctx.mat, (c) => { c.ball(0, 0, 0, 0.3, "#ffe27a", { ky: 1.4, glow: 0.7 }); c.torus(0, 0, 0, 0.31, 0.05, "#ff9f43", { rx: Math.PI / 2 }); });
  ctx.group.add(capsule);
  const wheel = built(ctx.mat, (c) => {
    c.torus(0, 0, 0, 0.55, 0.11, "#ff9f43");
    for (let i = 0; i < 3; i++) c.box(0, 0, 0, 1.1, 0.11, 0.11, "#ffd65a", { rz: (i * Math.PI) / 3 });
    c.ball(0, 0, 0.06, 0.17, "#31535c");
  });
  wheel.position.set(1.4, 2.65, 0);
  ctx.group.add(wheel);
  const vname = screen(ctx, 1.5, 0.45, 1.4, 1.75, 0.2);
  const send = built(ctx.mat, (c) => { c.cyl(0, 0, 0, 0.55, 0.62, 0.24, "#31535c"); c.ball(0, 0.12, 0, 0.47, "#ff5d5d", { ky: 0.6, glow: 0.25 }); });
  send.position.set(-1.4, 2.6, 0.1);
  send.rotation.x = 0.7;
  ctx.group.add(send);
  ctx.label("Gửi", -1.4, 1.75, 0.4, { size: 0.46, color: "#ffffff", halo: "rgba(5,30,36,.9)" });
  let uni = false, turn = 0;
  ctx.tick((dt) => (wheel.rotation.z += (turn - wheel.rotation.z) * (ctx.reduce ? 1 : Math.min(1, dt * 7))));
  function fly() {
    ctx.stopTimers();
    mv.pop(send);
    theirs.show("Máy bạn nhận", "…", "#fff0f6");
    capsule.visible = true;
    mv.go(capsule, [0, 1.45, -0.1], true);
    mv.go(capsule, [0, 3.6, -0.1]);
    sfx.pipe(ctx);
    ctx.later(520, () => {
      capsule.visible = false;
      theirs.show("Máy bạn nhận", uni ? MSG : toAscii(MSG), uni ? "#e2fff0" : "#ffe9b8");
      mv.pop(theirs);
      if (uni) { spark(0, 4.5, 0.3); sfx.done(ctx); } else sfx.lost(ctx);
    });
  }
  return {
    box: [-2.2, 0, -0.6, 2.2, 5.4, 0.8], view: { yaw: 0.05, pitch: 0.14 },
    spots: [{ key: "send", v: "send", at: [-1.4, 2.6, 0.4], size: 1.4, label: "Nút gửi tin nhắn", hint: true }],
    set(id, o = {}) {
      ctx.stopTimers();
      uni = id === "uni";
      turn = uni ? -2 : 0;
      vname.show("", uni ? "Unicode" : "ASCII", uni ? "#7ff0c0" : "#ffd65a");
      capsule.visible = false;
      mine.show("Em gõ", MSG);
      theirs.show("Máy bạn nhận", "…", "#fff0f6");
      if (id && !o.instant) { sfx.lever(ctx, uni); ctx.later(260, fly); }
    },
    tap() { fly(); return uni ? "Tới nơi đủ dấu." : "Dấu bay mất: ASCII không có chỗ."; },
  };
}

function scale(ctx) {
  shop(ctx);
  const mv = movers(ctx), b = ctx.b;
  b.box(0, 0.24, 0, 3.6, 0.48, 1.5, "#31535c", { r: 0.16 });
  b.cyl(0, 0.8, 0, 0.22, 0.34, 0.7, "#d7e8ea");
  b.box(0, 1.22, 0, 4.1, 0.2, 1.3, "#e9c58b", { r: 0.08 });
  const show = screen(ctx, 3.9, 1.05, 0, 4.85, 0.1);
  const tile = {};
  for (const c of ["A", "đ", "ê", "ở", "Đ"]) {
    tile[c] = textCrate(ctx.mat, c, { w: 1.35, h: 1.25 });
    tile[c].position.set(0, 3.2, 0.2);
    tile[c].visible = false;
    ctx.group.add(tile[c]);
  }
  const cubes = Array.from({ length: 3 }, () => {
    const u = built(ctx.mat, (c) => c.box(0, 0, 0, 0.82, 0.82, 0.82, "#7ff0c0", { r: 0.14, glow: 0.25 }));
    ctx.group.add(u);
    return u;
  });
  const nums = cubes.map((_, i) => ctx.label(String(i + 1), 0, 0, 0.7, { size: 0.5, color: "#06322c", halo: "rgba(255,255,255,.9)" }));
  /* chữ treo trên cao, mỗi byte là một khối rơi xuống đĩa cân */
  function weigh(c, instant) {
    ctx.stopTimers();
    Object.entries(tile).forEach(([k, t]) => (t.visible = k === c));
    cubes.forEach((u, i) => (u.visible = nums[i].visible = false));
    if (!c) return show.show("", "? byte");
    const n = bytes(c);
    show.show("", instant ? `“${c}” → ${n} byte` : `“${c}” = ${code(c)}`);
    if (!instant) mv.pop(tile[c]);
    for (let i = 0; i < n; i++) {
      const put = () => {
        const x = (i - (n - 1) / 2) * 1.08;
        cubes[i].visible = nums[i].visible = true;
        mv.go(cubes[i], [x, 3.0, 0.2], true);
        mv.go(cubes[i], [x, 1.74, 0.2], instant);
        nums[i].position.set(x, 1.74, 0.75);
        if (!instant) { sfx.byte(ctx, i); if (i === n - 1) show.show("", `“${c}” → ${n} byte`); }
      };
      instant ? put() : ctx.later(300 + i * 380, put);
    }
  }
  return { weigh };
}
const BOX = [-2.2, 0, -0.7, 2.2, 5.45, 0.9];

export function byteScene(ctx) {
  const s = scale(ctx);
  return { box: BOX, view: { yaw: 0.06, pitch: 0.2 }, set: (id, o = {}) => s.weigh(id ?? "A", o.instant || id === null) };
}
export function quizByte(ctx) {
  const s = scale(ctx);
  return {
    box: BOX, view: { yaw: -0.1, pitch: 0.22 },
    set() { s.weigh(null, true); },
    run(done) {
      s.weigh("Đ");
      ctx.later(1500, () => { sfx.done(ctx); done(); });
    },
  };
}
