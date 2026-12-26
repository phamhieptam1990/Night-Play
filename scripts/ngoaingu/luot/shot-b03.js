// chụp nhanh một cảnh. node shot-b03.js <w> <h> <tag> <cảnh 0..7> [mã chạy trong trang;;...] (mỗi mã: chạy, chờ, chụp)
const p = require("puppeteer-core");
const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + "/b03/";
require("fs").mkdirSync(DIR, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const [w, h, tag, floor, code = "", fs = "1"] = process.argv.slice(2), touch = +w < 1400;
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const errs = [];
  try {
    const pg = await b.newPage();
    await pg.setViewport({ width: +w, height: +h, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch });
    pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
    pg.on("pageerror", (e) => errs.push(e.message));
    pg.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
    await pg.evaluateOnNewDocument((i, fs) => {
      localStorage.clear(); localStorage.setItem("ng-rp-fs", fs); localStorage.setItem("th-luot-b03", JSON.stringify({ i, seen: i, p: {}, done: {} }));
    }, +floor, fs);
    await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b03/", { waitUntil: "networkidle0" });
    await sleep(1800);
    await pg.screenshot({ path: `${DIR}${tag}-0.png` });
    let n = 1;
    for (const c of code.split(";;").filter(Boolean)) {
      await pg.evaluate(c);
      await sleep(2000);
      await pg.screenshot({ path: `${DIR}${tag}-${n++}.png` });
    }
  } finally { await b.close(); }
  console.log(tag, JSON.stringify(errs.slice(0, 5)));
})();
