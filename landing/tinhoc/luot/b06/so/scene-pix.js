/* Ba trang về ảnh: lưới điểm ảnh, pha RGB, độ sâu màu; thêm cảnh cho đề đếm điểm. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, round, fit, squash } from "../../core/kit-nha-may.js";
import { screen } from "../../b04/parts.js";
import { pixels, drawGrid, quantize, hex } from "../cat.js";
import { COUNT, swatches } from "../st3.js";
import { shop, sfx } from "./world.js";

const BOX = [-2.3, 0.2, -0.3, 2.3, 5.7, 0.3];
function stand(ctx, pw = 3.9, ph = 2.95, y = 2.45) {
  shop(ctx);
  ctx.b.box(0, y, -0.12, pw + 0.26, ph + 0.26, 0.2, "#d9a35a", { r: 0.08 });
  ctx.b.box(0, (y - ph / 2) / 2, -0.2, 0.3, y - ph / 2, 0.2, "#b9854a", { r: 0.06 });
  const photo = panel(pw, ph, null, { px: 160, alpha: false });
  photo.position.set(0, y, 0);
  const out = screen(4.2, 1.15);
  out.position.set(0, 4.95, 0);
  ctx.group.add(photo, out);
  return { photo, out };
}

export function pixelScene(ctx) {
  const s = stand(ctx);
  const paint = (w, h) => {
    s.photo.redraw((g, cw, ch) => drawGrid(g, pixels(w, h), w, h, 0, 0, cw, ch, w <= 32 ? 2 : 0));
    s.out.show([`${w} × ${h}`, [`${(w * h).toLocaleString("vi-VN")} điểm ảnh`, "#8a3f00"]]);
    s.out.pop();
  };
  return {
    box: BOX, view: { yaw: 0.04, pitch: 0.12 },
    set(id) { const [w, h] = (id || "16x12").split("x").map(Number); paint(w, h); if (id) sfx.snap(ctx); },
    why(on) { if (on) s.out.show(["ngang × dọc", ["số điểm ảnh của ảnh", "#8a3f00"]]); },
  };
}

export function depthScene(ctx) {
  const s = stand(ctx, 3.9, 2.95, 2.75);
  const strip = panel(4.2, 0.45, null, { px: 140 });
  strip.position.set(0, 0.6, 0.3);
  ctx.group.add(strip);
  const list = pixels(64, 48);
  let cur = 24;
  const paint = () => {
    s.photo.redraw((g, cw, ch) => drawGrid(g, list.map((c) => quantize(c, cur)), 64, 48, 0, 0, cw, ch));
    strip.redraw((g, cw, ch) => { round(g, 0, 0, cw, ch, 10, "#fff5e6"); swatches(g, cur, 6, 6, cw - 12, ch - 12); });
    s.out.show([`${cur} bit mỗi điểm`, [COUNT[cur], "#8a3f00"]]);
    s.out.pop();
  };
  return {
    box: BOX, view: { yaw: 0.04, pitch: 0.12 },
    set(id) { cur = +(id || 24); paint(); if (id) sfx.snap(ctx); },
    why(on) { on ? s.out.show([`${cur} bit`, [`2 mũ ${cur} cách xếp`, "#8a3f00"]]) : paint(); },
  };
}

const MIX = { red: [255, 0, 0], yellow: [255, 255, 0], white: [255, 255, 255], black: [0, 0, 0] };
export function rgbScene(ctx) {
  shop(ctx);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(1.05, 40), new THREE.MeshBasicMaterial({ color: 0 }));
  lens.position.set(0, 3.45, 0);
  ctx.group.add(lens);
  ctx.group.add(built(ctx.mat, (b) => b.torus(0, 3.45, 0, 1.15, 0.12, "#e9d3b0", { seg: 44 })));
  const out = screen(3.8, 1.0);
  out.position.set(0, 5.2, 0);
  const bars = panel(3.8, 1.55, null, { px: 140 });
  bars.position.set(0, 1.15, 0.2);
  ctx.group.add(out, bars);
  function paint(c) {
    lens.material.color.setRGB(c[0] / 255, c[1] / 255, c[2] / 255);
    out.show([`(${c.join(", ")})`, [hex(c), "#8a3f00"]]);
    out.pop();
    bars.redraw((g, W, H) => {
      round(g, 0, 0, W, H, 26, "#fff5e6");
      ["Đỏ", "Lục", "Lam"].forEach((n, i) => {
        const y = H * (0.19 + i * 0.31);
        fit(g, n, W * 0.11, y, W * 0.17, H * 0.22, "#10283c");
        round(g, W * 0.22, y - H * 0.09, W * 0.6, H * 0.18, H * 0.09, "#d5dee4");
        if (c[i]) round(g, W * 0.22, y - H * 0.09, W * 0.6 * (c[i] / 255), H * 0.18, H * 0.09, ["#d6332c", "#168a3c", "#2460d0"][i]);
        fit(g, String(c[i]), W * 0.91, y, W * 0.15, H * 0.22, "#10283c");
      });
    });
  }
  return {
    box: [-2.3, 0.2, -0.3, 2.3, 5.75, 0.3], view: { yaw: 0.04, pitch: 0.12 },
    set(id) { paint(MIX[id] || [200, 60, 90]); if (id) { ctx.sound.tick(); squash(lens, 0.12); } },
    why(on) { if (on) out.show(["8 + 8 + 8", ["= 24 bit mỗi điểm", "#8a3f00"]]); },
  };
}

export function quizPix(ctx) {
  const s = stand(ctx);
  const W = 16, H = 12;
  const paint = (n) => s.photo.redraw((g, cw, ch) => {
    drawGrid(g, pixels(W, H), W, H, 0, 0, cw, ch, 3);
    g.fillStyle = "rgba(255,255,255,.75)";
    for (let i = 0; i < n; i++) g.fillRect((i % W) * (cw / W), Math.floor(i / W) * (ch / H), cw / W - 3, ch / H - 3);
  });
  const reset = () => { ctx.stopTimers(); paint(0); s.out.show(["16 × 12", ["có mấy điểm?", "#8a3f00"]]); };
  return {
    box: BOX, view: { yaw: -0.05, pitch: 0.14 }, set: reset,
    run(done) {
      reset();
      for (let r = 1; r <= H; r++) ctx.later(r * 170, () => { paint(r * W); s.out.show([`${r} hàng × 16`, [`= ${r * W}`, "#8a3f00"]]); ctx.sound.note(r % 8); });
      ctx.later(H * 170 + 250, () => { paint(0); s.out.show(["192", ["điểm ảnh", "#0f6b55"]]); sfx.done(ctx); done(); });
    },
  };
}
