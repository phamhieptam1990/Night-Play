// đi hết sổ tay bằng chạm/vuốt thật. node book.js <bài> <w> <h> <fs> <tag>
const p = require("puppeteer-core");
const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + "/sotay/";
require("fs").mkdirSync(DIR, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const [bai, w, h, fs, tag] = process.argv.slice(2), touch = +w < 1000 || /^ip/.test(tag);
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const pg = await b.newPage();
  await pg.setViewport({ width: +w, height: +h, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch });
  const errs = [], fail = [], calls = [];
  pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
  pg.on("pageerror", (e) => errs.push(e.message + " @ " + (e.stack || "").split("\n").slice(1, 4).join(" | ")));
  pg.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
  await pg.evaluateOnNewDocument((fs) => { localStorage.clear(); localStorage.setItem("ng-rp-fs", fs); }, fs);
  await pg.goto(`http://127.0.0.1:8124/tinhoc/luot/${bai}/`, { waitUntil: "networkidle0" });
  await sleep(1500);
  /* bài đã dùng sổ tay mới (core/so) thì đi theo đường riêng */
  if (!(await pg.evaluate(() => !!window.__luot.book.list))) return require("./sotay-so.js")({ b, pg, tag, touch, errs, DIR });
  const tap = async (k) => {
    const r = await pg.evaluate((k) => {
      const e = document.querySelector(`[data-k="${k}"]`);
      if (!e) return null;
      e.scrollIntoView({ block: "nearest" });
      const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
      return { x, y, w: r.width, h: r.height, cover: top === e || e.contains(top) ? "" : top?.outerHTML.slice(0, 70) };
    }, k);
    if (!r) return fail.push("thiếu " + k);
    if (r.cover) fail.push(`bị đè ${k} bởi ${r.cover}`);
    if (Math.min(r.w, r.h) < 43) fail.push(`nhỏ ${k} ${r.w | 0}x${r.h | 0}`);
    if (touch) await pg.touchscreen.tap(r.x, r.y); else await pg.mouse.click(r.x, r.y);
    await sleep(250);
  };
  const swipe = async (x0, x1, y) => {
    if (!touch) { await pg.mouse.move(x0, y); await pg.mouse.down(); await pg.mouse.move(x1, y, { steps: 5 }); await pg.mouse.up(); }
    else {
      await pg.touchscreen.touchStart(x0, y);
      for (let i = 1; i <= 6; i++) { await pg.touchscreen.touchMove(x0 + ((x1 - x0) * i) / 6, y); await sleep(16); }
      await pg.touchscreen.touchEnd();
    }
    await sleep(500);
  };
  const open = () => pg.evaluate(() => window.__luot.book.isOpen);
  const title = () => pg.evaluate(() => document.querySelector("#bkT")?.textContent);
  /* vuốt ngang trên nền mở sổ, không lật cảnh */
  await swipe(+w * 0.95, +w * 0.3, +h * 0.22);
  if (!(await open())) fail.push("vuốt ngang không mở sổ");
  await tap("bk-close");
  if (await open()) fail.push("không đóng được");
  await tap("book");
  for (let k = 0; k < 20 && (await title()) !== "Mục lục"; k++) await tap("bk-prev");
  await sleep(600);
  await pg.screenshot({ path: `${DIR}${tag}-p00.png` });
  const n = await pg.evaluate(() => window.__luot.book.list.length);
  for (let i = 1; i < n; i++) {
    await tap("bk-next"); await sleep(1100);
    const info = await pg.evaluate(() => {
      const paper = document.querySelector(".bk-paper"), top = document.querySelector("#sotay").getBoundingClientRect();
      const hots = [...document.querySelectorAll("#hots .hot")].filter((e) => !e.hidden).map((e) => {
        const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
        return document.elementFromPoint(x, y) === e;
      });
      return { quiz: !!document.querySelector('[data-k="bk-run"]'), ov: paper.scrollWidth - paper.clientWidth,
        hots: hots.filter(Boolean).length + "/" + hots.length, top: Math.round(top.top), calls: window.__luot.stats.calls };
    });
    calls.push(info.calls);
    if (info.ov > 1) fail.push(`trang ${i} tràn ngang ${info.ov}`);
    if (info.quiz) {
      await tap("bk-opt0"); await tap("bk-run"); await sleep(bai === "b20" ? 9000 : 4200);
      const out = await pg.evaluate(() => document.querySelector(".bk-out").textContent);
      if (!/Cảnh chạy ra/.test(out)) fail.push(`đề ${i} không ra lời giải: ${out}`);
      else console.log(" đề", i, out);
    } else {
      const k = await pg.$$(".bk-paper .kw");
      if (k.length) {
        const last = k[k.length - 1];
        await last.evaluate((e) => e.scrollIntoView({ block: "nearest" }));
        if (touch) await last.tap(); else await last.click();
        await sleep(400);
      }
    }
    console.log(i, await title(), JSON.stringify(info));
    await pg.screenshot({ path: `${DIR}${tag}-p${String(i).padStart(2, "0")}.png` });
  }
  const r = await pg.evaluate(() => { const r = document.querySelector(".bk-bar").getBoundingClientRect(); return [r.x, r.y + r.height / 2, r.width]; });
  const before = await title();
  await swipe(r[0] + r[2] * 0.3, r[0] + r[2] * 0.75, r[1]);
  if ((await title()) === before) fail.push("vuốt trên sổ không lật trang");
  for (let k = 0; k < 20 && (await title()) !== "Mục lục"; k++) await tap("bk-prev");
  await pg.evaluate(() => { window.print = () => {}; });
  await tap("bk-print");
  await pg.type(".bk-find", "noi tiep");
  const found = await pg.evaluate(() => [...document.querySelectorAll(".bk-toc button")].map((b) => b.textContent));
  await tap("bk-close");
  await pg.pdf({ path: `${DIR}${tag}-in.pdf`, format: "A4" }).catch((e) => fail.push("pdf " + e.message));
  console.log(JSON.stringify({ tag, fail, errs: errs.slice(0, 6), found, maxCalls: Math.max(...calls), floor: await pg.evaluate(() => window.__luot.floor) }));
  await b.close();
})();
