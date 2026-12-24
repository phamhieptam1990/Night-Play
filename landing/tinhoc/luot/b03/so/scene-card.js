/* Tấm thẻ nhiều kiểu: chạm ô nào, thùng kiểu của ô đó sáng và nảy. */
import { built, panel, fit, round, icon, puffs } from "../../core/kit-nha-may.js";
import { shop, movers, sfx } from "./world.js";

const W = 3.5, H = 3.7, Y = 3.35;
const TYPES = [["Số", "#ff9f43"], ["Văn bản", "#4d94ff"], ["Lôgic", "#22c99a"], ["Ảnh, tiếng", "#f0609e"]];
/* [khoá, x, y, rộng, cao (đơn vị vẽ 350x370), thùng, câu] */
const FIELDS = [
  ["face", 20, 62, 120, 136, 3, "Ảnh: dữ liệu đa phương tiện."],
  ["name", 20, 212, 310, 62, 1, "Họ tên: văn bản."],
  ["age", 156, 62, 174, 62, 0, "Tuổi: số, dùng để tính được."],
  ["code", 156, 136, 174, 62, 0, "Số hiệu: thường là số."],
  ["ok", 20, 288, 310, 62, 2, "Còn hạn: lôgic, Đúng hoặc Sai."],
];

export function cardScene(ctx) {
  shop(ctx);
  const mv = movers(ctx), spark = puffs(ctx.group, "#ffe27a", 18);
  ctx.b.box(0, Y, -0.1, W + 0.2, H + 0.2, 0.2, "#e9c58b", { r: 0.09 });
  const card = panel(W, H, null, { px: 260 });
  card.position.set(0, Y, 0.04);
  ctx.group.add(card);
  let on = null, ok = true;
  const bins = TYPES.map(([name, color], i) => {
    const g = built(ctx.mat, (b) => b.box(0, 0, 0, 1.0, 0.72, 0.6, color, { r: 0.16 }));
    const t = panel(0.98, 0.4, (c, w, h) => { round(c, 0, 0, w, h, h / 2, "#fff6df"); fit(c, name, w / 2, h / 2, w * 0.9, h * 0.72, "#10323a"); });
    t.position.set(0, 0, 0.33);
    g.add(t);
    g.position.set((i - 1.5) * 1.07, 0.5, 0.3);
    ctx.group.add(g);
    return g;
  });
  const paint = () => card.redraw((g, w) => {
    const u = w / 350;
    round(g, 0, 0, w, 370 * u, 24 * u, "#fffaf0");
    round(g, 0, 0, w, 48 * u, 24 * u, "#16535c");
    g.fillStyle = "#16535c";
    g.fillRect(0, 24 * u, w, 24 * u);
    fit(g, "GIẤY PHÉP", w / 2, 25 * u, w * 0.8, 27 * u, "#fff6df");
    FIELDS.forEach(([key, x, y, fw, fh, bin]) => {
      round(g, x * u, y * u, fw * u, fh * u, 14 * u, key === on ? TYPES[bin][1] : "#e7f1ef");
      const cx = (x + fw / 2) * u, cy = (y + fh / 2) * u;
      if (key === "face") icon(g, "face", cx, cy, 96 * u, "#10323a");
      else {
        const text = key === "name" ? "Trần Minh An" : key === "age" ? "Tuổi 16" : key === "code" ? "Số 2048" : `Còn hạn: ${ok ? "Đúng" : "Sai"}`;
        fit(g, text, cx, cy, fw * u * 0.9, fh * u * 0.5, "#10323a");
      }
    });
  });
  const at = ([, x, y, fw, fh]) => [((x + fw / 2) / 350 - 0.5) * W, Y + H / 2 - ((y + fh / 2) / 370) * H, 0.1];
  const LABEL = { face: "Ô ảnh", name: "Ô họ tên", age: "Ô tuổi", code: "Ô số hiệu", ok: "Ô còn hạn" };
  return {
    box: [-2.2, 0, -0.5, 2.2, 5.45, 0.7], view: { yaw: 0.04, pitch: 0.1 },
    spots: FIELDS.map((f) => ({ key: f[0], v: f[0], at: at(f), size: f[0] === "face" ? 1.1 : 0.7, label: LABEL[f[0]], hint: f[0] === "face" })),
    set() { ctx.stopTimers(); on = null; ok = true; paint(); },
    tap(v) {
      const f = FIELDS.find((x) => x[0] === v);
      on = v;
      if (v === "ok") ok = !ok;
      paint();
      mv.pop(card);
      const bin = f[5], x = (bin - 1.5) * 1.07;
      mv.pop(bins[bin]);
      v === "ok" ? ctx.sound.bit(ok) : sfx.voice(ctx, [0, 1, 0, 3][bin]);
      sfx.drop(ctx, bin);
      spark(x, 1.0, 0.6);
      return f[6];
    },
    why(w) { on = w ? "code" : null; paint(); if (w) { mv.pop(bins[0]); mv.pop(bins[1]); sfx.drop(ctx, 1); } },
  };
}
