/* Quét dist/: trang công khai nào thiếu thẻ shared/guard.js thì báo lỗi (danh sách bỏ qua + lý do: scripts/guard-inject.js).
   Chạy: node scripts/check-guard.js [thư mục dist] — thoát mã 1 nếu thiếu; scripts/build.js gọi warn() để in cảnh báo. */
"use strict";
const fs = require("fs"), path = require("path");
const G = require("./guard-inject.js");
function scan(dist) {
  const missing = [], skipped = {};
  let total = 0, ok = 0;
  for (const r of G.pages(dist)) {
    const h = fs.readFileSync(path.join(dist, r), "utf8"); total++;
    if (G.hasGuard(h)) { ok++; continue; }
    const why = G.skipReason(r, h);
    if (why) (skipped[why] = skipped[why] || []).push(r); else missing.push(r);
  }
  return { total, ok, missing, skipped };
}
function warn(dist) {
  const m = scan(dist).missing;
  if (m.length) console.warn("⚠ " + m.length + " trang công khai THIẾU guard.js: " + m.slice(0, 10).join(", "));
  return m.length;
}
module.exports = { scan, warn };
if (require.main === module) {
  const R = scan(path.resolve(process.argv[2] || path.join(__dirname, "..", "dist")));
  console.log("html:", R.total, "· có guard:", R.ok, "· bỏ qua:", R.total - R.ok - R.missing.length, "· thiếu:", R.missing.length);
  for (const why of Object.keys(R.skipped)) console.log("  bỏ qua (" + why + "): " + R.skipped[why].join(" "));
  if (R.missing.length) { console.log("✗ THIẾU:\n  " + R.missing.join("\n  ")); process.exit(1); }
  console.log("✓ mọi trang công khai đều có guard");
}
