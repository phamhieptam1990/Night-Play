// b09: giảm chuyển động, vuốt trên máy và trên nền, bàn phím trong sổ, chuột (máy tính), CPU chậm 4×.
const p = require("puppeteer-core");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  const errs = [], out = {};
  try {
    const open = async (w, h, touch, i, motion) => {
      const pg = await b.newPage();
      await pg.setViewport({ width: w, height: h, hasTouch: touch, isMobile: touch });
      pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
      pg.on("pageerror", (e) => errs.push(e.message));
      if (motion) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      await pg.evaluateOnNewDocument((i) => { localStorage.clear(); localStorage.setItem("th-luot-b09", JSON.stringify({ i, done: {}, rules: [] })); }, i);
      await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b09/", { waitUntil: "networkidle0" });
      await sleep(800);
      return pg;
    };
    const floor = (pg) => pg.evaluate(() => window.__luot.floor);
    const swipe = async (pg, x, y0, y1) => {
      await pg.touchscreen.touchStart(x, y0);
      for (let k = 1; k <= 6; k++) { await pg.touchscreen.touchMove(x, y0 + ((y1 - y0) * k) / 6); await sleep(16); }
      await pg.touchscreen.touchEnd();
      await sleep(600);
    };
    let pg = await open(390, 844, true, 0);
    await swipe(pg, 195, 420, 200);
    out.swipePhone = await floor(pg);
    await swipe(pg, 8, 600, 350);
    out.swipeBack = await floor(pg);
    await pg.close();
    pg = await open(390, 844, true, 0, true);
    await pg.evaluate(() => document.querySelector('[data-k="c0"]').click());
    await sleep(900);
    out.reduce = await pg.evaluate(() => document.querySelector("#cap").textContent);
    await pg.close();
    pg = await open(1440, 900, false, 1);
    await pg.mouse.wheel({ deltaY: 120 });
    await sleep(800);
    out.wheel = await floor(pg);
    await pg.focus('[data-k="book"]');
    await pg.keyboard.press("Enter");
    await sleep(900);
    await pg.keyboard.press("ArrowRight");
    await sleep(600);
    out.bookKeys = await pg.evaluate(() => [document.querySelector("#soT")?.textContent, window.__luot.book.index]);
    await pg.keyboard.press("Escape");
    await sleep(400);
    out.bookClosed = await pg.evaluate(() => [window.__luot.book.isOpen, window.__luot.floor, !!document.querySelector("#replies button")]);
    await pg.close();
    pg = await open(390, 844, true, 1);
    await (await pg.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await pg.evaluate(() => document.querySelector('[data-k="c0"]').click());
    await sleep(2500);
    out.fps = await pg.evaluate(() => new Promise((ok) => { let n = 0; const t0 = performance.now();
      const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else ok(Math.round(n / 2)); }; requestAnimationFrame(f); }));
  } finally { await b.close(); }
  const fail = [];
  if (!out.bookKeys?.[0] || out.bookClosed?.[0]) fail.push("sổ: " + JSON.stringify([out.bookKeys, out.bookClosed]));
  console.log(JSON.stringify({ fail, ...out, errs: errs.slice(0, 6) }));
})();
