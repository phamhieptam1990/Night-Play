/* Đồ dùng của robot lớp 1: mở Chrome, chạm/kéo thật, đo vùng chạm, chữ, cuộn. */
const p = require("puppeteer-core");
const fs = require("fs"), os = require("os"), path = require("path");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BASE = process.env.BASE || "http://127.0.0.1:8124";

const launch = () => p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal",
  "--enable-gpu", "--ignore-gpu-blocklist", "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "--disable-backgrounding-occluded-windows"] });

/* mỗi ca một ngữ cảnh riêng (localStorage riêng) trong cùng một Chrome */
async function open(browser, { w, h, fontSize, theme, dir, storage = {} }) {
  fs.mkdirSync(dir, { recursive: true });
  const context = await browser.createBrowserContext();
  const page = await context.newPage(), errs = [], fail = [];
  const touch = w < 1100;
  const size = (w, h) => page.setViewport({ width: w, height: h, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch });
  await size(w, h);
  /* /api/t là thống kê của site, máy chủ thử không nhận POST */
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && !m.text().includes("status of 501") && errs.push(m.text()));
  page.on("pageerror", (e) => errs.push(e.message));
  page.on("response", (r) => r.status() >= 400 && !r.url().endsWith("/api/t") && errs.push(r.status() + " " + r.url()));
  await page.evaluateOnNewDocument((fsz, theme, storage) => {
    if (!sessionStorage.getItem("k")) { localStorage.clear(); sessionStorage.setItem("k", "1"); for (const k in storage) localStorage.setItem(k, storage[k]); }
    localStorage.setItem("ng-rp-fs", fsz);
    localStorage.setItem("theme", theme);
  }, fontSize, theme, storage);

  /* đợi trang rảnh: không còn chuyển động hay hẹn giờ của cảnh (window.__be.busy) */
  async function settle(min = 150, max = 12000) {
    await sleep(min);
    const t0 = Date.now();
    let calm = 0;
    while (calm < 2 && Date.now() - t0 < max) {
      calm = (await page.evaluate(() => window.__be?.busy?.() || 0)) ? 0 : calm + 1;
      await sleep(90);
    }
  }
  const rect = (key) => page.evaluate((k) => {
    const e = [...document.querySelectorAll(`[data-k="${k}"]`)].find((x) => x.getClientRects().length);
    if (!e) return null;
    const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
    return { x, y, w: r.width, h: r.height, out: x < 8 || y < 8 || x > innerWidth - 8 || y > innerHeight - 8, cover: top === e || e.contains(top) ? "" : top?.outerHTML.slice(0, 80) };
  }, key);
  async function need(key, ms = 9000) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { const r = await rect(key); if (r) return r; await sleep(150); }
    fail.push("thiếu " + key);
    return null;
  }
  function check(r, key) {
    if (r.out) fail.push(`ngoài màn ${key} ${r.x | 0},${r.y | 0}`);
    if (r.cover && key !== "bang") fail.push(`bị đè ${key} bởi ${r.cover}`);
    if (Math.min(r.w, r.h) < 63.5) fail.push(`nhỏ ${key} ${r.w | 0}x${r.h | 0}`);
  }
  async function tap(key, ms = 250) {
    await settle(60);
    const r = await need(key);
    if (!r) return;
    check(r, key);
    if (touch) await page.touchscreen.tap(r.x, r.y); else await page.mouse.click(r.x, r.y);
    await sleep(ms);
  }
  /* kéo qua một chuỗi điểm */
  async function trace(pts) {
    const [a, ...rest] = pts;
    if (touch) await page.touchscreen.touchStart(a.x, a.y); else { await page.mouse.move(a.x, a.y); await page.mouse.down(); }
    for (const q of rest) {
      if (touch) await page.touchscreen.touchMove(q.x, q.y); else await page.mouse.move(q.x, q.y);
      await sleep(20);
    }
    if (touch) await page.touchscreen.touchEnd(); else await page.mouse.up();
    await sleep(200);
  }
  const stroke = (a, b) => trace(Array.from({ length: 9 }, (_, i) => ({ x: a.x + ((b.x - a.x) * i) / 8, y: a.y + ((b.y - a.y) * i) / 8 })));
  /* bước: ["tap",k] ["tt",a,b] chạm-rồi-chạm ["drag",a,b] ["move",k,dx,dy] ["theo",k,từ,đến] kéo dọc __be.probe() ["wait"] đợi rảnh ["cho",ms] đợi thật */
  async function step([kind, a, b, c, ...more]) {
    if (kind === "wait") return settle(200);
    if (kind === "cho") return sleep(a);
    if (kind === "tap") return tap(a);
    if (kind === "tt") { await tap(a, 350); return tap(b); }
    if (kind === "toi") return aim();
    if (kind === "bam") {
      if (touch) return tap("chuot", 300);
      await settle(60);
      const [x, y] = await page.evaluate(() => window.__be.probe().cur);
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.up();
      return sleep(300);
    }
    if (kind === "lan") {
      await settle(60);
      if (!touch) { await page.mouse.wheel({ deltaY: a * 500 }); return sleep(150); }
      const r = await need("chuot");
      return r && stroke(r, { x: r.x, y: r.y + a * 150 });
    }
    if (kind === "day") return push(a, b);
    if (kind === "net" || kind === "cham") {
      await settle(60);
      const [[x0, y0], [x1, y1]] = await page.evaluate(() => window.__be.probe());
      const at = (u, v) => ({ x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * v });
      if (kind === "net") return stroke(at(a, b), at(c, more[0]));
      const p = at(a, b);
      if (touch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y);
      return sleep(350);
    }
    if (kind === "go") { await settle(60); await page.keyboard.press(a); return sleep(250); }
    await settle(60);
    const from = await need(a);
    if (!from) return;
    check(from, a);
    if (kind === "move") return stroke(from, { x: from.x + b, y: from.y + (c || 0) });
    if (kind === "theo") {
      const pts = await page.evaluate(() => window.__be.probe().map(([x, y]) => ({ x, y })));
      const part = pts.slice(Math.round(b * (pts.length - 1)), Math.round(c * (pts.length - 1)) + 1);
      return trace([from, ...part.filter((_, i) => i % 3 === 0 || i === part.length - 1)]);
    }
    const to = await need(b);
    if (to) await stroke(from, to);
  }
  /* bài chuột: đẩy chuột một đoạn (ngón tay trên chuột 3D, hoặc con trỏ thật) */
  async function push(dx, dy) {
    await settle(60);
    if (touch) {
      const r = await need("chuot");
      return r && stroke(r, { x: r.x + dx, y: r.y + dy });
    }
    const [x, y] = await page.evaluate(() => window.__be.probe().cur);
    await page.mouse.move(x, y);
    await page.mouse.move(x + dx, y + dy, { steps: 12 });
    await sleep(150);
  }
  /* đưa mũi tên tới đích đầu tiên của cảnh */
  async function aim() {
    await settle(60);
    const goal = await page.evaluate(() => window.__be.probe().aim[0]);
    if (!goal) return; /* đích đã xong (đi ngang qua) */
    for (let i = 0; i < 12; i++) {
      const p = await page.evaluate(() => window.__be.probe());
      const dx = goal[0] - p.cur[0], dy = goal[1] - p.cur[1];
      if (Math.hypot(dx, dy) < 6) return;
      if (!touch) {
        await page.mouse.move(p.cur[0], p.cur[1]);
        await page.mouse.move(goal[0], goal[1], { steps: 14 });
        await sleep(150);
        continue;
      }
      const k = Math.min(1, 110 / Math.hypot(dx, dy)) / p.gain;
      /* ngón tay nhúc nhích dưới 10px bị coi là chạm: lùi trước rồi tới */
      const r = await need("chuot");
      if (!r) return;
      const d = Math.hypot(dx * k, dy * k);
      if (d < 16) await trace([r, { x: r.x - 20, y: r.y }, { x: r.x + dx * k, y: r.y + dy * k }]);
      else await stroke(r, { x: r.x + dx * k, y: r.y + dy * k });
    }
  }
  /* mọi vật chạm và nút đang hiện: ≥64px, trong màn, không bị đè; không cuộn; chữ dẫn không bị cắt */
  async function audit(where) {
    const bad = await page.evaluate(() => {
      const out = [], see = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden";
      for (const e of document.querySelectorAll("#hots .hot, .tb, .start")) {
        if (!see(e)) continue;
        const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, k = e.dataset.k || e.id;
        if (e.closest(".sheet")) continue;
        if (Math.min(r.width, r.height) < 63.5) out.push(`nhỏ ${k} ${r.width | 0}x${r.height | 0}`);
        if (x < 8 || y < 8 || x > innerWidth - 8 || y > innerHeight - 8) out.push(`ngoài màn ${k} ${x | 0},${y | 0}`);
        else { const top = document.elementFromPoint(x, y); if (!(top === e || e.contains(top)) && k !== "bang") out.push(`bị đè ${k} bởi ${(top.dataset && top.dataset.k) || top.id || top.tagName}`); }
        const bit = window.__be?.bitSpot?.();
        if (bit && e.classList.contains("hot") && ((x - bit.x) / (bit.s * 0.36)) ** 2 + ((y - bit.y + bit.s / 2) / (bit.s * 0.46)) ** 2 < 1) out.push(`Bit che ${k}`);
      }
      /* hình thật của hai vật chạm được không che nhau (nút trong suốt tự tách nên đo nút không thấy được) */
      const shapes = window.__be?.touch?.shapes?.() || [];
      for (let i = 0; i < shapes.length; i++) for (let j = i + 1; j < shapes.length; j++) {
        const [a, b] = [shapes[i].box, shapes[j].box];
        const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
        const small = Math.min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1]));
        if (w > 6 && h > 6 && w * h > small * 0.18) out.push(`che nhau ${shapes[i].key} / ${shapes[j].key} ${Math.round((100 * w * h) / small)}%`);
      }
      /* sàn ở y = -0.75: không vật chạm nào được thấp hơn (lệch cho phép 5 mm) */
      for (const l of window.__be?.touch?.lows?.() || []) if (l.y < -0.755) out.push(`sàn cắt ${l.key} ${Math.round((-0.75 - l.y) * 100)}cm`);
      const d = document.documentElement;
      if (d.scrollWidth > innerWidth + 1 || d.scrollHeight > innerHeight + 1) out.push(`cuộn ${d.scrollWidth}x${d.scrollHeight}`);
      const c = document.querySelector("#cap");
      if (c && c.textContent) {
        const r = c.getBoundingClientRect();
        if (r.left < 0 || r.right > innerWidth + 1 || c.scrollWidth > c.clientWidth + 1) out.push("chữ dẫn bị cắt");
        for (const b of document.querySelectorAll(".tb")) {
          if (!see(b)) continue;
          const q = b.getBoundingClientRect();
          if (Math.min(q.right, r.right) - Math.max(q.left, r.left) > 4 && Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 4) out.push("chữ dẫn đè nút " + b.id);
        }
        if (c.textContent.trim().split(/\s+/).length > 7) out.push("chữ dẫn dài: " + c.textContent);
      }
      return out;
    });
    bad.forEach((m) => fail.push(where + ": " + m));
  }
  const shot = (name) => page.screenshot({ path: path.join(dir, name + ".png") });
  return { context, page, errs, fail, tap, step, need, audit, shot, sleep, settle, size, touch };
}
const outDir = (name) => path.join(process.env.OUT || path.join(os.tmpdir(), "lop1"), name);
module.exports = { launch, open, sleep, BASE, outDir };
