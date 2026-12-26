/* Trạm 1: soi một điểm trên ảnh mèo, kính lúp bung ra ô vuông và ba con số. Ảnh là lưới điểm ảnh. */
import { built, panel, fit, round, squash } from "../core/kit-nha-may.js";
import { pixels, drawGrid, css, hex } from "./cat.js";

const W = 32, H = 24, PW = 4.4, PH = 3.3, CY = 2.1;

export function station1(ctx) {
  const { mat, group, snd, say } = ctx;
  const list = pixels(W, H);
  const frame = built(mat, (b) => b.box(0, 0, -0.12, PW + 0.26, PH + 0.26, 0.2, "#d9a35a", { r: 0.08 }));
  const photo = panel(PW, PH, null, { px: 160, alpha: false });
  frame.add(photo);
  group.add(frame);
  const loupe = panel(4.3, 1.7, null, { px: 180 });
  group.add(loupe);
  let at = null, seen = new Set(), solved = false;
  function drawPhoto() {
    photo.redraw((g, cw, ch) => {
      drawGrid(g, list, W, H, 0, 0, cw, ch, 1);
      if (!at) return;
      const sx = cw / W, sy = ch / H;
      g.lineWidth = 7; g.strokeStyle = "#10202a"; g.strokeRect(at[0] * sx - 6, at[1] * sy - 6, sx + 12, sy + 12);
      g.lineWidth = 4; g.strokeStyle = "#ffffff"; g.strokeRect(at[0] * sx - 6, at[1] * sy - 6, sx + 12, sy + 12);
    });
  }
  function drawLoupe() {
    loupe.redraw((g, cw, ch) => {
      round(g, 0, 0, cw, ch, 36, "#fff5e6");
      if (!at) { fit(g, "Kính lúp đang chờ", cw / 2, ch / 2, cw * 0.86, ch * 0.24, "#10283c"); return; }
      const s = ch - 36, c = s / 3, c0 = list[at[1] * W + at[0]];
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
        const x = Math.max(0, Math.min(W - 1, at[0] + i)), y = Math.max(0, Math.min(H - 1, at[1] + j));
        g.fillStyle = css(list[y * W + x]);
        g.fillRect(18 + (i + 1) * c, 18 + (j + 1) * c, c - 4, c - 4);
      }
      g.lineWidth = 8; g.strokeStyle = "#10202a"; g.strokeRect(18 + c - 2, 18 + c - 2, c, c);
      const x0 = s + 46, w = cw - x0 - 20;
      [["Đỏ", c0[0], "#b3261e"], ["Lục", c0[1], "#10702f"], ["Lam", c0[2], "#1d4fbf"]].forEach(([n, v, col], k) => {
        fit(g, `${n} ${v}`, x0 + w / 2, ch * (0.2 + k * 0.245), w, ch * 0.23, col);
      });
      fit(g, hex(c0), x0 + w / 2, ch * 0.9, w, ch * 0.13, "#10283c", 800, true);
    });
  }
  function probe(x, y, quiet) {
    x = Math.max(0, Math.min(W - 1, x | 0));
    y = Math.max(0, Math.min(H - 1, y | 0));
    if (at && at[0] === x && at[1] === y) return;
    at = [x, y];
    ctx.hint(false);
    const c = list[y * W + x], key = c.map((v) => v >> 6).join();
    drawPhoto();
    drawLoupe();
    if (!quiet) snd("probe", (c[0] + c[1] + c[2]) >> 6);
    seen.add(key);
    if (solved) say(`Điểm này: (${c.join(", ")}).`);
    else if (seen.size >= 3) {
      solved = true;
      squash(loupe, 0.15);
      say("Ảnh là lưới điểm, mỗi điểm ba số!");
      ctx.done();
    } else say(seen.size === 1 ? "Một ô vuông! Soi thêm chỗ màu khác." : "Số đổi theo màu. Soi thêm một màu.");
  }
  let cy = CY, cx = 0;
  const atPoint = (e) => {
    const [x, y] = ctx.world(e.clientX, e.clientY, 0);
    probe(((x - cx) / PW + 0.5) * W, (0.5 - (y - cy) / PH) * H);
  };
  const hot = ctx.hot({ label: "Ảnh con mèo: chạm hoặc miết để soi một điểm, phím mũi tên để dời", key: "photo", at: [0, CY, 0], w: PW, h: PH,
    drag: atPoint, tap: (e) => (e.detail ? atPoint(e) : probe((at?.[0] ?? 6) + 5, at?.[1] ?? 10)) });
  hot.el.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) { e.preventDefault(); e.stopPropagation(); probe((at?.[0] ?? 16) + d[0] * 2, (at?.[1] ?? 12) + d[1] * 2); }
  });
  return {
    title: "Kính lúp điểm ảnh", intro: "Chạm vào con mèo. Soi thử một điểm!",
    box: (t) => (t ? [-2.35, 0.3, 0, 2.35, 5.85, 0] : [-2.35, 0.3, 0, 6.9, 4.1, 0]),
    hots: [hot],
    layout(t) {
      cy = t ? CY : 2.15;
      cx = 0;
      frame.position.set(cx, cy, 0);
      hot.at = [cx, cy, 0];
      loupe.position.set(t ? 0 : 4.65, t ? 4.9 : 2.2, t ? 0 : 0.1);
    },
    enter() {
      at = null; seen = new Set(); solved = false;
      drawPhoto();
      drawLoupe();
      hot.el.classList.add("hint");
    },
    demo: { probe },
    get state() { return { at, seen: seen.size, solved }; },
  };
}
