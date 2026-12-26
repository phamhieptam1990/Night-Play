/* Trạm 3: bốn nút độ sâu màu. Ít bit thì mèo bạc màu rồi còn đen trắng. */
import { built, panel, round, fit, squash } from "../core/kit-nha-may.js";
import { dome, screen } from "../b04/parts.js";
import { pixels, drawGrid, quantize, PALETTE16, css } from "./cat.js";

const W = 64, H = 48, PW = 4.0, PH = 3.0;
const BITS = [24, 8, 4, 1], HUE = ["#ff6f9c", "#ffb14a", "#3fd4b0", "#8fa4ff"];
export const COUNT = { 24: "khoảng 16,7 triệu màu", 8: "256 màu", 4: "16 màu", 1: "2 màu: đen, trắng" };

export function swatches(g, bits, x, y, W0, H0) {
  if (bits === 24) {
    const grad = g.createLinearGradient(x, 0, x + W0, 0);
    ["#f00", "#ff0", "#0f0", "#0ff", "#00f", "#f0f", "#f00"].forEach((c, i) => grad.addColorStop(i / 6, c));
    g.fillStyle = grad; g.fillRect(x, y, W0, H0);
    return;
  }
  const list = bits === 8 ? Array.from({ length: 256 }, (_, i) => [((i >> 5) * 255) / 7, (((i >> 2) & 7) * 255) / 7, (i & 3) * 85])
    : bits === 4 ? PALETTE16 : [[0, 0, 0], [255, 255, 255]];
  const rows = bits === 8 ? 4 : 1, cols = list.length / rows;
  list.forEach((c, i) => { g.fillStyle = css(c.map(Math.round)); g.fillRect(x + ((i % cols) * W0) / cols, y + (Math.floor(i / cols) * H0) / rows, Math.ceil(W0 / cols), Math.ceil(H0 / rows)); });
}

export function station3(ctx) {
  const { mat, group, snd, say } = ctx;
  const list = pixels(W, H);
  const frame = built(mat, (b) => b.box(0, 0, -0.12, PW + 0.26, PH + 0.26, 0.2, "#e9d3b0", { r: 0.08 }));
  const photo = panel(PW, PH, null, { px: 160, alpha: false });
  frame.add(photo);
  group.add(frame);
  const out = screen(4.2, 0.95), strip = panel(4.2, 0.42, null, { px: 140 });
  group.add(out, strip);
  const domes = BITS.map((n, i) => dome(mat, `${n} bit`, HUE[i], 0.46));
  domes.forEach((d) => group.add(d.group));
  let bits = 24, tried = new Set(), solved = false;
  function paint() {
    photo.redraw((g, cw, ch) => drawGrid(g, list.map((c) => quantize(c, bits)), W, H, 0, 0, cw, ch));
    strip.redraw((g, cw, ch) => { round(g, 0, 0, cw, ch, 10, "#fff5e6"); swatches(g, bits, 6, 6, cw - 12, ch - 12); });
    out.show([`Mỗi điểm ${bits} bit`, [COUNT[bits], "#8a3f00"]]);
    domes.forEach((d, i) => d.down(BITS[i] === bits));
    hots.forEach((h, i) => h.el.setAttribute("aria-pressed", String(BITS[i] === bits)));
  }
  function set(n) {
    ctx.hint(false);
    if (n !== bits) { bits = n; snd("snap"); squash(frame, 0.08); }
    tried.add(n);
    paint();
    say(n === 1 ? "1 bit: chỉ còn đen hoặc trắng." : n === 4 ? "4 bit: 16 màu, mèo bạc hẳn." : n === 8 ? "8 bit: 256 màu, gần giống." : "24 bit: 8 bit cho mỗi kênh.");
    if (!solved && tried.has(1) && tried.size >= 2) { solved = true; ctx.done(); }
  }
  const hots = BITS.map((n, i) => ctx.hot({ label: `Độ sâu màu ${n} bit`, key: "bit" + n, at: [(i - 1.5) * 1.15, 0.64, 0.3], w: 1.1, h: 1.0, tap: () => set(n) }));
  return {
    title: "Núm độ sâu màu", intro: "Bớt bit đi. Màu con mèo sẽ ra sao?",
    box: (t) => (t ? [-2.35, 0, 0.3, 2.35, 6.1, 0.3] : [-2.35, -0.15, 0.3, 6.8, 4.1, 0.3]),
    hots,
    layout(t) {
      frame.position.set(0, t ? 3.15 : 2.55, 0);
      out.position.set(t ? 0 : 4.65, t ? 5.6 : 2.9, 0);
      strip.position.set(t ? 0 : 4.65, t ? 1.3 : 1.95, t ? 0.1 : 0);
      domes.forEach((d, i) => d.group.position.set((i - 1.5) * 1.15, 0.64, 0.4));
    },
    enter() {
      bits = 24; tried = new Set(); solved = false;
      paint();
      hots[3].el.classList.add("hint");
    },
    demo: { set },
    get state() { return { bits, solved }; },
  };
}
