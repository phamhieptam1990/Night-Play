// b21: mã trong bài so với python3 thật; bàn phím, giảm chuyển động, phanh vòng vô hạn, CPU chậm 4× (fps), âm thanh. node extra-b21.js [py]
const p = require("puppeteer-core"), { spawnSync } = require("child_process"), path = require("path");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROOT = path.resolve(__dirname, "../../../landing/tinhoc/luot");

/* mọi tổ hợp chỗ chỉnh của 8 cảnh, mọi giá trị của trang sổ, 3 câu đề, mã trong bản chữ: py.js phải in y như python3 (kể cả "lặp mãi") */
async function python(fail) {
  const lv = await import(ROOT + "/b21/levels.js"), so = await import(ROOT + "/b21/so/code.js"), { run } = await import(ROOT + "/core/py.js");
  const combos = (ctl) => Object.entries(ctl).reduce((all, [k, list]) => all.flatMap((c) => list.map((v) => ({ ...c, [k]: v }))), [{}]);
  const cases = [];
  /* đường đua: mọi thứ tự của 0..3 khối */
  const ords = [""], grow = (p) => { for (const k of "abc") if (!p.includes(k)) { ords.push(p + k); grow(p + k); } };
  grow("");
  const EXTRA = { flood: { off: [0, 1] }, break: { no: [0, 1] }, goal: { w: [0, 1] }, race: { ord: ords } };
  for (const short of [false, true]) {
    lv.view.short = short;
    for (const l of lv.LEVELS) {
      if (short && l.id !== "chr") continue;
      const ctl = { ...Object.fromEntries(Object.entries(l.ctl).map(([k, c]) => [k, c.options])), ...EXTRA[l.id] };
      for (const c of combos(ctl)) cases.push(lv.source(l, { ...l.params, ...c }));
    }
  }
  lv.view.short = false;
  const SO = { while: { L: [20, 40, 100] }, check: { n: [0, 7, 15] }, forever: { off: [0, 1] }, brk: { m: [3, 5, 7], no: [0, 1] },
    forwhile: { f: [0, 1], n: [3, 4, 5] }, three: { x: [2, 5, 10] }, chr: { k: [65, 70, 97] } };
  for (const [id, ctl] of Object.entries(SO)) for (const v of combos(ctl)) cases.push(so.source(so.SRC[id](v), v));
  for (const q of Object.values(so.QUIZ)) cases.push(q.join("\n"));
  const text = require("fs").readFileSync(ROOT + "/b21/sotay.js", "utf8");
  for (const name of ["SUM", "STOP", "ABC", "CHAN"]) cases.push(new RegExp(`const ${name} = \`([^\`]*)\``).exec(text)[1]);
  for (const m of text.matchAll(/\["In ra gì\?"|\["Đoạn này ra sao\?"/g)) cases.push(JSON.parse('"' + /, "([^"]*)"/.exec(text.slice(m.index))[1] + '"'));
  const py = `import json,sys,io,contextlib
class Loop(BaseException): pass
out=[]
for src in json.load(sys.stdin):
    buf=io.StringIO()
    err=""
    n=[0]
    def tr(f,e,a):
        if f.f_code.co_filename!="m": return None
        if e=="line":
            n[0]+=1
            if n[0]>3000: raise Loop()
        return tr
    try:
        code=compile(src,"m","exec")
        with contextlib.redirect_stdout(buf):
            sys.settrace(tr)
            exec(code,{})
    except BaseException as e:
        err=type(e).__name__
    finally:
        sys.settrace(None)
    out.append([buf.getvalue(),err])
json.dump(out,sys.stdout)`;
  const res = spawnSync("python3", ["-I", "-c", py], { input: JSON.stringify(cases), maxBuffer: 1 << 27 });
  if (res.status !== 0) return fail.push("python3: " + res.stderr.toString().slice(-300)), 0;
  const real = JSON.parse(res.stdout);
  let loops = 0;
  cases.forEach((src, i) => {
    const r = run(src, { host: lv.HOST }), [out, err] = real[i];
    const bad = err === "Loop" ? (loops++, r.errorInfo?.kind !== "limit") : r.output !== out || (r.error ? r.error.split(":")[0] : "") !== err;
    if (bad) fail.push(`khác python: ${src.replace(/\n/g, " | ").slice(0, 90)} [${r.error}/${err}] ${JSON.stringify(r.output.slice(0, 30))}`);
  });
  /* lời khẳng định trong bài */
  const out = (src) => run(src, { host: {} }).output.trim();
  const claim = (name, got, want) => got === want || fail.push(`lời sai ${name}: ${got} ≠ ${want}`);
  claim("while 20", out(so.source(so.SRC.while(), { L: 20 })), "24");
  claim("while 100", out(so.source(so.SRC.while(), { L: 100 })), "750");
  claim("đề 1", out(so.QUIZ.quiz1.join("\n")), "5");
  claim("đề 2", run(so.QUIZ.quiz2.join("\n"), { host: {} }).errorInfo?.kind, "limit");
  claim("đề 3", out(so.QUIZ.quiz3.join("\n")), "3");
  claim("tổng chẵn", out(new RegExp("const CHAN = `([^`]*)`").exec(text)[1]), "2550");
  claim("bản chữ break", out(new RegExp("const STOP = `([^`]*)`").exec(text)[1]), "24 22");
  return { cases: cases.length, loops };
}

(async () => {
  const fail = [], errs = [], out = {};
  out.python = await python(fail);
  if (process.argv[2] === "py") return console.log(JSON.stringify({ ...out, fail }));
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    const open = async (store, motion, slow) => {
      const pg = await b.newPage();
      await pg.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
      pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
      pg.on("pageerror", (e) => errs.push(e.message));
      if (motion) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      if (slow) await (await pg.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await pg.evaluateOnNewDocument((s) => { localStorage.clear(); localStorage.setItem("th-luot-b21", s); }, JSON.stringify(store));
      await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b21/", { waitUntil: "networkidle0" });
      await sleep(1500);
      return pg;
    };
    const cap = (pg) => pg.evaluate(() => document.querySelector("#cap").textContent);
    const click = (pg, k) => pg.evaluate((k) => document.querySelector(`[data-k="${k}"]`).click(), k);
    const state = (pg) => pg.evaluate(() => [window.__luot.floor, window.__luot.params, window.__luot.running]);
    /* bàn phím: mũi tên đổi số trong chip, không lật cảnh; ra ngoài chip thì lật */
    let pg = await open({ i: 4, p: {}, done: {} });
    await pg.focus('[data-k="ctl-k"]'); await pg.keyboard.press("ArrowUp"); await sleep(8000);
    out.kbd = [(await state(pg))[0], (await state(pg))[1].k, await cap(pg)];
    if (out.kbd[0] !== 5 || out.kbd[1] !== 5 || !out.kbd[2].includes("ô 5")) fail.push("bàn phím đổi số");
    await pg.focus('[data-k="plot2"]'); await pg.keyboard.press("Enter"); await sleep(3500);
    if ((await state(pg))[1].k !== 2) fail.push("bàn phím giấu khoá");
    await pg.evaluate(() => document.activeElement.blur());
    await pg.keyboard.press("ArrowDown"); await sleep(1200);
    if ((await state(pg))[0] !== 6) fail.push("phím xuống không lật cảnh");
    await pg.close();
    /* vòng vô hạn: trang không treo, lật cảnh giữa chừng thì dừng hẳn, quay lại bấm phanh được */
    pg = await open({ i: 3, p: { 3: { off: 1 } }, done: {} });
    await click(pg, "run"); await sleep(9000);
    const t0 = Date.now(); const vong = await state(pg);
    out.loop = { running: vong[2], ms: Date.now() - t0, fps: (await pg.evaluate(() => window.__luot.stats)).fps, cap: await cap(pg) };
    if (!out.loop.running || out.loop.ms > 500) fail.push("vòng vô hạn: " + JSON.stringify(out.loop));
    await click(pg, "run"); await sleep(400);
    await pg.evaluate(() => window.__luot.pager.go(4)); await sleep(1500);
    out.left = await cap(pg);
    if (!out.left.startsWith("Chạm một ô")) fail.push("lật cảnh khi đang lặp: " + out.left);
    await sleep(1500);
    if ((await cap(pg)) !== out.left) fail.push("vòng cũ còn chạy sau khi lật cảnh");
    await pg.evaluate(() => window.__luot.pager.go(3)); await sleep(900);
    await click(pg, "run"); await sleep(1500); await click(pg, "brake"); await sleep(1200);
    out.brake = [await cap(pg), (await state(pg))[2], await pg.evaluate(() => document.querySelector("#bar").hidden)];
    if (!out.brake[0].startsWith("nuoc không đổi") || out.brake[1] || !out.brake[2]) fail.push("phanh: " + out.brake);
    await pg.close();
    /* giảm chuyển động */
    pg = await open({ i: 5, p: { 5: { b: 4 } }, done: {} }, true);
    await pg.focus('[data-k="run"]'); await pg.keyboard.press("Enter"); await sleep(3500);
    out.reduce = await cap(pg);
    if (!out.reduce.includes("vừa khít")) fail.push("giảm chuyển động: " + out.reduce);
    await pg.close();
    /* âm thanh: mỗi cảnh chạy có tiếng, đỉnh vừa phải; tắt loa thì im */
    pg = await open({ i: 0, p: { 7: { ord: "abc" } }, done: {} });
    out.snd = [];
    for (let i = 0; i < 8; i++) {
      await pg.evaluate(() => (window.__luot.snd.log.length = 0));
      await pg.touchscreen.tap(...(await pg.evaluate(() => { const r = document.querySelector('[data-k="run"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })));
      let peak = 0;
      for (let k = 0; k < 20; k++) { await sleep(150); peak = Math.max(peak, await pg.evaluate(() => window.__luot.snd.peak())); }
      const log = await pg.evaluate(() => [...new Set(window.__luot.snd.log)].join());
      out.snd.push([i + 1, log, +peak.toFixed(2)]);
      if (!log || peak === 0 || peak > 0.95) fail.push(`âm cảnh ${i + 1}: "${log}" đỉnh ${peak}`);
      if (i < 7) { await pg.evaluate(() => window.__luot.pager.go(window.__luot.pager.i + 1)); await sleep(900); }
    }
    await pg.evaluate(() => { document.querySelector("#snd").click(); window.__luot.snd.log.length = 0; document.querySelector('[data-k="run"]').click(); });
    await sleep(2500);
    if (await pg.evaluate(() => window.__luot.snd.log.length)) fail.push("tắt loa vẫn kêu");
    await pg.close();
    for (const i of [5, 6]) {
      pg = await open({ i, p: {}, done: {} }, false, true);
      await click(pg, "run");
      await sleep(5000);
      out["slow" + (i + 1)] = await pg.evaluate(() => window.__luot.stats);
      if (out["slow" + (i + 1)].fps < 50) fail.push(`fps cảnh ${i + 1}: ${out["slow" + (i + 1)].fps}`);
      await pg.close();
    }
  } finally { await b.close(); }
  console.log(JSON.stringify({ ...out, fail, errs: errs.slice(0, 6) }));
})();
