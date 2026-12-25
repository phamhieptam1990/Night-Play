/* Trang chia 2 (từng bước): đống bi chia đôi, số dư rơi vào khay; và trang số nguyên + đề 255 dùng vòng đèn. */
import { built, panel, fit, round, puffs, squash } from "../../core/kit-nha-may.js";
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { beads, screen, bin, GOLD, TEAL } from "../parts.js";
import { bracelet } from "../st7.js";
import { shop, sfx } from "./world.js";

const PILE = [19, 9, 4, 2, 1, 0], REM = [1, 1, 0, 0, 1], CX = -0.55, D = 0.34;

export function divScene(ctx) {
  shop(ctx);
  ctx.b.box(CX, 0.75, 0.2, 3.5, 0.2, 1.1, "#e9d3b0", { r: 0.08 });
  ctx.b.box(CX, 0.34, 0.2, 2.3, 0.62, 0.7, "#8a4a62", { r: 0.1 });
  const balls = beads(ctx.group, ctx.mat, 19, 0.155, TEAL), odd = beads(ctx.group, ctx.mat, 5, 0.18, GOLD);
  const marks = REM.map((_, k) => {
    const g = new THREE.Group(), p = panel(0.8, 0.5);
    g.add(built(ctx.mat, (b) => b.box(0, 0, -0.14, 0.94, 0.6, 0.26, "#b9854a", { r: 0.1 })), p);
    g.position.set(1.8, 3.7 - k * 0.66, 0.3);
    ctx.group.add(g);
    return { g, p };
  });
  const out = screen(3.9, 1.1);
  out.position.set(-0.15, 4.85, 0);
  ctx.group.add(out);
  const mark = (k, v, lit) => marks[k].p.redraw((c, W, H) => {
    round(c, 0, 0, W, H, H * 0.3, lit ? GOLD : "#3a1a44");
    if (v !== undefined) fit(c, String(v), W / 2, H / 2 + 2, W * 0.8, H * 0.86, lit ? "#2a1030" : "#fff");
  });
  const spot = (i, m) => {
    const half = m >> 1;
    if (i >= half * 2) return [CX, 1.02 + Math.ceil(half / 3) * D + (half ? 0.06 : 0), 0.45];
    const side = i < half ? -1 : 1, k = i % half, cols = Math.min(3, half);
    return [CX + side * (0.16 + D / 2 + (side < 0 ? cols - 1 - (k % 3) : k % 3) * D), 1.02 + Math.floor(k / 3) * D, 0.45];
  };
  let cur = 0;
  /* trạng thái k = đã chia k lần; 6 = đọc khay từ dưới lên */
  function show(k, instant) {
    ctx.stopTimers();
    const times = Math.min(k, 5), m = PILE[Math.min(k, 4)];
    for (let i = 0; i < 19; i++) {
      if (i >= m || k >= 5) { balls.hide(i); continue; }
      instant ? balls.set(i, ...spot(i, m)) : balls.to(i, ...spot(i, m), { ms: 340, up: 0.4, delay: i * 14 });
    }
    for (let j = 0; j < 5; j++) { odd.hide(j); mark(j, j < times ? REM[j] : undefined, k >= 6); }
    if (k === 0) out.show(["19 viên", ["chia cho 2", "#8a3f00"]]);
    else if (k <= 5) out.show([`${PILE[k - 1]} : 2 = ${PILE[k]}`, [`dư ${REM[k - 1]}`, "#8a3f00"]]);
    else out.show(["19 = 10011", ["đọc từ dưới lên ↑", "#0f6b55"]]);
    out.pop();
    if (!instant) {
      if (k >= 1 && k <= 5) { sfx.chop(ctx); ctx.later(280, () => { squash(marks[k - 1].g, 0.3); sfx.marble(ctx, REM[k - 1] * 4); }); }
      if (k === 6) REM.forEach((_, j) => ctx.later(j * 230, () => { squash(marks[4 - j].g, 0.3); ctx.sound.note(j); }));
    }
    cur = k;
  }
  return {
    box: [-2.3, 0, -0.6, 2.35, 5.45, 0.6], view: { yaw: 0.04, pitch: 0.16 },
    set(k, o = {}) { show(k || 0, o.instant); },
    why(on) {
      if (on) out.show(["dư = bit", ["lần đầu: bit bên phải", "#8a3f00"]]);
      else show(cur, true);
    },
  };
}

function band(ctx) {
  shop(ctx);
  const br = bracelet(ctx.group, ctx.mat);
  const out = screen(4.0, 1.35);
  out.position.set(0, 4.65, 0);
  ctx.group.add(out);
  ctx.b.box(0, 0.55, -0.2, 3.6, 1.1, 0.9, "#8a4a62", { r: 0.18 });
  return { br, out };
}
const BAND = [-2.65, 0.1, -0.6, 2.65, 5.4, 0.6];

export function intScene(ctx) {
  const r = band(ctx);
  let v = 13;
  const paint = () => { r.br.set(v); r.out.show([String(v), [bin(v, 8), "#8a3f00"]]); r.out.pop(); };
  return {
    box: BAND, view: { yaw: 0.05, pitch: 0.16 },
    set(id) {
      v = id === null ? 13 : +id;
      paint();
      if (id !== null) { sfx.pour(ctx, 6); for (let b = 0; b < 8; b++) if (v >> b & 1) ctx.later(b * 80, () => r.br.pop(b)); }
    },
    why(on) { on ? r.out.show(["1 byte", ["số từ 0 đến 255", "#8a3f00"]]) : paint(); },
  };
}

export function quizMax(ctx) {
  const r = band(ctx), spark = puffs(ctx.group, "#ffe27a", 24);
  const reset = () => { ctx.stopTimers(); r.br.set(0); r.out.show(["????????", ["1 byte lớn nhất?", "#8a3f00"]]); };
  return {
    box: BAND, view: { yaw: -0.08, pitch: 0.18 }, set: reset,
    run(done) {
      reset();
      for (let k = 0; k < 8; k++) ctx.later(200 + k * 230, () => { r.br.set((2 << k) - 1); r.br.pop(k); r.out.show([String((2 << k) - 1), [bin((2 << k) - 1, 8), "#8a3f00"]]); ctx.sound.note(k); });
      ctx.later(2300, () => { sfx.done(ctx); spark(0, 3.2, 0.5); done(); });
    },
  };
}
