// đồ chung cho kiểm các bài ga tàu: mở Chrome, chạm thật theo data-k, so py.js với python3 thật.
const p = require("puppeteer-core"), { spawnSync } = require("child_process");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = { executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] };

/* cases = mã nguồn; trả số ca, đẩy chỗ khác vào fail */
async function python(run, cases, fail) {
  const py = `import json,sys,io,contextlib
out=[]
for src in json.load(sys.stdin):
    buf=io.StringIO()
    err=""
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(src,"m","exec"),{})
    except BaseException as e:
        err=type(e).__name__
    out.append([buf.getvalue(),err])
json.dump(out,sys.stdout)`;
  const res = spawnSync("python3", ["-I", "-c", py], { input: JSON.stringify(cases), maxBuffer: 1 << 26 });
  if (res.status !== 0) return fail.push("python3: " + res.stderr.toString().slice(-300)), 0;
  const real = JSON.parse(res.stdout);
  cases.forEach((src, i) => {
    const r = run(src, { host: {} }), [out, err] = real[i];
    if (r.output !== out || (r.error ? r.error.split(":")[0] : "") !== err) fail.push(`khác python: ${src.replace(/\n/g, " | ").slice(0, 90)} [${r.error}/${err}]`);
  });
  return cases.length;
}

async function session(bai, { w, h, fs = 1, tag = "m", motion, store, hash = "" }, fn) {
  const touch = w < 1000 || /^ip/.test(tag), b = await p.launch(CHROME), errs = [], fail = [];
  const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + `/${bai}/`;
  require("fs").mkdirSync(DIR, { recursive: true });
  try {
    const pg = await b.newPage();
    await pg.setViewport({ width: w, height: h, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch });
    if (motion) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    else if (process.env.THEME) await pg.emulateMediaFeatures([{ name: "prefers-color-scheme", value: process.env.THEME }]);
    pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
    pg.on("pageerror", (e) => errs.push(e.message));
    pg.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
    await pg.evaluateOnNewDocument((bai, fs, store) => {
      if (!sessionStorage.getItem("k")) { localStorage.clear(); if (store) localStorage.setItem("th-luot-" + bai, store); sessionStorage.setItem("k", "1"); }
      localStorage.setItem("ng-rp-fs", fs);
    }, bai, fs, store ? JSON.stringify(store) : "");
    await pg.goto(`http://127.0.0.1:8124/tinhoc/luot/${bai}/${hash}`, { waitUntil: "networkidle0" });
    await sleep(1500);
    const t = { pg, fail, errs, DIR };
    t.shot = (n) => pg.screenshot({ path: `${DIR}${tag}-${n}.png` });
    t.floor = () => pg.evaluate(() => window.__luot.floor);
    t.cap = () => pg.evaluate(() => document.querySelector("#cap").textContent);
    t.train = () => pg.evaluate(() => window.__luot.train);
    t.tap = async (k, ms = 300) => {
      const r = await pg.evaluate((k) => {
        const e = [...document.querySelectorAll(`[data-k="${k}"]`)].find((x) => x.getClientRects().length);
        if (!e) return null;
        const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
        return { x, y, w: r.width, h: r.height, off: e.disabled, out: x < 0 || y < 0 || x > innerWidth || y > innerHeight,
          cover: top === e || e.contains(top) ? "" : top?.outerHTML.slice(0, 70) };
      }, k);
      if (!r) return fail.push("thiếu " + k);
      if (r.off) fail.push("nút đang khoá " + k);
      if (r.out) fail.push(`ngoài màn ${k} ${r.x | 0},${r.y | 0}`);
      if (r.cover) fail.push(`bị đè ${k} bởi ${r.cover}`);
      if (Math.min(r.w, r.h) < 43) fail.push(`nhỏ ${k} ${r.w | 0}x${r.h | 0}`);
      if (touch) await pg.touchscreen.tap(r.x, r.y); else await pg.mouse.click(r.x, r.y);
      await sleep(ms);
    };
    /* chờ câu dẫn bắt đầu bằng want rồi chụp */
    t.end = async (n, want, ms = 14000) => {
      const t0 = Date.now();
      let c = "";
      while (Date.now() - t0 < ms) { c = await t.cap(); if (c.startsWith(want)) break; await sleep(300); }
      await sleep(700);
      if (!c.startsWith(want)) fail.push(`cảnh ${n}: chờ "${want}" mà được "${c}"`);
      await t.shot(n);
    };
    t.swipe = async () => {
      const x = w * 0.96, y0 = h * 0.78, y1 = h * 0.45, before = await t.floor();
      if (touch) {
        await pg.touchscreen.touchStart(x, y0);
        for (let i = 1; i <= 5; i++) { await pg.touchscreen.touchMove(x, y0 + ((y1 - y0) * i) / 5); await sleep(16); }
        await pg.touchscreen.touchEnd();
      } else await pg.mouse.wheel({ deltaY: 120 });
      await sleep(1500);
      if ((await t.floor()) !== before + 1) fail.push(`vuốt kẹt ở cảnh ${before}`);
    };
    t.done = () => pg.evaluate(() => Object.keys(window.__luot.save.done).map(Number));
    await fn(t);
  } finally { await b.close(); }
  return { fail, errs: errs.slice(0, 8) };
}
module.exports = { session, python, sleep };
