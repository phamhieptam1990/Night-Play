/* Ảnh hero cho trang SEO quốc gia: cắt một khung ngang từ ảnh 360° THẬT (Wikimedia Commons, data/panos.json, bỏ loại "nature"/minh hoạ) -> landing/vu-tru/img/seo/c/<ISO>.webp (<=55KB).
   Nước không có ảnh thật thì không tạo (trang dùng cờ + bản đồ). Ghi nguồn/giấy phép lấy lại từ panos.json lúc sinh trang (build-seo.js).
   Chạy: node scripts/vutru/seo-img-countries.js */
"use strict";
const fs = require("fs"), path = require("path"), sharp = require("sharp");
const V = path.join(__dirname, "..", "..", "landing", "vu-tru"), OUT = path.join(V, "img", "seo", "c");
fs.mkdirSync(OUT, { recursive: true });
const panos = JSON.parse(fs.readFileSync(path.join(V, "data", "panos.json"), "utf8")).byCountry;
(async () => {
  let n = 0, mx = 0;
  for (const [iso, list] of Object.entries(panos)) {
    const p = list.find((x) => !x.type && x.local && x.fileM && fs.existsSync(path.join(V, x.fileM)));
    if (!p) continue;
    const src = path.join(V, p.fileM), m = await sharp(src).metadata(), w = Math.round(m.width / 3), h = Math.round(w * 0.46);
    const base = await sharp(src).extract({ left: Math.round(m.width * 0.5 - w / 2), top: Math.round(m.height * 0.5 - h / 2 - m.height * 0.04), width: w, height: h }).resize(960, 442).toBuffer();
    let q = 70, out;
    do { out = await sharp(base).webp({ quality: q, effort: 6 }).toBuffer(); q -= 6; } while (out.length > 55000 && q > 24);
    fs.writeFileSync(path.join(OUT, iso + ".webp"), out); n++; mx = Math.max(mx, out.length);
  }
  console.log("ảnh quốc gia:", n, "lớn nhất", (mx / 1024).toFixed(1) + "KB");
})();
