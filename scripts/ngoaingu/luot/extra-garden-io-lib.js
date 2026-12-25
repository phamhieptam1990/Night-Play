// Phần chung của extra-b16/b18: mã trong bài so với python3 thật; bàn phím, giảm chuyển động, CPU chậm 4× (fps), âm thanh.
const p = require("puppeteer-core"), { spawnSync } = require("child_process"), path = require("path");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROOT = path.resolve(__dirname, "../../../landing/tinhoc/luot");
const combos = (ctl) => Object.entries(ctl).reduce((all, [k, list]) => all.flatMap((c) => list.map((v) => ({ ...c, [k]: v }))), [{}]);

/* cases: [mã, [dữ liệu nhập]] -> py.js phải in y như python3 và báo cùng tên lỗi */
async function python(cases, fail) {
  const { run } = await import(ROOT + "/core/py.js");
  const py = `import json,sys,io,contextlib,warnings,builtins
warnings.simplefilter("ignore")
out=[]
for src,inputs in json.load(sys.stdin):
    buf=io.StringIO()
    err=""
    sys_in=sys.stdin
    sys.stdin=io.StringIO("".join(x+"\\n" for x in inputs))
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(src,"m","exec"),{})
    except BaseException as e:
        err=type(e).__name__
    sys.stdin=sys_in
    out.append([buf.getvalue(),err])
json.dump(out,sys.stdout)`;
  const res = spawnSync("python3", ["-I", "-c", py], { input: JSON.stringify(cases), maxBuffer: 1 << 26 });
  if (res.status !== 0) return fail.push("python3: " + res.stderr.toString().slice(-300)), 0;
  const real = JSON.parse(res.stdout);
  cases.forEach(([src, inputs], i) => {
    const r = run(src, { host: {}, inputs });
    const err = r.error ? r.error.split(":")[0] : "";
    if (r.output !== real[i][0] || err !== real[i][1]) fail.push(`khác python: ${src.replace(/\n/g, " | ").slice(0, 80)} [${err}/${real[i][1]}]`);
  });
  return cases.length;
}

module.exports = async function extra(bai, o) {
  const fail = [], errs = [], out = {};
  out.python = await python(await o.cases(ROOT, combos), fail);
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new",
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    const open = async (i, motion, slow) => {
      const pg = await b.newPage();
      await pg.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
      pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
      pg.on("pageerror", (e) => errs.push(e.message));
      if (motion) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      if (slow) await (await pg.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await pg.evaluateOnNewDocument((bai, s) => { localStorage.clear(); localStorage.setItem("th-luot-" + bai, s); }, bai, JSON.stringify({ i, p: {}, done: {} }));
      await pg.goto(`http://127.0.0.1:8124/tinhoc/luot/${bai}/`, { waitUntil: "networkidle0" });
      await sleep(1500);
      return pg;
    };
    const press = async (pg, k) => { await pg.focus(`[data-k="${k}"]`); await pg.keyboard.press("Enter"); await sleep(500); };
    const cap = (pg) => pg.evaluate(() => document.querySelector("#cap").textContent);
    const wait = async (pg, want) => {
      for (let i = 0; i < 40; i++) { if ((await cap(pg)).startsWith(want)) return true; await sleep(300); }
      fail.push(`chờ "${want}" mà được "${await cap(pg)}"`);
      return false;
    };
    /* bàn phím rồi giảm chuyển động */
    for (const motion of [false, true]) {
      const pg = await open(o.keys.floor, motion);
      for (const k of o.keys.press) await press(pg, k);
      await wait(pg, o.keys.want);
      await pg.evaluate(() => document.activeElement.blur());
      await pg.keyboard.press("ArrowDown"); await sleep(1200);
      if ((await pg.evaluate(() => window.__luot.floor)) !== o.keys.floor + 2) fail.push("phím xuống không lật cảnh");
      await pg.close();
    }
    /* âm thanh: mỗi cảnh có tiếng, đỉnh vừa phải; tắt loa thì im */
    out.snd = [];
    for (let i = 0; i < 7; i++) {
      const pg = await open(i);
      await pg.touchscreen.tap(8, 400);
      await pg.evaluate(() => (window.__luot.snd.log.length = 0));
      for (const k of o.sound[i]) {
        await pg.waitForSelector(`[data-k="${k}"]`, { timeout: 8000 });
        await pg.evaluate((k) => document.querySelector(`[data-k="${k}"]`).click(), k);
        await sleep(900);
      }
      let peak = 0;
      for (let k = 0; k < 14; k++) { await sleep(150); peak = Math.max(peak, await pg.evaluate(() => window.__luot.snd.peak())); }
      const log = await pg.evaluate(() => [...new Set(window.__luot.snd.log)].join());
      out.snd.push([i + 1, log, +peak.toFixed(2)]);
      if (!log || peak > 0.95) fail.push(`âm cảnh ${i + 1}: "${log}" đỉnh ${peak}`);
      if (i === 6) {
        await pg.evaluate((keys) => { document.querySelector("#snd").click(); window.__luot.snd.log.length = 0; keys.forEach((k) => document.querySelector(`[data-k="${k}"]`)?.click()); }, o.sound[i]);
        await sleep(2000);
        if (await pg.evaluate(() => window.__luot.snd.log.length)) fail.push("tắt loa vẫn kêu");
      }
      await pg.close();
    }
    out.fps = [];
    for (const i of o.slow) {
      const pg = await open(i, false, true);
      await pg.evaluate((keys) => keys.forEach((k) => document.querySelector(`[data-k="${k}"]`)?.click()), o.sound[i]);
      await sleep(5000);
      const s = await pg.evaluate(() => window.__luot.stats);
      out.fps.push([i + 1, s.fps, s.calls, s.tris]);
      await pg.close();
    }
  } finally { await b.close(); }
  console.log(JSON.stringify({ ...out, fail: fail.slice(0, 10), errs: errs.slice(0, 6) }));
};
