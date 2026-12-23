/* Chèn JSON-LD trang chủ (landing/lp/ld/home-vi.json, home-en.json) vào landing/index.html và landing/en/index.html giữa <!--home-ld:start--> và <!--home-ld:end-->.
   Chạy: node scripts/home/build-ld.js */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, "..", "..", "landing");
for (const [html, json] of [["index.html", "lp/ld/home-vi.json"], ["en/index.html", "lp/ld/home-en.json"]]) {
  const p = path.join(R, html), j = fs.readFileSync(path.join(R, json), "utf8").trim();
  JSON.parse(j);
  const s = fs.readFileSync(p, "utf8").replace(/<!--home-ld:start-->[\s\S]*?<!--home-ld:end-->/, () => `<!--home-ld:start-->\n<script type="application/ld+json">${j}</script>\n<!--home-ld:end-->`);
  fs.writeFileSync(p, s);
}
console.log("home-ld ok");
