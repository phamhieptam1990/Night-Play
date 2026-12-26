// Phần chung của extra-b06/b01: mở trạm, bàn phím, đề trong sổ, tiếng, giảm chuyển động, fps (CPU chậm 4×).
const p = require("puppeteer-core"), { execFileSync } = require("child_process");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const py = (code) => execFileSync("python3", ["-c", code], { encoding: "utf8" }).trim();

async function run(bai, body) {
  const fail = [], errs = [], out = {};
  let count = 0;
  const same = (what, got, want) => { count++; if (String(got) !== String(want)) fail.push(`${what}: ${got} != ${want}`); };
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new",
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const open = async (i, { motion, slow, vp } = {}) => {
    const pg = await b.newPage();
    await pg.setViewport(vp || { width: 390, height: 844, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
    pg.on("pageerror", (e) => errs.push(e.message));
    if (motion) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    if (slow) await (await pg.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await pg.evaluateOnNewDocument((k, s) => { localStorage.clear(); localStorage.setItem(k, s); }, "th-luot-" + bai, JSON.stringify({ i, seen: i, p: {}, done: {} }));
    await pg.goto(`http://127.0.0.1:8124/tinhoc/luot/${bai}/`, { waitUntil: "networkidle0" });
    await sleep(1500);
    return pg;
  };
  const st = (pg) => pg.evaluate(() => window.__luot.st.state);
  const key = async (pg, k, name, ms = 300) => { await pg.focus(`[data-k="${k}"]`); await pg.keyboard.press(name); await sleep(ms); };
  const api = { b, open, st, key, same, fail, errs, out, sleep, py, desk: { width: 1280, height: 720, deviceScaleFactor: 1 } };

  api.quiz = async (list) => {
    const pg = await open(0, { vp: api.desk });
    out.quiz = [];
    for (const [n, a] of list) {
      await pg.evaluate((n) => window.__luot.book.open(n), n); await sleep(900);
      await pg.click(`[data-k="so-ans${a}"]`); await sleep(4200);
      const t = await pg.evaluate(() => document.querySelector(".so-after").textContent);
      if (!t.startsWith("Em đoán trúng")) fail.push(`đề ${n}: ${t}`);
      out.quiz.push(t.slice(0, 40));
    }
    await pg.close();
  };
  /* tiếng: chưa chạm thì im, chạm mới chạy, nút loa tắt, ẩn trang thì ngừng */
  api.audio = async (i, act, wantName) => {
    const pg = await open(i, { vp: api.desk });
    const au = () => pg.evaluate(() => window.__luot.audio());
    const snd = { before: (await au()).state };
    await pg.mouse.click(640, 100); await sleep(500);
    snd.after = (await au()).state;
    await act(pg);
    snd.names = [...new Set((await au()).log)].join(" ");
    await pg.click("#snd"); await sleep(600);
    snd.muted = [(await au()).state, (await au()).muted];
    await pg.click("#snd"); await sleep(600);
    snd.on = (await au()).state;
    await pg.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
    await sleep(600);
    snd.hidden = (await au()).state;
    const ok = snd.before === "none" && snd.after === "running" && snd.muted[0] === "suspended" && snd.on === "running" && snd.hidden === "suspended";
    if (!ok || !wantName.test(snd.names)) fail.push("tiếng " + JSON.stringify(snd));
    out.audio = snd;
    await pg.close();
  };
  api.fps = async (busy) => {
    out.fps = {};
    for (let i = 0; i < busy.length; i++) {
      const pg = await open(i, { slow: true });
      await pg.evaluate(busy[i]);
      await sleep(5000);
      const s = await pg.evaluate(() => window.__luot.stats);
      out.fps[i + 1] = `${s.fps}fps ${s.calls}lệnh dpr${s.dpr}`;
      if (s.fps < 50) fail.push(`trạm ${i + 1} ${s.fps}fps`);
      await pg.close();
    }
  };
  api.reduce = async (i, act, check) => {
    const pg = await open(i, { motion: true });
    await pg.evaluate(act); await sleep(1500);
    out.reduce = await pg.evaluate(() => [window.__luot.stage.reduce, window.__luot.st.state]);
    if (!out.reduce[0] || !check(out.reduce[1])) fail.push("giảm chuyển động " + JSON.stringify(out.reduce));
    await pg.close();
  };
  try { await body(api); } catch (e) { fail.push("robot: " + e.message); } finally { await b.close(); }
  out.checks = count;
  console.log(JSON.stringify({ fail, ...out, errs: errs.slice(0, 6) }));
}
module.exports = { run };
