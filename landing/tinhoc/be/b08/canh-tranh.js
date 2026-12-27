/* Cảnh 5: tranh của em. Đủ màu, con dấu, tẩy, quay lại; xong thì treo lên khung (lưu trên máy này). */
import { N, make, newArt, snapshot, undo, segment, compose, paper } from "./giay.js";
import { COLORS, layout, palette, tool } from "./nut.js";
import { saveArt, framed } from "./tranh.js";
import { star } from "../core/draw2d.js";

export function s5(ctx) {
  const art = ctx.mem("mine", newArt);
  const st = ctx.mem("s5", () => ({ color: 0, mode: "but", n: 0, hung: false }));
  const P = layout(ctx, 4);
  const hang = async (animate) => {
    const pic = make();
    compose(pic.getContext("2d"), art);
    const saved = saveArt(pic);
    st.hung = true;
    ["giay", "tay", "lui", "sao", "treo", "mau0", "mau1", "mau2", "mau3"].forEach((k) => ctx.touch.off(k));
    const f = framed(P.s * 0.86, P.s * 0.86, 0, pic);
    ctx.add(f, P.at[0], P.at[1], P.at[2] + 0.15);
    ctx.touch.add({ key: "khung", obj: f, r: 1, box: [P.s * 0.86, P.s * 0.86], label: "Tranh của em", bob: false, tap: () => ctx.squash(f, 0.08) });
    if (!animate) return;
    ctx.sfx.win();
    ctx.say(saved ? "treo" : "chuacat");
    ctx.bit.cheer();
    await ctx.tween(700, (k) => { f.scale.setScalar(0.4 + 0.6 * k); f.rotation.z = (1 - k) * 0.5; }, ctx.ease.back);
    if (!ctx.alive()) return;
    await ctx.voiceDone();
    ctx.done();
  };
  const paint = (a, b) => {
    if (st.mode === "tay") segment(art.base, a, b, "#000", 0.11, true);
    else segment(art.base, a, b, COLORS[st.color][0], 0.04);
    if (st.mode !== "tay") st.n++;
  };
  const sheet = paper(ctx, art, P.s, P.at, {
    stroke(a, b, first) { if (first) { snapshot(art); ctx.sfx.swoosh(); } paint(a, b); },
    tap(u, v) {
      snapshot(art);
      ctx.sfx.tick();
      if (st.mode !== "sao") return paint([u, v], [u, v]);
      star(art.base.getContext("2d"), u * N, v * N, N * 0.08, COLORS[st.color][0]);
      st.n++;
    },
  });
  const pots = palette(ctx, P.color, (c, i) => { st.color = i; if (st.mode === "tay") st.mode = "but"; mark(); }, st.color);
  const mark = () => ["tay", "sao"].forEach((k) => {
    const it = ctx.touch.get(k);
    if (!it) return;
    it.obj.scale.setScalar(k === st.mode ? 1.18 : 1);
    it.base.copy(it.obj.scale);
  });
  const toggle = (m) => () => { st.mode = st.mode === m ? "but" : m; mark(); ctx.sfx.tick(); };
  tool(ctx, "sao", P.tool(0), toggle("sao"));
  tool(ctx, "tay", P.tool(1), toggle("tay"));
  tool(ctx, "lui", P.tool(2), () => { if (!undo(art)) return ctx.sfx.off(); sheet.redraw(); ctx.sfx.swoosh(); });
  tool(ctx, "treo", P.tool(3), () => { if (!st.n) return ctx.say("vethem"); if (!st.hung) hang(true); });
  mark();
  pots.select(st.color);
  if (st.hung) { hang(false); ctx.done(); }
  else ctx.say("s5");
  ctx.touch.hint(() => !st.hung && (st.n < 4 ? ["giay"] : ["treo"]));
}
