// b34: giảm chuyển động, vuốt nền, lăn chuột, bàn phím trong sổ, không WebGL, chạm mục 44px, CPU chậm 4x (số fps chỉ để tham khảo).
const p = require("puppeteer-core");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new",
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const errs = [], out = {}, fail = [];
  try {
    const open = async (w, h, touch, motion, i = 0, block) => {
      const pg = await b.newPage();
      await pg.setViewport({ width: w, height: h, hasTouch: touch, isMobile: touch });
      pg.on("console", (m) => (m.type() === "error" || (m.type() === "warning" && !block)) && errs.push(m.text()));
      pg.on("pageerror", (e) => errs.push(e.message));
      if (motion) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      if (block) await pg.evaluateOnNewDocument(() => { HTMLCanvasElement.prototype.getContext = () => null; });
      await pg.evaluateOnNewDocument((i) => { localStorage.clear(); localStorage.setItem("th-luot-b34", JSON.stringify({ i, s: {}, done: {} })); }, i);
      await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b34/", { waitUntil: "networkidle0" });
      await sleep(900);
      return pg;
    };
    const floor = (pg) => pg.evaluate(() => window.__luot.floor);
    const click = (pg, k) => pg.evaluate((k) => document.querySelector(`[data-k="${k}"]`).click(), k);
    let pg = await open(390, 844, true);
    await pg.touchscreen.touchStart(195, 420);
    for (let k = 1; k <= 6; k++) { await pg.touchscreen.touchMove(195, 420 - k * 40); await sleep(16); }
    await pg.touchscreen.touchEnd();
    await sleep(700);
    out.swipe = await floor(pg);
    if (out.swipe !== 1) fail.push("vuốt lên không lật cảnh");
    await pg.close();
    pg = await open(390, 844, true, true);
    await click(pg, "q-pay"); await sleep(400);
    out.reduce = await pg.evaluate(() => document.querySelector("#cap").textContent);
    if (!/Tiền lẻ/.test(out.reduce)) fail.push("giảm chuyển động: " + out.reduce);
    await pg.close();
    pg = await open(1440, 900, false);
    await pg.mouse.wheel({ deltaY: 120 });
    await sleep(800);
    out.wheel = await floor(pg);
    if (out.wheel !== 1) fail.push("lăn chuột");
    await pg.focus('[data-k="book"]'); await pg.keyboard.press("Enter"); await sleep(1100);
    await pg.keyboard.press("ArrowRight"); await sleep(800);
    out.bookKeys = await pg.evaluate(() => [document.querySelector("#soT")?.textContent, window.__luot.book.index]);
    if (!out.bookKeys[0]) fail.push("sổ không lật bằng phím");
    await pg.keyboard.press("Escape"); await sleep(600);
    out.closed = await pg.evaluate(() => [window.__luot.book.isOpen, window.__luot.floor, !!document.querySelector("#bar button")]);
    if (out.closed[0] || !out.closed[2]) fail.push("đóng sổ: " + out.closed);
    await pg.close();
    /* không có WebGL: còn đọc được bản chữ */
    pg = await open(390, 844, true, false, 0, true);
    out.flat = await pg.evaluate(() => { document.querySelector("#read")?.click(); return [document.querySelector("#cap").textContent, document.querySelector("#modal table") ? 1 : 0]; });
    if (!out.flat[1]) fail.push("không WebGL mà không đọc được");
    errs.length = errs.filter((e) => !/WebGL/.test(e)).length;
    await pg.close();
    pg = await open(390, 844, true, false, 3);
    await (await pg.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await click(pg, "skip");
    await sleep(2500);
    out.fps = await pg.evaluate(() => new Promise((ok) => { let n = 0; const t0 = performance.now();
      const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else ok(Math.round(n / 2)); }; requestAnimationFrame(f); }));
    out.stats = await pg.evaluate(() => [window.__luot.stats.calls, window.__luot.stats.tris]);
  } finally { await b.close(); }
  console.log(JSON.stringify({ fail, ...out, errs: errs.slice(0, 6) }));
})();
