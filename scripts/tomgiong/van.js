/* Sinh hai ảnh vân lặp được cho css/chat-lieu.css vào img/van/ (mỗi ảnh ≤ 25 KB): song.webp (vân sáng mặt nước), hat.png (hạt mịn).
   Chạy: NODE_PATH=<thư mục có puppeteer-core> node scripts/tomgiong/van.js */
"use strict";
const fs = require("fs"), path = require("path");
function ve(loai) {
  const N = loai === "song" ? 256 : 96, c = document.createElement("canvas");
  c.width = c.height = N;
  const x = c.getContext("2d"), d = x.createImageData(N, N);
  let s = 7;
  const nn = () => (s = (s * 16807) % 2147483647) / 2147483647, P = Math.PI * 2;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = i / N, v = j / N, k = (j * N + i) * 4;
    let mau = 255, a;
    if (loai === "song") {
      /* sóng tần số nguyên nên ghép liền mép; nắn toạ độ cho đường vân uốn lượn, chỉ giữ chỗ gần 0 (đường sáng mảnh) */
      const uu = u + .07 * Math.sin(P * (v * 2 + u)) + .03 * Math.sin(P * v * 5), vv = v + .07 * Math.sin(P * (u * 2 - v)) + .03 * Math.cos(P * u * 4);
      const g = Math.sin(P * (3 * uu + vv)) + Math.sin(P * (-uu + 3 * vv)) + Math.sin(P * (2 * uu - 2 * vv));
      a = Math.pow(Math.max(0, 1 - Math.abs(g) / .9), 2.2) * 255;
    } else { mau = nn() < .5 ? 0 : 255; a = nn() * 6; }
    d.data[k] = d.data[k + 1] = d.data[k + 2] = mau;
    d.data[k + 3] = a;
  }
  x.putImageData(d, 0, 0);
  return (loai === "song" ? c.toDataURL("image/webp", .5) : c.toDataURL("image/png")).split(",")[1];
}
(async () => {
  const pp = require("puppeteer-core"), ra = path.join(__dirname, "..", "..", "landing", "tomgionghuyhoang", "img", "van");
  fs.mkdirSync(ra, { recursive: true });
  const br = await pp.launch({ executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  try {
    const p = await br.newPage();
    for (const [loai, tep] of [["song", "song.webp"], ["hat", "hat.png"]]) {
      const b = Buffer.from(await p.evaluate(ve, loai), "base64");
      fs.writeFileSync(path.join(ra, tep), b);
      console.log(tep + " " + (b.length / 1024).toFixed(1) + " KB");
    }
  } finally { await br.close(); }
})();
