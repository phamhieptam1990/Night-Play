// robot chạm/vuốt thật đi hết b17. node walk-b17.js <w> <h> <fs> <tag>
const p = require("puppeteer-core");
const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + "/b17/";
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
    await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b17/", { waitUntil: "networkidle0" });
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
    const click = async (k) => { await tap(k); await sleep(150); };
    const floorIs = async (n) => { if ((await floor()) !== n) fail.push(`lẽ ra ở cảnh ${n}`); };
    /* 1: chạm củ 5, kéo củ 7 vào giỏ */
    await shot("1a");
    await tap("crop0"); await end("1b", "x = 5");
    {
      const r = await rect("crop1");
      if (touch) { await pg.touchscreen.touchStart(r.x, r.y); for (let i = 1; i <= 6; i++) { await pg.touchscreen.touchMove(r.x, r.y - (90 * i) / 6); await sleep(30); }
        await pg.touchscreen.touchEnd(); }
      else { await pg.mouse.move(r.x, r.y); await pg.mouse.down(); await pg.mouse.move(r.x, r.y - 90, { steps: 6 }); await pg.mouse.up(); }
    }
    await end(1, "Củ 5 văng ra");
    await swipe();
    /* 2: vế phải trước */
    await floorIs(2);
    await tap("run"); await end(2, "x cũ 5, x mới 6"); await tap("ctl-op", 1); await end("2m", "x vẫn 5"); await swipe();
    /* 3: gán lần lượt thì mất, đổi một dòng thì được */
    await tap("run"); await end("3a", "Cả hai giỏ đều là 7"); await tap("line-way"); await end(3, "Đổi gọn"); await swipe();
    /* 4: ghép tên đúng và sai */
    await shot("4a");
    await click("blk1"); await click("blk2"); await tap("run"); await end("4b", "Tên không bắt đầu bằng chữ số");
    await click("blk-del"); await click("blk4"); await click("blk5"); await click("blk6"); await tap("run"); await end("4c", "Tên không được có dấu cách");
    await click("blk-del"); await click("blk3"); await tap("run"); await end("4d", "for là từ khoá");
    await click("blk-del"); await click("blk0"); await click("blk2"); await tap("run"); await end(4, "_abc dùng được"); await swipe();
    /* 5: xay giây, rồi chạm đồng hồ đổi số */
    await tap("run"); await end(5, "684500 giây = 7 ngày 22 giờ 8 phút 20 giây", 14000);
    await tap("clock"); await end("5b", "3725 giây = 0 ngày 1 giờ 2 phút 5 giây", 14000); await swipe();
    /* 6: lặp, nối, mũ, ghép sai */
    await tap("run"); await end("6a", "Xâu × số");
    await to("a", '"Hà Nội"'); await to("op", "+"); await to("b", '" Việt Nam"'); await end("6b", "Xâu + xâu");
    await to("b", "3"); await end("6c", "Xâu không cộng");
    await to("a", "4"); await to("op", "**"); await to("b", "2"); await end(6, "4 mũ 2 = 16"); await swipe();
    /* 7: thẻ ba biến */
    await shot("7a");
    await tap("run"); await end(7, "An đã sống khoảng 473040000", 14000);
    await tap("ctl-tuoi", 1); await sleep(400); await tap("run"); await end("7b", "An đã sống khoảng 504576000", 14000);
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
      if (!(await cap()).startsWith("Đố: 16 tuổi")) fail.push("link không mở câu đố");
      await tap("run"); await end("dare", "An đã sống khoảng 504576000", 14000);
    } else fail.push("không có link");
    out = { tag, fail, errs: errs.filter((e) => !e.includes("reqfail")).slice(0, 8), vid, link, snd };
  } finally { await b.close(); }
  console.log(JSON.stringify(out || { tag, fail: [...fail, "robot dừng giữa chừng"], errs: errs.slice(0, 8) }));
  stats.forEach((s) => console.log(s.n, s.fps, s.calls, s.tris, s.cap));
})();
