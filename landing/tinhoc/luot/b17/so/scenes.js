/* Cảnh của sổ bài 17: các giỏ mang tên biến, giá trị bay vào đúng theo vết chạy; và cái móc treo bảng tên. */
import { makeBasket, makeRadish, mesh, mover, tag } from "../world.js";
import { island, add, robotIn, player, sfx } from "../../b19/so/world.js";
import { nameError } from "../levels.js";
import { SRC, QUIZ, source } from "./code.js";

const COLORS = ["#ff5d8f", "#8a5cf6", "#ff8a1f"];

/* names: tên biến mỗi giỏ; o.src(v) mã đang hiện; o.fmt(tên, giá trị, dòng) chữ trên củ; o.done(kết quả, v) câu kết */
export const bins = (names, o) => (ctx) => {
  const n = names.length, gap = n > 2 ? 1.2 : 1.7, half = ((n - 1) * gap) / 2 + 0.75;
  island(ctx, [-Math.max(1.8, half + 0.2), -1, Math.max(1.8, half + 0.2), 1.2], o.seed || 5);
  const items = names.map((name, i) => {
    const x = (i - (n - 1) / 2) * gap;
    add(ctx, makeBasket(ctx.group, ctx.mat, x, 0, { name, r: 0.52, size: 0.4 }));
    const radish = add(ctx, makeRadish(ctx.group, ctx.mat, ctx.reduce, { color: COLORS[i], size: 0.44 }));
    const long = tag(ctx.group, 0.34, "#7a2f00").move(x, 1.05 + i * 0.45, 0.2);
    let last;
    return {
      set(v, instant) {
        const text = v === null ? null : String(v);
        if (text === last) return;
        last = text;
        const big = text !== null && text.length > 6;
        long.set(big ? text : "");
        radish.set(big ? " " : text);
        if (text === null) return;
        radish.put(x, instant ? 0.45 : 1.7, 0);
        if (!instant) { radish.fly(x, 0.45, 0, { arc: 0.2 }); sfx.pop(ctx, i); }
      },
    };
  });
  robotIn(ctx, -half - 0.05, 0.06, 0.8, 0.8);
  const play = player(ctx);
  const go = (src, v, io, done, instant) => {
    items.forEach((it) => it.set(null));
    play.go(src, (s, now) => {
      io?.mark(s.line);
      names.forEach((name, i) => { if (s.vars[name] !== undefined) items[i].set(o.fmt?.(name, s.vars[name], s.line) ?? s.vars[name], now); });
      return 480;
    }, done, instant);
  };
  const api = {
    box: [-half - 0.35, -0.5, -0.7, half + 0.15, o.top || 1.55, 1], view: { yaw: 0.05, pitch: 0.42 },
    set(v, io) {
      if (!io?.mark) { play.stop(); ctx.stopTimers(); items.forEach((it) => it.set(null)); return; }
      go(source(o.src(v), v), v, io, (res) => { io.mark(-1); io.out(o.done(res, v)); }, io.instant);
    },
  };
  if (o.quiz) api.run = (done) => go(QUIZ[o.quiz].join("\n"), {}, null, (res) => {
    if (res.error) items[0].set("lỗi");
    else if (o.quiz === "quiz2") items.forEach((it, i) => it.set(res.out.split(" ")[i]));
    sfx[res.error ? "no" : "done"](ctx);
    done();
  });
  return api;
};

export const varBins = bins(["x"], { src: SRC.var, done: ({ out }) => `x đang giữ <b>${out}</b>` });
export const assignBins = bins(["x", "y"], { seed: 9, src: SRC.assign, fmt: (name, v, line) => (name === "x" && line >= 2 ? v.toFixed(1) : v),
  done: ({ out }) => `in ra <b>${out}</b>` });
export const swapBins = bins(["x", "y"], { seed: 11, src: SRC.swap,
  done: ({ out }, v) => `in ra <b>${out}</b>: ${v.way ? "đổi được" : "mất số 10"}` });
export const divBins = bins(["phut", "giay"], { seed: 13, src: SRC.divmod,
  done: ({ out }, v) => `${v.s} giây = <b>${out.split(" ")[0]}</b> phút <b>${out.split(" ")[1]}</b> giây` });
export const powBins = bins(["a"], { seed: 17, src: SRC.pow, done: ({ out }) => `in ra <b>${out}</b>` });
export const strBins = bins(["a", "b"], { seed: 19, top: 2, src: SRC.str, done: () => "nhân: lặp xâu. cộng: nối xâu" });
export const quiz1Bins = bins(["kq"], { seed: 23, quiz: "quiz1" });
export const quiz2Bins = bins(["x", "y"], { seed: 29, quiz: "quiz2" });
export const quiz3Bins = bins(["x", "y"], { seed: 31, quiz: "quiz3" });

/* bảng tên treo lên móc: đúng luật thì ở lại, sai thì rơi */
export function hookScene(ctx) {
  island(ctx, [-1.9, -0.9, 1.9, 1.25], 37);
  ctx.group.add(mesh(ctx.mat, (b) => {
    for (const x of [-1.25, 1.25]) b.cyl(x, 0.55, -0.3, 0.06, 0.07, 1.75, "#8a5238", { seg: 8 });
    b.box(0, 1.45, -0.3, 2.7, 0.12, 0.14, "#8a5238", { r: 0.04 });
  }));
  add(ctx, makeBasket(ctx.group, ctx.mat, 0, -0.1, { r: 0.55, bare: true }));
  const holder = mesh(ctx.mat, (b) => b.box(0, 0, 0, 2, 0.55, 0.08, "#ffe2a8", { r: 0.05, glow: 0.4 }));
  ctx.group.add(holder);
  const text = tag(holder, 0.36, "#4a2500").move(0, -0.02, 0.1);
  const move = mover(holder, ctx.reduce);
  ctx.tick((dt) => move.tick(dt));
  robotIn(ctx, -1.4, 0.06, 0.75, 0.8);
  return {
    box: [-1.6, -0.5, -0.55, 1.5, 1.6, 1.1], view: { yaw: 0.04, pitch: 0.4 },
    set(v, io) {
      const why = nameError(v.n);
      ctx.stopTimers();
      io.mark(0);
      text.set(v.n);
      holder.rotation.z = 0;
      move.put(0, 1.04, -0.25);
      const end = () => {
        io.mark(-1);
        if (why) { move.fly(0.55, -0.02, 0.85, { arc: 0.3 }).then(() => (holder.rotation.z = -0.3)); if (!io.instant) sfx.no(ctx); }
        else if (!io.instant) sfx.yes(ctx);
        io.out(why ? `<b>Không được.</b> ${why}` : `<b>Dùng được</b> làm tên biến`);
      };
      if (io.instant) end();
      else { move.put(0, 0.45, 0.8); move.fly(0, 1.04, -0.25, { arc: 0.4 }); ctx.later(560, end); }
    },
  };
}
