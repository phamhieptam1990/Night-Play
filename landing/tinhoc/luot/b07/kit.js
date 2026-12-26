/* Khung trạm bài 7: máy giả giữa, tấm báo, chỗ cho đồ vật kéo được. Ba bố cục: tall (máy cao), mid (dọc thấp, iPad), wide (ngang). */
import { phone, board } from "../core/phone-kit.js";
import { tween, squash } from "../core/kit-nha-may.js";

const modeOf = (tall) => (!tall ? "wide" : innerHeight / innerWidth >= 1.8 ? "tall" : "mid");

/* props = số đồ vật đứng quanh máy (0, 1, 4) */
export function rig(ctx, { w = 3.4, h = 4.3, props = 0 } = {}) {
  const ph = phone(ctx.mat, w, h), card = board(4.2, 1.0);
  ctx.group.add(ph.group, card);
  let mode = "tall", pb = 0.5;
  const api = {
    ph, card, w, h,
    get mode() { return mode; },
    get pb() { return pb; },
    note(a, b, col) { card.show(a, b, col); squash(card, 0.12); },
    layout(tall) {
      mode = modeOf(tall);
      pb = mode === "tall" && props ? 2.15 : 0.4;
      ph.group.position.set(0, pb + h / 2, 0);
      card.position.set(mode === "wide" ? (props > 1 ? 5.6 : 5.0) : 0, mode === "wide" ? pb + h * 0.66 : pb + h + 0.66, 0.2);
    },
    box() {
      const side = mode !== "tall" && props ? (props > 1 ? 3.15 : 3.2) : 2.2;
      if (mode === "wide") return [-side, 0.2, 0, props > 1 ? 7.7 : 7.1, pb + h + 0.2, 1];
      return [-side, mode === "tall" ? 0.15 : 0.2, 0, side, pb + h + 1.2, props ? 1.3 : 0.4];
    },
    /* chỗ của đồ vật thứ i trong n món */
    slot(i = 0, n = 1) {
      if (mode === "tall") return [(i - (n - 1) / 2) * 1.1, 1.05, 0.9];
      /* đồ đứng một mình nằm bên trái: mép phải để vuốt lật cảnh */
      if (n === 1) return [-2.55, pb + 0.9, 0.6];
      return [i % 2 ? 2.5 : -2.5, pb + h * 0.66 - Math.floor(i / 2) * 1.8, 0.6];
    },
    /* điểm trên màn hình máy (tỉ lệ 0..1, gốc trên trái) -> toạ độ trạm */
    at: (fx, fy) => [(fx - 0.5) * w, pb + h * (1 - fy), 0.3],
    put(hot, fx, fy, fw, fh) { hot.at.splice(0, 3, ...api.at(fx, fy)); hot.w = fw * w; hot.h = fh * h; },
    onPhone: (x, y) => Math.abs(x) < w / 2 + 0.25 && y > pb - 0.2 && y < pb + h + 0.2,
  };
  return api;
}

export const glide = (o, to, ms = 320) => {
  const a = o.position.clone();
  return tween(ms, (k) => o.position.set(a.x + (to[0] - a.x) * k, a.y + (to[1] - a.y) * k, a.z + (to[2] - a.z) * k));
};

/* đồ vật kéo được: chạm = tap(); kéo thả trúng máy = drop(x, y), trượt ra ngoài thì về chỗ cũ */
export function draggable(ctx, s, obj, o) {
  let home = [0, 0, 0], at = null, hot;
  hot = ctx.hot({
    label: o.label, key: o.key, at: [0, 0, 0], w: o.w || 0.95, h: o.h || 0.95, tap: o.tap,
    drag(e) {
      at = ctx.world(e.clientX, e.clientY, 1);
      obj.position.set(at[0], at[1], 1);
    },
    drop(e, cancel) {
      const p = at;
      at = null;
      if (!cancel && p && s.onPhone(p[0], p[1])) o.drop(p[0], p[1]);
      else glide(obj, home);
    },
  });
  return {
    hot,
    home(p, up = 0) {
      home = p;
      obj.position.set(...p);
      hot.at.splice(0, 3, p[0], p[1] + up, p[2]);
    },
    back: () => glide(obj, home),
  };
}

/* giữ tay đủ lâu mới ăn; chạm nhanh thì short(). Bàn phím (Enter) tính là giữ đủ. */
export function holdable(hot, { ms = 800, long, short, start, cancel }) {
  let t = 0, fired = false;
  const stop = () => { if (t) { clearTimeout(t); t = 0; cancel?.(); } };
  hot.el.addEventListener("pointerdown", () => {
    fired = false;
    start?.();
    t = setTimeout(() => { t = 0; fired = true; long(); }, ms);
  });
  for (const ev of ["pointerup", "pointercancel", "pointerleave"]) hot.el.addEventListener(ev, stop);
  hot.el.addEventListener("contextmenu", (e) => e.preventDefault());
  hot.el.addEventListener("click", (e) => {
    if (!e.detail) return long();
    if (!fired) short?.();
  });
}
