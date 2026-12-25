// b17: mã trong bài so với python3 thật; bàn phím, giảm chuyển động, CPU chậm 4× (fps), âm thanh. node extra-b17.js
const p = require("puppeteer-core"), { spawnSync } = require("child_process"), path = require("path");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROOT = path.resolve(__dirname, "../../../landing/tinhoc/luot");

/* mọi tổ hợp chỗ chỉnh của 7 cảnh, mọi giá trị của trang sổ, 3 câu đề: py.js phải in y như python3 và cùng lệnh robot */
async function python(fail) {
  const lv = await import(ROOT + "/b17/levels.js"), so = await import(ROOT + "/b17/so/code.js"), { run } = await import(ROOT + "/core/py.js");
  const combos = (ctl) => Object.entries(ctl).reduce((all, [k, list]) => all.flatMap((c) => list.map((v) => ({ ...c, [k]: v }))), [{}]);
  const cases = [];
  for (const l of lv.LEVELS) {
    const ctl = Object.fromEntries(Object.entries(l.ctl).map(([k, c]) => [k, c.options]));
    if (l.id === "swap") ctl.way = [0, 1];
    if (l.id === "name") ctl.name = ["_", "12abc", "for", "My country", "true", "_abc", "country", "My", "abc12", "12", "True", "xyzABC", "_name", "a b"];
    for (const c of combos(ctl)) cases.push(lv.source(l, { ...l.params, ...c }));
  }
  /* máy dọc thấp: cảnh thẻ viết ba lệnh gán thành một */
  lv.view.short = true;
  for (const c of combos(Object.fromEntries(Object.entries(lv.LEVELS[6].ctl).map(([k, x]) => [k, x.options])))) cases.push(lv.source(lv.LEVELS[6], c));
  lv.view.short = false;
  const SO = { var: { v: [5, 7, 12] }, assign: { x: [10, 4, 6] }, swap: { way: [0, 1] }, name: { n: ["_name", "12abc", "xyzABC", "My country", "true", "for"] },
    divmod: { s: [125, 200, 3725] }, pow: { par: [0, 1] }, str: { a: ['"123"', '"ha"', '"=-"'] } };
  for (const [id, ctl] of Object.entries(SO)) for (const v of combos(ctl)) cases.push(so.source(so.SRC[id](v), v));
  for (const q of Object.values(so.QUIZ)) cases.push(q.join("\n"));
  /* cả đoạn đổi giây và ví dụ trong bản chữ */
  cases.push(["ss = 684500", "ngay = ss // 86400", "ss = ss % 86400", "gio = ss // 3600", "ss = ss % 3600", "phut = ss // 60", "giay = ss % 60",
    'print(684500, "giây =", ngay, "ngày", gio, "giờ", phut, "phút", giay, "giây")'].join("\n"));
  const py = `import json,sys,io,contextlib,warnings
warnings.simplefilter("ignore")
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
    const r = run(src, { host: lv.HOST });
    const err = r.error ? r.error.split(":")[0] : "";
    if (r.output !== real[i][0] || err !== real[i][1]) fail.push(`khác python: ${src.replace(/\n/g, " | ").slice(0, 80)} [${err}/${real[i][1]}]`);
  });
  /* bảng tên: lời từ chối phải khớp việc Python có đọc được `tên = 5` hay không */
  for (const n of ["_", "12abc", "for", "My country", "true", "_abc", "True", "class", "xyzABC", "12", "forabc"]) {
    if (!!lv.nameError(n) !== !!run(`${n} = 5`, { host: {} }).error) fail.push("nameError lệch: " + n);
  }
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
      await pg.evaluateOnNewDocument((s) => { localStorage.clear(); localStorage.setItem("th-luot-b17", s); }, JSON.stringify(store));
      await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b17/", { waitUntil: "networkidle0" });
      await sleep(1500);
      return pg;
    };
    const cap = (pg) => pg.evaluate(() => document.querySelector("#cap").textContent);
    const at = (pg) => pg.evaluate(() => [window.__luot.floor, window.__luot.params.v]);
    /* bàn phím: mũi tên đổi số trong chip, không lật cảnh; ra ngoài chip thì lật */
    let pg = await open({ i: 0, p: {}, done: {} });
    await pg.focus('[data-k="ctl-v"]'); await pg.keyboard.press("ArrowUp"); await sleep(3000);
    out.kbd = [await at(pg), await cap(pg)];
    if (out.kbd[0].join() !== "1,7" || !out.kbd[1].startsWith("x = 7")) fail.push("bàn phím đổi số");
    await pg.focus('[data-k="crop0"]'); await pg.keyboard.press("Enter"); await sleep(3000);
    if ((await pg.evaluate(() => window.__luot.params.v)) !== 5) fail.push("bàn phím chạm củ");
    await pg.evaluate(() => document.activeElement.blur());
    await pg.keyboard.press("ArrowDown"); await sleep(1200);
    if ((await at(pg))[0] !== 2) fail.push("phím xuống không lật cảnh");
    await pg.close();
    /* giảm chuyển động */
    pg = await open({ i: 2, p: { 2: { way: 1 } }, done: {} }, true);
    await pg.focus('[data-k="run"]'); await pg.keyboard.press("Enter"); await sleep(2500);
    out.reduce = await cap(pg);
    if (!out.reduce.startsWith("Đổi gọn")) fail.push("giảm chuyển động: " + out.reduce);
    await pg.close();
    /* âm thanh: mỗi cảnh chạy có tiếng, đỉnh vừa phải; tắt loa thì im */
    pg = await open({ i: 0, p: { 3: { name: "_abc" } }, done: {} });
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
    for (const i of [1, 5]) {
      pg = await open({ i, p: { 5: { a: "4", op: "**", b: "3" } }, done: {} }, false, true);
      await pg.evaluate(() => document.querySelector('[data-k="run"]').click());
      await sleep(5000);
      out["slow" + (i + 1)] = await pg.evaluate(() => window.__luot.stats);
      if (out["slow" + (i + 1)].fps < 50) fail.push(`fps cảnh ${i + 1}: ${out["slow" + (i + 1)].fps}`);
      await pg.close();
    }
  } finally { await b.close(); }
  console.log(JSON.stringify({ ...out, fail, errs: errs.slice(0, 6) }));
})();
