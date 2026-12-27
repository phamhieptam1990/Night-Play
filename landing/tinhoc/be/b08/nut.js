/* Bố cục và nút của bài vẽ. Màn cao: giấy ở trên, màu rồi công cụ thành hai hàng bên dưới. Màn ngang hay thấp: màu cột trái, công cụ cột phải. */
import { shape, group } from "../core/world.js";
import { roundButton } from "../core/models-more.js";
import { star, heart } from "../core/draw2d.js";

export const COLORS = [["#ff5d73", "Màu đỏ"], ["#ffc53d", "Màu vàng"], ["#3ec46d", "Màu xanh lá"], ["#4cb2fa", "Màu xanh dương"]];

export function layout(ctx, nTools, colors = true) {
  const L = ctx.world.layout(), tall = L.rect.h > L.rect.w * 1.12;
  const rows = (colors ? 1 : 0) + (nTools ? 1 : 0);
  if (tall) {
    const s = 3.1, bottom = rows === 2 ? -0.45 : 0.35;
    ctx.frame([-1.65, bottom, -0.3, 1.65, 4.35, 0.6], { yaw: 0, pitch: 0.1, lift: 0 }, true);
    const at = [0, 2.55, 0];
    return { s, at, tall,
      color: (i) => [(i - 1.5) * 0.8, rows === 2 ? 0.55 : 0.3, 0.2],
      tool: (i) => [(i - (nTools - 1) / 2) * 0.8, colors ? -0.25 : 0.3, 0.2] };
  }
  const s = 3.1, gap = 0.9;
  ctx.frame([-2.55, -0.2, -0.3, 2.55, 3.55, 0.6], { yaw: 0, pitch: 0.08, lift: 0 }, true);
  const col = (side, i, n) => [side * (s / 2 + 0.58), 1.65 + ((n - 1) / 2 - i) * gap, 0.2];
  return { s, at: [0, 1.65, 0], tall, color: (i) => col(-1, i, 4), tool: (i) => col(1, i, nTools) };
}

const path = (g, c, w, pts) => {
  g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round";
  g.beginPath(); pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.stroke();
};
export const flower = (g, x, y, r, c = "#ff8fd0") => {
  g.fillStyle = c;
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.42, 0, 7); g.fill(); }
  g.fillStyle = "#ffdd4a"; g.beginPath(); g.arc(x, y, r * 0.38, 0, 7); g.fill();
};
const ICON = {
  tay: [(g, W, H) => {
    g.save(); g.translate(W / 2, H * 0.46); g.rotate(-0.7);
    g.fillStyle = "#ff8fb3"; g.beginPath(); g.roundRect(-W * 0.3, -H * 0.16, W * 0.6, H * 0.32, W * 0.08); g.fill();
    g.fillStyle = "#5aa9ee"; g.fillRect(-W * 0.04, -H * 0.16, W * 0.34, H * 0.32);
    g.restore();
    path(g, "#17305c", W * 0.06, [[W * 0.2, H * 0.82], [W * 0.82, H * 0.82]]);
  }, "#ff8fb3", "Cục tẩy"],
  lui: [(g, W, H) => {
    g.strokeStyle = "#17305c"; g.lineWidth = W * 0.11; g.lineCap = "round";
    g.beginPath(); g.arc(W * 0.52, H * 0.54, W * 0.25, -Math.PI * 0.85, Math.PI * 0.6); g.stroke();
    g.fillStyle = "#17305c"; g.beginPath(); g.moveTo(W * 0.1, H * 0.36); g.lineTo(W * 0.47, H * 0.26); g.lineTo(W * 0.3, H * 0.6); g.fill();
  }, "#a98bff", "Nút quay lại"],
  sao: [(g, W, H) => star(g, W / 2, H * 0.52, W * 0.42), "#ffc53d", "Con dấu ngôi sao"],
  hoa: [(g, W, H) => flower(g, W / 2, H / 2, W * 0.4), "#ff8fd0", "Con dấu bông hoa"],
  tim: [(g, W, H) => heart(g, W / 2, H * 0.52, W * 0.32), "#ff6f7f", "Con dấu trái tim"],
  lat: [(g, W, H) => {
    g.fillStyle = "#17305c";
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(W * (0.5 + k * 0.08), H * 0.5); g.lineTo(W * (0.5 + k * 0.4), H * 0.22); g.lineTo(W * (0.5 + k * 0.4), H * 0.78); g.fill(); }
    g.setLineDash([H * 0.1, H * 0.07]);
    path(g, "#17305c", W * 0.05, [[W / 2, H * 0.14], [W / 2, H * 0.86]]);
    g.setLineDash([]);
  }, "#3ec46d", "Nút lật sang bên kia"],
  treo: [(g, W, H) => {
    g.fillStyle = "#c88a52"; g.fillRect(W * 0.14, H * 0.22, W * 0.72, H * 0.58);
    g.fillStyle = "#cdeeff"; g.fillRect(W * 0.22, H * 0.3, W * 0.56, H * 0.42);
    g.fillStyle = "#57b95c"; g.beginPath(); g.moveTo(W * 0.22, H * 0.72); g.lineTo(W * 0.45, H * 0.46); g.lineTo(W * 0.68, H * 0.72); g.fill();
    g.fillStyle = "#ffc53d"; g.beginPath(); g.arc(W * 0.65, H * 0.42, W * 0.07, 0, 7); g.fill();
  }, "#c88a52", "Treo tranh lên tường"],
};
export function tool(ctx, key, at, tap) {
  const [draw, rim, label] = ICON[key];
  const o = ctx.add(roundButton(draw, rim, 0.34), ...at);
  ctx.touch.add({ key, obj: o, r: 0.36, label, bob: false, tap: () => { ctx.squash(o, 0.25, 260); tap(); } });
  return o;
}
/* bốn lọ màu; lọ đang chọn to hơn và có vòng trắng */
export function palette(ctx, where, pick, picked) {
  const pots = COLORS.map(([c, label], i) => {
    const o = group(shape((b) => {
      b.cyl(0, 0, 0, 0.3, 0.3, 0.14, c, { rx: Math.PI / 2, seg: 30, glow: 0.2 });
      b.ball(-0.09, 0.1, 0.08, 0.055, "#ffffff", { kz: 0.4, glow: 1 });
    }));
    const ring = shape((b) => b.torus(0, 0, 0.05, 0.34, 0.05, "#17305c", { seg: 30 }));
    o.add(ring);
    ctx.add(o, ...where(i));
    ctx.touch.add({ key: "mau" + i, obj: o, r: 0.36, label, bob: false, tap: () => { select(i); ctx.sfx.tick(); pick(c, i); } });
    return { o, ring };
  });
  function select(i) {
    pots.forEach((p, k) => { p.ring.visible = k === i; p.o.scale.setScalar(k === i ? 1.12 : 1); ctx.touch.get("mau" + k).base.copy(p.o.scale); });
  }
  select(picked);
  return { select };
}
