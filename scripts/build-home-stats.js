/* Sinh số liệu THẬT cho trang chủ (landing/index.html + landing/en/index.html) từ dữ liệu Khám Phá Vũ Trụ, rồi ghi vào trang. Chạy lại mỗi khi dữ liệu đổi:
     node scripts/build-home-stats.js          (ghi landing/lp/home-stats.json và cập nhật 2 trang)
     node scripts/build-home-stats.js --check  (chỉ báo trang nào lệch số, thoát mã 1 nếu lệch)
   Nguồn: bodies.json (số thiên thể), countries.json (nước/vùng lãnh thổ), data/places/*.json (nước có ảnh phố 360° đặt chân),
   js/vt-fx-*.js (số hiện tượng đã đăng ký: fx.register('id') + 2 mk('id') Sao Mộc + MODES của Mặt Trời).
   Chỗ cần thay trong trang: cặp <!--n:khoá-->số<!--/n--> (chữ), data-stat="khoá" data-count="số" (số đếm), và vài cụm số trong JSON-LD (mẫu ở PATTERNS). */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), vt = path.join(root, "landing", "vu-tru");
const J = f => JSON.parse(fs.readFileSync(path.join(vt, "data", f), "utf8"));

function countFx() {
  const dir = path.join(vt, "js"), ids = new Set();
  for (const f of fs.readdirSync(dir).filter(n => /^vt-fx-.*\.js$/.test(n) && n !== "vt-fx-all.js")) {
    const s = fs.readFileSync(path.join(dir, f), "utf8");
    for (const m of s.matchAll(/fx\.register\(\s*'([^']+)'/g)) ids.add(m[1]);            // đăng ký trực tiếp
    for (const m of s.matchAll(/^mk\(\s*'([^']+)'/gm)) ids.add(m[1]);                    // Sao Mộc: mk('id', {...})
    const modes = s.match(/const MODES = \{([\s\S]*?)\n\};/);                            // Mặt Trời: MODES = { 'id': {...} }
    if (modes) for (const m of modes[1].matchAll(/^\s*'([a-z0-9-]+)':\s*\{/gm)) ids.add(m[1]);
  }
  return ids.size;
}

const bodies = J("bodies.json").bodies.length, countries = J("countries.json").countries.length;
/* nước có ảnh phố 360° để đặt chân: số tệp data/places/<ISO3>.json có ít nhất 1 điểm kèm ảnh Mapillary (id) — đợt T13B, 154/207 */
const pdir = path.join(vt, "data", "places"), panos = fs.readdirSync(pdir).filter(n => /^[A-Z]{3}\.json$/.test(n)).filter(n => (JSON.parse(fs.readFileSync(path.join(pdir, n), "utf8")).places || []).some(p => p.id)).length;
const stats = { bodies, countries, panos, fx: countFx() };

/* cụm số trong JSON-LD / meta (không chèn được chú thích): khoá -> [mẫu có số ở nhóm 1] */
const PATTERNS = {
  bodies: [/(\d+)( thiên thể| celestial bodies)/g],
  countries: [/(\d+)( quốc gia và vùng lãnh thổ| countries and territories)/g],
  panos: [/(\d+)( nước có ảnh phố| countries with 360)/g],
  fx: [/(\d+)( hiện tượng| phenomena)/g],
};
function patch(html) {
  let out = html;
  for (const [k, v] of Object.entries(stats)) {
    out = out.replace(new RegExp("(<!--n:" + k + "-->)\\d+(<!--/n-->)", "g"), "$1" + v + "$2");
    out = out.replace(new RegExp('(data-stat="' + k + '" data-count=")\\d+(">)\\d+', "g"), "$1" + v + "$2" + v);
    for (const re of PATTERNS[k]) out = out.replace(re, (m, n, rest) => v + rest);
  }
  return out;
}

const check = process.argv.includes("--check"); let bad = 0;
for (const f of ["landing/index.html", "landing/en/index.html"]) {
  const p = path.join(root, f), a = fs.readFileSync(p, "utf8"), b = patch(a);
  if (a !== b) { bad++; console.log((check ? "LỆCH " : "cập nhật ") + f); if (!check) fs.writeFileSync(p, b); }
}
if (!check) fs.writeFileSync(path.join(root, "landing", "lp", "home-stats.json"), JSON.stringify(Object.assign({ generated: new Date().toISOString().slice(0, 10) }, stats), null, 1) + "\n");
console.log("số liệu:", JSON.stringify(stats));
process.exit(check && bad ? 1 : 0);
