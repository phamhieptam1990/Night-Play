// Phần chung của extra-b12/b33: bàn phím, lưu cảnh, giảm chuyển động, máy không WebGL, đề trong sổ, tệp SVG.
const p = require("puppeteer-core"), { execFileSync } = require("child_process");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const py = (code) => execFileSync("python3", ["-c", code], { encoding: "utf8" }).trim();

async function run(bai, body) {
  const fail = [], errs = [], out = {};
  let count = 0;
  const same = (what, got, want) => { count++; if (String(got) !== String(want)) fail.push(`${what}: ${got} != ${want}`); };
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new",
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const open = async (i, { motion, nogl, vp, s, keep } = {}) => {
    const pg = await b.newPage();
    await pg.setViewport(vp || { width: 390, height: 844, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && !(nogl && /WebGL/i.test(m.text())) && errs.push(m.text()));
    pg.on("pageerror", (e) => errs.push(e.message));
    pg.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
    if (motion) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await pg.evaluateOnNewDocument((k, v, nogl, keep) => {
      if (!keep || !sessionStorage.getItem("k")) { localStorage.clear(); localStorage.setItem(k, v); sessionStorage.setItem("k", "1"); }
      if (nogl) { const old = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : old.call(this, t, ...a); }; }
    }, "th-luot-" + bai, JSON.stringify({ i, s: s || {}, done: {} }), !!nogl, !!keep);
    await pg.goto(`http://127.0.0.1:8124/tinhoc/luot/${bai}/`, { waitUntil: "networkidle0" });
    await sleep(1000);
    return pg;
  };
  const st = (pg) => pg.evaluate(() => window.__luot.save.s);
  const key = async (pg, k, name, ms = 250) => { await pg.evaluate((k) => document.querySelector(`[data-k="${k}"]`).focus(), k); await pg.keyboard.press(name); await sleep(ms); };
  const api = { b, open, st, key, same, fail, errs, out, sleep, py };
  api.quiz = async (list) => {
    const pg = await open(0, { vp: { width: 1280, height: 720 } });
    out.quiz = [];
    for (const [n, a] of list) {
      await pg.evaluate((n) => window.__luot.book.open(n), n); await sleep(900);
      await pg.click(`[data-k="so-ans${a}"]`); await sleep(2200);
      const t = await pg.evaluate(() => document.querySelector(".so-after").textContent);
      if (!t.startsWith("Em đoán trúng")) fail.push(`đề ${n}: ${t}`);
      out.quiz.push(t.slice(0, 30));
    }
    await pg.close();
  };
  api.common = async (acts) => {
    /* giảm chuyển động: mọi cảnh mở được, không lỗi */
    let pg = await open(0, { motion: true });
    for (let i = 1; i < acts; i++) { await pg.evaluate((i) => window.__luot.pager.go(i), i); await sleep(300); }
    same("giảm chuyển động tới cảnh cuối", await pg.evaluate(() => window.__luot.floor), acts - 1);
    await pg.close();
    /* lưu cảnh: tải lại thì ở đúng cảnh */
    pg = await open(0, { keep: true });
    await pg.evaluate(() => window.__luot.pager.go(3)); await sleep(500);
    await pg.reload({ waitUntil: "networkidle0" }); await sleep(900);
    same("tải lại ở cảnh", await pg.evaluate(() => window.__luot.floor), 3);
    await pg.close();
    /* máy không có WebGL: vẫn chơi được, nút sổ mở bản chữ */
    pg = await open(0, { nogl: true });
    same("không WebGL vẫn có bàn", await pg.evaluate(() => !!document.querySelector("#world > *")), true);
    await pg.click('[data-k="book"]'); await sleep(500);
    same("không WebGL mở bản chữ", await pg.evaluate(() => /Tin học 10/.test(document.querySelector("#modal h1")?.textContent || "")), true);
    await pg.close();
    /* phím mũi tên lật cảnh và nút tắt tiếng */
    pg = await open(0, { vp: { width: 1280, height: 720 } });
    await pg.keyboard.press("ArrowDown"); await sleep(500);
    same("phím xuống lật cảnh", await pg.evaluate(() => window.__luot.floor), 1);
    await pg.click("#snd");
    same("tắt tiếng được nhớ", await pg.evaluate(() => localStorage.getItem("th-luot-mute")), "1");
    await pg.close();
  };
  try { await body(api); } catch (e) { fail.push("robot: " + e.message); } finally { await b.close(); }
  out.checks = count;
  console.log(JSON.stringify({ fail, ...out, errs: errs.slice(0, 6) }));
}
module.exports = { run };
