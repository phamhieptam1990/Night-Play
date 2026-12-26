// cỡ chữ lớn đã kiểm bằng walk.js; ở đây: tua lại ô "?", bàn phím, giảm chuyển động, bản phẳng, ẩn tab, khung hình clip, vuốt từ vật chạm
const p = require("puppeteer-core");
const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + "/luot/";
require("fs").mkdirSync(DIR, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const URL0 = "http://127.0.0.1:8124/tinhoc/luot/b05/";
(async () => {
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const errs = [], out = {};
  const open = async (url, store, motion) => {
    const pg = await b.newPage();
    await pg.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
    pg.on("pageerror", (e) => errs.push(e.message));
    if (motion) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await pg.evaluateOnNewDocument((s) => { localStorage.clear(); localStorage.setItem("th-luot-b05", s); }, JSON.stringify(store));
    await pg.goto(url, { waitUntil: "networkidle0" });
    await sleep(1500);
    return pg;
  };
  const ev = (pg, f, a) => pg.evaluate(f, a);
  const tap = async (pg, k) => { const r = await (await pg.$(`[data-k="${k}"]`)).boundingBox(); await pg.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); await sleep(150); };
  // 1. ô "?" tua lại tầng rồi quay về
  let pg = await open(URL0, { i: 5, seen: {}, done: {} });
  await tap(pg, "t-AND11"); await sleep(1500);
  out.replayFloor = await ev(pg, () => window.__luot.floor);
  await pg.screenshot({ path: DIR + "x-replay.png" });
  await sleep(3200);
  out.back = await ev(pg, () => [window.__luot.floor, !!window.__luot.save.seen.AND?.["11"]]);
  await pg.screenshot({ path: DIR + "x-table.png" });
  // 2. vuốt bắt đầu trên vật chạm: không lật cảnh
  await pg.close();
  pg = await open(URL0, { i: 1, seen: {}, done: {} });
  const r = await (await pg.$('[data-k="s2a"]')).boundingBox();
  const t = await pg.touchscreen.touchStart(r.x + r.width / 2, r.y + r.height / 2);
  for (let i = 1; i < 7; i++) { await pg.touchscreen.touchMove(r.x + r.width / 2, r.y - i * 40); await sleep(16); }
  await pg.touchscreen.touchEnd(); await sleep(900);
  out.swipeOnSwitch = await ev(pg, () => window.__luot.floor);
  // kéo mặt trời không lật cảnh
  await pg.close();
  pg = await open(URL0, { i: 3, seen: {}, done: {} });
  const s = await (await pg.$('[data-k="s4"]')).boundingBox();
  await pg.touchscreen.touchStart(s.x + s.width / 2, s.y + s.height / 2);
  for (let i = 1; i < 9; i++) { await pg.touchscreen.touchMove(s.x + s.width / 2 - i * 30, s.y - Math.sin(i / 8 * 2.6) * 40); await sleep(30); }
  await pg.touchscreen.touchEnd(); await sleep(900);
  out.dragSun = await ev(pg, () => [window.__luot.floor, document.querySelector('[data-k="s4"]').getAttribute("aria-valuetext")]);
  await pg.screenshot({ path: DIR + "x-drag.png" });
  // 3. bàn phím: Tab tới vật, Enter, mũi tên
  await pg.close();
  pg = await open(URL0, { i: 0, seen: {}, done: {} });
  const names = [];
  for (let i = 0; i < 5; i++) { await pg.keyboard.press("Tab"); names.push(await ev(pg, () => document.activeElement.getAttribute("aria-label"))); if (names[i]?.startsWith("Cầu dao")) break; }
  await pg.keyboard.press("Enter"); await sleep(1200);
  out.kbd = { names, pressed: await ev(pg, () => document.querySelector('[data-k="s1"]').getAttribute("aria-pressed")), live: await ev(pg, () => document.querySelector("#live").textContent) };
  await pg.screenshot({ path: DIR + "x-focus.png" });
  await pg.keyboard.press("ArrowDown"); await sleep(1200);
  out.kbdDown = await ev(pg, () => window.__luot.floor);
  await pg.keyboard.press("ArrowUp"); await sleep(900);
  out.kbdUp = await ev(pg, () => window.__luot.floor);
  // 4. ẩn tab thì dừng vẽ
  out.hidden = await ev(pg, async () => {
    let n = 0; const st = window.__luot.stage, f = st.renderer.render.bind(st.renderer);
    st.renderer.render = (...a) => { n++; f(...a); };
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    document.dispatchEvent(new Event("visibilitychange"));
    await new Promise((r) => setTimeout(r, 500));
    n = 0; await new Promise((r) => setTimeout(r, 500));
    return n;
  });
  // 5. giảm chuyển động
  await pg.close();
  pg = await open(URL0, { i: 2, seen: {}, done: {} }, true);
  await tap(pg, "s3a"); await sleep(500);
  await pg.screenshot({ path: DIR + "x-reduce.png" });
  // 6. bản phẳng
  await pg.close();
  pg = await open(URL0 + "?flat=1", { i: 1, seen: {}, done: {} });
  await tap(pg, "s2a"); await tap(pg, "s2b"); await sleep(500);
  out.flat = await ev(pg, () => document.querySelector("#flat .lamp")?.getAttribute("aria-label"));
  await pg.screenshot({ path: DIR + "x-flat.png" });
  // 7. khung hình trong clip
  await pg.close();
  pg = await open(URL0, { i: 7, seen: {}, done: {}, mine: { links: { g1a: "A", g1b: "B", L: "G1" }, t1: "OR", t2: "OR", color: 2 } });
  await tap(pg, "clip"); await sleep(6800);
  const frames = await ev(pg, async () => {
    const v = document.querySelector("video.preview"); v.pause();
    const c = document.createElement("canvas"); c.width = 360; c.height = 640; const g = c.getContext("2d"), res = [];
    for (const t of [0.3, 1.9, 4.4]) { await new Promise((ok) => { v.onseeked = ok; v.currentTime = t; }); g.drawImage(v, 0, 0, 360, 640); res.push(c.toDataURL().split(",")[1]); }
    return res;
  });
  frames.forEach((d, i) => require("fs").writeFileSync(DIR + `x-clip${i}.png`, Buffer.from(d, "base64")));
  // 8. cảnh 8 nối dây chỉ bằng bàn phím: Tab/Enter, Escape huỷ, Enter lần nữa để tháo
  await pg.close();
  pg = await open(URL0, { i: 7, seen: {}, done: {} });
  const key = async (k, press = "Enter") => { await pg.focus(`[data-k="${k}"]`); await pg.keyboard.press(press); await sleep(200); };
  const links = () => ev(pg, () => JSON.stringify(window.__luot.save.mine?.links));
  await key("s8-out-A"); await key("s8-in-L"); out.kbLink = await links();
  await key("s8a"); out.kbLamp = await ev(pg, () => document.querySelector("#live").textContent);
  await key("s8-out-B"); await pg.keyboard.press("Escape"); await key("s8-in-n"); out.kbEsc = await links();
  await key("s8-in-L"); out.kbUnplug = await links();
  // không cho nối vòng tròn
  await key("s8-out-G1"); await key("s8-in-n"); await key("s8-out-N"); await key("s8-in-g1a");
  out.loop = [await links(), await ev(pg, () => document.querySelector("#cap").textContent)];
  console.log(JSON.stringify(out), errs.slice(0, 6));
  await b.close();
})();
