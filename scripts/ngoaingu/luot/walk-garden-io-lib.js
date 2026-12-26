// Phần chung của walk-b16/b18: chạm/vuốt thật, kiểm bố cục sau mỗi mốc. node walk-bNN.js <w> <h> <fs> <tag>; THEME=light|dark.
const p = require("puppeteer-core");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* chạy trong trang: khối mã, thanh đáy, nút chuyển cảnh, nút góc không đè nhau, không tràn; cảnh còn đủ cao */
function layout() {
  const out = [], vw = innerWidth, vh = innerHeight;
  const box = (s) => { const e = document.querySelector(s); if (!e || e.hidden || !e.getClientRects().length) return null; return e.getBoundingClientRect(); };
  const code = box("#code"), bar = box("#bar"), nav = box("#nav"), cap = box("#cap"), run = box("#runb"), snd = box("#snd"), book = box("#book");
  const hit = (a, b) => a && b && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
  const acts = [...document.querySelectorAll("#bar button")].filter((e) => e.getClientRects().length).map((e) => [e.dataset.k, e.getBoundingClientRect()]);
  for (const [k, r] of acts) {
    if (r.left < -1 || r.right > vw + 1 || r.bottom > vh + 1 || r.top < -1) out.push("nút ngoài màn " + k);
    if (Math.min(r.width, r.height) < 43) out.push(`nút nhỏ ${k} ${r.width | 0}x${r.height | 0}`);
    if (hit(r, nav)) out.push("thanh đè nút chuyển " + k);
    if (hit(r, code)) out.push("thanh đè khối mã " + k);
    if (hit(r, run)) out.push("thanh đè nút chạy " + k);
    if (hit(r, cap)) out.push("thanh đè câu dẫn " + k);
  }
  if (hit(cap, snd) && cap.top < 40) { const t = document.querySelector("#cap"), g = document.createRange(); g.selectNodeContents(t); const r = g.getBoundingClientRect(); if (hit(r, snd) || hit(r, book)) out.push("câu dẫn đè nút góc"); }
  if (code && (code.right > vw + 1 || code.left < -1)) out.push("khối mã tràn ngang");
  if (run && run.bottom > vh - 4) out.push("nút chạy rơi khỏi màn");
  if (hit(run, nav)) out.push("nút chạy đè nút chuyển");
  const lines = document.querySelector("#lines");
  if (code && lines && lines.scrollWidth > lines.clientWidth + 2) out.push("dòng mã bị cắt ngang");
  if (vh > vw && code) { const low = bar ? bar.top : vh - 70; if (low - code.bottom < 120) out.push(`cảnh thấp ${Math.round(low - code.bottom)}px`); }
  return out;
}

module.exports = async function walk(bai, story) {
  const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + `/${bai}/`;
  require("fs").mkdirSync(DIR, { recursive: true });
  const [w, h, fs, tag] = process.argv.slice(2), touch = +w < 1100 || /^ip/.test(tag), theme = process.env.THEME || "light";
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new",
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const errs = [], fail = [];
  let out = null;
  try {
    const pg = await b.newPage();
    await pg.setViewport({ width: +w, height: +h, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch });
    await pg.emulateMediaFeatures([{ name: "prefers-color-scheme", value: theme }]);
    pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
    pg.on("pageerror", (e) => errs.push(e.message));
    pg.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
    await pg.evaluateOnNewDocument((fs) => { if (!sessionStorage.getItem("k")) { localStorage.clear(); sessionStorage.setItem("k", "1"); } localStorage.setItem("ng-rp-fs", fs); }, fs);
    const url = `http://127.0.0.1:8124/tinhoc/luot/${bai}/`;
    await pg.goto(url, { waitUntil: "networkidle0" });
    await sleep(1500);
    const t = { pg, fail, touch, tag, DIR, sleep };
    t.shot = (n) => pg.screenshot({ path: `${DIR}${tag}-${theme}-${n}.png` });
    t.floor = () => pg.evaluate(() => window.__luot.floor);
    t.cap = () => pg.evaluate(() => document.querySelector("#cap").textContent);
    t.param = (n) => pg.evaluate((n) => window.__luot.params[n], n);
    t.rect = (k) => pg.evaluate((k) => {
      const e = [...document.querySelectorAll(`[data-k="${k}"]`)].find((x) => x.getClientRects().length);
      if (!e) return null;
      e.closest("#lines") && e.scrollIntoView({ block: "nearest" });
      const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
      return { x, y, w: r.width, h: r.height, out: x < 0 || y < 0 || x > innerWidth || y > innerHeight,
        cover: top === e || e.contains(top) ? "" : top?.outerHTML.slice(0, 70) };
    }, k);
    t.tap = async (k, side = 0) => {
      let r = null;
      for (let i = 0; i < 25 && !(r = await t.rect(k)); i++) await sleep(200);
      if (!r) return fail.push("thiếu " + k);
      if (r.out) fail.push(`ngoài màn ${k} ${r.x | 0},${r.y | 0}`);
      if (r.cover) fail.push(`bị đè ${k} bởi ${r.cover}`);
      if (Math.min(r.w, r.h) < 43) fail.push(`nhỏ ${k} ${r.w | 0}x${r.h | 0}`);
      const x = r.x + side * r.w * 0.3;
      if (touch) await pg.touchscreen.tap(x, r.y); else await pg.mouse.click(x, r.y);
      await sleep(250);
    };
    t.to = async (name, v) => {
      for (let i = 0; i < 12; i++) {
        if ((await t.param(name)) === v) return;
        await t.tap("ctl-" + name, 1);
      }
      fail.push(`không chỉnh được ${name} = ${v}`);
    };
    /* chờ câu dẫn bắt đầu bằng want rồi chụp, kiểm bố cục */
    t.end = async (n, want, ms = 10000) => {
      const t0 = Date.now();
      let c = "";
      while (Date.now() - t0 < ms) { c = await t.cap(); if (c.startsWith(want)) break; await sleep(300); }
      await sleep(900);
      if (!c.startsWith(want)) fail.push(`cảnh ${n}: chờ "${want}" mà được "${c}"`);
      await t.shot(n);
      for (const x of await pg.evaluate(layout)) fail.push(`${n}: ${x}`);
    };
    t.swipe = async () => {
      const x = +w * 0.96, y0 = +h * 0.6, y1 = +h * 0.3, before = await t.floor();
      if (touch) {
        await pg.touchscreen.touchStart(x, y0);
        for (let i = 1; i <= 5; i++) { await pg.touchscreen.touchMove(x, y0 + ((y1 - y0) * i) / 5); await sleep(16); }
        await pg.touchscreen.touchEnd();
      } else await pg.mouse.wheel({ deltaY: 120 });
      await sleep(1400);
      if ((await t.floor()) !== before + 1) {
        /* nút trên vật hoặc thanh đáy nằm đúng chỗ vuốt thì bấm nút chuyển */
        await t.tap("next"); await sleep(1400);
        if ((await t.floor()) !== before + 1) fail.push(`kẹt ở cảnh ${before}`);
      }
    };
    /* ảnh 9:16, link gửi bạn của cảnh cuối */
    t.share = async (want) => {
      await t.tap("more"); await t.tap("photo"); await sleep(3500); await t.shot("anh");
      const img = await pg.evaluate(() => document.querySelector("img.preview")?.naturalWidth);
      if (img !== 1080) fail.push("không có ảnh");
      await t.tap("close");
      await t.tap("more"); await t.tap("dare"); await sleep(600);
      const link = await pg.evaluate(() => document.querySelector(".link")?.value);
      await t.tap("close");
      if (!link?.endsWith(want)) fail.push("link sai: " + link);
      else {
        await pg.goto(link, { waitUntil: "networkidle0" }); await pg.reload({ waitUntil: "networkidle0" }); await sleep(1500);
        await t.shot("dare");
        for (const x of await pg.evaluate(layout)) fail.push(`dare: ${x}`);
      }
    };
    await story(t);
    out = { tag, theme, fail, errs: errs.slice(0, 8) };
  } finally { await b.close(); }
  console.log(JSON.stringify(out || { tag, theme, fail: [...fail, "robot dừng giữa chừng"], errs: errs.slice(0, 8) }));
};
