// robot chạm/kéo/vuốt thật đi hết b03. node walk-b03.js <w> <h> <fs> <tag> [ALL=1: đủ 20 nhánh trạm 2]
const p = require("puppeteer-core");
const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + "/b03/walk/";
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
    await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b03/", { waitUntil: "networkidle0" });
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
    async function end(n) {
      await sleep(700);
      await shot(n + "c");
      stats.push({ n, cap: await cap(), ...(await pg.evaluate(() => window.__luot.stats)) });
      if (!(await pg.evaluate(() => Object.keys(window.__luot.save.done))).includes(String(n - 1))) fail.push(`trạm ${n} chưa tính xong`);
    }
    async function swipeNext() {
      const before = await floor(), x = +w * 0.97, y0 = +h * 0.72, y1 = +h * 0.3;
      if (touch) await path([[x, y0], [x, y1]]); else await pg.mouse.wheel({ deltaY: 120 });
      await sleep(1300);
      if ((await floor()) !== before + 1) { fail.push(`vuốt kẹt ở trạm ${before + 1}`); await tap("next"); await sleep(1300); }
    }
    /* mọi vật chạm phải nằm trong màn */
    async function inside(n) {
      const bad = await pg.evaluate(() => [...document.querySelectorAll("#hots .hot")].filter((e) => !e.hidden).filter((e) => {
        const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
        return x < 4 || x > innerWidth - 4 || y < 4 || y > innerHeight - 4;
      }).map((e) => e.dataset.k));
      if (bad.length) fail.push(`trạm ${n} vật ngoài màn ${bad}`);
      await shot(n + "a");
    }

    await inside(1);
    await tap("m0"); await capHas("cộng thật"); await sleep(900); await tap("m1"); await capHas("KIỂU"); await end(1); branches += 2;
    await swipeNext(); await inside(2);
    const all = ["so", "vb", "lg", "dpt"], home = ["so", "vb", "lg", "dpt", "dpt"];
    const idle = () => until(async () => !(await state()).busy, "cẩu rảnh", 9000);
    async function dropOn(m) {
      await idle(); await sleep(650);
      const a = await rect("item"), z = await rect("m-" + m);
      if (!a || !z) return fail.push("thiếu cẩu/máy " + m);
      await path([[a.x, a.y], [(a.x + z.x) / 2, z.y - z.h * 0.6], [z.x, z.y - z.h * 0.3]]);
    }
    await sleep(600);
    let r = await rect("item");
    await path([[r.x, r.y], [r.x, r.y - +h * 0.07]]); await sleep(700);
    if ((await state()).idx !== 0) fail.push("thả ngoài mà vẫn ăn");
    await tap("item", { ms: 500 });
    for (let i = 0; i < 5; i++) {
      const wrong = all.filter((m) => m !== home[i]).slice(0, process.env.ALL ? 3 : i < 1 ? 1 : 0);
      for (const m of wrong) {
        await dropOn(m); await sleep(1200); await idle(); branches++;
        if ((await state()).idx !== i) fail.push(`món ${i} lọt vào máy sai ${m}`);
      }
      if (i === 4) { await idle(); await sleep(650); await tap("m-" + home[i]); } else await dropOn(home[i]);
      branches++;
      await until(async () => (await state()).idx === i + 1, `món ${i} vào ${home[i]}`);
      if (i === 1) await shot("2b");
    }
    await capHas("Bốn nhóm"); await end(2);
    await swipeNext(); await inside(3);
    r = await rect("tall");
    await path([[r.x, r.y], [r.x, r.y - +h * 0.08]]); await sleep(300);
    if (!((await state()).h > 1.52)) fail.push("kéo lên không cao");
    r = await rect("tall");
    await path([[r.x, r.y], [r.x, r.y + +h * 0.4]]); await sleep(300);
    if ((await state()).h !== 1) fail.push("kéo xuống không về 1 m: " + (await state()).h);
    await tap("c0", { quiet: true }); await capHas("Tròn mét"); await sleep(1900);
    r = await rect("tall");
    await path([[r.x, r.y], [r.x, r.y - +h * 0.07]]); await sleep(300);
    await tap("c0", { quiet: true }); await capHas("Gọt mất"); await sleep(1900); await tap("c1", { quiet: true }); await capHas("số nguyên"); await end(3); branches += 3;
    await swipeNext(); await inside(4);
    await sleep(600);
    r = await rect("saw");
    await path([[r.x - r.w * 0.45, r.y], [r.x - r.w * 0.05, r.y]]);
    const half = (await state()).cuts;
    if (half < 2 || half > 6) fail.push("vuốt nửa câu được " + half);
    await tap("saw", { dx: 0.2, quiet: true });
    r = await rect("saw");
    await path([[r.x + r.w * 0.48, r.y], [r.x - r.w * 0.48, r.y]]);
    if ((await state()).cuts !== 8) fail.push("chém chưa hết: " + (await state()).cuts);
    await capHas("dãy kí tự"); await end(4); branches += 2;
    await swipeNext(); await inside(5);
    const c = await rect("wheel");
    const pt = (a) => [c.x + Math.sin(a) * c.w * 0.41, c.y - Math.cos(a) * c.w * 0.41];
    await path([pt(0), pt(-0.45), pt(-0.9), pt(-1.35)]); await sleep(600);
    if ((await state()).at === "D") fail.push("xoay đĩa không chạy");
    for (const a of [0.45, 0.9, -1.35]) {
      if (touch) await pg.touchscreen.tap(...pt(a)); else await pg.mouse.click(...pt(a));
      await sleep(700);
    }
    for (let k = 0; k < 14 && !/[A-C]/.test((await state()).at); k++) await tap("wheel", { dx: 0.41, quiet: true, ms: 400 });
    await tap("case", { ms: 800 }); await capHas("32"); await shot("5b");
    await tap("case", { ms: 800 }); await capHas("32");
    for (let k = 0; k < 14 && !/[0-2 ]/.test((await state()).at); k++) await tap("wheel", { dx: 0.41, quiet: true, ms: 300 });
    await tap("case", { ms: 600 }); await capHas("rồi gạt");
    await sleep(2200); await end(5); branches += 4;
    await swipeNext(); await inside(6);
    await tap("bit6"); await shot("6b"); await tap("bit0"); await capHas("chỉ nhớ"); await capHas("128", 6000); await tap("plus"); await sleep(500);
    await tap("bit7"); await sleep(400);
    if ((await state()).value !== 193) fail.push("đèn 8 sai " + (await state()).value);
    await capHas("trên 127"); await end(6); branches += 3;
    await swipeNext(); await inside(7);
    await tap("send"); await capHas("chỗ cho chữ Việt"); await shot("7b"); await tap("valve"); await tap("send"); await capHas("byte"); branches += 2;
    for (let i = 0; i < 4; i++) { await tap("t" + i, { ms: 600 }); branches++; }
    await capHas("UTF-8"); await end(7);
    await swipeNext(); await inside(8);
    await tap("name");
    await pg.type("#name", "Minh Đức");
    await pg.evaluate(() => document.querySelector("#name").blur());
    await sleep(700);
    for (const k of ["face", "age", "cao", "ok", "ok"]) { await tap(k, { quiet: true, ms: 400 }); branches++; }
    await sleep(1500); await end(8);
    await tap("photo"); await sleep(3500); await shot("8photo");
    const img = await pg.evaluate(() => { const i = document.querySelector("img.preview"); return i ? [i.naturalWidth, i.naturalHeight, i.src] : null; });
    if (!img || img[0] !== 1080) fail.push("không có ảnh");
    else if (tag === "m") {
      const data = await pg.evaluate(async (u) => { const bl = await (await fetch(u)).blob(); return await new Promise((ok) => { const f = new FileReader();
        f.onload = () => ok(f.result.split(",")[1]); f.readAsDataURL(bl); }); }, img[2]);
      require("fs").writeFileSync(DIR + "anh-xuat.png", Buffer.from(data, "base64"));
    }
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
      await tap("face", { quiet: true }); await capHas("khớp mã");
      await pg.type("#name", "Minh Duc"); await sleep(400);
      if ((await state()).solved) fail.push("sai dấu mà vẫn giải được");
      await pg.evaluate(() => { document.querySelector("#name").value = ""; });
      await pg.type("#name", "Minh Đức"); await capHas("Giải được"); await sleep(600); await shot("dare-b"); branches += 2;
    } else fail.push("không có link");
    /* nút cuối mở sổ */
    await pg.evaluate(() => document.activeElement.blur());
    await tap("next", { ms: 900 });
    if (!(await pg.evaluate(() => window.__luot.book.isOpen))) fail.push("nút ✓ không mở sổ");
    console.log(JSON.stringify({ tag, fail, branches, errs: errs.slice(0, 6), link }));
    stats.forEach((s) => console.log(s.n, s.fps, s.calls, s.tris, s.cap));
  } finally { await b.close(); }
})();
