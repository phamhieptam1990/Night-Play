/* Cho check-re-chuot.js: rê chuột / đi bàn phím vào a, button, summary, label thì MÀU phải đổi thấy được.
   Bóng, lọc sáng, phóng to, nhấc lên không tính. Chỉ so màu chữ (chỗ có chữ), nền, ảnh nền, viền, nét hình. */
"use strict";
const CAN = "a[href],button,summary,label,[role=button]";

/* chạy trong trang: mọi màu đang hiện của phần tử và con; màu quy về [r,g,b,a] */
const mauSac = e => {
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const so = m => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = m; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
  const ra = [];
  for (const x of [e, ...e.querySelectorAll("*")].slice(0, 30)) for (const g of [null, "::before", "::after"]) {
    const c = getComputedStyle(x, g), svg = x instanceof SVGElement;
    if (g && c.content === "none") continue;
    const chu = g ? c.content !== '""' : [...x.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    ra.push(chu ? so(c.color) : null, so(c.backgroundColor), c.backgroundImage,
      parseFloat(c.borderTopWidth) || parseFloat(c.borderBottomWidth) ? so(c.borderBottomColor) : null,
      svg && c.fill !== "none" ? so(c.fill) : null, svg && c.stroke !== "none" ? so(c.stroke) : null);
  }
  return ra;
};
/* lệch đủ thấy: khoảng cách RGB (đã nhân độ đục) từ 40 trở lên, hoặc đổi ảnh nền */
const khacMau = (a, z) => a.some((v, i) => {
  const w = z[i];
  if (typeof v === "string" || typeof w === "string") return v !== w;
  if (!v || !w) return false;
  const p = q => [q[0] * q[3] / 255, q[1] * q[3] / 255, q[2] * q[3] / 255, q[3] / 2];
  return Math.hypot(...p(v).map((n, k) => n - p(w)[k])) >= 40;
});
module.exports = { CAN, mauSac, khacMau };
