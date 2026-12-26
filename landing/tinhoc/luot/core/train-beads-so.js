/* Cảnh cho sổ tay hai bài hạt chữ: chạy đúng mã của trang bằng py.js, dây trên là xâu gốc, dây dưới là kết quả. */
import { run } from "./py.js";
import { panel, round, fit } from "./kit-nha-may.js";
import { makeBeads } from "./train-beads.js";
import { join } from "./train-so.js";

const show = (v) => (Array.isArray(v) ? v.join("|") : String(v));

/* o: { len: số hạt nhiều nhất của xâu gốc, src(v), s: tên biến xâu gốc, t: tên biến kết quả, start, mark(v, res) -> (i) => trạng thái, board(res, v), done(res, v), neg, quiz, per } */
export const beadSo = (o) => (ctx) => {
  ctx.mat.uniforms.uAmb.value.setRGB(0.76, 0.77, 0.79);
  ctx.mat.uniforms.uSun.value.setRGB(0.46, 0.43, 0.32);
  ctx.b.box(0, 3, -6, 60, 50, 0.3, "#ffe3ee", { r: 0, glow: 0.6 });
  ctx.b.box(0, -0.75, -0.6, 40, 0.5, 6, "#9fe3d0", { r: 0.2, glow: 0.2 });
  const narrow = () => innerHeight > innerWidth && innerWidth < 700;
  const per = () => (narrow() ? o.per || 6 : 12);
  const main = makeBeads(ctx.group, ctx.mat, { y: o.t ? 2.3 : 0.9, maxPer: per() });
  const out = o.t ? makeBeads(ctx.group, ctx.mat, { y: 0.45, maxPer: per(), rope: "#17986f" }) : null;
  /* dây trên đẩy lên khi dây dưới có hai hàng; chiều cao khung giữ nguyên cho gọn */
  const rows = Math.ceil((o.len || 6) / per()), top = o.t ? 4.5 : rows > 1 ? 4.6 : 3.3;
  const sign = panel(4.2, 0.72, null, { px: 140 });
  sign.position.set(0, top - 0.4, 0);
  sign.visible = false;
  ctx.group.add(sign);
  const board = (s, bg = "#0b3f73") => {
    sign.visible = !!s;
    if (s) sign.redraw((c, W, H) => { round(c, 3, 3, W - 6, H - 6, 30, bg); fit(c, s, W / 2, H / 2 + 3, W - 36, H * 0.6, "#fff", 900, true); });
  };
  if (o.neg) main.index(true, true); else main.index(true, false);
  let job = 0;
  /* điện thoại: cột nút của sổ đứng mép phải, trang có mã chừa chỗ cho nó */
  const half = () => Math.min(o.len || 6, per()) * 0.52 + 0.9;
  const box = () => [-half(), -0.2, -0.4, half() + (!o.quiz && narrow() ? 1.3 : 0), top, 0.5];
  function play(src, v, io, done, instant) {
    const me = ++job;
    ctx.stopTimers();
    const res = run(src, { host: {} });
    const last = (name) => { const t = [...res.trace].reverse().find((s) => s.vars[name] !== undefined); return res.vars[name] ?? t?.vars[name]; };
    main.set(show(last(o.s) ?? o.start ?? ""));
    out?.set("");
    board("");
    const end = () => {
      io.mark(res.error ? res.errorInfo.line : -1);
      if (o.mark) main.states(o.mark(v, res));
      if (out) out.set(show(last(o.t) ?? ""));
      if (res.error) board(res.error.split(":")[0], "#b4123a");
      else if (o.board) board(o.board(res, v));
      done(res);
    };
    if (instant) return end();
    const lines = res.trace.map((s) => s.line);
    lines.slice(0, 14).forEach((l, k) => ctx.later(k * 260, () => me === job && io.mark(l)));
    ctx.later(Math.min(14, lines.length) * 260 + 80, () => {
      if (me !== job) return;
      end();
      if (res.error) main.yank(0);
    });
  }
  const quiet = { mark() {}, out() {} };
  const api = {
    box: box(), view: { yaw: 0.02, pitch: 0.2 },
    set(v, io) {
      if (!io?.mark) { job++; ctx.stopTimers(); main.set(o.start || ""); out?.set(""); board(""); return; }
      play(join(o.src(v), v), v, io, (res) => io.out(o.done ? o.done(res, v) : `in ra <b>${res.output.trim().split("\n").join(" · ")}</b>`), io.instant);
    },
  };
  if (o.quiz) {
    main.set(o.start || "");
    api.run = (done) => play(o.quiz.join("\n"), {}, quiet, (res) => {
      if (!res.error) board("in ra " + res.output.trim().split("\n").join(" · "));
      ctx.sound.ding();
      done();
    });
  }
  return api;
};
