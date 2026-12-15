/* KIỂM CANH GIỮA DỌC thẻ từ ở Từ điển (mobile): thẻ thấp ⇒ hở trên/dưới chênh ≤10px; thẻ cao ⇒ sát trên (cuộn được).
   Vùng = dưới phần nằm trong luồng (tab Danh sách/Chỉ từ, nhãn "Theo nghĩa") tới trên hàng nút 🔊♡⋯ (hoặc trên ô tìm khi bàn phím mở).
   Chạy: NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-card-center.js [http://localhost:3013]
   Ca: gà (nhiều kết quả có tab) + homely, URL ?q= / gõ ô tìm + Enter / ô tìm đang focus (m-dk-kb) / bàn phím giả lập thu 300px; 375×667 + 375×553; sáng+tối; chữ 100%. */
const puppeteer = require("puppeteer-core");
const BASE = (process.argv.find((a) => /^https?:/.test(a)) || "http://localhost:3013").replace(/\/$/, "");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MEASURE = () => {
  const vis = (e) => e && e.getBoundingClientRect().width > 0;
  const card = [...document.querySelectorAll(".vc")].filter(vis)[0], body = document.querySelector(".m-fs-body"), dk = document.querySelector(".m-dk");
  if (!card || !body || !dk) return null;
  const view = document.querySelector(".m-dict-view"), cr = card.getBoundingClientRect(), bs = getComputedStyle(body);
  let top = body.getBoundingClientRect().top + parseFloat(bs.paddingTop);
  [...view.children].forEach((c) => { if (c.contains(card) || getComputedStyle(c).position === "absolute" || getComputedStyle(c).position === "fixed") return;
    const r = c.getBoundingClientRect(); if (r.height > 0 && r.bottom <= cr.top + 1) top = Math.max(top, r.bottom); });
  const acts = dk.querySelector(".m-dk-acts"), a = acts && getComputedStyle(acts).display !== "none" ? acts.getBoundingClientRect().top : Infinity;
  const bot = Math.min(a, dk.getBoundingClientRect().top, innerHeight);
  return { gt: Math.round(cr.top - top), gb: Math.round(bot - cr.bottom), h: Math.round(cr.height), reg: Math.round(bot - top), kb: document.documentElement.classList.contains("m-dk-kb") };
};
(async () => {
  const bad = [];
  let n = 0;
  for (const h of [667, 553]) for (const th of process.env.Q ? ["light"] : ["light", "dark"]) for (const q of ["homely", "gà"]) for (const mode of ["url", "type", "focus", "kb"]) {
    let m, ctx = `${q} ${mode} ${375}x${h} ${th}`;
    for (let k = 0; k < 3 && !m; k++) {   /* sw.js có thể tải lại trang giữa chừng → thử lại */
      const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox"] }), pg = await b.newPage();   /* mỗi ca một Chrome: tránh treo khi chạy chung */
      try { await Promise.race([(async () => {
        await pg.setViewport({ width: 375, height: h, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
        await pg.evaluateOnNewDocument((t) => { try { localStorage.setItem("theme", t); localStorage.setItem("ng-rp-fs", "1"); } catch (e) {} }, th);
        await pg.goto(BASE + "/ngoaingu/tu-vung/" + (mode === "url" ? "?q=" + encodeURIComponent(q) : ""), { waitUntil: "domcontentloaded" });
        await sleep(3000);
        if (mode !== "url") { await (await pg.waitForSelector(".m-dk input")).tap(); await pg.keyboard.type(q, { delay: 20 }); await pg.keyboard.press("Enter"); await sleep(2500); }
        if (mode === "focus" || mode === "kb") { await (await pg.waitForSelector(".m-dk input")).tap(); await sleep(700); }
        if (mode === "kb") { await pg.evaluate(() => document.documentElement.style.setProperty("--dk-vvh", innerHeight - 300 + "px")); await sleep(600); }
        m = await pg.evaluate(MEASURE);
      })(), new Promise((_, rej) => setTimeout(() => rej(new Error("quá 50s")), 50000))]);
      } catch (e) { m = null; }
      await Promise.race([b.close(), sleep(5000)]);
      if (m) break;
    }
    n++; if (process.env.V) console.log(ctx, JSON.stringify(m));
    if (!m) bad.push(ctx + ": không đo được");
    else if (m.h + 8 < m.reg ? Math.abs(m.gt - m.gb) > 10 : m.gt > 30) bad.push(`${ctx}: hở trên ${m.gt} / dưới ${m.gb} (thẻ ${m.h}, vùng ${m.reg})`);
  }
  bad.forEach((x) => console.log("✗ " + x));
  console.log(bad.length ? "✗ " + bad.length + "/" + n + " ca lỗi" : "✓ canh giữa đạt (" + n + " ca)");
  process.exit(bad.length ? 1 : 0);
})();
