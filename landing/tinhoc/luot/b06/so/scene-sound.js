/* Trang lấy mẫu, dung lượng âm và đề 8000 byte. */
import { panel, round, fit } from "../../core/kit-nha-may.js";
import { screen } from "../../b04/parts.js";
import { even, scope } from "../wave.js";
import { shop, sfx } from "./world.js";

const BOX = [-2.35, 0.2, -0.3, 2.35, 5.7, 0.3];
function desk(ctx) {
  shop(ctx);
  ctx.b.box(0, 2.35, -0.12, 4.55, 2.85, 0.2, "#2f7d6a", { r: 0.08 });
  ctx.b.box(0, 0.48, -0.2, 0.3, 0.95, 0.2, "#b9854a", { r: 0.06 });
  const view = panel(4.3, 2.6, null, { px: 180 });
  view.position.set(0, 2.35, 0);
  const out = screen(4.3, 1.3);
  out.position.set(0, 4.75, 0);
  ctx.group.add(view, out);
  return { view, out };
}

export function sampleScene(ctx) {
  const d = desk(ctx), LIST = [[0, 3], [6, 2], [12, 3], [48, 8]];
  return {
    box: BOX, view: { yaw: 0.03, pitch: 0.1 },
    set(k, o = {}) {
      const [n, bits] = LIST[k || 0];
      d.view.redraw((g, W, H) => scope(g, W, H, even(n), bits));
      d.out.show(n ? [`${n} mẫu`, [`mỗi mẫu ${bits} bit`, "#8a3f00"]] : ["Sóng thật", ["liên tục, chưa đo", "#8a3f00"]]);
      d.out.pop();
      if (!o.instant) ctx.sound.note(k || 0);
    },
    why(on) { if (on) d.out.show(["CD: 44 100", ["lần đo mỗi giây", "#8a3f00"]]); },
  };
}

/* bảng tính: mỗi dòng hiện dần */
function sum(view, rows) {
  view.redraw((g, W, H) => {
    round(g, 0, 0, W, H, 30, "#fff5e6");
    rows.forEach((t, i) => fit(g, t, W / 2, H * (0.2 + i * 0.2), W * 0.9, H * 0.17, i === 3 ? "#0f6b55" : "#10283c"));
  });
}
const ROWS = ["8 000 mẫu mỗi giây", "× 8 bit mỗi mẫu", "= 64 000 bit mỗi giây", "÷ 8 = 8 000 byte"];
export function sizeScene(ctx) {
  const d = desk(ctx);
  return {
    box: BOX, view: { yaw: -0.03, pitch: 0.1 },
    set(k, o = {}) {
      sum(d.view, ROWS.slice(0, (k || 0) + 1));
      d.out.show(["1 giây âm", ["8 kHz, 8 bit, 1 kênh", "#8a3f00"]]);
      d.out.pop();
      if (!o.instant) ctx.sound.note(k || 0);
    },
    why(on) { if (on) d.out.show(["byte", ["= mẫu × bit × giây ÷ 8", "#8a3f00"]]); },
  };
}

export function quizSize(ctx) {
  const d = desk(ctx);
  const reset = () => { ctx.stopTimers(); d.view.redraw((g, W, H) => scope(g, W, H, even(48), 8, { steps: false })); d.out.show(["8 kHz · 8 bit", ["1 giây nặng mấy byte?", "#8a3f00"]]); };
  return {
    box: BOX, view: { yaw: 0.04, pitch: 0.12 }, set: reset,
    run(done) {
      reset();
      for (let k = 0; k < 4; k++) ctx.later(250 + k * 450, () => { sum(d.view, ROWS.slice(0, k + 1)); ctx.sound.note(k * 2); });
      ctx.later(2200, () => { d.out.show(["8 000 byte", ["mỗi giây", "#0f6b55"]]); sfx.done(ctx); done(); });
    },
  };
}
