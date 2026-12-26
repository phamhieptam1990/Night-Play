// Phần chung của walk-b12/b33 (xưởng đồ hoạ): chạm/kéo thật, kiểm bố cục sau mỗi thao tác. node walk-bNN.js <w> <h> <fs> <tag>; THEME=light|dark.
const p = require("puppeteer-core");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function layout() {
  const out = [], W = innerWidth, H = innerHeight;
  const list = [...document.querySelectorAll("#cap, #bar .note, #bar button, #nav button, #snd, #book, #world button, #world p, #world h2")]
    .filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden");
  const rs = list.map((e) => e.getBoundingClientRect()), name = (e) => e.dataset.k || e.id || e.className;
  list.forEach((e, i) => {
    const r = rs[i];
    if (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1) out.push("ngoài màn " + name(e));
    if (e.tagName === "BUTTON" && !e.classList.contains("sk") && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 2)) out.push("chữ tràn " + name(e));
    /* tay nắm của bàn vẽ được nằm đè lên tờ, không tính đè nhau */
    if (e.classList.contains("grip")) return;
    for (let j = i + 1; j < list.length; j++) {
      const o = rs[j];
      if (!list[j].classList.contains("grip") && !e.contains(list[j]) && !list[j].contains(e)
        && Math.min(r.right, o.right) - Math.max(r.left, o.left) > 2 && Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top) > 2)
        out.push(`đè ${name(e)} / ${name(list[j])}`);
    }
  });
  /* tờ vẽ và tranh phải đủ to và nằm trong khung của cảnh */
  const world = document.querySelector("#world")?.getBoundingClientRect();
  for (const e of document.querySelectorAll("#world .paper, #world .guest, #world .three, #world .rolecard, #world .shelf5, #world .tray")) {
    const r = e.getBoundingClientRect();
    if (e.matches(".paper") && Math.min(r.width, r.height) < 90) out.push(`tờ nhỏ ${r.width | 0}x${r.height | 0}`);
    if (r.top < world.top - 2 || r.bottom > world.bottom + 2 || r.left < -1 || r.right > W + 1) out.push("tràn khung " + (e.className || e.tagName) + ` ${r.top | 0}<${world.top | 0} ${r.bottom | 0}>${world.bottom | 0}`);
  }
  if (document.documentElement.scrollWidth > W + 1) out.push("tràn ngang");
  return out;
}

async function run(bai, body) {
  const [w, h, fs, tag] = process.argv.slice(2), touch = +w < 1000 || /^ip/.test(tag);
  const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + `/${bai}/`;
  require("fs").mkdirSync(DIR, { recursive: true });
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new",
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const errs = [], fail = [];
  let taps = 0;
  try {
    const pg = await b.newPage();
    await pg.setViewport({ width: +w, height: +h, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch });
    if (process.env.THEME) await pg.emulateMediaFeatures([{ name: "prefers-color-scheme", value: process.env.THEME }]);
    pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
    pg.on("pageerror", (e) => errs.push(e.message));
    pg.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
    await pg.evaluateOnNewDocument((fs) => { if (!sessionStorage.getItem("k")) { localStorage.clear(); sessionStorage.setItem("k", "1"); } localStorage.setItem("ng-rp-fs", fs); }, fs);
    await pg.goto(`http://127.0.0.1:8124/tinhoc/luot/${bai}/`, { waitUntil: "networkidle0" });
    await sleep(900);
    const get = (f, ...a) => pg.evaluate(f, ...a);
    const floor = () => get(() => window.__luot.floor);
    const state = () => get(() => window.__luot.save.s);
    const cap = () => get(() => document.querySelector("#cap").textContent);
    const shot = async (n) => { await sleep(350); await pg.screenshot({ path: `${DIR}${tag}-${n}.png` }); };
    const check = async (where) => { (await get(layout)).forEach((x) => fail.push(`${where}: ${x}`)); };
    async function tap(k, ms = 420) {
      const r = await get((k) => {
        const e = [...document.querySelectorAll(`[data-k="${k}"]`)].find((x) => x.getClientRects().length);
        if (!e) return null;
        const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
        return { x, y, w: r.width, h: r.height, cover: top === e || e.contains(top) ? "" : top?.outerHTML.slice(0, 80) };
      }, k);
      if (!r) return fail.push(`cảnh ${(await floor()) + 1}: thiếu ${k}`);
      if (r.cover) fail.push(`cảnh ${(await floor()) + 1}: bị đè ${k} bởi ${r.cover}`);
      if (Math.min(r.w, r.h) < 43.5) fail.push(`nhỏ ${k} ${r.w | 0}x${r.h | 0}`);
      if (touch) await pg.touchscreen.tap(r.x, r.y); else await pg.mouse.click(r.x, r.y);
      taps++;
      await sleep(ms);
      await check(`cảnh ${(await floor()) + 1} sau ${k}`);
    }
    async function drag(from, to, ms = 300) {
      const steps = 8, at = (i) => [from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps];
      if (touch) await pg.touchscreen.touchStart(...from); else { await pg.mouse.move(...from); await pg.mouse.down(); }
      for (let i = 1; i <= steps; i++) { if (touch) await pg.touchscreen.touchMove(...at(i)); else await pg.mouse.move(...at(i)); await sleep(16); }
      if (touch) await pg.touchscreen.touchEnd(); else await pg.mouse.up();
      taps++;
      await sleep(ms);
    }
    /* điểm (x, y) của tờ vẽ -> toạ độ màn */
    const doc = (x, y, sel = "#world .board .paper > .art") => get((x, y, sel) => {
      const s = document.querySelector(sel), r = s.getBoundingClientRect(), v = s.viewBox.baseVal;
      return [r.x + ((x - v.x) / v.width) * r.width, r.y + ((y - v.y) / v.height) * r.height];
    }, x, y, sel);
    const tapAt = async (pt, ms = 400) => { if (touch) await pg.touchscreen.tap(...pt); else await pg.mouse.click(...pt); taps++; await sleep(ms); };
    const mid = (k) => get((k) => { const r = document.querySelector(`[data-k="${k}"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, k);
    const want = (ok, msg) => ok || fail.push(msg);
    const next = async () => { const before = await floor(); await tap("next", 700); want((await floor()) === before + 1, "không sang cảnh " + (before + 2)); await check(`cảnh ${before + 2} mở`); };
    await body({ pg, sleep, tap, tapAt, drag, doc, mid, shot, check, want, cap, floor, state, get, next, fail });
  } catch (e) { fail.push("robot: " + e.message); } finally { await b.close(); }
  console.log(JSON.stringify({ tag, fail: [...new Set(fail)].slice(0, 25), taps, errs: errs.slice(0, 6) }));
}
module.exports = { run, sleep };
