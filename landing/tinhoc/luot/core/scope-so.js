/* Cảnh trong sổ tay của bài phạm vi biến: cùng sân + phòng kính, chạy đúng đoạn mã đang hiện trên trang.
   Bản xem tĩnh (instant) dừng ngay lúc return để còn thấy biến trong phòng. */
import { scopeWorld, SCOPE_BOX, SCOPE_VIEW } from "./scope-world.js";
import { replay } from "./scope-play.js";
import { tickTweens } from "./kit-nha-may.js";
import { fill } from "./fn-so.js";

export const scopeSoScene = (o) => (ctx) => {
  ctx.mat.uniforms.uAmb.value.setRGB(0.74, 0.76, 0.78);
  ctx.mat.uniforms.uSun.value.setRGB(0.46, 0.43, 0.32);
  const world = scopeWorld(ctx.group, ctx.mat);
  ctx.tick((dt) => tickTweens(dt));
  let job = 0;
  async function go(src, io, instant) {
    const me = ++job;
    ctx.stopTimers();
    world.clear();
    world.instant = instant;
    const res = await replay(world, src, {
      mark: io?.mark ? (i) => io.mark(i) : undefined,
      live: () => me === job,
      /* câu trong đề: chạy nhanh hơn để lời giải không bắt chờ lâu */
      wait: (ms) => (instant ? null : new Promise((r) => ctx.later(io ? ms : ms * 0.4, r))),
      hook: async (s) => {
        if (s.act.name !== "return") return true;
        if (!instant) { await new Promise((r) => ctx.later(io ? 900 : 500, r)); return true; }
        return false;
      },
    });
    if (me !== job) return null;
    io?.mark?.(-1);
    return res || "open";
  }
  return {
    box: SCOPE_BOX, view: SCOPE_VIEW,
    set(v, io) {
      if (!io?.mark) return void world.clear();
      const src = fill(o.src(v), v);
      if (o.out) io.out(o.out(v));
      go(src, io, io.instant);
    },
    run(done) { go(o.quiz.join("\n"), null, false).then((r) => r && done()); },
  };
};
