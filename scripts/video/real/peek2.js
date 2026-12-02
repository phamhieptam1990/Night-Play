/* Chụp thử màn thật CÓ dữ liệu giả: node peek2.js <ảnh.png> <url> [js] [cuộn px] */
const puppeteer = require("puppeteer-core"), { serve } = require("./host"), seed = require("./seed");
(async () => {
  const [out, url, js, scroll] = process.argv.slice(2);
  const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--mute-audio"] });
  const p = await b.newPage(); await p.setViewport({ width: 390, height: 802, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); await serve(p);
  const m = seed(3); await p.evaluateOnNewDocument((m) => { try { for (const k in m) localStorage.setItem(k, m[k]); localStorage.setItem("learn:subj", "toan"); sessionStorage.setItem("learn:pg", String(Date.now())); } catch (e) {} }, m);
  p.on("pageerror", (e) => console.log("lỗi:", e.message.slice(0, 90)));
  await p.goto("http://localhost" + url, { waitUntil: "load" }); await new Promise((r) => setTimeout(r, 2800));
  if (js) { await p.evaluate(js); await new Promise((r) => setTimeout(r, 1200)); }
  if (scroll) { await p.evaluate((y) => window.scrollTo(0, +y), scroll); await new Promise((r) => setTimeout(r, 600)); }
  await p.screenshot({ path: out }); await b.close();
})();
