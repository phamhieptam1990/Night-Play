/* Trang Bit, Giá trị vị trí, Một byte và đề đọc dãy bit: cùng một giàn đĩa. */
import { disc, screen, beads, bin, GOLD, INK } from "../parts.js";
import { puffs } from "../../core/kit-nha-may.js";
import { shop, sfx } from "./world.js";

const BOX = [-2.3, 0, -0.6, 2.3, 5.6, 0.6];

/* n đĩa: hàng 4 (hoặc một hàng nếu n <= 5) */
function rack(ctx, n, y0) {
  shop(ctx);
  const spot = (bit) => (n <= 5 ? [((n - 1) / 2 - bit) * 0.92, y0] : [(1.5 - (bit % 4)) * 1.12, bit > 3 ? y0 + 1.72 : y0]);
  const discs = Array.from({ length: n }, (_, bit) => {
    const d = disc(ctx.mat, 1 << bit, n <= 5 ? 0.4 : 0.46);
    d.group.position.set(...spot(bit), 0.2);
    ctx.group.add(d.group);
    return d;
  });
  const out = screen(4.0, 1.25);
  ctx.group.add(out);
  const r = {
    discs, spot, out,
    value: () => discs.reduce((s, d) => s + d.v * d.weight, 0),
    set(v, instant) { discs.forEach((d, bit) => d.set(v >> bit & 1, instant)); },
    flip(bit) { const d = discs[bit]; d.set(!d.v); d.bump(); ctx.sound.bit(d.v); },
    spots: discs.map((d, bit) => ({ key: "bit" + bit, v: bit, at: [spot(bit)[0], spot(bit)[1] - 0.1, 0.4], size: n <= 5 ? 0.9 : 1.05, label: `Đĩa giá trị ${1 << bit}` })),
  };
  return r;
}

export function bitScene(ctx) {
  const r = rack(ctx, 8, 1.9);
  r.out.position.set(0, 4.9, 0);
  const paint = () => r.out.show([bin(r.value(), 8), ["8 bit = 1 byte", "#8a3f00"]]);
  r.spots[0].hint = true;
  return {
    box: BOX, view: { yaw: 0.05, pitch: 0.14 }, spots: r.spots,
    set() { r.set(0b00010110, true); paint(); },
    tap(bit) {
      r.flip(bit);
      paint();
      return `Đĩa này là 1 bit, đang ${r.discs[bit].v}.`;
    },
    why(on) { on ? r.out.show(["tắt = 0", ["bật = 1", "#8a3f00"]]) : paint(); },
  };
}

export function posScene(ctx) {
  const r = rack(ctx, 5, 1.55);
  const balls = beads(ctx.group, ctx.mat, 31, 0.15, GOLD);
  ctx.b.box(0, 2.55, 0.1, 4.2, 0.12, 0.7, "#e9d3b0", { r: 0.05 });
  r.out.position.set(0, 4.95, 0);
  const paint = (instant) => {
    const on = r.discs.filter((d) => d.v).map((d) => d.weight).reverse();
    const v = r.value();
    r.out.show([on.length ? on.join("+") + " = " + v : "0", [`${bin(v, 5)} = ${v}`, "#8a3f00"]]);
    for (let n = 0; n < 31; n++) {
      if (n >= v) { balls.hide(n); continue; }
      const to = [-1.8 + (n % 11) * 0.36, 2.76 + Math.floor(n / 11) * 0.3, 0.3];
      instant || ctx.reduce ? balls.set(n, ...to) : balls.to(n, ...to, { ms: 300, up: 0.3, delay: n * 9 });
    }
  };
  r.spots[4].hint = true;
  return {
    box: BOX, view: { yaw: -0.06, pitch: 0.16 }, spots: r.spots,
    set() { r.set(19, true); paint(true); },
    tap(bit) {
      r.flip(bit);
      paint();
      sfx.pour(ctx, r.value());
      return r.value() === 19 ? "10011 = 16 + 2 + 1 = 19." : `Đang là ${r.value()}. Cộng các đĩa bật.`;
    },
    why(on) { if (on) r.out.show(["1, 2, 4, 8, 16", ["sang trái: gấp đôi", "#8a3f00"]]); else paint(true); },
  };
}

export function byteScene(ctx) {
  const r = rack(ctx, 8, 1.6);
  r.out.position.set(0, 4.75, 0);
  const spark = puffs(ctx.group, "#ffd08a", 26);
  const text = [["0", "00000000"], ["255", "11111111"], ["256 số", "từ 0 đến 255"], ["255 + 1 → 0", "1|00000000 tràn"]];
  const values = [0, 255, 255, 0];
  let last = 0;
  const show = (i, instant) => {
    ctx.stopTimers();
    r.out.show([text[i][0], [text[i][1], "#8a3f00"]]);
    r.out.pop();
    if (instant) r.set(values[i], true);
    else if (i === 1) for (let b = 0; b < 8; b++) ctx.later(b * 110, () => { r.discs[b].set(1); sfx.marble(ctx, b); });
    else if (i === 3) {
      for (let b = 0; b < 8; b++) ctx.later(b * 110, () => { r.discs[b].set(0); sfx.marble(ctx, 8 - b); });
      ctx.later(900, () => { sfx.over(ctx); spark(-2, 3.6, 0.5); });
    } else { r.set(values[i]); if (values[i] === 255 && values[last] === 255) sfx.done(ctx); }
    last = i;
  };
  return {
    box: BOX, view: { yaw: 0.06, pitch: 0.14 },
    set(i, o = {}) { show(i || 0, o.instant); },
    why(on) { on ? r.out.show(["2⁸ = 256", ["255 = 2⁸ − 1", "#8a3f00"]]) : show(last, true); },
  };
}

export function quizRead(ctx) {
  const r = rack(ctx, 5, 2.2);
  r.out.position.set(0, 4.55, 0);
  const reset = () => { ctx.stopTimers(); r.set(19, true); r.out.show(["10011", ["= ?", INK]]); };
  return {
    box: BOX, view: { yaw: -0.05, pitch: 0.14 }, set: reset,
    run(done) {
      reset();
      let s = [];
      [4, 1, 0].forEach((bit, k) => ctx.later(300 + k * 520, () => { r.discs[bit].bump(); s.push(1 << bit); r.out.show([s.join(" + "), ["10011", "#8a3f00"]]); sfx.marble(ctx, k * 2); }));
      ctx.later(2000, () => { r.out.show(["16+2+1 = 19", ["10011 = 19", "#0f6b55"]]); sfx.done(ctx); done(); });
    },
  };
}
