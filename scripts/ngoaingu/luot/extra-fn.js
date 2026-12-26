// b26 + b27: mọi đoạn mã hiện trên màn (cảnh, sổ tay, bản chữ) so với python3 thật; rồi bàn phím, giảm chuyển động, fps CPU chậm 4×.
// node extra-fn.js [py]
const p = require("puppeteer-core"), { spawnSync } = require("child_process"), path = require("path");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROOT = path.resolve(__dirname, "../../../landing/tinhoc/luot");
const combos = (o) => Object.entries(o).reduce((all, [k, list]) => all.flatMap((c) => list.map((v) => ({ ...c, [k]: v }))), [{}]);
const fill = (lines, v) => lines.map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)) : l.text(v))).join("\n");

async function cases() {
  const { run } = await import(ROOT + "/core/py.js"), out = [];
  const b26 = await import(ROOT + "/b26/levels.js"), b27 = await import(ROOT + "/b27/levels.js");
  const code = (lv, q) => (lv.src ? lv.src(q) : lv.code(q).join("\n")).replace(/\{(\w+)\}/g, (m, k) => (k in q ? q[k] : m));
  const EXTRA = {
    def: { l: ["", "h", "t", "f", "ht", "hf", "th", "fh"] },
    name: { q: ["10", "10, 5", "10, 5, 3", "8, 8, 8"] },
  };
  for (const [name, m] of [["b26", b26], ["b27", b27]]) for (const lv of m.LEVELS) {
    const ctl = { ...Object.fromEntries(Object.entries(lv.ctl).filter(([k]) => !(lv.id === "builtin" && k === "f")).map(([k, c]) => [k, c.options])), ...EXTRA[lv.id] };
    const all = lv.id === "builtin" ? Object.entries(lv.ctl).flatMap(([f, c]) => c.options.map((v) => ({ f, [f]: v }))) : combos(ctl);
    for (const c of all) out.push([`${name}/${lv.id}`, code(lv, { ...lv.params, ...c })]);
  }
  /* trang sổ: không nạp được pages.js trong node (dính three.js) nên đọc phần SRC, QUIZ từ tệp */
  for (const bai of ["b26", "b27"]) {
    const text = require("fs").readFileSync(`${ROOT}/${bai}/so/pages.js`, "utf8");
    const part = text.slice(text.indexOf(bai === "b26" ? "const why" : "const why"), text.indexOf("const scene = ") > 0 ? text.indexOf("const scene = ") : text.indexOf("export const PAGES"));
    const { SRC, QUIZ } = new Function(part.replace(/export /g, "") + "; return { SRC, QUIZ };")();
    const vars = bai === "b26"
      ? { builtin: { x: [-4, 7, -2] }, def: { g: [0, 1] }, call: { a: [5, 3, 8] }, ret: {}, args: { a: [0, 1, 2] }, pr: { m: [0, 1] }, prime: { n: [7, 4, 2, 9, 1] } }
      : { param: { x: [10, 8, 2] }, arg: { n: ["Chi", "Nam", "Mai"] }, order: { o: [0, 1] }, count: { c: [0, 1, 2] }, expr: { e: [0, 1, 2] }, fsum: { b: [0, 1] }, merge: { s: ["12", "123456", "XY"] } };
    for (const [id, ctl] of Object.entries(vars)) for (const v of combos(ctl)) out.push([`${bai}/sổ ${id}`, fill(SRC[id](v), v)]);
    for (const [id, q] of Object.entries(QUIZ)) out.push([`${bai}/${id}`, q.join("\n")]);
    const book = require("fs").readFileSync(`${ROOT}/${bai}/sotay.js`, "utf8");
    for (const m of book.matchAll(/export const \w+ = `(def [^`]*)`/g)) out.push([`${bai}/bản chữ`, m[1]]);
  }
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
    const open = async (bai, i, { motion, slow } = {}) => {
      const pg = await b.newPage();
      await pg.setViewport({ width: 414, height: 896, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
      pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
      pg.on("pageerror", (e) => errs.push(e.message));
      if (motion) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      if (slow) await (await pg.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await pg.evaluateOnNewDocument((k, s) => { localStorage.clear(); localStorage.setItem(k, s); }, "th-luot-" + bai, JSON.stringify({ i, p: {}, done: {} }));
      await pg.goto(`http://127.0.0.1:8124/tinhoc/luot/${bai}/`, { waitUntil: "networkidle0" });
      await sleep(1500);
      return pg;
    };
    const cap = (pg) => pg.evaluate(() => document.querySelector("#cap").textContent);
    /* bàn phím: mũi tên đổi chip, không lật cảnh; Enter trên nút chạy */
    let pg = await open("b26", 2);
    await pg.focus('[data-k="ctl-a"]'); await pg.keyboard.press("ArrowUp"); await sleep(600);
    await pg.focus('[data-k="run"]'); await pg.keyboard.press("Enter"); await sleep(4000);
    out.kbd = [await pg.evaluate(() => window.__luot.floor), await cap(pg)];
    if (out.kbd[0] !== 3 || !out.kbd[1].startsWith("Gọi f(3)")) fail.push("bàn phím: " + out.kbd);
    await pg.close();
    pg = await open("b27", 4, { motion: true });
    await pg.focus('[data-k="run"]'); await pg.keyboard.press("Enter"); await sleep(3000);
    out.reduce = await cap(pg);
    if (!out.reduce.startsWith("b = 0 cộng hết")) fail.push("giảm chuyển động: " + out.reduce);
    await pg.close();
    /* lật cảnh giữa lúc đang chạy thì dừng hẳn */
    pg = await open("b26", 4);
    await pg.evaluate(() => document.querySelector('[data-k="run"]').click()); await sleep(900);
    await pg.evaluate(() => window.__luot.pager.go(5)); await sleep(2500);
    out.left = await cap(pg);
    if (!out.left.startsWith("Đặt tên")) fail.push("vòng cũ còn chạy: " + out.left);
    await pg.close();
    out.fps = {};
    for (const [bai, i] of [["b26", 0], ["b26", 4], ["b27", 1], ["b27", 5]]) {
      pg = await open(bai, i, { slow: true });
      await pg.evaluate(() => (document.querySelector('[data-k="m-abs"]') || document.querySelector('[data-k="run"]')).click());
      await sleep(5000);
      const s = await pg.evaluate(() => window.__luot.stats);
      out.fps[`${bai}-${i + 1}`] = `${s.fps}fps ${s.calls}lệnh`;
      if (s.fps < 50) fail.push(`fps ${bai} cảnh ${i + 1}: ${s.fps}`);
      await pg.close();
    }
  } finally { await b.close(); }
  console.log(JSON.stringify({ ...out, fail, errs: errs.slice(0, 6) }));
})();
