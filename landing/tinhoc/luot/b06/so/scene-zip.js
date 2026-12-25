/* Trang nén, định dạng và đề "PNG". Số byte đo bằng bộ nén thật. */
import { built, panel, round, fit, squash } from "../../core/kit-nha-may.js";
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { screen } from "../../b04/parts.js";
import { bytes } from "../cat.js";
import { photo, squeeze, RAW } from "../zip.js";
import { shop, sfx } from "./world.js";

const BOX = [-2.3, 0.2, -0.3, 2.3, 5.7, 0.3];
export function zipScene(ctx) {
  shop(ctx);
  ctx.b.box(0, 2.4, -0.12, 4.1, 3.14, 0.2, "#d9a35a", { r: 0.08 });
  ctx.b.box(0, 0.44, -0.2, 0.3, 0.88, 0.2, "#b9854a", { r: 0.06 });
  const view = panel(3.9, 2.93, null, { px: 180, alpha: false });
  view.position.set(0, 2.4, 0);
  const out = screen(4.2, 1.2);
  out.position.set(0, 4.9, 0);
  ctx.group.add(view, out);
  const draw = (img) => view.redraw((g, W, H) => { g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, W, H); });
  let job = 0;
  return {
    box: BOX, view: { yaw: 0.04, pitch: 0.12 },
    async set(id) {
      const me = ++job;
      if (!id) { draw(photo()); out.show([`Gốc: ${bytes(RAW)}`, ["chưa nén", "#8a3f00"]]); return; }
      const r = await squeeze(photo(), id === "png" ? "png" : "jpeg", 0.04);
      if (me !== job) return;
      sfx.press(ctx);
      draw(r.image);
      squash(view, 0.1);
      out.show([`${bytes(r.bytes)}`, r.changed ? [`${r.changed}% điểm đã đổi`, "#b3261e"] : ["giống gốc 100%", "#0f6b55"]]);
    },
    why(on) { if (on) out.show(["nén mất mát", ["không quay lại được", "#8a3f00"]]); },
  };
}

const INFO = { png: ["PNG", "ảnh · không mất", "#2f7d6a"], jpg: ["JPEG", "ảnh · có mất", "#e86b5a"],
  wav: ["WAV", "âm · thường chưa nén", "#4a7fd6"], mp3: ["MP3", "âm · có mất", "#9b5fc0"] };
function cards(ctx) {
  shop(ctx);
  const list = Object.keys(INFO).map((k, i) => {
    const g = new THREE.Group(), [name, line, col] = INFO[k];
    g.add(built(ctx.mat, (b) => b.box(0, 0, -0.16, 1.95, 1.75, 0.24, col, { r: 0.1 })));
    const p = panel(1.8, 1.6, (c, W, H) => {
      fit(c, name, W / 2, H * 0.36, W * 0.88, H * 0.34, "#ffffff");
      fit(c, line, W / 2, H * 0.72, W * 0.92, H * 0.15, "#ffffff");
    });
    g.add(p);
    g.position.set(i % 2 ? 1.05 : -1.05, i < 2 ? 3.05 : 1.15, 0);
    ctx.group.add(g);
    return [k, g];
  });
  const out = screen(4.2, 1.15);
  out.position.set(0, 4.85, 0);
  ctx.group.add(out);
  const pick = (k) => list.forEach(([n, g]) => { g.scale.setScalar(!k || n === k ? 1 : 0.82); g.position.z = n === k ? 0.5 : 0; if (n === k) squash(g, 0.2); });
  return { list, out, pick };
}
export function formatScene(ctx) {
  const c = cards(ctx);
  return {
    box: BOX, view: { yaw: 0.03, pitch: 0.12 },
    set(id) {
      c.pick(id);
      c.out.show(id ? [INFO[id][0], [INFO[id][1], "#8a3f00"]] : ["Đuôi tệp", ["nói cách lưu", "#8a3f00"]]);
      if (id) ctx.sound.tick();
    },
    why(on) { if (on) c.out.show(["FLAC", ["âm nén không mất", "#8a3f00"]]); },
  };
}
export function quizFmt(ctx) {
  const c = cards(ctx);
  const reset = () => { ctx.stopTimers(); c.pick(null); c.out.show(["Ảnh nền trong", ["nén không mất?", "#8a3f00"]]); };
  return {
    box: BOX, view: { yaw: -0.05, pitch: 0.12 }, set: reset,
    run(done) {
      reset();
      ["wav", "mp3", "jpg", "png"].forEach((k, i) => ctx.later(250 + i * 350, () => { c.pick(k); ctx.sound.note(i * 2); }));
      ctx.later(1900, () => { c.out.show(["PNG", ["đúng cả hai", "#0f6b55"]]); sfx.done(ctx); done(); });
    },
  };
}
