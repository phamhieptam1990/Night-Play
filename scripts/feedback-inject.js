/* Chèn nút "Góp ý" (shared/feedback.js) vào các trang công khai của dist/ (không chèn vào trang game một màn hình, nhà Tin học lớp 1 (trẻ 6-7 tuổi, lối góp ý nằm trong Góc bố mẹ), trang quản trị, trang noindex).
   Gọi từ scripts/build.js; tắt bằng NO_FEEDBACK=1. */
"use strict";
const fs = require("fs"), path = require("path");
const SKIP = /(^|\/)(games|gop-y|feedback|hoc-cung-ai|learn-with-ai|admin|shared|help|join|passcheck|voice|vu-tru|titanic|tomgionghuyhoang|dai-duong|rung-xanh|bau-troi|long-dat|rubik|restricted|nightpass[^/]*|tinhoc\/lop-1|shared\.html|leaderboard\.html|data|vocab-data)(\/|\.html$|$)/;
const TAG = '<link rel="stylesheet" href="/shared/feedback.css"><script src="/shared/feedback.js" defer></script>';
/* rel = đường dẫn tệp .html so với gốc site (vd "popplay/index.html"); true nếu trang này nên có nút Góp ý */
function eligible(rel, html) {
  if (!rel.endsWith(".html") || SKIP.test(rel) || /^learn\/(?!index\.html)/.test(rel)) return false;
  return !html.includes("feedback.js") && !/name="robots" content="noindex/i.test(html) && html.includes("</body>");
}
function inject(html) { return html.replace("</body>", TAG + "</body>"); }
function apply(dist) {
  let n = 0;
  const walk = (d, rel) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const r = rel ? rel + "/" + e.name : e.name;
    if (e.isDirectory()) { if (!SKIP.test(r + "/") && e.name !== "node_modules") walk(path.join(d, e.name), r); continue; }
    if (!e.name.endsWith(".html") || SKIP.test(r)) continue;
    const f = path.join(dist, r), h = fs.readFileSync(f, "utf8");
    if (!eligible(r, h)) continue;
    fs.writeFileSync(f, inject(h)); n++;
  } };
  walk(dist, ""); return n;
}
module.exports = { apply, eligible, inject };
if (require.main === module) console.log("Góp ý:", apply(path.join(__dirname, "..", "dist")), "trang");
