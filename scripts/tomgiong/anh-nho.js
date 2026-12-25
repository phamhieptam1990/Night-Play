/* Cắt hình nhỏ cho menu Kỹ thuật từ img/kit (nền trong suốt; riêng tai-lieu lấy ảnh bìa video) vào img/nho/, 128×96, mỗi hình ≤ 6 KB.
   Chạy: NODE_PATH=<thư mục có puppeteer-core> node scripts/tomgiong/anh-nho.js */
"use strict";
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..", "..", "landing", "tomgionghuyhoang", "img");
const NHO = { "tom-giong": "pl-nho-1", "cham-soc": "au-5", "van-chuyen": "bao", "lam-ao": "ao-5-ngang", benh: "tom-duc", "tai-lieu": "../video/lKaYTVbeupQ-405" };

/* cảnh ao (ảnh đầy khung): cắt khối ao theo đường bờ (cỏ, vách đất, mặt nước, lòng ao), ngoài khối thì trong suốt */
async function catAo(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const r = document.createElement("canvas");
  r.width = 128; r.height = 96;
  const y = r.getContext("2d"), k = img.width / 800, ti = 128 / 620;
  y.imageSmoothingQuality = "high";
  y.translate(0, (96 - 290 * ti) / 2); y.scale(ti, ti); y.translate(-90, -155);
  y.beginPath();
  [[90, 200], [190, 160], [610, 160], [710, 200], [710, 350], [610, 425], [400, 445], [190, 425], [90, 350]].forEach(([a, b], i) => (i ? y.lineTo(a, b) : y.moveTo(a, b)));
  y.closePath(); y.clip();
  y.drawImage(img, 0, 0, img.width / k, img.height / k);
  let q = .86, ra = r.toDataURL("image/webp", q);
  while (ra.length * .75 > 6000 && q > .3) ra = r.toDataURL("image/webp", q -= .08);
  return ra.split(",")[1];
}
/* trang Tài liệu và video: cắt đầy khung 4:3 từ ảnh bìa video của trại, góc bo tròn */
async function catVideo(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const r = document.createElement("canvas");
  r.width = 128; r.height = 96;
  const y = r.getContext("2d"), k = Math.max(128 / img.width, 96 / img.height);
  y.imageSmoothingQuality = "high";
  y.beginPath(); y.roundRect(4, 4, 120, 88, 14); y.clip();
  y.drawImage(img, (128 - img.width * k) / 2, (96 - img.height * k) / 2, img.width * k, img.height * k);
  let q = .86, ra = r.toDataURL("image/webp", q);
  while (ra.length * .75 > 6000 && q > .3) ra = r.toDataURL("image/webp", q -= .08);
  return ra.split(",")[1];
}
async function cat(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const x = c.getContext("2d");
  x.drawImage(img, 0, 0);
  const a = x.getImageData(0, 0, c.width, c.height).data;
  let t = c.height, d = 0, tr = c.width, ph = 0;
  for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (a[(j * c.width + i) * 4 + 3] > 40) { t = Math.min(t, j); d = Math.max(d, j); tr = Math.min(tr, i); ph = Math.max(ph, i); }
  const w = ph - tr + 1, h = d - t + 1, k = Math.min(128 / w, 96 / h), r = document.createElement("canvas");
  r.width = 128; r.height = 96;
  const y = r.getContext("2d");
  y.imageSmoothingQuality = "high";
  y.drawImage(c, tr, t, w, h, (128 - w * k) / 2, (96 - h * k) / 2, w * k, h * k);
  let q = .86, ra = r.toDataURL("image/webp", q);
  while (ra.length * .75 > 6000 && q > .3) ra = r.toDataURL("image/webp", q -= .08);
  return ra.split(",")[1];
}
(async () => {
  const pp = require("puppeteer-core");
  fs.mkdirSync(path.join(root, "nho"), { recursive: true });
  const br = await pp.launch({ executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  try {
    const p = await br.newPage();
    for (const [ten, nguon] of Object.entries(NHO)) {
      const b = Buffer.from(await p.evaluate(ten === "lam-ao" ? catAo : ten === "tai-lieu" ? catVideo : cat, "data:image/webp;base64," + fs.readFileSync(path.join(root, "kit", nguon + ".webp")).toString("base64")), "base64");
      fs.writeFileSync(path.join(root, "nho", ten + ".webp"), b);
      console.log(ten + ".webp " + (b.length / 1024).toFixed(1) + " KB");
    }
  } finally { await br.close(); }
})();
