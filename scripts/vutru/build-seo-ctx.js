/* Dữ liệu và tiện ích dùng chung của bộ sinh trang SEO Khám Phá Vũ Trụ (đọc landing/vu-tru/data, đường dẫn trang, ảnh hero đã dựng). */
"use strict";
const fs = require("fs"), path = require("path");
const { SITE } = require("./build-seo-lib.js");
const { OG_FALLBACK } = require("./build-seo-tpl.js");
const root = path.join(__dirname, "..", "..", "landing");
const D = path.join(root, "vu-tru", "data");
const J = (f) => JSON.parse(fs.readFileSync(path.join(D, f), "utf8"));
const bodies = J("bodies.json"), cdata = J("countries.json"), ctext = { vi: J("countries-vi.json").text, en: J("countries-en.json").text };
const panos = J("panos.json").byCountry;
const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
const byId = Object.fromEntries(bodies.bodies.map((b) => [b.id, b]));
/* thiên thể có texture thật (ảnh dựng từ texture Solar System Scope); còn lại là ảnh mô phỏng */
const TEX = new Set(["sao-thuy", "sao-kim", "trai-dat", "mat-trang", "sao-hoa", "sao-moc", "sao-tho", "sao-thien-vuong", "sao-hai-vuong"]);
const IMG = { "mat-trang": "moon", "trai-dat": "earth", "sao-hoa": "mars", "sao-moc": "jupiter", "sao-tho": "saturn", "sao-thuy": "mercury", "sao-hai-vuong": "neptune", "sao-thien-vuong": "uranus", "sao-kim": "venus" };
const MOI_OG = fs.existsSync(path.join(root, "moi", "img", "og-kham-pha-vu-tru.png")) ? SITE + "/moi/img/og-kham-pha-vu-tru.png" : null;
const OG = MOI_OG || (fs.existsSync(path.join(root, "vu-tru", "img", "og-tam.png")) ? SITE + "/vu-tru/img/og-tam.png" : OG_FALLBACK);
const pre = (lang) => (lang === "vi" ? "" : "/en");
const bUrl = (lang, id) => `${pre(lang)}/vu-tru/${id}/`;
const cUrl = (lang, id) => `${pre(lang)}/vu-tru/quoc-gia/${id.toLowerCase()}/`;
const T = (o, lang) => (o && (o[lang] || o.vi)) || "";
const write = (rel, html) => { const f = path.join(root, rel, "index.html"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); return html.length; };
const clip = (s, n) => { s = String(s).replace(/\s+/g, " ").trim(); if (s.length <= n) return s; const c = s.slice(0, n); return c.slice(0, Math.max(c.lastIndexOf(" "), c.lastIndexOf(","))).replace(/[,;:.\s]+$/, "") + "…"; };
const bImg = (id, small) => `/vu-tru/img/seo/${id}${small ? "-s" : ""}.webp`;
/* ảnh 360° thật (đã cắt khung ngang bởi seo-img-countries.js) + ghi nguồn */
function cPhoto(iso) {
  if (!fs.existsSync(path.join(root, "vu-tru", "img", "seo", "c", iso + ".webp"))) return null;
  const p = (panos[iso] || []).find((x) => !x.type && x.local);
  return p ? { src: `/vu-tru/img/seo/c/${iso}.webp`, credit: p.credit } : null;
}
const ll = (c) => (c.capital && c.capital.ll) || c.center;
const dist = (a, b) => { const r = Math.PI / 180, dl = (a[0] - b[0]) * r * Math.cos((a[1] + b[1]) / 2 * r), dp = (a[1] - b[1]) * r; return Math.hypot(dl, dp); };
const nearest = (c, n) => cdata.countries.filter((x) => x.id !== c.id && x.continent === c.continent && ll(x)).sort((a, b) => dist(ll(c), ll(a)) - dist(ll(c), ll(b))).slice(0, n);
module.exports = { root, bodies, cdata, ctext, day, byId, TEX, IMG, OG, pre, bUrl, cUrl, T, write, clip, bImg, cPhoto, nearest, J, D };
