/* Cảnh của sổ bài 21: các giỏ mang tên biến đổi theo từng vòng; ao tràn khi lặp vô hạn. */
import { makeBasket, makeRadish } from "../../b17/world.js";
import { island, add, robotIn, player, sfx } from "../../b19/so/world.js";
import { tag } from "../../b19/world.js";
import { makePond } from "../world.js";
import { SRC, QUIZ, source } from "./code.js";

const COLORS = ["#ff5d8f", "#8a5cf6"];

/* names: tên biến mỗi giỏ; o.src(v) mã; o.done(kết quả, v) câu kết; o.forever(v) đúng thì không chạy mã mà diễn vòng mãi */
const bins = (names, o) => (ctx) => {
  const n = names.length, gap = 1.7, half = ((n - 1) * gap) / 2 + 0.75;
  island(ctx, [-Math.max(1.8, half + 0.2), -1, Math.max(1.8, half + 0.2), 1.2], o.seed || 5);
  const items = names.map((name, i) => {
    const x = (i - (n - 1) / 2) * gap;
    add(ctx, makeBasket(ctx.group, ctx.mat, x, 0, { name, r: 0.52, size: 0.4 }));
    const radish = add(ctx, makeRadish(ctx.group, ctx.mat, ctx.reduce, { color: COLORS[i], size: 0.44 }));
    let last;
    return {
      set(v, instant) {
        const text = v === null ? null : String(v);
        if (text === last) return;
        last = text;
        radish.set(text);
        if (text === null) return;
        radish.put(x, instant ? 0.45 : 1.3, 0);
        if (!instant) { radish.fly(x, 0.45, 0, { arc: 0.2 }); sfx.pop(ctx, i); }
      },
    };
  });
  const said = tag(ctx.group, 0.34, "#7a2f00").move(0, 1.25, 0.2);
  const pond = o.forever ? add(ctx, makePond(ctx.group, 0, 0.35, 1.5)) : null;
  robotIn(ctx, -half - 0.05, 0.06, 0.8, 0.8);
  const play = player(ctx);
  const clear = () => { play.stop(); ctx.stopTimers(); items.forEach((it) => it.set(null)); said.set(""); pond?.set(0, true); };
  const go = (src, v, io, done, instant) => {
    clear();
    play.go(src, (s, now) => {
      io?.mark(s.line);
      names.forEach((name, i) => { if (s.vars[name] !== undefined) items[i].set(s.vars[name], now); });
      if (s.act?.name === "print" && !now) sfx.yes(ctx);
      return s.act?.name === "test" ? 300 : 440;
    }, done, instant);
  };
  /* vòng không bao giờ xong: diễn vài vòng, ao dâng dần, rồi để đó */
  const spin = (io, instant) => {
    clear();
    items[0].set(1, true);
    const end = () => { pond.set(1, instant); said.set("mãi..."); io.mark(1); io.out("<b>Lặp mãi.</b> k vẫn 1 nên k &lt; 4 đúng hoài."); };
    if (instant) return end();
    let i = 0;
    const next = () => {
      io.mark(1 + (i % 2));
      pond.set(Math.min(1, i / 8));
      said.set(`vòng ${Math.floor(i / 2) + 1}`);
      if (++i < 12) ctx.later(260, next);
      else end();
    };
    next();
  };
  const api = {
    box: [-half - 0.35, -0.5, -0.7, half + 0.15, 1.55, 1], view: { yaw: 0.05, pitch: 0.42 },
    set(v, io) {
      if (!io?.mark) return clear();
      if (o.forever?.(v)) return spin(io, io.instant);
      go(source(o.src(v), v), v, io, (res) => { io.mark(-1); io.out(o.done(res, v)); }, io.instant);
    },
  };
  if (o.quiz) api.run = (done) => {
    if (o.quiz === "quiz2") { spin({ mark() {}, out() {} }, false); ctx.later(3200, done); return; }
    go(QUIZ[o.quiz].join("\n"), {}, null, (res) => { sfx.done(ctx); said.set(`in ra ${res.out}`); done(); });
  };
  return api;
};

const flat = (s) => s.replace(/\n/g, " ");
export const whileBins = bins(["S", "k"], { src: SRC.while, done: ({ out }) => `in ra <b>${out}</b>` });
export const checkBins = bins(["nuoc"], { seed: 9, src: SRC.check,
  done: ({ out }, v) => (v.n >= 10 ? `không lặp lần nào, in <b>${out}</b>` : `lặp rồi in <b>${out}</b>`) });
export const foreverBins = bins(["k"], { seed: 11, src: SRC.forever, forever: (v) => v.off, done: ({ out }) => `in ra <b>${flat(out)}</b> rồi dừng` });
export const breakBins = bins(["k"], { seed: 13, src: SRC.brk,
  done: ({ out }, v) => (v.no ? `không break: in <b>${out}</b>` : `break ở k = ${v.m}: in <b>${out}</b>`) });
export const forBins = bins(["k", "n"], { seed: 17, src: SRC.forwhile, done: ({ out }) => `in ra <b>${flat(out)}</b>` });
export const threeBins = bins(["x"], { seed: 19, src: SRC.three, done: ({ out }) => `in ra <b>${out}</b>` });
export const chrBins = bins(["k"], { seed: 23, src: SRC.chr, done: ({ out }) => `in ra <b>${out}</b>` });
export const quiz1Bins = bins(["k"], { seed: 29, quiz: "quiz1" });
export const quiz2Bins = bins(["k"], { seed: 31, quiz: "quiz2", forever: () => true });
export const quiz3Bins = bins(["k"], { seed: 37, quiz: "quiz3" });
