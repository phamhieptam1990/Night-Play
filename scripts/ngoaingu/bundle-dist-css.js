/* Build (chỉ dist): gộp các <link rel=stylesheet href="/ngoaingu/css/*.css"> LIỀN NHAU trong HTML Ngoại Ngữ thành 1 tệp rút gọn (dist/ngoaingu/css/_b-<hash>.css).
   Lý do: trang Học thử có ~45 tệp CSS chặn hiển thị -> trên máy yếu / mạng chậm, mỗi tệp một lượt chờ. Nguồn trong landing/ không đổi. Tắt: NO_BUNDLE_CSS=1. */
const fs = require("fs"),
  path = require("path"),
  crypto = require("crypto");
const esbuild = require("esbuild");
exports.bundle = function (dist) {
  const cssDir = path.join(dist, "ngoaingu", "css"),
    made = new Map();
  const pages = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (e.name.endsWith(".html")) pages.push(f);
    }
  };
  for (const d of ["ngoaingu", "en/ngoaingu"]) if (fs.existsSync(path.join(dist, d))) walk(path.join(dist, d));
  const LINK = /<link rel="stylesheet" href="(\/ngoaingu\/css\/[^"?#]+\.css)">\s*/g;
  let n = 0;
  for (const hp of pages) {
    const html = fs.readFileSync(hp, "utf8");
    /* một "run" = các link kề nhau (chỉ cách nhau khoảng trắng) */
    const out = html.replace(/(?:<link rel="stylesheet" href="\/ngoaingu\/css\/[^"?#]+\.css">\s*){2,}/g, (run) => {
      const files = [...run.matchAll(LINK)].map((m) => m[1]);
      if (!files.every((u) => fs.existsSync(path.join(dist, u)))) return run;
      const key = files.join("|");
      if (!made.has(key)) {
        const src = files.map((u) => fs.readFileSync(path.join(dist, u), "utf8")).join("\n");
        const min = esbuild.transformSync(src, { loader: "css", minify: true }).code;
        const name = "_b-" + crypto.createHash("sha1").update(min).digest("hex").slice(0, 10) + ".css";
        fs.writeFileSync(path.join(cssDir, name), min);
        made.set(key, "/ngoaingu/css/" + name);
      }
      n += files.length;
      return '<link rel="stylesheet" href="' + made.get(key) + '">\n';
    });
    if (out !== html) fs.writeFileSync(hp, out);
  }
  console.log("[ngoaingu] gộp CSS: " + n + " tệp -> " + made.size + " gói");
};
