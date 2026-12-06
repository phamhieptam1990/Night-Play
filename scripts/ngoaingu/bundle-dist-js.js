/* Build (chỉ dist): gộp chuỗi ~70 module ES của trang Ngoại Ngữ thành vài gói rút gọn (esbuild, chia chunk dùng chung) tại dist/ngoaingu/js-b/.
   Lý do: mỗi module một lượt chờ mạng, nối tiếp nhau -> trên máy yếu / mạng chậm trang Học thử hiện rất trễ. Nguồn trong landing/ không đổi.
   Chỗ nào chạy module bằng URL tuyệt đối (stt-warm.js) thì trỏ sang bản gói để dùng CHUNG một bản module (không tải mô hình hai lần).
   Mặc định TẮT; bật: BUNDLE_JS=1. Worker (stt/whisper-worker.js) giữ nguyên, không gộp. */
const fs = require("fs"),
  path = require("path");
const esbuild = require("esbuild");
const MAIN = ["try-main", "plan-main", "vocab-main", "sit-main", "main", "pay/pay-main", "learn/speech", "stt/models"];
exports.bundle = function (dist) {
  const js = path.join(dist, "ngoaingu", "js"),
    out = path.join(dist, "ngoaingu", "js-b");
  const entries = MAIN.map((m) => path.join(js, m + ".js")).filter((f) => fs.existsSync(f));
  if (!entries.length) return;
  const r = esbuild.buildSync({
    entryPoints: entries,
    outdir: out,
    outbase: js,
    bundle: true,
    splitting: true,
    format: "esm",
    minify: true,
    target: "es2019",
    entryNames: "[dir]/[name]",
    chunkNames: "chunks/[name]-[hash]",
    external: ["https://*"],
    logLevel: "warning",
  });
  const walk = (d, f) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p, f);
      else f(p, e.name);
    }
  };
  const re = /(<script type="module" src=")\/ngoaingu\/js\/((?:try-main|plan-main|vocab-main|sit-main|main|pay\/pay-main)\.js)(")/g;
  let n = 0;
  for (const d of ["ngoaingu", "en/ngoaingu"])
    if (fs.existsSync(path.join(dist, d)))
      walk(path.join(dist, d), (p, name) => {
        if (!name.endsWith(".html")) return;
        const a = fs.readFileSync(p, "utf8"),
          b = a.replace(re, (m, x, f, y) => (n++, x + "/ngoaingu/js-b/" + f + y));
        if (b !== a) fs.writeFileSync(p, b);
      });
  const sw = path.join(js, "stt-warm.js");
  if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, "utf8").replace(/\/ngoaingu\/js\/(stt\/models|learn\/speech)\.js/g, "/ngoaingu/js-b/$1.js"));
  console.log("[ngoaingu] gộp JS: " + entries.length + " điểm vào, " + n + " trang trỏ sang js-b/");
};
