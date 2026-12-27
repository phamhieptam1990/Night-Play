/* Cảnh 4: cầm đồ chơi đưa vào giỏ (giữ nút rồi kéo, hoặc bấm để cầm, bấm lần nữa để thả). Cảnh 5: mê cung phô mai. */
import { mouseRig, hit } from "./man.js";
import { toy, basket, oval, cheese, star } from "./hinh.js";

const BASKET = [0.78, 0.76];
export function s4(ctx) {
  const toys = ctx.mem("toys", () => [["bong", 0.16, 0.24, false], ["xe", 0.52, 0.18, false], ["vit", 0.2, 0.74, false]].map(([kind, u, v, in_]) => ({ kind, u, v, in: in_ })));
  /* món đang cầm nhớ luôn: xoay máy không tuột tay */
  let held = toys[ctx.keep.held] || null, pressedHeld = false;
  const inBasket = () => toys.filter((t) => t.in).length;
  const drop = () => {
    const t = held;
    held = null;
    delete ctx.keep.held;
    if (hit(rig, ...BASKET, 0.22)) {
      t.in = true;
      const n = inBasket() - 1;
      t.u = BASKET[0] - 0.08 + n * 0.08;
      t.v = BASKET[1] - 0.1;
      ctx.sfx.clack(true);
      ctx.bit.mood("happy", 900);
      if (inBasket() === 3) ctx.later(700, () => ctx.done());
      else ctx.say("vaogio");
    } else {
      ctx.sfx.off();
      ctx.say("ngoai");
    }
    rig.dirty();
  };
  const rig = mouseRig(ctx, {
    aim: () => {
      if (held) return [BASKET];
      const t = toys.find((x) => !x.in);
      return t ? [[t.u, t.v]] : [];
    },
    paint(g, w, h) {
      g.fillStyle = "#fff0d8"; g.fillRect(0, 0, w, h);
      oval(g, BASKET[0] * w, BASKET[1] * h, h * 0.26, h * 0.22, held ? "#ffe27a" : "#ffe9bd");
      basket(g, BASKET[0] * w, BASKET[1] * h, h * 0.21);
      for (const t of toys) {
        if (t === held) continue;
        if (!t.in && rig && hit(rig, t.u, t.v, 0.11)) oval(g, t.u * w, t.v * h, h * 0.18, h * 0.18, "#fff6a8");
        toy(g, t.u * w, t.v * h, h * (t.in ? 0.07 : 0.125), t.kind);
      }
      if (held) toy(g, held.u * w, held.v * h - h * 0.02, h * 0.14, held.kind);
    },
    move(u0, v0, u, v) {
      if (held) { held.u = u; held.v = v; }
      return [u, v];
    },
    press() {
      pressedHeld = !!held;
      if (held) return;
      const t = toys.find((x) => !x.in && hit(rig, x.u, x.v, 0.13));
      if (!t) return void ctx.sfx.tick();
      held = t;
      ctx.keep.held = toys.indexOf(t);
      ctx.sfx.swoosh();
      ctx.say("cam");
      rig.dirty();
    },
    release(moved) {
      /* nhấn giữ rồi kéo: thả ngay; chỉ bấm: cầm theo tới lần bấm sau */
      if (held && (pressedHeld || moved)) drop();
    },
  });
  rig.dirty();
  if (inBasket() === 3) ctx.done();
  ctx.say("s4");
  ctx.touch.hint(() => inBasket() < 3 && ["chuot"]);
}

/* mê cung 5 cột x 4 hàng; V: tường dọc ở mép phải ô [cột, hàng]; N: tường ngang ở mép dưới ô [cột, hàng] */
const CW = 0.2, CH = 0.25, T = 0.032;
const V = [[0, 2], [0, 3], [1, 2], [1, 3], [2, 0], [2, 1], [2, 2], [3, 0], [3, 1], [3, 2]];
const N = [[0, 0], [1, 0], [2, 0]];
const WALLS = [
  ...V.map(([c, r]) => [(c + 1) * CW - T / 2, r * CH - T / 2, T, CH + T]),
  ...N.map(([c, r]) => [c * CW - T / 2, (r + 1) * CH - T / 2, CW + T, T]),
];
const mid = (c, r) => [(c + 0.5) * CW, (r + 0.5) * CH];
const PATH = [mid(0, 1), mid(2, 1), mid(2, 3), mid(4, 3), mid(4, 0)];
const inWall = (u, v) => WALLS.some(([x, y, w, h]) => u > x - 0.012 && u < x + w + 0.012 && v > y - 0.016 && v < y + h + 0.016);

export function s5(ctx) {
  const st = ctx.mem("s5", () => ({ done: false, wp: 0 }));
  let bumped = 0, told = 0;
  const [gu, gv] = mid(4, 0);
  const rig = mouseRig(ctx, {
    aim: () => (st.done ? [] : [PATH[Math.min(st.wp, PATH.length - 1)]]),
    paint(g, w, h) {
      g.fillStyle = "#eafbe4"; g.fillRect(0, 0, w, h);
      const [su, sv] = mid(0, 3);
      oval(g, su * w, sv * h, h * 0.09, h * 0.09, "#bfe6ff");
      g.fillStyle = "#8a5ad1";
      for (const [x, y, ww, hh] of WALLS) { g.beginPath(); g.roundRect(x * w, y * h, ww * w, hh * h, h * 0.012); g.fill(); }
      oval(g, gu * w, gv * h, h * 0.12, h * 0.12, "#fff6a8");
      cheese(g, gu * w, gv * h, h * 0.1);
      if (st.done) star(g, gu * w, (gv + 0.14) * h, h * 0.06);
    },
    /* đi từng bước nhỏ, gặp tường thì trượt dọc theo, không quay về đầu */
    move(u0, v0, u, v) {
      const n = Math.ceil(Math.max(Math.abs(u - u0), Math.abs(v - v0)) / 0.008) || 1;
      let x = u0, y = v0, bump = false;
      const du = (u - u0) / n, dv = (v - v0) / n;
      for (let i = 0; i < n; i++) {
        if (!inWall(x + du, y)) x += du; else bump = true;
        if (!inWall(x, y + dv)) y += dv; else bump = true;
      }
      const now = performance.now();
      if (bump && now - bumped > 500) {
        bumped = now;
        ctx.sfx.tick();
        if (now - told > 6000) { told = now; ctx.say("tuong"); }
      }
      const p = PATH[st.wp];
      if (p && Math.hypot((x - p[0]) * 1.33, y - p[1]) < 0.09) st.wp++;
      if (!st.done && Math.hypot((x - gu) * 1.33, y - gv) < 0.12) {
        st.done = true;
        ctx.sfx.win();
        ctx.bit.mood("wow", 1400);
        ctx.say("phomai");
        ctx.voiceDone().then(() => ctx.done());
      }
      return [x, y];
    },
  });
  if (!ctx.keep.placed) { ctx.keep.placed = true; [rig.st.u, rig.st.v] = mid(0, 3); }
  rig.dirty();
  if (st.done) ctx.done();
  ctx.say("s5");
  ctx.touch.hint(() => !st.done && ["chuot"]);
}
