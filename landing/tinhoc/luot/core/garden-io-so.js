/* Sổ tay chung của bài 16, 18: mỗi trang một góc vườn có bảng lớn, thẻ giá trị, luống hoa; chạy đúng mã đang hiện.
   view(v, kết quả) -> { head, lines, tone, grow?, cards?: [{ text, kind, sub }] } */
import { createSo } from "./so/so.js";
import { code } from "./so/kind-code.js";
import { qcode } from "../b17/so/qcode.js";
import { tocScene } from "../b17/so/scene-toc.js";
import { island, add, robotIn, sfx } from "../b19/so/world.js";
import { makeBoard } from "./garden-io-board.js";
import { makeCard, makeSprouts } from "./garden-io-props.js";
import { run } from "./py.js";

const text = (l, v) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => v[k]) : l.text(v));

export const pageScene = (o) => (ctx) => {
  island(ctx, [-1.9, -1.15, 1.9, 1.35], o.seed || 5);
  const board = makeBoard(ctx.group, ctx.mat, { w: 3.3, y: 1.3, h: 1.9, z: -0.9 });
  const cards = [0, 1, 2, 3].map(() => add(ctx, makeCard(ctx.group, ctx.mat, ctx.reduce, { w: 0.76, h: 0.66 })));
  const flowers = add(ctx, makeSprouts(ctx.group, ctx.mat, ctx.reduce, { z: 0.72, w: 2.3, d: 0.8 }));
  robotIn(ctx, -1.55, 0.06, 0.35, 0.72);
  let job = 0;
  flowers.group.visible = false;
  const clear = () => { cards.forEach((c) => c.set(null)); flowers.clear(); flowers.group.visible = false; };
  function paint(spec) {
    board.set(spec);
    const list = spec.cards || [], gap = list.length > 3 ? 0.8 : 1;
    cards.forEach((c, i) => {
      const d = list[i];
      if (!d) return c.set(null);
      c.set(d.text, d.kind, d.sub);
      c.put((i - (list.length - 1) / 2) * gap + 0.12, 0.3, spec.grow ? -0.15 : 0.55);
    });
    /* luống chỉ hiện khi trang có trồng cây */
    flowers.group.visible = !!spec.grow;
    if (spec.grow) flowers.grow(spec.grow);
    else flowers.clear();
  }
  const api = {
    box: [-1.85, -0.5, -0.9, 1.85, board.top, 1.25], view: { yaw: 0.04, pitch: 0.34 },
    set(v, io) {
      const me = ++job;
      ctx.stopTimers();
      if (!io?.mark) { clear(); board.set({ head: "đố em", lines: ["?"], tone: "ask" }); return; }
      const res = run(o.src(v).map((l) => text(l, v)).join("\n"), { host: {}, inputs: o.inputs?.(v) || [] });
      const end = () => {
        if (me !== job) return;
        io.mark(-1);
        const spec = o.view(v, res);
        paint(spec);
        io.out(spec.say);
        sfx[spec.tone === "bad" ? "no" : "yes"](ctx);
      };
      clear();
      if (io.instant) return end();
      board.set({ head: "đang chạy", lines: ["…"] });
      let i = 0;
      const next = () => {
        if (me !== job) return;
        const s = res.trace[i++];
        if (!s) return end();
        io.mark(s.line);
        ctx.later(320, next);
      };
      ctx.later(200, next);
    },
  };
  if (o.quiz) api.run = (done) => {
    const res = run(o.quiz.join("\n"), { host: {} });
    paint(o.view({}, res));
    sfx[res.error ? "no" : "done"](ctx);
    ctx.later(500, done);
  };
  return api;
};

export const book = (stage, id, title, pages, entries, print) => createSo({
  id, title, stage, pages, kinds: { code, qcode }, ambient: "day", print,
  toc: {
    scene: tocScene, entries: entries.map(([pid, label, icon, key]) => ({ id: pid, label, icon, key })),
    words: { left: (n) => `Còn ${n} ngăn chưa sáng.`, all: "Cả kệ sáng đèn. Đỉnh!", hint: (got, n) => `Sáng ${got}/${n} ngăn. Chạm một ô để mở.` },
  },
});
export const why = (t, yaw = 0.45, pitch = 0.42) => ({ text: t, view: { yaw, pitch } });
