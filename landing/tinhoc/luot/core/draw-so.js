/* Sổ tay (core/so) cho các bài xưởng đồ hoạ: một kiểu cảnh "tờ vẽ dựng trên giá" (vẽ bằng draw-render.paint) + mục lục là tường tranh.
   drawScene((state) => tờ, { spots?, tap?(v) -> câu, run?(done, redraw) }) -> cảnh cho trang sổ.
   drawBook(stage, { id, title, pages, entries, print }) -> sổ. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { createSo } from "./so/so.js";
import { built, panel, tickTweens } from "./kit-nha-may.js";
import { paint } from "./draw-render.js";

const dark = () => matchMedia("(prefers-color-scheme: dark)").matches;
function room(ctx) {
  const night = dark();
  ctx.mat.uniforms.uAmb.value.setRGB(...(night ? [0.62, 0.66, 0.82] : [0.78, 0.78, 0.79]));
  ctx.mat.uniforms.uSun.value.setRGB(...(night ? [0.34, 0.33, 0.36] : [0.44, 0.4, 0.3]));
  ctx.tick((dt) => tickTweens(dt));
}
const W = 4.2, H = 3.15, CY = 2.25;

export const drawScene = (art, o = {}) => (ctx) => {
  room(ctx);
  ctx.group.add(built(ctx.mat, (b) => {
    b.box(0, -0.2, 0.2, 5.0, 0.28, 2.2, dark() ? "#2c8f92" : "#ffd79a", { r: 0.1 });
    b.box(0, CY, -0.2, W + 0.34, H + 0.34, 0.16, "#2fb6a8", { r: 0.08 });
    for (const x of [-1.6, 1.6]) b.box(x, 0.3, -0.35, 0.18, 1.1, 0.18, "#1d7d73", { r: 0.05 });
    b.box(0, 0.45, -0.02, W + 0.5, 0.14, 0.4, "#1d7d73", { r: 0.05 });
    b.cyl(2.05, 0.2, 0.7, 0.2, 0.16, 0.45, "#ff8a5c", { seg: 14 });
    b.ball(2.05, 0.6, 0.7, 0.26, "#3ecf8e");
  }));
  const sheet = panel(W, H, null, { px: 190, alpha: false });
  sheet.position.set(0, CY, -0.1);
  ctx.group.add(sheet);
  let state = null;
  const draw = (s) => {
    state = s;
    sheet.redraw((g, cw, ch) => {
      const d = art(s);
      g.fillStyle = "#ffffff";
      g.fillRect(0, 0, cw, ch);
      const k = Math.min(cw / d.w, ch / d.h);
      paint(g, d, (cw - d.w * k) / 2, (ch - d.h * k) / 2, k);
    });
  };
  const api = {
    box: [-2.4, -0.35, -0.4, 2.4, 3.95, 0.9], view: { yaw: 0.05, pitch: 0.1 },
    spots: o.spots,
    set(s, io) {
      draw(s);
      if (io?.say && o.say) io.say(o.say(s));
    },
    tap: o.tap && ((v) => o.tap(v, draw, state)),
  };
  if (o.run) api.run = (done) => o.run(draw, (ms, f) => ctx.later(ms, f), done);
  return api;
};

/* mục lục: tường treo tranh 2 cột, tranh nào xem rồi thì sáng */
function wallToc(ctx) {
  room(ctx);
  const n = ctx.count, rows = Math.ceil(n / 2), h = 1.15, TOP = 0.75 + (rows - 1) * (h + 0.16);
  ctx.group.add(built(ctx.mat, (b) => {
    b.box(0, TOP / 2 + 0.05, -0.75, 4.9, TOP + 1.65, 0.2, "#2fb6a8", { r: 0.09 });
    b.box(0, -0.85, -0.5, 5.2, 0.3, 0.9, dark() ? "#2c8f92" : "#ffd79a", { r: 0.06 });
  }));
  const cells = [], plates = [];
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / 2), solo = i === n - 1 && n % 2, x = solo ? 0 : (i % 2 ? 1.15 : -1.15), y = TOP - r * (h + 0.16);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(2.15, h), new THREE.MeshBasicMaterial({ color: 0x14584f }));
    plate.position.set(x, y, -0.6);
    ctx.group.add(plate);
    plates.push(plate);
    cells.push({ at: [x, y, -0.57], w: 2.15, h });
  }
  let lit = new Set();
  const off = new THREE.Color("#14584f"), on = new THREE.Color("#fff0c8");
  ctx.tick((dt) => plates.forEach((m, i) => m.material.color.lerp(lit.has(i) ? on : off, ctx.reduce ? 1 : Math.min(1, dt * 7))));
  return { box: [-2.4, -0.2, -0.7, 2.4, TOP + 0.75, -0.5], view: { yaw: 0, pitch: 0.04 }, cells, light(l) { lit = new Set(l); } };
}

export function drawBook(stage, { id, title, pages, entries, print }) {
  const toc = (ctx) => { ctx.count = entries.length; return wallToc(ctx); };
  const words = { left: (n) => `Còn ${n} tranh chưa xem.`, all: "Xem hết phòng tranh rồi. Đỉnh!", hint: (got, n) => `Sáng ${got}/${n} tranh. Chạm một tranh để mở.` };
  return createSo({ id, title, stage, pages, ambient: "day", toc: { scene: toc, entries, words }, print });
}
