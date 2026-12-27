/* Cảnh 3: tẩy bùn, rồi dùng nút quay lại khi màu văng ra. Cảnh 4: đóng dấu cánh bướm rồi lật đối xứng. */
import { N, ctx2d, newArt, snapshot, undo, segment, paper } from "./giay.js";
import { layout, tool, flower } from "./nut.js";
import { drawing, star, heart } from "../core/draw2d.js";

const blot = (g, x, y, r, c) => {
  g.fillStyle = c;
  for (const [dx, dy, k] of [[0, 0, 1], [0.8, 0.35, 0.55], [-0.7, 0.55, 0.5], [-0.55, -0.7, 0.6], [0.75, -0.6, 0.45], [0, 1.05, 0.42]]) {
    g.beginPath(); g.arc((x + dx * r) * N, (y + dy * r) * N, r * k * N, 0, 7); g.fill();
  }
};
const MUD = [[0.3, 0.35, 0.11], [0.68, 0.62, 0.12], [0.55, 0.24, 0.08]];
export function s3(ctx) {
  const art = ctx.mem("fix", () => {
    const a = newArt();
    drawing(a.base.getContext("2d"), N, N, 1);
    const g = a.over.getContext("2d");
    MUD.forEach(([x, y, r]) => blot(g, x, y, r, "#8a5a30"));
    return a;
  });
  const st = ctx.mem("s3", () => ({ clean: false, splats: 0, dirty: false }));
  const P = layout(ctx, 2, false);
  let busy = false, check = 0;
  const left = () => {
    const d = ctx2d(art.over).getImageData(0, 0, N, N).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 64) if (d[i] > 100) n++;
    return n;
  };
  const splat = () => {
    snapshot(art);
    const g = art.base.getContext("2d");
    const [x, y] = st.splats ? [0.36, 0.64] : [0.6, 0.4];
    blot(g, x, y, 0.15, st.splats ? "#3ec46d" : "#a98bff");
    st.dirty = true;
    sheet.redraw();
    ctx.sfx.meow();
    ctx.bit.mood("wow", 1400);
    ctx.say("hatxi");
  };
  const clean = async () => {
    if (st.clean) return;
    st.clean = true;
    art.over.getContext("2d").clearRect(0, 0, N, N);
    sheet.redraw();
    ctx.sfx.win();
    ctx.say("sach");
    busy = true;
    await ctx.voiceDone();
    await ctx.sleep(500);
    busy = false;
    splat();
  };
  const rub = (a, b) => {
    if (st.clean) return;
    segment(art.over, a, b, "#000", 0.13, true);
    if (++check % 6 === 0 && left() < 40) clean();
  };
  const sheet = paper(ctx, art, P.s, P.at, {
    stroke: rub,
    end() { if (!st.clean && left() < 40) clean(); },
    tap(u, v) { rub([u - 0.06, v], [u + 0.06, v]); ctx.sfx.tick(); if (!st.clean && left() < 40) clean(); },
  });
  tool(ctx, "tay", P.tool(0), () => ctx.sfx.tick());
  tool(ctx, "lui", P.tool(1), async () => {
    if (busy || !undo(art)) return ctx.sfx.off();
    sheet.redraw();
    ctx.sfx.swoosh();
    if (!st.dirty) return;
    st.dirty = false;
    st.splats++;
    ctx.say("quaylai");
    ctx.bit.cheer();
    busy = true;
    await ctx.voiceDone();
    await ctx.sleep(600);
    busy = false;
    if (st.splats >= 2) return ctx.done();
    splat();
  });
  if (st.splats >= 2) ctx.done();
  if (st.clean && !st.dirty && st.splats < 2) splat();
  else ctx.say(st.dirty ? "hatxi" : "s3");
  ctx.touch.hint(() => (busy ? null : st.dirty ? ["lui"] : !st.clean ? ["tay", "giay"] : null));
}

/* cánh bướm bên trái */
function wing(g) {
  g.strokeStyle = "#17305c"; g.lineWidth = N * 0.018; g.lineJoin = g.lineCap = "round";
  g.beginPath();
  g.moveTo(N * 0.48, N * 0.4);
  g.bezierCurveTo(N * 0.36, N * 0.04, N * -0.02, N * 0.08, N * 0.1, N * 0.4);
  g.bezierCurveTo(N * 0.14, N * 0.52, N * 0.24, N * 0.53, N * 0.48, N * 0.52);
  g.bezierCurveTo(N * 0.12, N * 0.55, N * 0.08, N * 0.93, N * 0.3, N * 0.91);
  g.bezierCurveTo(N * 0.42, N * 0.9, N * 0.47, N * 0.74, N * 0.48, N * 0.66);
  g.stroke();
}
const mirror = (canvas, k = 1) => {
  const g = canvas.getContext("2d"), half = N / 2;
  g.clearRect(half, 0, half, N);
  g.save();
  g.beginPath(); g.rect(half, 0, half * k, N); g.clip();
  g.translate(N, 0); g.scale(-1, 1);
  g.drawImage(canvas, 0, 0, half, N, 0, 0, half, N);
  g.restore();
};
const body = (g) => {
  g.fillStyle = "#35264a";
  g.beginPath(); g.ellipse(N * 0.5, N * 0.53, N * 0.028, N * 0.22, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(N * 0.5, N * 0.28, N * 0.05, 0, 7); g.fill();
  g.strokeStyle = "#35264a"; g.lineWidth = N * 0.012; g.lineCap = "round";
  for (const k of [-1, 1]) { g.beginPath(); g.moveTo(N * 0.5, N * 0.25); g.quadraticCurveTo(N * (0.5 + k * 0.03), N * 0.12, N * (0.5 + k * 0.11), N * 0.1); g.stroke(); }
};
const STAMP = {
  sao: (g, x, y) => star(g, x, y, N * 0.075),
  hoa: (g, x, y) => flower(g, x, y, N * 0.08),
  tim: (g, x, y) => heart(g, x, y, N * 0.058),
};
export function s4(ctx) {
  const art = ctx.mem("fly", () => { const a = newArt(); wing(a.lines.getContext("2d")); return a; });
  const st = ctx.mem("s4", () => ({ stamp: "sao", n: 0, flipped: false }));
  const P = layout(ctx, 4, false);
  const press = (u, v) => {
    if (st.flipped) return;
    /* bên phải để dành cho phép lật: chạm bên đó thì dấu hiện ở bên trái đối xứng */
    const x = Math.min(u, 1 - u, 0.43);
    snapshot(art);
    STAMP[st.stamp](art.base.getContext("2d"), x * N, v * N);
    st.n++;
    sheet.redraw();
    ctx.sfx.clack(true);
    ctx.bit.mood("happy", 700);
  };
  const sheet = paper(ctx, art, P.s, P.at, {
    extra(g) {
      if (st.flipped) return body(g);
      g.save();
      g.strokeStyle = "#9aa6c8"; g.lineWidth = N * 0.01; g.setLineDash([N * 0.03, N * 0.025]);
      g.beginPath(); g.moveTo(N / 2, 0); g.lineTo(N / 2, N); g.stroke();
      g.restore();
    },
    tap: press,
  });
  ["sao", "hoa"].forEach((key, i) => tool(ctx, key, P.tool(i), () => { st.stamp = key; mark(); ctx.sfx.tick(); }));
  const mark = () => ["sao", "hoa"].forEach((k) => {
    const it = ctx.touch.get(k);
    it.obj.scale.setScalar(k === st.stamp ? 1.15 : 0.92);
    it.base.copy(it.obj.scale);
  });
  mark();
  tool(ctx, "lat", P.tool(2), async () => {
    if (st.flipped) return;
    if (st.n < 3) return ctx.say("dongthem");
    st.flipped = true;
    snapshot(art);
    ctx.sfx.swoosh();
    await ctx.tween(900, (k) => { mirror(art.base, k); mirror(art.lines, k); sheet.redraw(); });
    if (!ctx.alive()) return;
    ctx.say("lat");
    ctx.bit.cheer();
    await ctx.voiceDone();
    ctx.done();
  });
  tool(ctx, "lui", P.tool(3), () => {
    if (st.flipped || !undo(art)) return ctx.sfx.off();
    st.n = Math.max(0, st.n - 1);
    sheet.redraw();
    ctx.sfx.swoosh();
  });
  if (st.flipped) { mirror(art.base); mirror(art.lines); ctx.done(); }
  ctx.say("s4");
  ctx.touch.hint(() => !st.flipped && (st.n < 3 ? ["giay"] : ["lat"]));
}
