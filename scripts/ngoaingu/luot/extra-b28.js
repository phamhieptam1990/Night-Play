// b28: mọi đoạn mã hiện trên màn (cảnh, sổ tay, bản chữ) so với python3 thật; rồi bàn phím, giảm chuyển động, bỏ dở, fps CPU chậm 4×.
// node extra-b28.js [py]
const p = require("puppeteer-core"), { spawnSync } = require("child_process"), path = require("path"), fs = require("fs");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROOT = path.resolve(__dirname, "../../../landing/tinhoc/luot");
const combos = (o) => Object.entries(o).reduce((all, [k, list]) => all.flatMap((c) => list.map((v) => ({ ...c, [k]: v }))), [{}]);
const fill = (lines, v) => lines.map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)) : l.text(v))).join("\n");

async function cases() {
  const { run } = await import(ROOT + "/core/py.js"), { LEVELS } = await import(ROOT + "/b28/levels.js"), out = [];
  for (const lv of LEVELS) {
    const ctl = lv.id === "global" ? { g: [0, 1] } : Object.fromEntries(Object.entries(lv.ctl).filter(([k]) => k !== "c").map(([k, c]) => [k, c.options]));
    for (const c of combos(ctl)) {
      const q = { ...lv.params, ...c };
      const src = lv.src ? lv.src(q) : fill(lv.code(q), q);
      out.push([`b28/${lv.id}`, src]);
    }
  }
  const text = fs.readFileSync(`${ROOT}/b28/so/pages.js`, "utf8");
  const part = text.slice(text.indexOf("export const SRC"), text.indexOf("const scene = "));
  const { SRC, QUIZ } = new Function(part.replace(/export /g, "") + "; return { SRC, QUIZ };")();
  for (const [id, ctl] of Object.entries({ local: { n: [3, 4, 7] }, read: { k: [1, 5, 90] }, global: { g: [0, 1] }, shadow: { n: [5, 2, 8] } }))
    for (const v of combos(ctl)) out.push([`b28/sổ ${id}`, fill(SRC[id](v), v)]);
  for (const v of ["b", "a", "y"]) out.push(["b28/sổ name", fill([...SRC.name().slice(0, 3), "y = h(3)", "print({v})"], { v })]);
  for (const [id, q] of Object.entries(QUIZ)) out.push([`b28/${id}`, q.join("\n")]);
  for (const m of fs.readFileSync(`${ROOT}/b28/sotay.js`, "utf8").matchAll(/export const \w+ = `((?:t =|def )[^`]*)`/g)) out.push(["b28/bản chữ", m[1]]);
  return { list: out, run };
}

async function python(fail) {
  const { list, run } = await cases();
  const py = `import json,sys,io,contextlib
out=[]
for src in json.load(sys.stdin):
    buf=io.StringIO(); err=""
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(src,"m","exec"),{})
    except BaseException as e:
        err=type(e).__name__
    out.append([buf.getvalue(),err])
json.dump(out,sys.stdout)`;
  const res = spawnSync("python3", ["-I", "-c", py], { input: JSON.stringify(list.map((c) => c[1])), maxBuffer: 1 << 27 });
  if (res.status !== 0) return fail.push("python3: " + res.stderr.toString().slice(-300)), 0;
  JSON.parse(res.stdout).forEach(([want, err], i) => {
    const [where, src] = list[i], r = run(src, { host: {} });
    if (r.output !== want || (r.error ? r.error.split(":")[0] : "") !== err)
      fail.push(`khác python ${where}: ${src.replace(/\n/g, " | ").slice(0, 80)} [${r.error}/${err}]`);
  });
  return list.length;
}

(async () => {
  const fail = [], errs = [], out = {};
  out.python = await python(fail);
  if (process.argv[2] === "py") return console.log(JSON.stringify({ ...out, fail }));
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    const open = async (i, { motion, slow } = {}) => {
      const pg = await b.newPage();
      await pg.setViewport({ width: 414, height: 896, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
      pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
      pg.on("pageerror", (e) => errs.push(e.message));
      if (motion) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      if (slow) await (await pg.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await pg.evaluateOnNewDocument((s) => { localStorage.clear(); localStorage.setItem("th-luot-b28", s); }, JSON.stringify({ i, p: {}, done: {} }));
      await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b28/", { waitUntil: "networkidle0" });
      await sleep(1500);
      return pg;
    };
    const cap = (pg) => pg.evaluate(() => document.querySelector("#cap").textContent);
    const enter = async (pg, k) => { await pg.focus(`[data-k="${k}"]`); await pg.keyboard.press("Enter"); };
    /* bàn phím: mũi tên đổi số, Enter chạy rồi đóng phòng */
    let pg = await open(0);
    await pg.focus('[data-k="ctl-n"]'); await pg.keyboard.press("ArrowUp"); await sleep(500);
    await enter(pg, "run"); await sleep(3500); await enter(pg, "ret"); await sleep(3500);
    out.kbd = [await pg.evaluate(() => window.__luot.floor), await pg.evaluate(() => window.__luot.params.n), await cap(pg)];
    if (out.kbd[0] !== 1 || out.kbd[1] !== 4 || !out.kbd[2].startsWith("Hàm xong")) fail.push("bàn phím: " + out.kbd);
    await pg.close();
    pg = await open(3, { motion: true });
    await enter(pg, "run"); await sleep(3500);
    out.reduce = await cap(pg);
    if (!out.reduce.startsWith("NameError")) fail.push("giảm chuyển động: " + out.reduce);
    await pg.close();
    /* lật cảnh giữa lúc đang chờ trong phòng thì bỏ dở; quay lại vẫn chạy được */
    pg = await open(1);
    await enter(pg, "run"); await sleep(3500);
    await pg.evaluate(() => window.__luot.pager.go(2)); await sleep(2000);
    out.left = await cap(pg);
    if (!out.left.startsWith("g không có")) fail.push("cảnh cũ còn chạy: " + out.left);
    await pg.evaluate(() => window.__luot.pager.go(1)); await sleep(1500);
    await enter(pg, "run"); await sleep(3500); await enter(pg, "ret"); await sleep(3500);
    out.back = await cap(pg);
    if (!out.back.startsWith("In 6 10")) fail.push("quay lại: " + out.back);
    await pg.close();
    out.fps = {};
    for (const i of [0, 3, 4, 5]) {
      pg = await open(i, { slow: true });
      await pg.evaluate(() => { document.querySelector('[data-k="flag-out"]')?.click(); });
      await sleep(400);
      await pg.evaluate(() => document.querySelector('[data-k="run"]').click());
      await sleep(5000);
      const s = await pg.evaluate(() => window.__luot.stats);
      out.fps[`cảnh ${i + 1}`] = `${s.fps}fps ${s.calls}lệnh`;
      if (s.fps < 50) fail.push(`fps cảnh ${i + 1}: ${s.fps}`);
      await pg.close();
    }
  } finally { await b.close(); }
  console.log(JSON.stringify({ ...out, fail, errs: errs.slice(0, 6), tai: require("os").loadavg()[0].toFixed(1) }));
})();
