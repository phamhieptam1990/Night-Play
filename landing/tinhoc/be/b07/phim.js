/* Phím to chạm được và nhận cả bàn phím thật. Dùng mã phím vật lý (event.code) nên bật bộ gõ tiếng Việt vẫn đúng.
   Không có ô nhập chữ nào: điện thoại không mở bàn phím ảo. */
import { shape, group, panel } from "../core/world.js";

const CODE = { b: ["KeyB"], c: ["KeyC"], g: ["KeyG"], m: ["KeyM"], v: ["KeyV"], h: ["KeyH"], o: ["KeyO"], a: ["KeyA"],
  cach: ["Space"], xoa: ["Backspace", "Delete"], xuong: ["Enter", "NumpadEnter"] };
export const COLOR = { b: "#ff8f9f", c: "#6cc4ff", g: "#ffc53d", m: "#ffa066", v: "#a9b8ff", h: "#ff9fd0", o: "#7fd99a", a: "#c2a0ff", cach: "#8fd3c8", xoa: "#ffb0a0", xuong: "#9fdc86" };

const text = (s, size = 0.78) => (g, W, H) => {
  g.fillStyle = "#17305c";
  g.font = `900 ${H * size}px ui-rounded, system-ui, sans-serif`;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(s, W / 2, H * 0.54);
};
const icon = {
  cach: (g, W, H) => path(g, H * 0.13, [[W * 0.18, H * 0.35], [W * 0.18, H * 0.68], [W * 0.82, H * 0.68], [W * 0.82, H * 0.35]]),
  xoa: (g, W, H) => {
    path(g, H * 0.09, [[W * 0.14, H * 0.5], [W * 0.36, H * 0.2], [W * 0.86, H * 0.2], [W * 0.86, H * 0.8], [W * 0.36, H * 0.8], [W * 0.14, H * 0.5]]);
    path(g, H * 0.09, [[W * 0.49, H * 0.36], [W * 0.71, H * 0.64]]);
    path(g, H * 0.09, [[W * 0.71, H * 0.36], [W * 0.49, H * 0.64]]);
  },
  xuong: (g, W, H) => {
    path(g, H * 0.11, [[W * 0.76, H * 0.2], [W * 0.76, H * 0.6], [W * 0.26, H * 0.6]]);
    path(g, H * 0.11, [[W * 0.42, H * 0.4], [W * 0.24, H * 0.6], [W * 0.42, H * 0.8]]);
  },
};
function path(g, w, pts) {
  g.strokeStyle = "#17305c"; g.lineWidth = w; g.lineCap = g.lineJoin = "round";
  g.beginPath(); pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.stroke();
}

/* phím: gốc ở đáy, mặt chữ quay ra +z */
export function cap(id, w = 0.98, h = 0.66) {
  const g = group(shape((b) => {
    b.box(0, h / 2, 0, w, h, 0.46, COLOR[id], { r: 0.13 });
    b.box(0, h / 2 + 0.01, 0.22, w - 0.14, h - 0.12, 0.05, "#ffffff", { r: 0.024 });
  }));
  const face = icon[id] ? panel(Math.min(w - 0.2, 1.1), h - 0.14, icon[id], { px: 170 }) : panel(h - 0.12, h - 0.12, text(id.toUpperCase()), { px: 190 });
  face.position.set(0, h / 2 + 0.01, 0.252);
  g.add(face);
  return g;
}

/* bộ phím của một cảnh: add(id, {x,y,z,w,h,label,press(), obj}) */
export function board(ctx) {
  const keys = {};
  const fire = (id) => {
    const k = keys[id];
    if (!k) return;
    const y = k.y;
    ctx.sfx.clack(true);
    ctx.tween(200, (t, raw) => (k.cap.position.y = y - Math.sin(raw * Math.PI) * 0.12), (x) => x);
    k.press();
  };
  ctx.listen("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector(".scrim")) return;
    const id = Object.keys(keys).find((k) => CODE[k].includes(e.code));
    if (!id) return;
    /* đang đứng ở nút của trang (về nhà, nghe lại) thì Enter, phím cách là của nút đó */
    if (e.target.closest?.(".tb") && (e.code === "Space" || e.code.endsWith("Enter"))) return;
    e.preventDefault();
    if (!e.repeat) fire(id);
  });
  ctx.listen("keyup", (e) => { if (e.code === "Space" && !e.target.closest?.(".tb")) e.preventDefault(); });
  return {
    keys,
    add(id, o) {
      const { x = 0, y = 0, z = 0, w = 0.98, h = 0.66 } = o;
      const c = cap(id, w, h), holder = group(c);
      ctx.add(holder, x, y, z);
      keys[id] = { cap: c, holder, press: o.press, y: 0 };
      const it = ctx.touch.add({
        key: "phim-" + id, obj: holder, r: Math.max(w, h) * 0.5, box: [w * 0.98, h + (o.tall || 0)], off: [0, h / 2 + (o.tall || 0) / 2, 0.2], label: o.label, bob: false,
        tap() {
          /* bấm bằng con trỏ thì bỏ tiêu điểm, để phím thật không bấm lại phím này */
          if (it.at) document.activeElement?.blur?.();
          fire(id);
        },
      });
      return keys[id];
    },
    remove(id) {
      ctx.touch.off("phim-" + id);
      keys[id]?.holder.removeFromParent();
      delete keys[id];
    },
  };
}
