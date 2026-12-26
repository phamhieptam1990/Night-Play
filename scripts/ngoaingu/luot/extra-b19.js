// b19: mã trong bài so với python3 thật; bàn phím, giảm chuyển động, CPU chậm 4× (fps), âm thanh. node extra-b19.js
const p = require("puppeteer-core"), { spawnSync } = require("child_process"), path = require("path");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROOT = path.resolve(__dirname, "../../../landing/tinhoc/luot");

/* mọi tổ hợp chỗ chỉnh của 7 cảnh, mọi giá trị của trang sổ, 3 câu đề: py.js phải in y như python3 và cùng lệnh robot */
async function python(fail) {
  const lv = await import(ROOT + "/b19/levels.js"), so = await import(ROOT + "/b19/so/code.js"), { run } = await import(ROOT + "/core/py.js");
  const combos = (ctl) => Object.entries(ctl).reduce((all, [k, list]) => all.flatMap((c) => list.map((v) => ({ ...c, [k]: v }))), [{}]);
  const cases = [];
  for (const l of lv.LEVELS) {
    const ctl = Object.fromEntries(Object.entries(l.ctl).map(([k, c]) => [k, c.options]));
    for (const k of ["els", "in", "swap", "rain"]) if (k in l.params) ctl[k] = [0, 1];
    for (const c of combos(ctl)) {
      const v = { ...l.params, ...c };
      cases.push((l.id === "week" ? 'troi = "mưa"\ndat = 40\n' : "") + lv.source(l, v));
    }
  }
  const SO = { bool: { a: [3, 4, 5, 6, 7, 100], op: ["==", "!=", "<", "<=", ">", ">="] }, if: { dat: [20, 40, 50, 70] }, else: { n: [4, 7, 12, 17] },
    elif: { dat: [15, 40, 70] }, indent: { in: [0, 1] }, money: { k: [40, 50, 80, 100, 120] }, year: { n: [1900, 2000, 2024, 2025] } };
  for (const [id, ctl] of Object.entries(SO)) for (const v of combos(ctl)) cases.push(so.source(so.SRC[id](), v));
  for (const q of Object.values(so.QUIZ)) cases.push(q.join("\n"));
  const py = `import json,sys,io,contextlib
out=[]
for src in json.load(sys.stdin):
    log=[]
    env={"tuoi":lambda *a: log.append(["tuoi",list(a)]),"che":lambda: log.append(["che",[]]),"cam_co":lambda: log.append(["cam_co",[]])}
    buf=io.StringIO()
    with contextlib.redirect_stdout(buf):
        exec(src,env)
    out.append([buf.getvalue(),log])
json.dump(out,sys.stdout)`;
  const res = spawnSync("python3", ["-I", "-c", py], { input: JSON.stringify(cases), maxBuffer: 1 << 26 });
  if (res.status !== 0) return fail.push("python3: " + res.stderr.toString().slice(-300)), 0;
  const real = JSON.parse(res.stdout);
  cases.forEach((src, i) => {
    const r = run(src, { host: lv.HOST });
    const log = r.trace.filter((s) => s.act.host && ["tuoi", "che", "cam_co"].includes(s.act.name)).map((s) => [s.act.name, s.act.args]);
    if (r.error || r.output !== real[i][0] || JSON.stringify(log) !== JSON.stringify(real[i][1])) fail.push("khác python: " + src.replace(/\n/g, " | ").slice(0, 90));
  });
  /* tuần nào cũng có luật cho cả 7 ngày cây vui */
  lv.WEEKS.forEach((_, w) => {
    const best = combos({ rain: [0, 1], a: [20, 30, 40, 50, 60, 70], l: [1, 2, 3] })
      .map((c) => lv.playWeek(run, lv.LEVELS[6], { ...c, w }).filter((d) => d.mood === "vui").length);
    if (Math.max(...best) !== 7) fail.push(`tuần ${w}: tốt nhất chỉ ${Math.max(...best)}/7`);
  });
  return cases.length;
}

(async () => {
  const fail = [], errs = [], out = {};
  out.python = await python(fail);
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    const open = async (store, motion, slow) => {
      const pg = await b.newPage();
      await pg.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
      pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
      pg.on("pageerror", (e) => errs.push(e.message));
      if (motion) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      if (slow) await (await pg.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await pg.evaluateOnNewDocument((s) => { localStorage.clear(); localStorage.setItem("th-luot-b19", s); }, JSON.stringify(store));
      await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b19/", { waitUntil: "networkidle0" });
      await sleep(1500);
      return pg;
    };
    const cap = (pg) => pg.evaluate(() => document.querySelector("#cap").textContent);
    const at = (pg) => pg.evaluate(() => [window.__luot.floor, window.__luot.params.n ?? window.__luot.params.k]);
    /* bàn phím: mũi tên đổi số trong chip, không lật cảnh; ra ngoài chip thì lật */
    let pg = await open({ i: 2, p: {}, done: {} });
    await pg.focus('[data-k="ctl-n"]');
    for (let k = 0; k < 2; k++) await pg.keyboard.press("ArrowDown");
    await sleep(6000);
    out.kbd = [await at(pg), await cap(pg)];
    if (out.kbd[0].join() !== "3,50" || !out.kbd[1].startsWith("Khô mới")) fail.push("bàn phím đổi số");
    await pg.focus('[data-k="bed0"]'); await pg.keyboard.press("Enter"); await sleep(400);
    if ((await pg.evaluate(() => window.__luot.params.v[0])) !== 35) fail.push("bàn phím chạm luống");
    await pg.evaluate(() => document.activeElement.blur());
    await pg.keyboard.press("ArrowDown"); await sleep(1200);
    if ((await at(pg))[0] !== 4) fail.push("phím xuống không lật cảnh");
    await pg.close();
    /* giảm chuyển động */
    pg = await open({ i: 4, p: {}, done: {} }, true);
    await pg.focus('[data-k="run"]'); await pg.keyboard.press("Enter"); await sleep(2200);
    out.reduce = await cap(pg);
    if (!out.reduce.startsWith("Trúng cổng")) fail.push("giảm chuyển động: " + out.reduce);
    await pg.close();
    /* âm thanh: mỗi cảnh chạy có tiếng, đỉnh vừa phải; tắt loa thì im */
    pg = await open({ i: 0, p: {}, done: {} });
    out.snd = [];
    for (let i = 0; i < 7; i++) {
      await pg.evaluate(() => (window.__luot.snd.log.length = 0));
      await pg.touchscreen.tap(...(await pg.evaluate(() => { const r = document.querySelector('[data-k="run"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })));
      let peak = 0;
      for (let k = 0; k < 20; k++) { await sleep(150); peak = Math.max(peak, await pg.evaluate(() => window.__luot.snd.peak())); }
      const log = await pg.evaluate(() => [...new Set(window.__luot.snd.log)].join());
      out.snd.push([i + 1, log, +peak.toFixed(2)]);
      if (!log || peak === 0 || peak > 0.95) fail.push(`âm cảnh ${i + 1}: "${log}" đỉnh ${peak}`);
      if (i < 6) { await pg.evaluate(() => window.__luot.pager.go(window.__luot.pager.i + 1)); await sleep(900); }
    }
    await pg.evaluate(() => { document.querySelector("#snd").click(); window.__luot.snd.log.length = 0; document.querySelector('[data-k="run"]').click(); });
    await sleep(2500);
    if (await pg.evaluate(() => window.__luot.snd.log.length)) fail.push("tắt loa vẫn kêu");
    await pg.close();
    for (const i of [2, 6]) {
      pg = await open({ i, p: {}, done: {} }, false, true);
      await pg.evaluate(() => document.querySelector('[data-k="run"]').click());
      await sleep(6000);
      out["slow" + (i + 1)] = await pg.evaluate(() => window.__luot.stats);
      if (out["slow" + (i + 1)].fps < 50) fail.push(`fps cảnh ${i + 1}: ${out["slow" + (i + 1)].fps}`);
      await pg.close();
    }
  } finally { await b.close(); }
  console.log(JSON.stringify({ ...out, fail, errs: errs.slice(0, 6) }));
})();
