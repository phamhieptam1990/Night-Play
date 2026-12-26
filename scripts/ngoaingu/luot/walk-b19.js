// robot chạm/vuốt thật đi hết b19. node walk-b19.js <w> <h> <fs> <tag>
const p = require("puppeteer-core");
const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + "/b19/";
require("fs").mkdirSync(DIR, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const [w, h, fs, tag] = process.argv.slice(2), touch = +w < 1000 || /^ip/.test(tag);
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const errs = [], fail = [], stats = [];
  let out = null;
  try {
    const pg = await b.newPage();
    await pg.setViewport({ width: +w, height: +h, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch });
    pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
    pg.on("pageerror", (e) => errs.push(e.message));
    pg.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
    await pg.evaluateOnNewDocument((fs) => { if (!sessionStorage.getItem("k")) { localStorage.clear(); sessionStorage.setItem("k", "1"); } localStorage.setItem("ng-rp-fs", fs); }, fs);
    await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b19/", { waitUntil: "networkidle0" });
    await sleep(1500);
    const shot = (n) => pg.screenshot({ path: `${DIR}${tag}-${n}.png` });
    const floor = () => pg.evaluate(() => window.__luot.floor);
    const cap = () => pg.evaluate(() => document.querySelector("#cap").textContent);
    const param = (n) => pg.evaluate((n) => window.__luot.params[n], n);
    const rect = (k) => pg.evaluate((k) => {
      const e = [...document.querySelectorAll(`[data-k="${k}"]`)].find((x) => x.getClientRects().length);
      if (!e) return null;
      e.closest("#lines") && e.scrollIntoView({ block: "nearest" });
      const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
      return { x, y, w: r.width, h: r.height, out: x < 0 || y < 0 || x > innerWidth || y > innerHeight,
        cover: top === e || e.contains(top) ? "" : top?.outerHTML.slice(0, 70) };
    }, k);
    async function tap(k, side = 0, quiet) {
      const r = await rect(k);
      if (!r) return fail.push("thiếu " + k);
      if (r.out) fail.push(`ngoài màn ${k} ${r.x | 0},${r.y | 0}`);
      if (r.cover && !quiet) fail.push(`bị đè ${k} bởi ${r.cover}`);
      if (Math.min(r.w, r.h) < 43) fail.push(`nhỏ ${k} ${r.w | 0}x${r.h | 0}`);
      const x = r.x + side * r.w * 0.3;
      if (touch) await pg.touchscreen.tap(x, r.y); else await pg.mouse.click(x, r.y);
      await sleep(250);
    }
    const to = async (name, v) => {
      for (let i = 0; i < 18; i++) {
        const now = await param(name);
        if (now === v) return;
        await tap("ctl-" + name, typeof v === "number" && v < now ? -1 : 1);
      }
      fail.push(`không chỉnh được ${name} = ${v}`);
    };
    async function end(n, want, ms = 9000) {
      const t0 = Date.now();
      let c = "";
      while (Date.now() - t0 < ms) { c = await cap(); if (c.startsWith(want)) break; await sleep(300); }
      await sleep(600);
      if (!c.startsWith(want)) fail.push(`cảnh ${n}: chờ "${want}" mà được "${c}"`);
      await shot(n);
      stats.push({ n, cap: c, ...(await pg.evaluate(() => window.__luot.stats)) });
    }
    async function swipe() {
      const x = +w * 0.96, y0 = +h * 0.78, y1 = +h * 0.45, before = await floor();
      if (touch) {
        await pg.touchscreen.touchStart(x, y0);
        for (let i = 1; i <= 5; i++) { await pg.touchscreen.touchMove(x, y0 + ((y1 - y0) * i) / 5); await sleep(16); }
        await pg.touchscreen.touchEnd();
      } else await pg.mouse.wheel({ deltaY: 120 });
      await sleep(1400);
      if ((await floor()) !== before + 1) fail.push(`vuốt kẹt ở cảnh ${before}`);
    }
    /* 1: chạm trời và đất cho mỗi đèn đủ True, False */
    await shot("1a");
    await tap("sky"); await sleep(1600);
    await tap("soil"); await sleep(1800);
    await tap("ctl-dat", 1); await tap("ctl-dat", 1); await to("dat", 30);
    await end(1, "Điều kiện chỉ ra"); await swipe();
    /* 2: and đóng, chạm đèn trời, mở; đổi sang or */
    await tap("run"); await end("2a", "and: thiếu"); await tap("lnang"); await end("2b", "and: hai đèn");
    await to("op", "or"); await end(2, "or:"); await tap("ctl-neg"); await end("2n", "not lật"); await swipe();
    /* 3: hạ ngưỡng, thêm else, chạm luống */
    await tap("run"); await end("3a", "Úng"); await to("n", 30); await end("3b", "Còn luống khát");
    await to("n", 50); await end(3, "Khô mới"); await tap("line-els"); await end("3e", "Đúng thì tưới"); await tap("bed1"); await sleep(3500);
    if ((await param("v"))[1] !== 85) fail.push("chạm luống không đổi độ ẩm");
    await swipe();
    await tap("run"); await end("4a", "Thụt vào"); await tap("line-in"); await end(4, "Lùi ra"); await swipe();
    /* 5: đúng thứ tự, đảo (lọt nhầm), đảo lại */
    await tap("run"); await end("5a", "Trúng cổng"); await tap("gate0"); await end("5b", "Lọt nhầm"); await tap("gate1"); await end(5, "Điều kiện hẹp");
    await tap("pot"); await end("5p", "Cổng 1 False"); await swipe();
    /* 6: chạm và kéo đồng hồ */
    await tap("dial"); await sleep(2200);
    if ((await param("k")) !== 50) fail.push("chạm đồng hồ không thêm 10");
    {
      const r = await rect("dial");
      if (touch) { await pg.touchscreen.touchStart(r.x, r.y); for (let i = 1; i <= 8; i++) { await pg.touchscreen.touchMove(r.x + (84 * i) / 8, r.y); await sleep(20); }
        await pg.touchscreen.touchEnd(); }
      else { await pg.mouse.move(r.x, r.y); await pg.mouse.down(); await pg.mouse.move(r.x + 84, r.y, { steps: 8 }); await pg.mouse.up(); }
      await sleep(600);
      if ((await param("k")) <= 50) fail.push("kéo đồng hồ không vặn");
    }
    await to("k", 80); await end("6a", "Bậc 2: 80 kWh hết 136"); await to("k", 120); await end(6, "Bậc 3: 120 kWh hết 211"); await swipe();
    /* 7: thả tuần với luật đầu, sửa luật, thả lại; tuần khác; khoe */
    await shot("7a");
    await tap("run"); await end("7b", "Cây vui 5/7", 15000);
    await tap("line-rain"); await to("a", 50); await tap("run"); await end(7, "Cả tuần cây vui", 15000);
    await tap("week"); await sleep(900);
    if ((await param("w")) !== 1) fail.push("không đổi tuần");
    await tap("run"); await end("7w", "C", 15000);
    const act = async (k) => { await tap("more"); await tap(k); };
    await act("photo"); await sleep(4000); await shot("7photo");
    const img = await pg.evaluate(() => { const i = document.querySelector("img.preview"); return i ? [i.naturalWidth, i.src] : null; });
    if (!img || img[0] !== 1080) fail.push("không có ảnh");
    else if (tag === "m") {
      const data = await pg.evaluate(async (u) => { const bl = await (await fetch(u)).blob(); return await new Promise((ok) => { const f = new FileReader();
        f.onload = () => ok(f.result.split(",")[1]); f.readAsDataURL(bl); }); }, img[1]);
      require("fs").writeFileSync(DIR + "anh-xuat.png", Buffer.from(data, "base64"));
    }
    await tap("close");
    await act("clip"); await sleep(12000);
    const vid = await pg.evaluate(() => { const v = document.querySelector("video.preview"); return v ? [v.videoWidth, v.videoHeight] : document.querySelector(".sheet .body")?.textContent; });
    await tap("close"); await sleep(9000);
    await tap("run"); await sleep(12000);
    await act("dare"); await sleep(600);
    const link = await pg.evaluate(() => document.querySelector(".link")?.value);
    await tap("close");
    const snd = await pg.evaluate(() => [...new Set(window.__luot.snd.log)]);
    if (link) {
      await pg.goto(link, { waitUntil: "networkidle0" }); await pg.reload({ waitUntil: "networkidle0" }); await sleep(1500); await shot("dare-a");
      if (!(await cap()).startsWith("Đố bạn")) fail.push("link không mở câu đố");
      await tap("line-rain"); await to("a", 50); await tap("run"); await end("dare", "Thắng", 15000);
    } else fail.push("không có link");
    out = { tag, fail, errs: errs.filter((e) => !e.includes("reqfail")).slice(0, 8), vid, link, snd };
  } finally { await b.close(); }
  console.log(JSON.stringify(out || { tag, fail: [...fail, "robot dừng giữa chừng"], errs: errs.slice(0, 8) }));
  stats.forEach((s) => console.log(s.n, s.fps, s.calls, s.tris, s.cap));
})();
