/* KIỂM CONSOLE TOÀN SITE Ngoại Ngữ. Chạy:
   NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-console.js [--base=http://localhost:3000] [--size=375x553] [--wait=1800] [--only=chuỗi-lọc-đường-dẫn]
   Mở mọi trang index.html trong landing/ngoaingu và landing/en/ngoaingu (trừ data/assets/js/css), báo mọi console.error, pageerror, requestfailed
   và phản hồi HTTP >=400 cùng máy chủ (bỏ qua mạng ngoài). Thoát mã 1 nếu có lỗi (ví dụ lỗi cú pháp ở một js chung làm hỏng mọi trang). */
const fs = require("fs"), path = require("path"), pp = require("puppeteer-core");
const A = process.argv.slice(2), opt = (k, d) => (A.find((x) => x.startsWith("--" + k + "=")) || "").slice(k.length + 3) || d;
const BASE = opt("base", process.env.BASE || "http://localhost:3000"), [W, H] = opt("size", "375x553").split("x").map(Number), WAIT = +opt("wait", 1800), ONLY = opt("only", "");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", root = path.join(__dirname, "..", "..", "landing");
const BACKEND = /\/api\//;   // API cần đăng nhập / dịch vụ nền (TTS…) có thể 401/5xx khi chạy máy dev: không tính là lỗi mã nguồn
const SKIP = /^(data|assets|js|css|review)$/;
function pages(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory() && !SKIP.test(e.name)) pages(path.join(dir, e.name), out);
    else if (e.name === "index.html") out.push("/" + path.relative(root, dir).split(path.sep).join("/") + "/");
  }
  return out;
}
/* máy dev có hot-reload (/__reload): trang tải lại mỗi khi tệp tĩnh đổi (vd agent khác đang ghi data) → phép đo chập chờn; kiểm thì tắt */
const NO_HOT = () => {
  const E = window.EventSource;
  window.EventSource = function (u, o) { return /__reload/.test(String(u)) ? { close() {}, addEventListener() {}, set onmessage(f) {} } : new E(u, o); };
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const list = [...pages(path.join(root, "ngoaingu"), []), ...pages(path.join(root, "en", "ngoaingu"), [])].filter((p) => p.includes(ONLY)).sort();
  const origin = new URL(BASE).origin, br = await pp.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox"] });
  let bad = 0;
  for (const p of list) {
    const pg = await br.newPage(), errs = [];
    await pg.setViewport({ width: W, height: H, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await pg.evaluateOnNewDocument(NO_HOT);
    pg.on("console", (m) => { if (m.type() === "error") { const u = (m.location() || {}).url || ""; if ((!u || u.startsWith(origin)) && !(BACKEND.test(u) && /Failed to load resource/.test(m.text()))) errs.push("console: " + m.text().slice(0, 200) + (u ? " @" + u.replace(origin, "") : "")); } });
    pg.on("pageerror", (e) => errs.push("pageerror: " + String(e.message || e).slice(0, 200)));
    pg.on("requestfailed", (r) => { if (r.url().startsWith(origin) && !/net::ERR_ABORTED/.test((r.failure() || {}).errorText || "")) errs.push("requestfailed: " + r.url().replace(origin, "") + " " + (r.failure() || {}).errorText); });
    pg.on("response", (r) => { if (r.url().startsWith(origin) && r.status() >= 400 && !(BACKEND.test(r.url()) && [401, 403, 502, 503].includes(r.status()))) errs.push("HTTP " + r.status() + ": " + r.url().replace(origin, "")); });
    try { await pg.goto(BASE + p, { waitUntil: "networkidle2", timeout: 30000 }); await sleep(WAIT);
      if (await pg.$("#m-dict-btn")) { await pg.evaluate(() => document.getElementById("m-dict-btn").click()); await sleep(400);   // mở menu linh vật rồi sheet Tôi
        await pg.evaluate(() => { const b = document.querySelector(".m-dial-me"); if (b) b.click(); }); await sleep(700); } } catch (e) { errs.push("goto: " + e.message.slice(0, 120)); }
    const u = [...new Set(errs)];
    console.log(u.length ? "✗ " + p : "✓ " + p); u.forEach((x) => console.log("    " + x)); bad += u.length;
    await pg.close();
  }
  await br.close();
  console.log(bad ? "\n✗ " + bad + " lỗi console/mạng" : "\n✓ không có lỗi console (" + list.length + " trang)");
  process.exit(bad ? 1 : 0);
})();
