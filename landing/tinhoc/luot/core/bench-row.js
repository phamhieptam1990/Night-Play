/* Dãy đèn của bàn thử: mỗi trạm một bảng số (đầu vào) và một đèn; xếp thành lưới cols cột, trạm được chọn có viền vàng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { panel, round, fit, squash } from "./kit-nha-may.js";
import { drawLamp } from "./bench-lamp.js";

export function benchRow(group, values, { cols = 4, cw = 1.05, ch = 1.15, x = 0, y = 0, z = 0.1, label = (v) => v } = {}) {
  const rows = Math.ceil(values.length / cols);
  const cells = values.map((v, i) => {
    const m = panel(cw * 0.92, ch * 0.94, null, { px: 170 });
    m.position.set(x + (i % cols - (cols - 1) / 2) * cw, y + (rows - 1 - Math.floor(i / cols)) * ch + ch / 2, z);
    group.add(m);
    const c = { mesh: m, value: v, state: "off", on: false, note: "" };
    c.paint = () => m.redraw((g, W, H) => {
      round(g, 0, 0, W, H, W * 0.16, c.on ? "#ffc233" : "#2f8f86");
      round(g, W * 0.06, W * 0.06, W * 0.88, H - W * 0.12, W * 0.12, "#f4fffc");
      g.save();
      g.translate(W * 0.2, H * 0.07);
      drawLamp(g, W * 0.6, H * 0.5, c.state, false);
      g.restore();
      fit(g, String(label(v)), W / 2, H * 0.71, W * 0.82, H * 0.27, "#0c2633", 900, true);
      const word = c.note || (c.state === "ok" ? "đúng" : c.state === "bad" ? "SAI" : c.on ? "đã chọn" : "");
      if (word) fit(g, word, W / 2, H * 0.89, W * 0.82, H * 0.14, c.state === "bad" ? "#a80f35" : "#0a4f46");
    });
    c.paint();
    return c;
  });
  const touch = (c) => { c.paint(); squash(c.mesh, 0.18); };
  return {
    cells,
    height: rows * ch,
    at: (i) => [cells[i].mesh.position.x, cells[i].mesh.position.y, z],
    set(i, state, note = "") { const c = cells[i]; if (c.state === state && c.note === note) return; c.state = state; c.note = note; touch(c); },
    pick(i, on) { const c = cells[i]; if (c.on === on) return; c.on = on; touch(c); },
    reset() { cells.forEach((c) => { c.state = "off"; c.note = ""; c.paint(); }); },
  };
}
