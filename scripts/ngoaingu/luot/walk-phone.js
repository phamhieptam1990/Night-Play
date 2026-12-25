// robot chạm/vuốt thật đi hết một bài "Điện thoại". node walk-phone.js <bài> <w> <h> <fs> <tag>; bước của bài: walk-steps-<bài>.js
const p = require("puppeteer-core");
const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + "/" + process.argv[2] + "/walk/";
require("fs").mkdirSync(DIR, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const [bai, w, h, fs, tag] = process.argv.slice(2), touch = +w < 1000 || /^ip/.test(tag);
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
    await pg.goto(`http://127.0.0.1:8124/tinhoc/luot/${bai}/`, { waitUntil: "networkidle0" });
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

    await require(`./walk-steps-${bai}.js`)({ pg, tap, rect, state, st, capHas, until, shot, end, swipeNext, inside, floor, cap, sleep, fail,
      add: (n) => (branches += n) });
    await pg.evaluate(() => document.activeElement.blur());
    await tap("next", { ms: 900 });
    if (!(await pg.evaluate(() => window.__luot.book.isOpen))) fail.push("nút ✓ không mở sổ");
    console.log(JSON.stringify({ tag, fail, branches, errs: errs.slice(0, 6) }));
    stats.forEach((s) => console.log(s.n, s.fps, s.calls, s.tris, s.cap));
  } finally { await b.close(); }
})();
