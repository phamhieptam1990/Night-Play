/* Bản đồ SVG đường biên một quốc gia (từ topojson data/geo/c/<ISO>.json), gọn (<~9KB), cho trang SEO quốc gia. Nước chính tô màu nhấn, nước kế bên mờ. */
"use strict";
const fs = require("fs"), path = require("path");
const { esc } = require("./build-seo-lib.js");
const GEO = path.join(__dirname, "..", "..", "landing", "vu-tru", "data", "geo", "c");

function polys(topo, g) {
  const arc = (i) => (i >= 0 ? topo.arcs[i] : topo.arcs[~i].slice().reverse());
  const ringOf = (idx) => idx.flatMap((i, k) => (k ? arc(i).slice(1) : arc(i)));
  return (g.type === "Polygon" ? [g.arcs] : g.arcs).map((p) => p.map(ringOf));
}
function countryMap(iso, label, sea) {
  const f = path.join(GEO, iso + ".json");
  if (!fs.existsSync(f)) return "";
  const topo = JSON.parse(fs.readFileSync(f, "utf8")).topo, geoms = topo.objects.c.geometries;
  const me = geoms.find((g) => g.id === iso); if (!me) return "";
  const all = polys(topo, me).flat(2), wrap = Math.max(...all.map((p) => p[0])) - Math.min(...all.map((p) => p[0])) > 300;
  const fx = (lo) => (wrap && lo < 0 ? lo + 360 : lo);
  let x0 = 999, x1 = -999, y0 = 99, y1 = -99;
  for (const p of all) { const x = fx(p[0]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const mid = (y0 + y1) / 2, k = Math.max(0.25, Math.cos(mid * Math.PI / 180));
  let w = (x1 - x0) * k, h = y1 - y0; const minSpan = 2.2, tiny = w < minSpan && h < minSpan;
  if (w < minSpan) { const c = (x0 + x1) / 2; x0 = c - minSpan / 2 / k; x1 = c + minSpan / 2 / k; w = minSpan; }
  if (h < minSpan) { const c = (y0 + y1) / 2; y0 = c - minSpan / 2; y1 = c + minSpan / 2; h = minSpan; }
  const pad = Math.max(w, h) * 0.09; x0 -= pad / k; x1 += pad / k; y0 -= pad; y1 += pad; w = (x1 - x0) * k; h = y1 - y0;
  const asp = tiny ? 0.5 : Math.min(Math.max(h / w, 0.5), 0.8), W = 800, H = Math.round(W * asp), sc = Math.min(W / w, H / h);
  const ox = (W - w * sc) / 2, oy = (H - h * sc) / 2;
  const px = (lo) => ((fx(lo) - x0) * k * sc + ox), py = (la) => ((y1 - la) * sc + oy);
  const draw = (g, thr) => polys(topo, g).map((pl) => pl.map((r) => {
    let d = "", lx = -9, ly = -9;
    r.forEach((p) => { const x = px(p[0]), y = py(p[1]); if (Math.hypot(x - lx, y - ly) < thr && d) return; d += (d ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); lx = x; ly = y; });
    return d + "Z";
  }).join("")).join("");
  let other = "", mine = "";
  for (let thr = 0.7; thr < 30; thr *= 1.35) {
    mine = draw(me, thr); other = geoms.filter((g) => g !== me).map((g) => draw(g, thr * 1.8)).join("");
    if (mine.length + other.length < 12000) break;
  }
  return `<svg class="seo-map" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}"><rect width="${W}" height="${H}" class="sea-bg"/>`
    + `<path d="${other}" class="land-o"/><path d="${mine}" class="land-me"${tiny ? ' style="stroke-width:5"' : ""}/>${tiny ? `<circle cx="${(W / 2).toFixed(0)}" cy="${(H / 2).toFixed(0)}" r="26" class="land-ring"/>` : ""}</svg>`;
}
module.exports = { countryMap };
