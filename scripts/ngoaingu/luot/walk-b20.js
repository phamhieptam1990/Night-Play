// robot chạm/vuốt thật đi hết b20. node go20.js <w> <h> <fs> <tag>
const p = require("puppeteer-core");
const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + "/b20/";
require("fs").mkdirSync(DIR, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const [w, h, fs, tag] = process.argv.slice(2), touch = +w < 1000 || /^ip/.test(tag);
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const pg = await b.newPage();
  await pg.setViewport({ width: +w, height: +h, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch });
  const errs = [], fail = [], stats = [];
  pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
  pg.on("pageerror", (e) => errs.push(e.message));
  pg.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
  await pg.evaluateOnNewDocument((fs) => { if (!sessionStorage.getItem("k")) { localStorage.clear(); sessionStorage.setItem("k", "1"); } localStorage.setItem("ng-rp-fs", fs); }, fs);
  await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b20/", { waitUntil: "networkidle0" });
  await sleep(1800);
  const shot = (n) => pg.screenshot({ path: `${DIR}${tag}-${n}.png` });
  const floor = () => pg.evaluate(() => window.__luot.floor);
  const cap = () => pg.evaluate(() => document.querySelector("#cap").textContent);
  async function rect(k) {
    return pg.evaluate((k) => {
      const e = [...document.querySelectorAll(`[data-k="${k}"]`)].find((x) => x.getClientRects().length);
      if (!e) return null;
      const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
      return { x, y, w: r.width, h: r.height, out: x < 0 || y < 0 || x > innerWidth || y > innerHeight, cover: top === e || e.contains(top) ? "" : top?.outerHTML.slice(0, 70) };
    }, k);
  }
  async function tap(k, side = 0, quiet) {
    const r = await rect(k);
    if (!r) return fail.push("thiếu " + k);
    if (r.out) fail.push(`ngoài màn ${k} ${r.x | 0},${r.y | 0}`);
    if (r.cover && !quiet) fail.push(`bị đè ${k} bởi ${r.cover}`);
    if (Math.min(r.w, r.h) < 43 && !k.startsWith("color")) fail.push(`nhỏ ${k} ${r.w | 0}x${r.h | 0}`);
    const x = r.x + side * r.w * 0.3;
    if (touch) await pg.touchscreen.tap(x, r.y); else await pg.mouse.click(x, r.y);
    await sleep(200);
  }
  const to = async (name, v) => {
    for (let i = 0; i < 16; i++) {
      const now = await pg.evaluate((n) => window.__luot.params[n], name);
      if (now === v) return;
      await tap("ctl-" + name, typeof v === "number" && v < now ? -1 : 1);
    }
    fail.push(`không chỉnh được ${name} = ${v}`);
  };
  /* kéo số sang ngang */
  const scrub = async (name, steps) => {
    const r = await rect("ctl-" + name);
    if (touch) { await pg.touchscreen.touchStart(r.x, r.y); for (let i = 1; i <= 6; i++) { await pg.touchscreen.touchMove(r.x + (steps * 24 * i) / 6, r.y); await sleep(16);
      } await pg.touchscreen.touchEnd(); }
    else { await pg.mouse.move(r.x, r.y); await pg.mouse.down(); await pg.mouse.move(r.x + steps * 24, r.y, { steps: 6 }); await pg.mouse.up(); }
    await sleep(150);
  };
  async function swipe(dir) {
    const x = +w * 0.93, y0 = +h * (dir > 0 ? 0.75 : 0.5), y1 = +h * (dir > 0 ? 0.4 : 0.85);
    const before = await floor();
    if (touch) {
      await pg.touchscreen.touchStart(x, y0);
      for (let i = 1; i <= 5; i++) { await pg.touchscreen.touchMove(x, y0 + ((y1 - y0) * i) / 5); await sleep(16); }
      await pg.touchscreen.touchEnd();
    } else await pg.mouse.wheel({ deltaY: dir * 120 });
    await sleep(1400);
    if ((await floor()) !== before + dir) fail.push(`vuốt kẹt ở cảnh ${before + 1}`);
  }
  async function end(n, want, ms = 6500) {
    const t0 = Date.now();
    let c = "";
    while (Date.now() - t0 < ms + 4000) { c = await cap(); if (c.startsWith(want)) break; await sleep(300); }
    await sleep(500);
    if (!c.startsWith(want)) fail.push(`cảnh ${n}: chờ "${want}" mà được "${c}"`);
    await shot(n + "c");
    stats.push({ n, cap: c, ...(await pg.evaluate(() => window.__luot.stats)) });
  }
  await shot("1a");
  await tap("cell5"); await tap("cell0"); await tap("cell1"); await sleep(500); await shot("1b");
  await tap("fold"); await end(1, "Hai dòng", 9000); await swipe(1);
  await shot("2a");
  await scrub("n", 5); await sleep(2200); await shot("2b"); await end("2x", "Dư ô"); await to("n", 6); await end(2, "Vừa khít"); await swipe(1);
  await shot("3a"); await tap("run"); await end("3x", "Vòng đầu"); await to("x", "i + 1"); await end(3, "i đổi"); await swipe(1);
  await to("a", 5); await end("4x", "range(5, 4) rỗng"); await to("a", 3); await to("b", 7); await end(4, "Dừng TRƯỚC"); await swipe(1);
  await tap("run"); await end("5x", "Thụt vào"); await tap("line-in"); await tap("run"); await end(5, "Lùi ra"); await swipe(1);
  await tap("line-z"); await tap("run"); await end("6x", "S = 0 trong"); await tap("line-z"); await to("n", 5); await end(6, "1+2+3+4+5"); await swipe(1);
  await to("k", 4); await to("n", 9); await end(7, "Đỉnh"); await swipe(1);
  await shot("8a");
  await tap("run"); await end("8x", "Em trồng 6"); await to("s", 3); await to("a", 1); if (await pg.evaluate(() => document.body.classList.contains("tight"))) { await tap("color0"); await tap("color1"); }
  else await tap("color2");
  await end(8, "Em trồng 4");
  /* màn chật: ba nút nằm sau "Khoe vườn" */
  const act = async (k) => { if (await pg.evaluate(() => document.body.classList.contains("tight"))) await tap("more"); await tap(k); };
  await act("photo"); await sleep(5000); await shot("8photo");
  const img = await pg.evaluate(() => { const i = document.querySelector("img.preview"); return i ? [i.naturalWidth, i.naturalHeight, i.src] : null; });
  if (!img || img[0] !== 1080) fail.push("không có ảnh");
  else if (tag === "m") {
    const data = await pg.evaluate(async (u) => { const bl = await (await fetch(u)).blob(); return await new Promise((ok) => { const f = new FileReader();
      f.onload = () => ok(f.result.split(",")[1]); f.readAsDataURL(bl); }); }, img[2]);
    require("fs").writeFileSync(DIR + "anh-xuat.png", Buffer.from(data, "base64"));
  }
  await tap("close");
  await act("clip"); await sleep(12000);
  const vid = await pg.evaluate(() => { const v = document.querySelector("video.preview"); return v ? [v.videoWidth, v.videoHeight,
    v.duration] : document.querySelector(".sheet .body")?.textContent; });
  await tap("close");
  await act("dare"); await sleep(4500);
  const link = await pg.evaluate(() => document.querySelector(".link")?.value);
  await tap("close");
  if (link) {
    await pg.goto(link, { waitUntil: "networkidle0" }); await pg.reload({ waitUntil: "networkidle0" }); await sleep(1500); await shot("dare-a");
    await to("a", 1); await to("s", 3); await to("b", 12); await tap("run"); await end("dare", "Trúng y");
  } else fail.push("không có link");
  console.log(JSON.stringify({ tag, fail, errs: errs.filter((e) => !e.includes("reqfail")).slice(0, 8), vid, link }));
  stats.forEach((s) => console.log(s.n, s.fps, s.calls, s.tris, s.cap));
  await b.close();
})();
