/* Đồ dựng cảnh "Điện thoại" (b11, b08, b10): máy giả 3D vẽ bằng canvas, chữ xuống dòng, khuôn mặt, khung trạm. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, fit, round, squash, FONT } from "./kit-nha-may.js";
import { cast as makeCast } from "./phone-cast.js";

export const INK = "#1d1747";

/* chữ xuống dòng quanh tâm x, trả về y của dòng kế tiếp */
export function text(c, str, x, y, maxW, size, color = INK, { weight = 800, align = "center", gap = 1.22 } = {}) {
  c.font = `${weight} ${size}px ${FONT}`;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillStyle = color;
  const lines = [""];
  for (const w of str.split(" ")) {
    const t = lines.at(-1) ? lines.at(-1) + " " + w : w;
    if (lines.at(-1) && c.measureText(t).width > maxW) lines.push(w);
    else lines[lines.length - 1] = t;
  }
  lines.forEach((l, i) => c.fillText(l, x, y + i * size * gap));
  return y + lines.length * size * gap;
}

/* nền một ứng dụng: thanh tên phía trên; trả về y bắt đầu nội dung */
export function app(c, W, H, title, bar = "#4a2fa0", bg = "#f3f0ff") {
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);
  c.fillStyle = bar;
  c.fillRect(0, 0, W, H * 0.12);
  fit(c, title, W / 2, H * 0.064, W * 0.86, H * 0.062, "#fff");
  return H * 0.17;
}

/* bong bóng tin nhắn; me = lệch phải. Trả về y dưới bong bóng. */
export function bubble(c, W, y, str, { me = false, who = "", size = 44, bg, ink } = {}) {
  const max = W * 0.74, x0 = me ? W * 0.2 : W * 0.05;
  c.font = `800 ${size}px ${FONT}`;
  let rows = 1, line = "";
  for (const w of str.split(" ")) {
    const t = line ? line + " " + w : w;
    if (line && c.measureText(t).width > max - 44) { rows++; line = w; } else line = t;
  }
  const h = rows * size * 1.22 + 30 + (who ? size * 0.9 : 0);
  round(c, x0, y, max, h, 34, bg || (me ? "#5b3fd6" : "#fff"));
  let yy = y + 15 + size * 0.6;
  if (who) { text(c, who, x0 + 24, yy - 4, max, size * 0.72, me ? "#e6defd" : "#5b3fd6", { align: "left" }); yy += size * 0.9; }
  text(c, str, x0 + 24, yy, max - 44, size, ink || (me ? "#fff" : INK), { align: "left" });
  return y + h + 18;
}

export function face(c, x, y, r, mood = "happy", skin = "#ffd2a8", hair = "#3b2416") {
  c.save();
  c.fillStyle = hair; c.beginPath(); c.arc(x, y - r * 0.14, r * 1.08, 0, 7); c.fill();
  c.fillStyle = skin; c.beginPath(); c.arc(x, y + r * 0.08, r * 0.9, 0, 7); c.fill();
  c.strokeStyle = c.fillStyle = "#2a1a14"; c.lineWidth = r * 0.1; c.lineCap = "round";
  for (const s of [-1, 1]) {
    c.beginPath();
    if (mood === "sleep") { c.arc(x + s * r * 0.34, y, r * 0.14, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
    else { c.arc(x + s * r * 0.34, y, r * 0.09, 0, 7); c.fill(); }
    if (mood === "mad") { c.beginPath(); c.moveTo(x + s * r * 0.56, y - r * 0.34); c.lineTo(x + s * r * 0.14, y - r * 0.18); c.stroke(); }
  }
  c.beginPath();
  if (mood === "happy") c.arc(x, y + r * 0.28, r * 0.3, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (mood === "sleep") c.arc(x, y + r * 0.46, r * 0.12, 0, 7);
  else c.arc(x, y + r * 0.66, r * 0.28, 1.2 * Math.PI, 1.8 * Math.PI);
  c.stroke();
  c.restore();
}

/* máy giả: thân bo góc + màn hình canvas; show(draw(c, W, H)), pop() */
export function phone(mat, w = 3, h = 4, body = "#2b2350") {
  const g = new THREE.Group();
  g.add(built(mat, (b) => {
    b.box(0, 0, 0, w + 0.22, h + 0.22, 0.24, body, { r: 0.12 });
    b.box(w / 2 + 0.14, h * 0.22, 0, 0.08, 0.6, 0.12, "#8d86b8", { r: 0.03 });
  }));
  /* canvas luôn rộng 570px: cỡ chữ trên màn tỉ lệ theo bề ngang máy */
  const scr = panel(w, h, null, { px: 570 / w });
  scr.position.z = 0.128;
  g.add(scr);
  return {
    group: g,
    show(draw) {
      scr.redraw((c, W, H) => {
        c.save(); c.beginPath(); c.roundRect(0, 0, W, H, 44); c.clip();
        draw(c, W, H);
        c.restore();
      });
    },
    pop: () => squash(g, 0.08),
  };
}

/* ba kiểu bố cục: tall = điện thoại cao (nhân vật đứng dưới máy), mid = dọc thấp/iPad (đứng hai bên), wide = ngang */
const PLAN = {
  tall: { pb: 1.95, card: [0, 6.86], man: 1.45, size: 0.8, prop: [0, 0.3, 1.2], box: [-2.2, 0.05, 0, 2.2, 7.4, 1.5] },
  mid: { pb: 0.45, card: [0, 5.3], man: 2.45, size: 0.8, prop: [2.45, 2.45, 0.6], box: [-3.05, 0.05, 0, 3.05, 5.9, 1.4] },
  wide: { pb: 0.4, card: [5.35, 3.5], man: 2.55, size: 0.85, prop: [4.6, 0.75, 0.6], box: [-3.25, 0.05, 0, 7.45, 4.85, 1.2] },
};
const modeOf = (tall) => (!tall ? "wide" : innerHeight / innerWidth >= 1.8 ? "tall" : "mid");

/* tấm báo phía trên máy: hai dòng chữ thường */
export function board(w = 4.2, h = 0.98) {
  const s = panel(w, h, null, { px: 170 });
  s.show = (a, b, col = "#8a3f00") => s.redraw((c, W, H) => {
    round(c, 0, 0, W, H, H * 0.24, "#fffaf0");
    fit(c, a, W / 2, H * 0.31, W * 0.92, H * 0.45, INK);
    fit(c, b, W / 2, H * 0.73, W * 0.92, H * 0.37, col);
  });
  return s;
}

/* khung trạm: máy giả giữa, tấm báo, hai nhân vật (cast = ["em", "vy"]).
   Trả về { ph, card, cast, note(a, b, màu), layout(tall), box(), prop, at(dy), bottom, h, tick(dt, t) } */
export function base(ctx, { w = 3.4, h = 4.2, cast: ids = [] } = {}) {
  const ph = phone(ctx.mat, w, h), card = board(), who = makeCast(ctx.mat, ids);
  ctx.group.add(ph.group, card, ...who.list.map((p) => p.group));
  let plan = PLAN.tall;
  const api = {
    ph, card, cast: who, h, prop: [0, 0, 0], bottom: 0,
    note(a, b, col) { card.show(a, b, col); squash(card, 0.12); },
    layout(tall) {
      plan = PLAN[modeOf(tall)];
      api.bottom = plan.pb;
      api.prop = plan.prop;
      ph.group.position.set(0, plan.pb + h / 2, 0);
      card.position.set(plan.card[0], plan.card[1], 0.2);
      who.list.forEach((p, i) => { p.group.position.set(i ? plan.man : -plan.man, 0, 0.9); p.group.scale.setScalar(plan.size); });
    },
    box: () => plan.box,
    tick(dt, t) { who.tick(t, dt, ctx.reduce); },
  };
  return api;
}
export { fit, round, squash };
