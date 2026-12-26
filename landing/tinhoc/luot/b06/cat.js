/* Con mèo của xưởng: vẽ một lần cỡ 128×96, mọi độ phân giải thấp hơn là trung bình cộng của ô điểm (đúng cách hạ độ phân giải). */
export const BASE_W = 128, BASE_H = 96;

function paintBase(g) {
  const fill = (c, path) => { g.beginPath(); path(); g.fillStyle = c; g.fill(); };
  const sky = g.createLinearGradient(0, 0, 0, 96);
  sky.addColorStop(0, "#2f6fd6"); sky.addColorStop(1, "#8fe0e8");
  g.fillStyle = sky; g.fillRect(0, 0, 128, 96);
  g.fillStyle = "#c9793f"; g.fillRect(0, 78, 128, 18);
  for (const s of [-1, 1]) {
    fill("#f08a24", () => { g.moveTo(58 + s * 30, 36); g.lineTo(58 + s * 27, 5); g.lineTo(58 + s * 7, 22); });
    fill("#ff9fb2", () => { g.moveTo(58 + s * 25, 29); g.lineTo(58 + s * 24, 13); g.lineTo(58 + s * 13, 22); });
  }
  fill("#f7a13b", () => g.ellipse(58, 92, 36, 30, 0, 0, 7));
  fill("#f7a13b", () => g.ellipse(58, 46, 34, 29, 0, 0, 7));
  fill("#fff1da", () => g.ellipse(58, 60, 19, 13, 0, 0, 7));
  for (const x of [-9, 0, 9]) fill("#c4650f", () => g.ellipse(58 + x, 23, 2.4, 7 - Math.abs(x) * 0.2, 0, 0, 7));
  for (const s of [-1, 1]) {
    fill("#ffffff", () => g.ellipse(58 + s * 14, 41, 9, 10, 0, 0, 7));
    fill("#2fbf5b", () => g.ellipse(58 + s * 14, 42, 6.5, 8, 0, 0, 7));
    fill("#10202a", () => g.ellipse(58 + s * 14, 42, 2.8, 6.5, 0, 0, 7));
    fill("#ffffff", () => g.arc(58 + s * 14 + 2, 38, 2, 0, 7));
    g.strokeStyle = "#fff8ec"; g.lineWidth = 1.1;
    for (const dy of [-5, 0, 5]) { g.beginPath(); g.moveTo(58 + s * 16, 59 + dy * 0.4); g.lineTo(58 + s * 40, 57 + dy); g.stroke(); }
  }
  fill("#ee4f7a", () => { g.moveTo(53, 53); g.lineTo(63, 53); g.lineTo(58, 59); });
  g.strokeStyle = "#7a3a10"; g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(51, 64); g.quadraticCurveTo(55, 68, 58, 61); g.quadraticCurveTo(61, 68, 65, 64); g.stroke();
  fill("#e23b3b", () => g.arc(107, 77, 13, 0, 7));
  g.strokeStyle = "#ffc0c0"; g.lineWidth = 1.2;
  for (const a of [0.3, 1.3, 2.3]) { g.beginPath(); g.ellipse(107, 77, 12, 5, a, 0, 7); g.stroke(); }
}

let base;
function source() {
  if (base) return base;
  const c = document.createElement("canvas");
  c.width = BASE_W; c.height = BASE_H;
  const g = c.getContext("2d", { willReadFrequently: true });
  paintBase(g);
  return (base = g.getImageData(0, 0, BASE_W, BASE_H).data);
}
const cache = new Map();
/* lưới w×h điểm: mỗi điểm [r, g, b] */
export function pixels(w, h) {
  const key = w + "x" + h;
  if (cache.has(key)) return cache.get(key);
  const src = source(), out = [];
  const sx = BASE_W / w, sy = BASE_H / h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, n = 0;
    for (let j = Math.floor(y * sy); j < (y + 1) * sy; j++) for (let i = Math.floor(x * sx); i < (x + 1) * sx; i++) {
      const k = (j * BASE_W + i) * 4;
      r += src[k]; g += src[k + 1]; b += src[k + 2]; n++;
    }
    out.push([Math.round(r / n), Math.round(g / n), Math.round(b / n)]);
  }
  cache.set(key, out);
  return out;
}

export const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
export const hex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
/* vẽ lưới vào khung (x, y, W, H); line > 0 thì kẻ khe giữa các ô */
export function drawGrid(g, list, w, h, x, y, W, H, line = 0) {
  const cw = W / w, ch = H / h;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    g.fillStyle = css(list[j * w + i]);
    g.fillRect(x + Math.floor(i * cw), y + Math.floor(j * ch), Math.ceil(cw) - line, Math.ceil(ch) - line);
  }
}

/* bảng 16 màu cố định cho 4 bit */
const PAL16 = ["#000000", "#ffffff", "#8a8a8a", "#c8c8c8", "#e23b3b", "#ff9fb2", "#f7a13b", "#8a4a1c",
  "#ffe14d", "#2fbf5b", "#146b33", "#8fe0e8", "#2f6fd6", "#1b2f6b", "#9b4fd0", "#fff1da"]
  .map((s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)));
export const PALETTE16 = PAL16;
/* giảm độ sâu màu: 24 giữ nguyên; 8 = 3 bit đỏ, 3 lục, 2 lam; 4 = bảng 16 màu; 1 = đen hoặc trắng */
export function quantize(c, bits) {
  if (bits === 24) return c;
  if (bits === 8) return [Math.round((c[0] / 255) * 7) * 255 / 7, Math.round((c[1] / 255) * 7) * 255 / 7, Math.round((c[2] / 255) * 3) * 85].map(Math.round);
  if (bits === 4) {
    let best = 0, d = 1e9;
    PAL16.forEach((p, i) => {
      const e = (p[0] - c[0]) ** 2 * 0.3 + (p[1] - c[1]) ** 2 * 0.59 + (p[2] - c[2]) ** 2 * 0.11;
      if (e < d) { d = e; best = i; }
    });
    return PAL16[best];
  }
  return c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 > 128 ? [255, 255, 255] : [0, 0, 0];
}

/* số byte kiểu người đọc */
export const bytes = (n) => (n < 1024 ? `${n} byte` : `${(n / 1024).toFixed(1).replace(".", ",").replace(",0", "")} KB`);
