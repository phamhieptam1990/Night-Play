/* Robot Tin học lớp 10: CHỈ CHẠM đi hết b05, b03 (đúng thứ tự + làm tab sau trước) và quét mọi tab của mọi bài ở 375x553.
   Bắt: "[object"/undefined/NaN, nút bị lớp khác đè (kể cả lớp pointer-events:none), lời linh vật che nút/widget, tương phản nút đang chọn < 4,5:1.
   Máy chủ phải phục vụ landing/ VÀ /shared/ của gốc repo (http.server trong landing/ sẽ 404 /shared, đo sai).
   Dùng: (python3 -m http.server trong landing/ kèm ánh xạ /shared); NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-tinhoc-robot.js
   Tuỳ chọn: --base=URL --theme=light|dark|both --fs=1..4 --bai=b01,b05 --only=walk|scan --shots=thư-mục */
const path = require("path"), fs = require("fs");
const { walk } = require("./th-robot-walk.js");
const { scan } = require("./th-robot-scan.js");
const pp = require("puppeteer-core");
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith("--" + k + "=")); return a ? a.slice(k.length + 3) : d; };
const BASE = arg("base", "http://localhost:8124"), FS = +arg("fs", "1"), ONLY = arg("only", ""), SHOTS = arg("shots", "");
const THEMES = arg("theme", "both") === "both" ? ["light", "dark"] : [arg("theme")];
const LDIR = path.join(__dirname, "../../landing/tinhoc/lop-10/lessons");
const IDS = arg("bai", "") ? arg("bai").split(",") : fs.readdirSync(LDIR).filter((f) => /^b\d+\.js$/.test(f)).map((f) => f.slice(0, -3)).sort();
const W = (ms) => new Promise((r) => setTimeout(r, ms));
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

async function open(br, theme, id) {
  const ctx = await br.createBrowserContext(), pg = await ctx.newPage();
  await pg.setViewport({ width: 375, height: 553, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  pg.errs = [];
  pg.on("pageerror", (e) => pg.errs.push(e.message));
  await pg.evaluateOnNewDocument((t, f, ids) => {
    if (sessionStorage.getItem("rb")) return;
    sessionStorage.setItem("rb", "1");
    localStorage.setItem("theme", t);
    localStorage.setItem("ng-rp-fs", String(f));
    ids.forEach((i) => localStorage.setItem("th-learn-" + i, "1"));
  }, theme, FS, IDS);
  await pg.goto(`${BASE}/tinhoc/lop-10/#${id}`, { waitUntil: "networkidle2" });
  await pg.waitForSelector(".th-play", { timeout: 8000 });
  await W(500);
  await pg.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Bỏ qua/.test(x.textContent) && x.offsetParent); b && b.click(); });
  await W(400);
  pg.ctx = ctx;
  return pg;
}

(async () => {
  const br = await pp.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  const errs = [];
  for (const theme of THEMES) {
    if (ONLY !== "scan") {
      for (const run of [["b05", "đúng thứ tự"], ["b03", "đúng thứ tự"], ["b03", "tab sau trước"]]) {
        const pg = await open(br, theme, run[0]);
        try { await walk(pg, run[0], run[1] === "tab sau trước"); }
        catch (e) { errs.push(`KẸT ${theme} ${run[0]} (${run[1]}): ${e.message}`); if (SHOTS) await pg.screenshot({ path: `${SHOTS}/ket-${theme}-${run[0]}.png` }); }
        pg.errs.forEach((x) => errs.push(`CONSOLE ${theme} ${run[0]}: ${x}`));
        await pg.ctx.close();
      }
    }
    if (ONLY !== "walk") {
      for (const id of IDS) {
        const pg = await open(br, theme, id);
        try { (await scan(pg, SHOTS ? `${SHOTS}/${id}-${theme}` : "")).forEach((x) => errs.push(`${x.kind} ${theme} ${id}-t${x.tab}: ${x.msg}`)); }
        catch (e) { errs.push(`LỖI-CHẠY ${theme} ${id}: ${e.message.slice(0, 120)}`); }
        pg.errs.forEach((x) => errs.push(`CONSOLE ${theme} ${id}: ${x}`));
        await pg.ctx.close();
      }
    }
  }
  await br.close();
  const count = {};
  errs.forEach((e) => { const k = e.split(" ")[0]; count[k] = (count[k] || 0) + 1; });
  errs.forEach((e) => console.log(e));
  console.log(errs.length ? `✗ ${errs.length} lỗi ${JSON.stringify(count)}` : "✓ tất cả đạt");
  process.exitCode = errs.length ? 1 : 0;
})();
