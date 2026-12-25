// b29 + b30: mọi đoạn mã hiện trên màn (cảnh, sổ tay, bản chữ) so với python3 thật (kết quả, tên lỗi, dòng lỗi);
// rồi bàn phím, giảm chuyển động, đổi cảnh giữa lúc chạy, fps CPU chậm 4× (kèm tải máy lúc đo). node extra-bench.js [py]
const p = require("puppeteer-core"), { spawnSync } = require("child_process"), path = require("path"), fs = require("fs"), os = require("os");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROOT = path.resolve(__dirname, "../../../landing/tinhoc/luot");
const combos = (o) => Object.entries(o).reduce((all, [k, list]) => all.flatMap((c) => list.map((v) => ({ ...c, [k]: v }))), [{}]);
const fill = (lines, v) => lines.map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)) : l.text(v))).join("\n");

async function cases() {
  const { run } = await import(ROOT + "/core/py.js"), out = [];
  const a = await import(ROOT + "/b29/levels.js"), b = await import(ROOT + "/b30/levels.js");
  const add = (where, src, inputs) => out.push({ where, src, inputs: inputs || [] });
  for (const k in a.TRUCKS) add("b29 xe " + k, a.TRUCKS[k].join("\n"));
  for (const k of ["", ")"]) add("b29 ngoặc " + k, a.PAREN(k).join("\n"));
  for (const v of a.INPUTS) add("b29 nhập " + v, a.INPUT_CODE.join("\n"), [v]);
  for (const k in a.BUGS) add("b29 lọ " + k, a.BUGS[k].code.join("\n"));
  for (const r of a.RANGES) add("b29 kẹo " + r, a.candyCode(r).join("\n"));
  for (let g = 0; g < a.PLANTS.length; g++) add("b29 gài " + g, a.plantCode(g).join("\n"));
  for (const d of b.TESTS) {
    add("b30 test " + d, b.callOf(b.SHORT, d));
    for (const c of ["> 8", "> 7", ">= 8"]) add(`b30 sửa ${c} ${d}`, b.callOf(b.loai("diem " + c), d));
    for (let v = 0; v < b.HIDDEN.length; v++) add(`b30 giấu ${v} ${d}`, b.callOf(b.hidden(v), d));
  }
  for (const l of [0, 1]) add("b30 ucln " + l, b.gcdCode(l).join("\n"));
  for (const k of [1, 0]) add("b30 chèn " + k, b.insertCode(k).join("\n"));
  const VARS = {
    b29: { kinds: { k: [0, 1, 2] }, syntax: { c: [0, 1] }, codes: { e: [0, 1, 2, 3, 4, 5] }, logic: { a: [0, 1], b: [3, 4] }, read: { b: [0, 2] } },
    b30: { test: { d: [5, 9, 10] }, edge: { c: [">", ">="], d: [8, 0, 10, 7.5] }, debug: { p: [0, 1] }, retest: { k: [7, 8] }, insert: { b: [1, 0] } },
  };
  /* trang sổ: pages.js dính three.js nên chỉ đọc phần SRC, QUIZ từ tệp */
  for (const [bai, ids] of Object.entries(VARS)) {
    const text = fs.readFileSync(`${ROOT}/${bai}/so/pages.js`, "utf8");
    const part = text.slice(text.indexOf("const why"), text.indexOf("const scene = "));
    const { SRC, QUIZ } = new Function(part.replace(/export /g, "") + "; return { SRC, QUIZ };")();
    for (const [id, ctl] of Object.entries(ids)) for (const v of combos(ctl)) add(`${bai}/sổ ${id} ${JSON.stringify(v)}`, fill(SRC[id](v), v));
    for (const [id, q] of Object.entries(QUIZ)) add(`${bai}/${id}`, q.join("\n"));
    const book = fs.readFileSync(`${ROOT}/${bai}/sotay.js`, "utf8");
    for (const m of book.matchAll(/export const \w+ = `([^`]*)`/g)) add(`${bai}/bản chữ`, m[1]);
  }
  return { list: out, run };
}

async function python(fail) {
  const { list, run } = await cases();
  const py = `import json,sys,io,contextlib,builtins,traceback
out=[]
for src,inputs in json.load(sys.stdin):
    buf=io.StringIO(); err=""; line=0; q=list(inputs)
    def fake(prompt=""):
        print(prompt,end=""); return q.pop(0)
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(src,"m","exec"),{"input":fake})
    except SyntaxError as e:
        err=type(e).__name__; line=e.lineno
    except BaseException as e:
        err=type(e).__name__; line=[f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename=="m"][-1]
    out.append([buf.getvalue(),err,line])
json.dump(out,sys.stdout)`;
  const res = spawnSync("python3", ["-I", "-c", py], { input: JSON.stringify(list.map((c) => [c.src, c.inputs])), maxBuffer: 1 << 27 });
  if (res.status !== 0) return fail.push("python3: " + res.stderr.toString().slice(-300)), 0;
  JSON.parse(res.stdout).forEach(([want, err, line], i) => {
    const c = list[i], r = run(c.src, { host: {}, inputs: c.inputs });
    const got = r.error ? r.error.split(":")[0] : "", at = r.error ? r.errorInfo.lineNo : 0;
    if (r.output !== want || got !== err || at !== line) fail.push(`khác python ${c.where}: [${got} d${at}/${err} d${line}] ${JSON.stringify([r.output, want])}`);
  });
  return list.length;
}

(async () => {
  const fail = [], errs = [], out = {};
  out.python = await python(fail);
  if (process.argv[2] === "py") return console.log(JSON.stringify({ ...out, fail: fail.slice(0, 12) }));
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
    const press = async (pg, k) => { await pg.focus(`[data-k="${k}"]`); await pg.keyboard.press("Enter"); };
    /* bàn phím: mũi tên đổi chip, không lật cảnh; Enter trên chip, trên vật, trên nút chạy */
    let pg = await open("b29", 4);
    await pg.focus('[data-k="ctl-r"]');
    for (let k = 0; k < 3; k++) await pg.keyboard.press("ArrowUp");
    await sleep(500); await press(pg, "run"); await sleep(6000);
    out.kbd = [await pg.evaluate(() => window.__luot.floor), await cap(pg)];
    if (out.kbd[0] !== 5 || !out.kbd[1].startsWith("range(1, 4)")) fail.push("bàn phím b29: " + out.kbd);
    await pg.close();
    pg = await open("b30", 1);
    await press(pg, "t4"); await sleep(3500);
    out.kbd30 = await cap(pg);
    if (!out.kbd30.startsWith("Đèn đỏ")) fail.push("bàn phím b30: " + out.kbd30);
    await pg.close();
    pg = await open("b30", 3, { motion: true });
    await press(pg, "run"); await sleep(3000);
    out.reduce = await cap(pg);
    if (!out.reduce.startsWith("Vẫn đỏ")) fail.push("giảm chuyển động: " + out.reduce);
    await pg.close();
    /* lật cảnh giữa lúc đang chạy thì dừng hẳn */
    pg = await open("b30", 5);
    await pg.evaluate(() => document.querySelector('[data-k="run"]').click()); await sleep(900);
    await pg.evaluate(() => window.__luot.pager.go(6)); await sleep(2500);
    out.left = await cap(pg);
    if (!out.left.startsWith("Bọ trốn")) fail.push("vòng cũ còn chạy: " + out.left);
    await pg.close();
    out.fps = {};
    for (const [bai, i, k] of [["b29", 0, "xe-c"], ["b29", 3, "lo-zero"], ["b30", 1, "t4"], ["b30", 5, "run"]]) {
      pg = await open(bai, i, { slow: true });
      await pg.evaluate((k) => document.querySelector(`[data-k="${k}"]`).click(), k);
      await sleep(5000);
      const s = await pg.evaluate(() => window.__luot.stats);
      out.fps[`${bai}-${i + 1}`] = `${s.fps}fps ${s.calls}lệnh tải ${os.loadavg()[0].toFixed(1)}`;
      await pg.close();
    }
  } finally { await b.close(); }
  console.log(JSON.stringify({ ...out, fail: fail.slice(0, 12), errs: errs.slice(0, 6) }));
})();
