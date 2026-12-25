// Phần chung của extra-b31/b32: đối chiếu python3 thật và mở trang bằng Chrome.
const { spawnSync } = require("child_process"), path = require("path");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROOT = path.resolve(__dirname, "../../../landing/tinhoc/luot");
const combos = (o) => Object.entries(o).reduce((all, [k, list]) => all.flatMap((c) => list.map((v) => ({ ...c, [k]: v }))), [{}]);
const fill = (lines, v) => lines.map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)) : l.text(v))).join("\n");

/* list: [tên, mã, { inputs?, loop? }]. Trang chỉ ghi lời nhắc của input() (như khi nạp stdin), python giả cũng vậy.
   loop: đoạn có thể chạy mãi: python cắt sau 2000 lượt dòng, hai bên cùng phải báo quá giới hạn. */
async function python(list, fail) {
  const { run } = await import(ROOT + "/core/py.js");
  const py = `import json,sys,io,contextlib
class Loop(BaseException): pass
out=[]
for src,opt in json.load(sys.stdin):
    buf=io.StringIO(); err=""; q=list(opt.get("inputs",[])); n=[0]
    def inp(prompt=""):
        print(prompt,end="")
        if not q: raise EOFError
        return q.pop(0)
    def watch(f,e,a):
        if f.f_code.co_filename!="m": return None
        if e=="line":
            n[0]+=1
            if n[0]>2000: raise Loop
        return watch
    try:
        with contextlib.redirect_stdout(buf):
            code=compile(src,"m","exec")
            sys.settrace(watch)
            try: exec(code,{"input":inp})
            finally: sys.settrace(None)
    except BaseException as e:
        err=type(e).__name__
    out.append([buf.getvalue(),err])
json.dump(out,sys.stdout)`;
  const res = spawnSync("python3", ["-I", "-c", py], { input: JSON.stringify(list.map((c) => [c[1], c[2] || {}])), maxBuffer: 1 << 27 });
  if (res.status !== 0) return fail.push("python3: " + res.stderr.toString().slice(-300)), 0;
  JSON.parse(res.stdout).forEach(([want, err], i) => {
    const [where, src, opt = {}] = list[i], r = run(src, { host: {}, inputs: opt.inputs || [], ...(opt.loop && { maxSteps: 120 }) });
    const got = r.error ? r.error.split(":")[0] : "";
    if (got === "GioiHan" && err === "Loop") return;
    if (r.output !== want || got !== err) fail.push(`khác python ${where}: ${JSON.stringify(r.output).slice(0, 60)}/${got} ≠ ${JSON.stringify(want).slice(0, 60)}/${err}`);
  });
  return list.length;
}

async function browse({ bai, fail, errs }, steps) {
  const p = require("puppeteer-core");
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    const open = async (i, { motion, slow } = {}) => {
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
    await steps({ open, cap, sleep });
  } catch (e) { fail.push("robot: " + e.message); } finally { await b.close(); }
}
module.exports = { combos, fill, python, browse };
