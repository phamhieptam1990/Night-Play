// b20: bàn phím, giảm chuyển động, CPU chậm 4× (fps), ẩn tab.
const p = require("puppeteer-core");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const errs = [], out = {};
  const open = async (store, motion, slow) => {
    const pg = await b.newPage();
    await pg.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
    pg.on("pageerror", (e) => errs.push(e.message));
    if (motion) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    if (slow) await (await pg.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await pg.evaluateOnNewDocument((s) => { localStorage.clear(); localStorage.setItem("th-luot-b20", s); }, JSON.stringify(store));
    await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b20/", { waitUntil: "networkidle0" });
    await sleep(1500);
    return pg;
  };
  const cap = (pg) => pg.evaluate(() => document.querySelector("#cap").textContent);
  let pg = await open({ i: 1, p: {}, done: {} });
  await pg.focus('[data-k="ctl-n"]');
  for (let k = 0; k < 3; k++) await pg.keyboard.press("ArrowUp");
  await sleep(4500);
  out.kbd = [await pg.evaluate(() => [window.__luot.floor, window.__luot.params.n]), await cap(pg)];
  await pg.keyboard.press("ArrowDown"); await sleep(400);
  out.kbdStay = await pg.evaluate(() => [window.__luot.floor, window.__luot.params.n]);
  await pg.evaluate(() => document.activeElement.blur());
  await pg.keyboard.press("ArrowDown"); await sleep(1000);
  out.kbdPage = await pg.evaluate(() => window.__luot.floor);
  await pg.close();
  pg = await open({ i: 1, p: { 1: { n: 6 } }, done: {} }, true);
  await pg.focus('[data-k="run"]'); await pg.keyboard.press("Enter"); await sleep(2500);
  out.reduce = await cap(pg);
  await pg.close();
  for (const i of [1, 6]) {
    pg = await open({ i, p: {}, done: {} }, false, true);
    await pg.evaluate(() => document.querySelector('[data-k="run"]').click());
    await sleep(6000);
    out["slow" + (i + 1)] = await pg.evaluate(() => window.__luot.stats);
    await pg.close();
  }
  console.log(JSON.stringify(out), errs.slice(0, 6));
  await b.close();
})();
