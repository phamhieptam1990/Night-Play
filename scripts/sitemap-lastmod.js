/* Điền <lastmod> cho sitemap lúc build: thay __BUILD_DATE__ bằng ngày commit cuối của tệp nguồn của trang (git),
   tệp đang sửa dở (chưa commit) hoặc không tìm ra nguồn thì dùng ngày build. Không bao giờ ở tương lai. */
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ORIGIN = "https://nightplay.vn";
module.exports = function fill(xml, root, day) {
  const dirty = new Set();
  try { cp.execSync("git status --porcelain", { cwd: root, maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString().split("\n").forEach(l => l.length > 3 && dirty.add(l.slice(3).trim().replace(/^"|"$/g, ""))); } catch (e) {}
  const src = loc => {
    const p = decodeURI(loc.slice(ORIGIN.length)).replace(/^\/|\/$/g, "");
    const c = []; for (const base of ["landing", ""]) { c.push(path.join(base, p, "index.html")); if (p) c.push(path.join(base, p + ".html")); }
    return c.find(f => fs.existsSync(path.join(root, f)));
  };
  return xml.replace(/<loc>([^<]+)<\/loc>(\s*)<lastmod>__BUILD_DATE__<\/lastmod>/g, (m, loc, ws) => {
    let d = day; const f = src(loc);
    if (f && !dirty.has(f)) { try { const g = cp.execSync("git log -1 --format=%cs -- " + JSON.stringify(f), { cwd: root, stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(g) && g <= day) d = g; } catch (e) {} }
    return "<loc>" + loc + "</loc>" + ws + "<lastmod>" + d + "</lastmod>";
  });
};
