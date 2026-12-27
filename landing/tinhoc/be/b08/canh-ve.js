/* Cảnh 1: chọn màu, vẽ bằng ngón tay. Cảnh 2: tô đầy ba hình; hình hở thì màu chảy ra ngoài, vá lại rồi tô. */
import { N, newArt, snapshot, undo, segment, flood, paper } from "./giay.js";
import { COLORS, layout, palette } from "./nut.js";

export function s1(ctx) {
  const art = ctx.mem("art", newArt);
  const st = ctx.mem("s1", () => ({ color: 0, used: new Set(), len: 0 }));
  const P = layout(ctx, 0);
  const paint = (a, b) => {
    segment(art.base, a, b, COLORS[st.color][0], 0.045);
    st.used.add(st.color);
    st.len += Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (st.used.size >= 3 && st.len > 0.6) ctx.later(900, () => ctx.done());
  };
  let asked = false;
  paper(ctx, art, P.s, P.at, {
    stroke(a, b, first) { if (first) { snapshot(art); ctx.sfx.swoosh(); } paint(a, b); },
    tap(u, v) { snapshot(art); ctx.sfx.tick(); paint([u, v], [u, v]); },
  });
  palette(ctx, P.color, (c, i) => {
    if (st.color !== i && !asked) { asked = true; ctx.say("mau"); }
    st.color = i;
  }, st.color);
  if (st.used.size >= 3 && st.len > 0.6) ctx.done();
  ctx.say("s1");
  ctx.touch.hint(() => {
    if (st.used.size >= 3 && st.len > 0.6) return null;
    return st.used.has(st.color) ? ["mau" + [0, 1, 2, 3].find((i) => !st.used.has(i))] : ["giay"];
  });
}

/* ba hình: nét viền (vẽ lên lớp nét), điểm trong hình, cung bị hở [x, y, r, từ, đến] */
const ring = (g, x, y, rx, ry, a, b) => { g.beginPath(); g.ellipse(x * N, y * N, rx * N, ry * N, 0, a, b); g.stroke(); };
const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x * N, y * N)); g.stroke(); };
const SHAPES = [
  { /* bóng bay: kín */
    draw(g) { ring(g, 0.5, 0.42, 0.26, 0.31, 0, 7); poly(g, [[0.5, 0.73], [0.46, 0.79], [0.54, 0.79], [0.5, 0.73]]); poly(g, [[0.5, 0.79], [0.55, 0.88], [0.46, 0.96]]); },
    inside: (u, v) => Math.hypot((u - 0.5) / 0.26, (v - 0.42) / 0.31) < 1,
  },
  { /* cá: hở trên lưng */
    draw(g) { ring(g, 0.43, 0.52, 0.3, 0.22, -1.15, -2.0 + Math.PI * 2); poly(g, [[0.73, 0.52], [0.93, 0.34], [0.93, 0.7], [0.73, 0.52]]); ring(g, 0.27, 0.46, 0.028, 0.028, 0, 7); },
    inside: (u, v) => Math.hypot((u - 0.43) / 0.3, (v - 0.52) / 0.22) < 1,
    gap: Array.from({ length: 9 }, (_, i) => { const a = -2.0 + (0.85 * i) / 8; return [0.43 + Math.cos(a) * 0.3, 0.52 + Math.sin(a) * 0.22]; }),
  },
  { /* nhà: hở tường phải */
    draw(g) { poly(g, [[0.77, 0.52], [0.77, 0.45], [0.23, 0.45], [0.23, 0.88], [0.77, 0.88], [0.77, 0.76]]); poly(g, [[0.23, 0.45], [0.5, 0.14], [0.77, 0.45]]); },
    inside: (u, v) => u > 0.23 && u < 0.77 && v > 0.45 && v < 0.88,
    gap: Array.from({ length: 9 }, (_, i) => [0.77, 0.52 + (0.24 * i) / 8]),
  },
];
export function s2(ctx) {
  const art = ctx.mem("fill", newArt);
  const st = ctx.mem("s2", () => ({ i: 0, color: 0, patch: false, patched: false }));
  const P = layout(ctx, 0);
  const covered = new Set();
  let busy = false;
  const outline = () => {
    const g = art.lines.getContext("2d");
    g.clearRect(0, 0, N, N);
    g.strokeStyle = "#17305c"; g.lineWidth = N * 0.022; g.lineCap = g.lineJoin = "round";
    const s = SHAPES[Math.min(st.i, 2)];
    s.draw(g);
    if (st.patched) poly(g, s.gap);
  };
  const next = () => {
    art.base.getContext("2d").clearRect(0, 0, N, N);
    art.undo.length = 0;
    st.patch = st.patched = false;
    covered.clear();
    outline();
    sheet.redraw();
  };
  const patch = () => {
    st.patch = false;
    st.patched = true;
    outline();
    sheet.redraw();
    ctx.sfx.clack(true);
    ctx.bit.mood("happy", 900);
    ctx.say("va");
  };
  /* chạm hay vẽ qua chỗ hở: đủ ba phần tư thì liền nét */
  const mend = (p) => {
    const gap = SHAPES[st.i].gap;
    gap.forEach(([x, y], i) => Math.hypot(p[0] - x, p[1] - y) < 0.09 && covered.add(i));
    if (covered.size >= gap.length * 0.7) patch();
  };
  const sheet = paper(ctx, art, P.s, P.at, {
    extra(g) {
      if (!st.patch) return;
      g.save();
      g.strokeStyle = "#ff9f2e"; g.lineWidth = N * 0.024; g.lineCap = "round"; g.setLineDash([N * 0.012, N * 0.036]);
      poly(g, SHAPES[st.i].gap);
      g.restore();
    },
    stroke(a, b) {
      if (!st.patch) return;
      for (let k = 0; k <= 6; k++) if (st.patch) mend([a[0] + ((b[0] - a[0]) * k) / 6, a[1] + ((b[1] - a[1]) * k) / 6]);
    },
    async tap(u, v) {
      if (busy || st.i >= 3) return;
      const s = SHAPES[st.i];
      if (st.patch) {
        if (s.gap.some(([x, y]) => Math.hypot(u - x, v - y) < 0.13)) return patch();
        return ctx.say("chay");
      }
      snapshot(art);
      const spilled = flood(art, u, v, COLORS[st.color][0]);
      ctx.sfx.fizz();
      if (!s.inside(u, v)) return;
      busy = true;
      if (spilled) {
        st.leak = true;
        ctx.bit.mood("wow", 1600);
        ctx.say("chay");
        await ctx.sleep(1800);
        undo(art);
        st.leak = false;
        st.patch = true;
        sheet.redraw();
        busy = false;
        return;
      }
      ctx.say("day_");
      ctx.bit.cheer();
      await ctx.voiceDone();
      await ctx.sleep(500);
      st.i++;
      if (st.i >= 3) return ctx.done();
      next();
      busy = false;
    },
  });
  palette(ctx, P.color, (c, i) => (st.color = i), st.color);
  if (st.leak) { undo(art); st.leak = false; st.patch = true; }
  if (st.i >= 3) ctx.done();
  outline();
  ctx.say(st.patch ? "chay" : "s2");
  ctx.touch.hint(() => !busy && st.i < 3 && ["giay"]);
}
