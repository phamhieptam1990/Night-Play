// robot chạm/kéo/vuốt thật đi hết b04. node walk-b04.js <w> <h> <fs> <tag>
const p = require("puppeteer-core");
const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + "/b04/walk/";
require("fs").mkdirSync(DIR, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const [w, h, fs, tag] = process.argv.slice(2), touch = +w < 1000 || /^ip/.test(tag);
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const fail = [], errs = [], stats = [];
  let branches = 0;
  try {
    const pg = await b.newPage();
    await pg.setViewport({ width: +w, height: +h, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch });
    pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
    pg.on("pageerror", (e) => errs.push(e.message));
    pg.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
    await pg.evaluateOnNewDocument((fs) => { if (!sessionStorage.getItem("k")) { localStorage.clear(); sessionStorage.setItem("k", "1"); } localStorage.setItem("ng-rp-fs", fs); }, fs);
    await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b04/", { waitUntil: "networkidle0" });
    await sleep(1800);
    const shot = (n) => pg.screenshot({ path: `${DIR}${tag}-${n}.png` });
    const floor = () => pg.evaluate(() => window.__luot.floor);
    const cap = () => pg.evaluate(() => document.querySelector("#cap").textContent);
    const state = () => pg.evaluate(() => window.__luot.st.state);
    const rect = (k) => pg.evaluate((k) => {
      const e = [...document.querySelectorAll(`[data-k="${k}"]`)].find((x) => x.getClientRects().length);
      if (!e) return null;
      const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
      return { x, y, w: r.width, h: r.height, out: x < 0 || y < 0 || x > innerWidth || y > innerHeight, cover: top === e || e.contains(top) ? "" : top?.outerHTML.slice(0, 70) };
    }, k);
    async function tap(k, o = {}) {
      const r = await rect(k);
      if (!r) return fail.push("thiếu " + k);
      if (r.out) fail.push(`ngoài màn ${k} ${r.x | 0},${r.y | 0}`);
      if (r.cover && !o.quiet) fail.push(`bị đè ${k} bởi ${r.cover}`);
      if (Math.min(r.w, r.h) < 43) fail.push(`nhỏ ${k} ${r.w | 0}x${r.h | 0}`);
      const x = r.x + (o.dx || 0) * r.w, y = r.y + (o.dy || 0) * r.h;
      if (touch) await pg.touchscreen.tap(x, y); else await pg.mouse.click(x, y);
      await sleep(o.ms ?? 250);
    }
    async function path(pts) {
      if (touch) await pg.touchscreen.touchStart(...pts[0]); else { await pg.mouse.move(...pts[0]); await pg.mouse.down(); }
      for (let i = 1; i < pts.length; i++) {
        for (let k = 1; k <= 4; k++) {
          const at = [0, 1].map((a) => pts[i - 1][a] + ((pts[i][a] - pts[i - 1][a]) * k) / 4);
          if (touch) await pg.touchscreen.touchMove(...at); else await pg.mouse.move(...at);
          await sleep(16);
        }
      }
      if (touch) await pg.touchscreen.touchEnd(); else await pg.mouse.up();
      await sleep(150);
    }
    const until = async (fn, what, ms = 9000) => {
      const t0 = Date.now();
      while (Date.now() - t0 < ms) { if (await fn()) return true; await sleep(200); }
      fail.push(`chờ mãi: ${what} (cap "${await cap()}", ${JSON.stringify(await state())})`);
      return false;
    };
    const capHas = (t, ms) => until(async () => (await cap()).includes(t), t, ms);
    const st = async (k) => (await state())[k];
    async function end(n) {
      await sleep(700);
      await shot(n + "c");
      stats.push({ n, cap: await cap(), ...(await pg.evaluate(() => window.__luot.stats)) });
      if (!(await pg.evaluate(() => Object.keys(window.__luot.save.done))).includes(String(n - 1))) fail.push(`trạm ${n} chưa tính xong`);
    }
    async function swipeNext() {
      const before = await floor(), x = +w * 0.97, y0 = +h * 0.72, y1 = +h * 0.3;
      if (touch) await path([[x, y0], [x, y1]]); else await pg.mouse.wheel({ deltaY: 120 });
      await sleep(1400);
      if ((await floor()) !== before + 1) { fail.push(`vuốt kẹt ở trạm ${before + 1}`); await tap("next"); await sleep(1400); }
    }
    /* mọi vật chạm phải nằm trong màn và không đè nhau quá nửa */
    async function inside(n) {
      const bad = await pg.evaluate(() => {
        const list = [...document.querySelectorAll("#hots .hot")].filter((e) => !e.hidden).map((e) => [e.dataset.k, e.getBoundingClientRect()]);
        const out = list.filter(([, r]) => r.x + r.width / 2 < 4 || r.x + r.width / 2 > innerWidth - 4 || r.y + r.height / 2 < 4 || r.y + r.height / 2 > innerHeight - 4).map((x) => "ngoài " + x[0]);
        for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
          const a = list[i][1], b = list[j][1], x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (x > 0 && y > 0 && x * y > 0.3 * Math.min(a.width * a.height, b.width * b.height)) out.push("đè " + list[i][0] + "/" + list[j][0]);
        }
        return out;
      });
      if (bad.length) fail.push(`trạm ${n} ${bad}`);
      await shot(n + "a");
    }

    /* 1: lật đĩa, bi rơi */
    await inside(1);
    await tap("d1"); await capHas("Rơi 1 viên"); await tap("d2", { ms: 1500 }); await capHas("gấp đôi"); await inside(1);
    await tap("d4", { ms: 900 }); await tap("d8", { ms: 900 }); if ((await st("n")) !== 15) fail.push("cân trạm 1 " + (await st("n")));
    await tap("d8", { ms: 700 }); if ((await st("n")) !== 7) fail.push("lật lại " + (await st("n")));
    await end(1); branches += 3;
    /* 2: đơn 19 */
    await swipeNext(); await inside(2);
    await tap("d16"); await capHas("Còn thiếu 3"); await tap("d4"); await capHas("nặng hơn 1"); await tap("d4"); await tap("d2"); await tap("d1", { ms: 1600 });
    await capHas("10011"); await shot("2b"); await end(2);
    await tap("order", { ms: 700 }); if ((await st("need")) !== 26) fail.push("đơn mới " + (await st("need")));
    for (const k of ["d16", "d8", "d2"]) await tap(k);
    await sleep(900); if (!(await st("solved"))) fail.push("đơn 26 chưa cân"); branches += 4;
    /* 3: giữ nút đỏ rồi tràn */
    await swipeNext(); await inside(3);
    let r = await rect("all");
    if (touch) await pg.touchscreen.touchStart(r.x, r.y); else { await pg.mouse.move(r.x, r.y); await pg.mouse.down(); }
    await sleep(600);
    if (touch) await pg.touchscreen.touchEnd(); else await pg.mouse.up();
    await sleep(500);
    const part = await st("n");
    if (!(part > 0 && part < 255)) fail.push("giữ nửa chừng được " + part);
    await tap("plus", { ms: 2200, quiet: true }); if ((await st("n")) !== part + 1) fail.push(`+1 sai ${part} -> ${await st("n")}`);
    if (touch) await pg.touchscreen.touchStart(r.x, r.y); else { await pg.mouse.move(r.x, r.y); await pg.mouse.down(); }
    await until(async () => (await st("n")) === 255, "giữ tới 255");
    if (touch) await pg.touchscreen.touchEnd(); else await pg.mouse.up();
    await capHas("lớn nhất"); await shot("3b");
    await tap("plus", { quiet: true }); await until(async () => (await st("over")) && !(await st("busy")), "tràn", 12000);
    if ((await st("n")) !== 0) fail.push("tràn mà còn " + (await st("n")));
    await capHas("0 đến 255"); await tap("d128"); if ((await st("n")) !== 128) fail.push("đĩa 128"); await end(3); branches += 4;
    /* 4: chém */
    await swipeNext(); await inside(4); await sleep(700);
    const chopped = async (k) => until(async () => { const s = await state(); return s.got.length === k && !s.busy; }, "nhát " + k, 9000);
    r = await rect("chop");
    await path([[r.x - r.w * 0.4, r.y], [r.x + r.w * 0.4, r.y]]); await chopped(1);
    for (let k = 2; k <= 4; k++) { r = await rect("chop"); await path([[r.x + r.w * 0.4, r.y], [r.x - r.w * 0.4, r.y]]); await chopped(k); }
    await tap("chop", { quiet: true }); await chopped(5); await capHas("10011"); await shot("4b"); await end(4);
    await tap("again", { ms: 1200 });
    for (let k = 1; k <= 4; k++) { await tap("chop", { quiet: true, ms: 200 }); await chopped(k); }
    await capHas("1101"); if ((await st("got")) !== "1011") fail.push("13 dư " + (await st("got"))); branches += 4;
    /* 5: cộng từng cột */
    await swipeNext(); await inside(5); await sleep(400);
    await tap("col2"); await capHas("phải trước");
    for (let k = 0; k < 5; k++) { await tap("col" + k, { quiet: true, ms: 200 }); await until(async () => { const s = await state(); return s.at === k + 1 && !s.busy; }, "cột " + k); if (k === 1) await shot("5b"); }
    if ((await st("result")) !== "10001") fail.push("cộng ra " + (await st("result")));
    await capHas("11 + 6"); await end(5); await tap("again"); if ((await st("at")) !== 0) fail.push("cộng lại"); branches += 3;
    /* 6: két */
    await swipeNext(); await inside(6);
    await tap("bot"); await capHas("1 + 0"); await tap("v5"); await capHas("32"); await tap("v5");
    for (const k of [0, 2, 4, 5]) await tap("v" + k);
    await capHas("110101"); await until(async () => st("open"), "cửa mở"); await sleep(2200); await shot("6b"); await end(6); branches += 3;
    /* 7: vòng tay */
    await swipeNext(); await inside(7);
    await tap("more", { quiet: true }); if ((await st("v")) !== 11) fail.push("+1 vòng " + (await st("v")));
    await tap("less", { quiet: true }); await tap("less", { quiet: true }); if ((await st("v")) !== 9) fail.push("−1 vòng " + (await st("v")));
    r = await rect("band");
    await path([[r.x, r.y], [r.x + 42, r.y]]); await sleep(300);
    if ((await st("v")) !== 15) fail.push("kéo vòng " + (await st("v")));
    await sleep(1500); await end(7); branches += 3;
    await tap("photo"); await sleep(3500); await shot("7photo");
    const img = await pg.evaluate(() => { const i = document.querySelector("img.preview"); return i ? [i.naturalWidth, i.naturalHeight] : null; });
    if (!img || img[0] !== 1080) fail.push("không có ảnh");
    await tap("close"); await sleep(700);
    await tap("clip"); await sleep(8500);
    const vid = await pg.evaluate(() => { const v = document.querySelector("video.preview"); return v ? [v.videoWidth, v.videoHeight] : document.querySelector(".sheet .body")?.textContent; });
    if (!vid || vid[0] !== 720) fail.push("clip: " + JSON.stringify(vid));
    await tap("close"); await sleep(700);
    await tap("dare"); await sleep(800);
    const link = await pg.evaluate(() => document.querySelector(".link")?.value);
    await tap("close");
    if (link) {
      await pg.goto(link, { waitUntil: "networkidle0" }); await pg.reload({ waitUntil: "networkidle0" }); await sleep(2000); await shot("dare-a");
      if ((await st("secret")) !== 15) fail.push("link sai số " + (await st("secret")));
      for (let i = 0; i < 15; i++) await tap("more", { quiet: true, ms: 120 });
      await capHas("Giải được"); await sleep(600); await shot("dare-b"); branches += 2;
    } else fail.push("không có link");
    await pg.evaluate(() => document.activeElement.blur());
    await tap("next", { ms: 900 });
    if (!(await pg.evaluate(() => window.__luot.book.isOpen))) fail.push("nút ✓ không mở sổ");
    console.log(JSON.stringify({ tag, fail, branches, errs: errs.slice(0, 6), link }));
    stats.forEach((s) => console.log(s.n, s.fps, s.calls, s.tris, s.cap));
  } finally { await b.close(); }
})();
