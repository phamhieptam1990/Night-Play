const p = require("puppeteer-core");
(async () => {
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const errs = [];
  for (const i of [1, 6]) {
    const pg = await b.newPage();
    await pg.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    pg.on("pageerror", (e) => errs.push(e.message));
    pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
    await pg.evaluateOnNewDocument((i) => localStorage.setItem("th-luot-b05", JSON.stringify({ i, seen: {}, done: {} })), i);
    const c = await pg.createCDPSession();
    await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b05/", { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 7000));
    console.log(i + 1, JSON.stringify(await pg.evaluate(() => window.__luot.stats)), await pg.evaluate(() => document.querySelector("#cap").textContent));
    if (i === 6) await pg.screenshot({ path: "/private/tmp/claude-501/s/221197755476/scratchpad/luot/x-cap7.png" });
    await pg.close();
  }
  console.log("errs", errs);
  await b.close();
})();
