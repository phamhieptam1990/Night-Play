/* Sinh các mặt nạ loang (webp có kênh alpha) cho css/mo-vien.css vào img/mo/.
   Chạy: NODE_PATH=<thư mục có puppeteer-core> node scripts/tomgiong/mo-vien.js
   f = bề rộng vùng tan [trên, phải, dưới, trái] theo tỷ lệ cạnh (cả phần gợn không quá 6%); hat = hạt giống cho đường loang. */
"use strict";
const fs = require("fs"), path = require("path");
const HINH = {
  "loang-1": { f: [.04, .04, .04, .04], hat: 1 },
  "loang-2": { f: [.04, .04, .04, .04], hat: 4 },
  /* cổng trại: tràn mép trái nên mép trái không tan */
  "cong": { f: [.04, .04, .04, 0], hat: 2 }
};
function ve(h) {
  const N = 240, c = document.createElement("canvas");
  c.width = c.height = N;
  const x = c.getContext("2d"), d = x.createImageData(N, N);
  const kep = v => Math.min(1, Math.max(0, v)), muot = t => t * t * t * (t * (t * 6 - 15) + 10);
  /* đường mép gợn: tổng vài sóng chậm, 0..1 */
  const gon = (t, k) => .5 + .25 * Math.sin(t * 7.1 + h.hat * 1.7 + k * 2.3) + .16 * Math.sin(t * 13.7 + h.hat * 3.1 + k) + .09 * Math.sin(t * 23.3 + k * 4.2 + h.hat);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = i / (N - 1), v = j / (N - 1), cach = [v, 1 - u, 1 - v, u], doc = [u, v, u, v];
    let tong = 0;
    for (let k = 0; k < 4; k++) {
      if (!h.f[k]) continue;
      /* m: 0 ở vùng biển (hai bên gần như không tan, để số điện thoại sát mép vẫn đủ), 1 ở dưới biển */
      const g = gon(doc[k], k), m = h.ben && k % 2 ? muot(kep((v - h.ben[0]) / (h.ben[1] - h.ben[0]))) : 1;
      const lui = .012 * g * m * (k === 0 && h.ben ? .3 : 1), it = h.ben && k === 1 ? h.hep : .007, rong = it + (h.f[k] * (.8 + .35 * g) - it) * m;
      const t = kep(1 - (cach[k] - lui) / rong);
      tong += t * t;
    }
    d.data[(j * N + i) * 4 + 3] = Math.round(255 * muot(kep(1 - Math.sqrt(tong))));
  }
  x.putImageData(d, 0, 0);
  return c.toDataURL("image/webp", .9).split(",")[1];
}
(async () => {
  const pp = require("puppeteer-core");
  const ra = path.join(__dirname, "..", "..", "landing", "tomgionghuyhoang", "img", "mo");
  fs.mkdirSync(ra, { recursive: true });
  const br = await pp.launch({ executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  try {
    const p = await br.newPage();
    for (const [ten, h] of Object.entries(HINH)) {
      const b = Buffer.from(await p.evaluate(ve, h), "base64");
      fs.writeFileSync(path.join(ra, ten + ".webp"), b);
      console.log(ten + ".webp " + (b.length / 1024).toFixed(1) + " KB");
    }
  } finally { await br.close(); }
})();
