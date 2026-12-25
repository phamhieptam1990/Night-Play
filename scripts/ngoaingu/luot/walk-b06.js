// robot chạm/kéo/vuốt thật đi hết b06. node walk-b06.js <w> <h> <fs> <tag>
const p = require("puppeteer-core");
const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + "/b06/walk/";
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
    await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b06/", { waitUntil: "networkidle0" });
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

    /* 1: soi điểm ảnh */
    await inside(1);
    let r = await rect("photo");
    const at = (fx, fy) => [r.x + (fx - 0.5) * r.w, r.y + (fy - 0.5) * r.h];
    const tapAt = async (fx, fy, ms = 500) => { const [x, y] = at(fx, fy); if (touch) await pg.touchscreen.tap(x, y); else await pg.mouse.click(x, y); await sleep(ms); };
    await tapAt(0.1, 0.1); await capHas("Một ô vuông"); await tapAt(0.45, 0.5); await path([at(0.5, 0.6), at(0.83, 0.82)]); await sleep(400);
    if (!(await st("solved"))) await tapAt(0.34, 0.42);
    if (!(await st("solved"))) fail.push("kính lúp chưa đủ màu " + (await st("seen")));
    await end(1); branches += 3;
    /* 2: ba cần */
    await swipeNext(); await inside(2);
    for (let i = 0; i < 3; i++) { r = await rect("ch" + i); await path([[r.x, r.y], [r.x, r.y - r.h * 0.6]]); }
    if (String(await st("rgb")) !== "255,255,255") fail.push("kéo lên hết " + (await st("rgb")));
    await capHas("trắng");
    r = await rect("ch2"); await path([[r.x, r.y], [r.x, r.y + r.h * 0.6]]); await sleep(300); await capHas("vàng"); await shot("2b"); await end(2); branches += 3;
    /* 3: độ sâu */
    await swipeNext(); await inside(3);
    await tap("bit8"); await capHas("256 màu"); await tap("bit4"); await capHas("16 màu"); await shot("3b4"); await tap("bit1"); await capHas("đen hoặc trắng"); await shot("3b");
    await end(3); await tap("bit24"); if ((await st("bits")) !== 24) fail.push("24 bit"); branches += 4;
    /* 4: cân */
    await swipeNext(); await inside(4);
    for (let i = 0; i < 4; i++) await tap("less", { quiet: true, ms: 500 });
    await shot("4b"); if ((await st("k")) !== 0) fail.push("cỡ nhỏ " + (await st("k")));
    r = await rect("scale"); await path([[r.x - 70, r.y], [r.x + 75, r.y]]); await sleep(600);
    if ((await st("k")) < 3) fail.push("vuốt cân " + (await st("k")));
    await tap("more", { quiet: true, ms: 600 }); await end(4); branches += 3;
    /* 5: cọc đo */
    await swipeNext(); await inside(5);
    r = await rect("wave");
    const stake = async (f) => { const x = r.x + (f - 0.5) * r.w; if (touch) await pg.touchscreen.tap(x, r.y); else await pg.mouse.click(x, r.y); await sleep(250); };
    for (const f of [0.1, 0.33, 0.55]) await stake(f);
    await tap("mine"); await stake(0.8); if ((await st("n")) !== 4) fail.push("số cọc " + (await st("n")));
    await tap("mine"); await capHas("méo"); await shot("5b"); await tap("real"); await tap("dense"); if ((await st("n")) !== 24) fail.push("cắm đều");
    await tap("dense"); await tap("bits"); await tap("bits"); if ((await st("bits")) !== 8) fail.push("bit " + (await st("bits")));
    await tap("mine"); await capHas("sát thật"); await end(5); await shot("5d"); await tap("clear"); if ((await st("n")) !== 0) fail.push("xoá"); branches += 6;
    /* 6: máy ép */
    await swipeNext(); await inside(6);
    const idle = () => until(async () => !(await st("busy")) && !!(await st("packed")), "ép xong");
    await tap("png"); await idle(); await shot("6b"); await tap("open"); await capHas("y nguyên"); await shot("6png");
    const png = await st("last"); if (png.changed !== 0) fail.push("PNG đổi điểm " + png.changed);
    await tap("jpx"); await idle(); await tap("open"); await capHas("vỡ khối"); await shot("6jpg");
    const jpg = await st("last"); if (!(jpg.changed > 30 && jpg.bytes < png.bytes)) fail.push("JPEG " + JSON.stringify([png, jpg]));
    await end(6); await tap("orig"); branches += 4;
    /* 7: sticker */
    await swipeNext(); await inside(7);
    r = await rect("board");
    /* tâm ô trên màn: chiếu từ cảnh 3D (bảng nghiêng theo máy quay) */
    const cell = (i, j) => pg.evaluate((i, j) => {
      const L = window.__luot, h = L.st.hots[0].at;
      return L.stage.project(L.floor * 12 + (i - 3.5) * 0.55, h[1] - (j - 3.5) * 0.55, 0);
    }, i, j);
    const paintAt = async (i, j) => { const [x, y] = await cell(i, j); if (touch) await pg.touchscreen.tap(x, y); else await pg.mouse.click(x, y); await sleep(200); };
    await paintAt(0, 7); if ((await st("code"))[56] !== "2") fail.push("tô hồng " + (await st("code")));
    await path([await cell(7, 7), await cell(5, 7)]); await sleep(300); if ((await st("code")).slice(61) !== "222") fail.push("miết " + (await st("code")).slice(56));
    await tap("pot0"); await paintAt(0, 7); if ((await st("code"))[56] !== "0") fail.push("tẩy");
    await tap("pot5"); await paintAt(0, 0);
    await tap("size"); await tap("fmt"); await capHas("JPEG"); await shot("7b"); await tap("fmt"); await end(7); branches += 5;
    await tap("save"); await sleep(900); await shot("7save");
    if (!(await pg.evaluate(() => document.querySelector("img.preview.sticker")?.naturalWidth))) fail.push("không có sticker tải");
    await tap("close"); await sleep(700);
    await tap("photo"); await sleep(3500); await shot("7photo");
    const img = await pg.evaluate(() => { const i = document.querySelector("img.preview"); return i ? [i.naturalWidth, i.naturalHeight] : null; });
    if (!img || img[0] !== 1080) fail.push("không có ảnh");
    await tap("close"); await sleep(700);
    await tap("dare"); await sleep(800);
    const link = await pg.evaluate(() => document.querySelector(".link")?.value);
    await tap("close");
    if (link) {
      const want = link.split("#t=p")[1];
      await pg.goto(link, { waitUntil: "networkidle0" }); await pg.reload({ waitUntil: "networkidle0" }); await sleep(2000); await shot("dare-a");
      if ((await st("code")) !== want || !(await st("sent"))) fail.push("link sai sticker");
      branches += 1;
    } else fail.push("không có link");
    await pg.evaluate(() => document.activeElement.blur());
    await tap("next", { ms: 900 });
    if (!(await pg.evaluate(() => window.__luot.book.isOpen))) fail.push("nút ✓ không mở sổ");
    console.log(JSON.stringify({ tag, fail, branches, errs: errs.slice(0, 6), link }));
    stats.forEach((s) => console.log(s.n, s.fps, s.calls, s.tris, s.cap));
  } finally { await b.close(); }
})();
