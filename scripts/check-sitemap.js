#!/usr/bin/env node
/* Kiểm mọi sitemap*.xml dưới dist/ (chạy sau `node scripts/build.js`). Quiet: chỉ in lỗi + tóm tắt.
   Dùng: node scripts/check-sitemap.js [dist] [--omit] (--omit: liệt kê chi tiết trang bị bỏ sót) */
const fs = require("fs"), path = require("path");
const args = process.argv.slice(2), dist = path.resolve(args.find(a => !a.startsWith("--")) || path.join(__dirname, "..", "dist"));
const ORIGIN = "https://nightplay.vn", errs = [], bySm = {};
const err = (sm, m) => (errs.push([sm, m]), (bySm[sm] = bySm[sm] || { n: 0, samples: [] }, bySm[sm].n++, bySm[sm].samples.length < 3 && bySm[sm].samples.push(m)));
const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p, out) : out.push(p); } return out; };
const files = walk(dist), sitemaps = files.filter(f => /(^|\/)sitemap[^/]*\.xml$/.test(f) && !/sitemap-img/.test(f));
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
const toFile = loc => { let p = decodeURI(loc.slice(ORIGIN.length)); const c = [path.join(dist, p, "index.html"), path.join(dist, p), path.join(dist, p + ".html")]; return c.find(f => fs.existsSync(f) && fs.statSync(f).isFile()); };
const cache = {}, info = f => cache[f] || (cache[f] = (() => { const h = fs.readFileSync(f, "utf8").slice(0, 60000);
  const robots = (h.match(/<meta[^>]+name=["']robots["'][^>]*>/i) || [""])[0]; const can = (h.match(/<link[^>]+rel=["']canonical["'][^>]*>/i) || [""])[0];
  return { noindex: /noindex/i.test(robots), canonical: (can.match(/href=["']([^"']+)/) || [])[1] }; })());
const inSitemap = new Set(), all = {};
for (const smf of sitemaps) {
  const rel = "/" + path.relative(dist, smf), x = fs.readFileSync(smf, "utf8"), E = m => err(rel, m);
  all[rel] = 0;
  if (fs.statSync(smf).size >= 50 * 1024 * 1024) E("tệp >= 50MB");
  if (!/^\s*<\?xml/.test(x) || !/<urlset[^>]*>/.test(x) || !/<\/urlset>\s*$/.test(x)) E("XML không đúng cấu trúc urlset");
  const open = (x.match(/<url>/g) || []).length, close = (x.match(/<\/url>/g) || []).length;
  if (open !== close) E("<url> mở/đóng lệch " + open + "/" + close);
  const urls = [...x.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m => m[1]); all[rel] = urls.length;
  if (urls.length > 50000) E(">50.000 URL");
  const seen = new Set(), locs = new Map();
  for (const u of urls) { const l = (u.match(/<loc>\s*([^<]*?)\s*<\/loc>/) || [])[1]; if (l) locs.set(l, u); }
  for (const u of urls) {
    const loc = (u.match(/<loc>\s*([^<]*?)\s*<\/loc>/) || [])[1];
    if (!loc) { E("url thiếu <loc>"); continue; }
    if (!loc.startsWith(ORIGIN + "/")) { E("loc sai miền: " + loc); continue; }
    if (/[?#]/.test(loc)) E("loc có query/hash: " + loc);
    if (seen.has(loc)) E("trùng: " + loc); seen.add(loc); inSitemap.add(loc);
    const f = toFile(loc);
    if (!f) E("404 (không có tệp): " + loc); else {
      const i = info(f);
      if (i.noindex) E("noindex: " + loc);
      if (!i.canonical) E("thiếu canonical: " + loc); else if (i.canonical !== loc) E("canonical khác loc: " + loc + " -> " + i.canonical);
    }
    const lm = (u.match(/<lastmod>([^<]*)<\/lastmod>/) || [])[1];
    if (!lm) E("thiếu lastmod: " + loc); else if (!/^\d{4}-\d{2}-\d{2}$/.test(lm) || isNaN(Date.parse(lm))) E("lastmod sai: " + lm + " (" + loc + ")"); else if (lm > today) E("lastmod tương lai: " + lm + " (" + loc + ")");
    const alts = [...u.matchAll(/<xhtml:link[^>]*>/g)].map(m => ({ l: (m[0].match(/hreflang="([^"]*)"/) || [])[1], h: (m[0].match(/href="([^"]*)"/) || [])[1] }));
    if (alts.length) {
      if (!alts.some(a => a.l === "x-default")) E("thiếu x-default: " + loc);
      if (!alts.some(a => a.h === loc)) E("hreflang không tự tham chiếu: " + loc);
      for (const a of alts) {
        if (!a.h || !a.h.startsWith(ORIGIN + "/")) { E("hreflang href sai: " + a.h); continue; }
        if (!toFile(a.h)) E("hreflang trỏ tới trang không có: " + a.h);
        if (!locs.has(a.h)) { E("hreflang trỏ URL không nằm trong sitemap: " + a.h + " (từ " + loc + ")"); continue; }
        if (a.l !== "x-default" && !new RegExp('href="' + a.h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"').test(locs.get(a.h)) ) E("hreflang không đối xứng: " + loc + " <-> " + a.h);
        else if (!locs.get(a.h).includes('href="' + loc + '"')) E("hreflang không đối xứng: " + a.h + " thiếu " + loc);
      }
    }
  }
}
/* (g) trang index.html có canonical, không noindex mà không có trong sitemap nào */
const missed = {};
for (const f of files) {
  if (!/\/index\.html$/.test(f)) continue; const rel = path.relative(dist, f).split(path.sep); if (/^(admin|lp|shared|shared-nav|tt)$/.test(rel[0])) continue;
  const i = info(f); if (!i.canonical || i.noindex) continue;
  if (inSitemap.has(i.canonical)) continue; if (i.canonical !== ORIGIN + "/" + rel.slice(0, -1).join("/") + (rel.length > 1 ? "/" : "")) continue; /* canonical trỏ trang khác: không tính bỏ sót */
  const k = rel.length > 2 ? rel.slice(0, 2).join("/") : rel[0]; (missed[k] = missed[k] || []).push(i.canonical);
}
const n = Object.values(missed).reduce((a, b) => a + b.length, 0);
console.log("Sitemap:", Object.entries(all).map(([k, v]) => k + "=" + v).join("  "));
for (const [k, v] of Object.entries(bySm)) { console.log("LỖI " + k + ": " + v.n); v.samples.forEach(s => console.log("   vd: " + s)); }
if (args.includes("--all")) errs.forEach(e => console.log(e.join(" | ")));
console.log("Bỏ sót (có canonical, không noindex, không trong sitemap): " + n);
for (const [k, v] of Object.entries(missed).sort((a, b) => b[1].length - a[1].length)) console.log("  " + k + ": " + v.length + (args.includes("--omit") ? "\n    " + v.join("\n    ") : "  vd " + v[0]));
console.log(errs.length ? "✗ " + errs.length + " lỗi" : "✓ sitemap sạch");
process.exit(errs.length ? 1 : 0);
