// Robot chạm thật đi hết 8 cảnh bằng cảm ứng/vuốt. node walk.js <w> <h> <fs> <tag>
const p = require("puppeteer-core");
const DIR = "/private/tmp/claude-501/s/221197755476/scratchpad/luot/";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const [w, h, fs, tag] = process.argv.slice(2), touch = +w < 1000;
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const pg = await b.newPage();
  await pg.setViewport({ width: +w, height: +h, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch });
  const errs = [], fail = [], stats = [];
  pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
  pg.on("pageerror", (e) => errs.push(e.message));
  pg.on("requestfailed", (r) => errs.push("reqfail " + r.url()));
  pg.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
  await pg.evaluateOnNewDocument((fs) => {
    if (!sessionStorage.getItem("k")) { localStorage.clear(); sessionStorage.setItem("k", "1"); }
    localStorage.setItem("ng-rp-fs", fs);
  }, fs);
  await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b05/", { waitUntil: "networkidle0" });
  await sleep(1800);
  const shot = (n) => pg.screenshot({ path: `${DIR}${tag}-${n}.png` });
  const floor = () => pg.evaluate(() => window.__luot.floor);
  const cap = () => pg.evaluate(() => document.querySelector("#cap").textContent);
  /* chạm đúng tâm nút; báo lỗi nếu vật khác đè hoặc ngoài màn */
  async function tap(k) {
    const r = await pg.evaluate((k) => {
      const e = document.querySelector(`[data-k="${k}"]`);
      if (!e) return null;
      const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
      const top = document.elementFromPoint(x, y);
      return { x, y, w: r.width, out: x < 0 || y < 0 || x > innerWidth || y > innerHeight, cover: top === e || e.contains(top) ? "" : top?.outerHTML.slice(0, 60) };
    }, k);
    if (!r) return fail.push("thiếu " + k);
    if (r.out) fail.push(`ngoài màn ${k} ${r.x | 0},${r.y | 0}`);
    if (r.cover) fail.push(`bị đè ${k} bởi ${r.cover}`);
    if (r.w < 43.5 && !k.startsWith("color")) fail.push(`nhỏ ${k} ${r.w | 0}px`);
    if (touch) await pg.touchscreen.tap(r.x, r.y); else await pg.mouse.click(r.x, r.y);
    await sleep(260);
  }
  async function swipe(dir) {
    const x = +w * 0.07, y0 = +h * (dir > 0 ? 0.6 : 0.25), y1 = +h * (dir > 0 ? 0.25 : 0.6);
    const before = await floor();
    /* bắt đầu ở vùng trời phía trên nhà */
    if (touch) {
      const t = await pg.touchscreen.touchStart(x, y0);
      for (let i = 1; i <= 5; i++) { await pg.touchscreen.touchMove(x, y0 + ((y1 - y0) * i) / 5); await sleep(16); }
      await pg.touchscreen.touchEnd();
    } else await pg.mouse.wheel({ deltaY: dir * 120 });
    await sleep(1500);
    if ((await floor()) !== before + dir) fail.push(`vuốt kẹt ở cảnh ${before + 1} (${dir})`);
  }
  async function scene(n, acts) {
    await shot(n + "a");
    const mid = Math.ceil(acts.length / 2);
    for (const k of acts.slice(0, mid)) await tap(k);
    await sleep(900);
    await shot(n + "b");
    for (const k of acts.slice(mid)) await tap(k);
    await sleep(1100);
    await shot(n + "c");
    stats.push({ n, cap: await cap(), ...(await pg.evaluate(() => window.__luot.stats)) });
  }
  await scene(1, ["s1", "s1", "s1"]); await swipe(1);
  await scene(2, ["s2a", "s2b"]); await swipe(1);
  await swipe(-1); await swipe(1);
  await scene(3, ["s3a", "s3b"]); await swipe(1);
  await scene(4, ["s4", "s4"]); await tap("next"); await sleep(1400);
  await scene(5, ["s5a", "s5b", "s5a"]); await swipe(1);
  await sleep(1200);
  await shot("6a");
  await tap("t-AND11"); await tap("t-AND10");
  await sleep(1400); await shot("6b");
  await sleep(3000);
  if ((await floor()) !== 5) fail.push("tua lại không quay về bảng: " + (await floor()));
  await sleep(1000); await shot("6c");
  stats.push({ n: 6, cap: await cap(), ...(await pg.evaluate(() => window.__luot.stats)) });
  await swipe(1);
  await scene(7, ["s7-AND", "s7-slot0", "s7-OR", "s7-slot1", "s7c"]);
  if (!(await pg.evaluate(() => window.__luot.save.done.s7))) fail.push("cửa hầm không mở");
  await swipe(1);
  await scene(8, ["s8a", "s8-XOR", "s8-slot1", "color2"]);
  await tap("photo"); await sleep(1500); await shot("8photo");
  const img = await pg.evaluate(() => { const i = document.querySelector(".preview"); return i ? [i.naturalWidth, i.naturalHeight, i.src] : null; });
  if (!img || img[0] !== 1080 || img[1] !== 1920) fail.push("ảnh sai cỡ " + JSON.stringify(img && img.slice(0, 2)));
  else if (tag === "m") {
    const data = await pg.evaluate(async (u) => { const bl = await (await fetch(u)).blob(); return await new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result.split(",")[1]); f.readAsDataURL(bl); }); }, img[2]);
    require("fs").writeFileSync(DIR + "anh-xuat.png", Buffer.from(data, "base64"));
  }
  await tap("close");
  await tap("clip"); await sleep(7000);
  const vid = await pg.evaluate(() => { const v = document.querySelector("video.preview"); return v ? [v.videoWidth, v.videoHeight, v.duration] : document.querySelector(".sheet .body")?.textContent; });
  await shot("8clip");
  await tap("close");
  await tap("dare"); await sleep(500); await shot("8dare");
  const link = await pg.evaluate(() => document.querySelector(".link")?.value);
  await tap("close");
  await tap("next"); await sleep(700); await shot("notes");
  const hs = await pg.evaluate(() => { const b = document.querySelector(".sheet .body"); if (!b) return null; b.scrollTop = 9999; return [b.scrollHeight, b.clientHeight, b.scrollWidth - b.clientWidth]; });
  await sleep(200); await shot("notes2");
  await tap("again"); await sleep(1500);
  if ((await floor()) !== 0) fail.push("xem lại từ đầu lỗi");
  /* lưu chỗ đang xem */
  await tap("next"); await sleep(600); await pg.reload({ waitUntil: "networkidle0" }); await sleep(1200);
  if ((await floor()) !== 1) fail.push("không nhớ cảnh: " + (await floor()));
  /* link thách */
  let dare = "";
  if (link) {
    await pg.goto(link.replace(/^https?:\/\/[^/]+/, "http://127.0.0.1:8124"), { waitUntil: "networkidle0" });
    await pg.reload({ waitUntil: "networkidle0" });
    await sleep(1800); await shot("dare-a");
    /* link: ((A op1 B) op2 C): cắm đúng rồi gạt đủ 8 trường hợp */
    const code = link.split("#t=")[1], G = ["AND", "OR", "XOR"];
    await tap("s8-" + G[code[0]]); await tap("s8-slot0"); await tap("s8-" + G[code[1]]); await tap("s8-slot1");
    if (code[2] === "1") await tap("s8not");
    for (const k of ["a", "b", "a", "c", "a", "b", "a"]) await tap("s8" + k);
    await sleep(900); await shot("dare-b");
    dare = await cap();
    if (!dare.startsWith("Đoán trúng")) fail.push("thách không thắng: " + dare);
  } else fail.push("không có link");
  const load = await pg.evaluate(() => performance.getEntriesByType("resource").reduce((a, r) => a + (r.encodedBodySize || 0), 0));
  console.log(JSON.stringify({ tag, fail, errs: errs.slice(0, 8), vid, link, hs, loadKB: Math.round(load / 1024) }));
  stats.forEach((s) => console.log(s.n, s.fps, s.calls, s.tris, s.dpr, s.cap));
  await b.close();
})();
