/* Sinh hình nhỏ cho widget "wire" (lớp 10): kết quả bốn phép ghép Path của Inkscape (Union, Intersection, Difference, Cut Path), tự vẽ.
   Chạy: node scripts/ngoaingu/gen-tinhoc-wire-img.js   → landing/tinhoc/lop-10/img/wire/b13-*.svg (56×40) */
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "../../landing/tinhoc/lop-10/img/wire");
fs.mkdirSync(dir, { recursive: true });
const FILL = "#4cb2fa", LINE = "#2878bd";
const SQ = '<rect x="6" y="8" width="24" height="24" rx="2"/>', CI = '<circle cx="32" cy="20" r="13"/>';
const wrap = (label, defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 40" width="56" height="40" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>\n`;
const out = {
  /* hợp: hai hình liền thành một (viền ngoài 2px, trong không còn nét) */
  union: wrap("Hai hình hợp thành một hình liền", "",
    `<g fill="${FILL}" stroke="${LINE}" stroke-width="4" stroke-linejoin="round">${SQ}${CI}</g><g fill="${FILL}">${SQ}${CI}</g>`),
  /* giao: chỉ phần chung */
  intersection: wrap("Chỉ còn phần chung của hai hình", `<clipPath id="c">${CI}</clipPath><clipPath id="s">${SQ}</clipPath>`,
    `<g clip-path="url(#c)"><g fill="${FILL}" stroke="${LINE}" stroke-width="3">${SQ}</g></g><g clip-path="url(#s)"><circle cx="32" cy="20" r="13" fill="none" stroke="${LINE}" stroke-width="3"/></g>`),
  /* hiệu: hình vuông trừ hình tròn */
  difference: wrap("Hình vuông bị khoét mất phần hình tròn", `<mask id="m"><rect width="56" height="40" fill="#fff"/><circle cx="32" cy="20" r="13" fill="#000"/></mask>`,
    `<g mask="url(#m)" fill="${FILL}" stroke="${LINE}" stroke-width="3">${SQ}</g><path d="M27,8.2A13,13 0 0 0 27,31.8" fill="none" stroke="${LINE}" stroke-width="3"/>`),
  /* cắt nét: chỉ còn nét viền, đứt ở hai điểm giao, không tô màu */
  cut: wrap("Chỉ còn nét viền, bị cắt đứt ở hai chỗ hai hình giao nhau", `<mask id="k"><rect width="56" height="40" fill="#fff"/><circle cx="27" cy="8" r="2.6" fill="#000"/><circle cx="27" cy="32" r="2.6" fill="#000"/></mask>`,
    `<g mask="url(#k)" fill="none" stroke="${LINE}" stroke-width="3" stroke-linejoin="round">${SQ}${CI}</g>`),
};
for (const k in out) fs.writeFileSync(path.join(dir, `b13-${k}.svg`), out[k]);
console.log("ok", Object.keys(out).length, "hình ->", dir);
