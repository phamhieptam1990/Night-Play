// Phần chung của walk-b26/b27: chạm/vuốt thật đi hết các cảnh của xưởng máy hàm. node walk-bNN.js <w> <h> <fs> <tag>
const p = require("puppeteer-core");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function walk(bai, steps) {
  const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + "/" + bai + "/";
  require("fs").mkdirSync(DIR, { recursive: true });
  const [w, h, fs, tag] = process.argv.slice(2), touch = +w < 1000 || /^ip/.test(tag);
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new",
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const errs = [], fail = [], stats = [];
  let out = null;
  try {
    const pg = await b.newPage();
    await pg.setViewport({ width: +w, height: +h, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch });
    await pg.emulateMediaFeatures([{ name: "prefers-color-scheme", value: process.env.THEME || "light" }]);
    pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
    pg.on("pageerror", (e) => errs.push(e.message));
    pg.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
    await pg.evaluateOnNewDocument((fs) => { if (!sessionStorage.getItem("k")) { localStorage.clear(); sessionStorage.setItem("k", "1"); } localStorage.setItem("ng-rp-fs", fs); }, fs);
    const base = `http://127.0.0.1:8124/tinhoc/luot/${bai}/`;
    await pg.goto(base, { waitUntil: "networkidle0" });
    await sleep(1500);
    const api = { sleep, fail, pg, tag };
    api.shot = (n) => pg.screenshot({ path: `${DIR}${tag}-${n}.png` });
    api.floor = () => pg.evaluate(() => window.__luot.floor);
    api.cap = () => pg.evaluate(() => document.querySelector("#cap").textContent);
    api.param = (n) => pg.evaluate((n) => window.__luot.params[n], n);
    const rect = (k) => pg.evaluate((k) => {
      const e = [...document.querySelectorAll(`[data-k="${k}"]`)].find((x) => x.getClientRects().length);
      if (!e) return null;
      e.closest("#lines") && e.scrollIntoView({ block: "nearest" });
      const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
      return { x, y, w: r.width, h: r.height, out: x < 0 || y < 0 || x > innerWidth || y > innerHeight,
        cover: top === e || e.contains(top) ? "" : top?.outerHTML.slice(0, 70) };
    }, k);
    api.tap = async (k, side = 0) => {
      const r = await rect(k);
      if (!r) return fail.push("thiếu " + k);
      if (r.out) fail.push(`ngoài màn ${k} ${r.x | 0},${r.y | 0}`);
      if (r.cover) fail.push(`bị đè ${k} bởi ${r.cover}`);
      if (Math.min(r.w, r.h) < 43) fail.push(`nhỏ ${k} ${r.w | 0}x${r.h | 0}`);
      const x = r.x + side * r.w * 0.3;
      if (touch) await pg.touchscreen.tap(x, r.y); else await pg.mouse.click(x, r.y);
      await sleep(250);
    };
    api.to = async (name, v) => {
      for (let i = 0; i < 12; i++) {
        if ((await api.param(name)) === v) return;
        await api.tap("ctl-" + name, 1);
      }
      fail.push(`không chỉnh được ${name} = ${v}`);
    };
    api.end = async (n, want, ms = 9000) => {
      const t0 = Date.now();
      let c = "";
      while (Date.now() - t0 < ms) { c = await api.cap(); if (c.startsWith(want)) break; await sleep(300); }
      await sleep(700);
      if (!c.startsWith(want)) fail.push(`cảnh ${n}: chờ "${want}" mà được "${c}"`);
      await api.shot(n);
      stats.push({ n, cap: c, ...(await pg.evaluate(() => window.__luot.stats)) });
    };
    api.swipe = async () => {
      /* điểm đặt ngón phải là nền (#swipe), không phải chip hay khối mã */
      /* cách mọi nút 30px: Chrome hút cú chạm về nút ở gần */
      const spot = await pg.evaluate(() => {
        const free = (x, y) => [[0, 0], [30, 0], [-30, 0], [0, 30], [0, -30]].every(([dx, dy]) =>
          document.elementFromPoint(Math.min(innerWidth - 1, Math.max(1, x + dx)), y + dy)?.id === "swipe");
        for (const fx of [0.97, 0.03, 0.9, 0.1, 0.6, 0.5]) for (const fy of [0.74, 0.66, 0.58, 0.82, 0.5])
          if (free(innerWidth * fx, innerHeight * fy)) return [innerWidth * fx, innerHeight * fy];
        return null;
      });
      if (!spot) return fail.push("không còn nền để vuốt");
      const x = spot[0], y0 = spot[1], y1 = y0 - +h * 0.3, before = await api.floor();
      if (touch) {
        await pg.touchscreen.touchStart(x, y0);
        for (let i = 1; i <= 5; i++) { await pg.touchscreen.touchMove(x, y0 + ((y1 - y0) * i) / 5); await sleep(16); }
        await pg.touchscreen.touchEnd();
      } else await pg.mouse.wheel({ deltaY: 120 });
      await sleep(1500);
      if ((await api.floor()) !== before + 1) fail.push(`vuốt kẹt ở cảnh ${before}`);
    };
    /* cảnh cuối: ảnh, clip, link đố; rồi mở link */
    api.share = async (cuoi) => {
      const act = async (k) => { await api.tap("more"); await api.tap(k); };
      await act("photo"); await sleep(3500); await api.shot("photo");
      const img = await pg.evaluate(() => document.querySelector("img.preview")?.naturalWidth);
      if (img !== 1080) fail.push("không có ảnh");
      await api.tap("close");
      await act("clip"); await sleep(9000);
      const vid = await pg.evaluate(() => { const v = document.querySelector("video.preview"); return v ? [v.videoWidth, v.videoHeight] : document.querySelector(".sheet .body")?.textContent; });
      await api.tap("close"); await sleep(5000);
      await act("dare"); await sleep(600);
      const link = await pg.evaluate(() => document.querySelector(".link")?.value);
      await api.tap("close");
      if (link) { await pg.goto(link, { waitUntil: "networkidle0" }); await pg.reload({ waitUntil: "networkidle0" }); await sleep(1500); await cuoi(); }
      else fail.push("không có link");
      return { vid, link };
    };
    const extra = await steps(api);
    out = { tag, fail, errs: errs.filter((e) => !e.includes("reqfail")).slice(0, 8), ...extra };
  } finally { await b.close(); }
  console.log(JSON.stringify(out || { tag, fail: [...fail, "robot dừng giữa chừng"], errs: errs.slice(0, 8) }));
  if (process.env.STATS) stats.forEach((s) => console.log(s.n, s.fps, s.calls, s.tris, s.cap));
}
module.exports = { walk };
