// Kiểm nút thoát #ve-ds (và #book, #snd, nút đóng sổ) ở 34 bài lướt. Dùng MỘT Chrome, 4 trang song song.
// BASE=http://127.0.0.1:8124 node check-exit.js [b01,b02…] [320x568,375x553…]   — thoát mã 1 nếu có lỗi.
const p = require("puppeteer-core");
const measure = require("./check-exit-measure.js");
const BASE = process.env.BASE || "http://127.0.0.1:8124";
const ALL = Array.from({ length: 34 }, (_, i) => "b" + String(i + 1).padStart(2, "0"));
const TOPIC = [1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 6, 6];
const SIZES = ["375x553", "896x414", "320x568", "414x720", "768x1024", "1280x800", "375x553@4"];
/* hai cỡ này đi qua mọi cảnh */
const WALK = ["375x553", "896x414"];
const lessons = process.argv[2] ? process.argv[2].split(",") : [...ALL, "b03?flat=1", "b05?flat=1", "b09?flat=1"];
const sizes = process.argv[3] ? process.argv[3].split(",") : SIZES;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const found = new Map(), count = { states: 0, books: 0, modals: 0, tabs: 0, clicks: 0 };
const bad = (lesson, where, msg) => {
  const k = `${lesson} :: ${msg}`;
  (found.get(k) || found.set(k, new Set()).get(k)).add(where);
};

async function run(ctx, lesson) {
  const [bai, q = ""] = lesson.split("?");
  const url = `${BASE}/tinhoc/luot/${bai}/${q ? "?" + q : ""}`;
  const pg = await ctx.newPage();
  pg.on("pageerror", (e) => bad(lesson, "js", "lỗi JS " + e.message));
  let fs = "1", touch = null;
  await pg.evaluateOnNewDocument(() => {
    if (!location.protocol.startsWith("http")) return;
    localStorage.clear();
    localStorage.setItem("ng-rp-fs", sessionStorage.getItem("fs") || "1");
  });
  for (const size of sizes) {
    const [wh, f = "1"] = size.split("@"), [w, h] = wh.split("x").map(Number), t = w < 1100;
    const reload = touch !== t || f !== fs || WALK.includes(size);
    touch = t;
    await pg.setViewport({ width: w, height: h, hasTouch: t, isMobile: t });
    if (reload) {
      if (f !== fs) await pg.evaluate((f) => sessionStorage.setItem("fs", f), (fs = f));
      await pg.goto(url, { waitUntil: "load" });
      const ready = q && bai === "b05" ? "#flat" : null;
      await pg.waitForFunction((s) => (s ? document.querySelector(s) : window.__luot?.ready), { timeout: 20000 }, ready)
        .catch(() => bad(lesson, size, "không sẵn sàng"));
      await sleep(250);
    } else await sleep(220);
    const check = async (where, opt = {}) => {
      count.states++;
      for (const m of await pg.evaluate(measure, opt)) bad(lesson, `${size} ${where}`, m);
    };
    if (size === sizes[0]) {
      count.tabs++;
      await pg.keyboard.press("Tab");
      const id = await pg.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
      if (id !== "ve-ds") bad(lesson, size, "Tab đầu tiên không vào nút thoát mà vào " + id);
    }
    await check("cảnh 1");
    if (size === sizes[0]) {
      await pg.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);
      await sleep(200);
      await check("cảnh 1 tối");
      await pg.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
      await sleep(100);
    }
    if (!(q && bai === "b05")) await book(pg, lesson, size, check);
    if (size === sizes[0]) await modal(pg, lesson, size);
    if (WALK.includes(size)) {
      const n = await pg.evaluate(() => document.querySelectorAll("#nav .dots i").length);
      for (let i = 1; i < n; i++) {
        await pg.evaluate((i) => window.__luot?.pager.go(i), i);
        await sleep(220);
        await check("cảnh " + (i + 1));
      }
    }
  }
  /* bấm thật: tới đúng chủ đề */
  const el = await pg.$("#ve-ds");
  const at = el && (await el.boundingBox());
  if (at) {
    count.clicks++;
    const nav = pg.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 8000 }).catch(() => null);
    await pg.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
    await nav;
    const want = `${BASE}/tinhoc/lop-10/#t${TOPIC[+bai.slice(1) - 1]}`;
    if (pg.url() !== want) bad(lesson, "bấm", `bấm nút thoát tới ${pg.url()}`);
  } else bad(lesson, "bấm", "không thấy nút thoát");
  await pg.close();
}

async function book(pg, lesson, size, check) {
  const at = await (await pg.$("#book"))?.boundingBox();
  if (!at) return bad(lesson, size, "không thấy #book");
  await pg.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
  const open = await pg.waitForFunction(() => document.body.matches(".book, .so-on"), { timeout: 2500 }).catch(() => null);
  if (!open) return bad(lesson, size, "bấm #book không mở được sổ");
  await sleep(450);
  count.books++;
  await check("sổ mở", { book: true });
  const x = await (await pg.$('[data-k="so-close"], [data-k="bk-close"]'))?.boundingBox();
  if (x) await pg.mouse.click(x.x + x.width / 2, x.y + x.height / 2);
  await sleep(250);
  const back = await pg.evaluate(() => !document.body.matches(".book, .so-on") && !!document.querySelector("#ve-ds")?.getClientRects().length);
  if (!back) {
    bad(lesson, size, "đóng sổ không trở lại nút thoát");
    await pg.keyboard.press("Escape");
  }
}

async function modal(pg, lesson, size) {
  count.modals++;
  const msg = await pg.evaluate(async () => {
    const s = await import("/tinhoc/luot/core/sheet.js");
    s.openSheet("Thử", () => {});
    await new Promise((r) => setTimeout(r, 450));
    const b = document.querySelector('#modal [data-k="close"]'), r = b.getBoundingClientRect();
    const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    s.closeSheet();
    return top === b ? "" : "nút đóng tờ phủ bị che bởi " + (top?.id || top?.className);
  });
  if (msg) bad(lesson, size, msg);
}

(async () => {
  const t0 = Date.now();
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new",
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const queue = [...lessons];
  try {
    await Promise.all(Array.from({ length: Math.min(4, queue.length) }, async () => {
      const ctx = await b.createBrowserContext();
      for (let l; (l = queue.shift()); ) await run(ctx, l).catch((e) => bad(l, "robot", "robot hỏng " + e.message.slice(0, 160)));
    }));
  } finally { await b.close(); }
  for (const [k, where] of [...found].sort()) console.log(`✗ ${k}  [${where.size}: ${[...where].slice(0, 3).join(" | ")}]`);
  const lessonsBad = new Set([...found.keys()].map((k) => k.split(" :: ")[0]));
  console.log(`${found.size ? "✗" : "✓"} ${lessons.length} bài, ${sizes.length} cỡ, ${count.states} trạng thái, ${count.books} lần mở sổ, ` +
    `${count.modals} tờ phủ, ${count.tabs} lần Tab, ${count.clicks} lần bấm thoát; ${found.size} lỗi ở ${lessonsBad.size} bài; ${((Date.now() - t0) / 1000) | 0}s`);
  process.exit(found.size ? 1 : 0);
})();
