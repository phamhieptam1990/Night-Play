/* Dò câu thiếu mp3 ở GAME + BÀI KIỂM TRA bằng "khỉ bấm bừa": mở trang, qua màn bật loa, bấm ngẫu nhiên các nút/ô nhìn thấy ~N lần, gom window.__vmiss (learn/voice.js).
   Chạy: NODE_PATH=<puppeteer-core> node scripts/learn/voice-miss-monkey.js [dist] > thieu.txt  (node 22; build trước). Kết quả "lang|câu <tab> url". */
"use strict";
const p = require("puppeteer-core"), http = require("http"), fs = require("fs"), path = require("path");
const root = path.resolve(process.argv[2] || "dist"), T = { svg: "image/svg+xml", js: "text/javascript", css: "text/css", html: "text/html", json: "application/json" };
const jobs = []; for (let g = 1; g <= 5; g++) { for (const pg of ["khu-cho", "vuon-thu", "quan-kem"]) jobs.push(`/learn/${pg}/index.html?grade=${g}`); for (const s of ["toan", "tviet", "tanh"]) for (const l of ["vi", "en"]) jobs.push(`/learn/index.html?grade=${g}&subj=${s}&lang=${l}`); }
const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f += "/index.html"; if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(""); } const e = f.split(".").pop(); if (T[e]) r.setHeader("content-type", T[e]); r.end(fs.readFileSync(f)); });
srv.listen(0, async () => {
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" }), miss = {};
  const worker = async () => { const pg = await b.newPage(); await pg.setViewport({ width: 390, height: 800 }); await pg.setRequestInterception(true); pg.on("request", r => /voice\.nightplay\.vn.*\.mp3/.test(r.url()) ? r.abort() : r.continue());
    while (jobs.length) { const u = jobs.shift(); try { await pg.goto("http://localhost:" + srv.address().port + u, { waitUntil: "domcontentloaded", timeout: 30000 });
      await new Promise(r => setTimeout(r, 1500)); await pg.evaluate(() => { const g = document.querySelector(".psg-b,#sgOn,.sgb"); g && (g.disabled = false, g.click()); });
      for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 450)); await pg.evaluate(() => { const els = [...document.querySelectorAll("button,[role=button],.opt,.card,.tile,li,.choice")].filter(e => { const r = e.getBoundingClientRect(); return r.width > 20 && r.height > 20 && r.top >= 0 && r.bottom <= innerHeight && !e.disabled && !/back|psg-x|sgx/.test(e.className + e.id); }); const e = els[Math.floor(Math.random() * els.length)]; e && e.click(); }); }
      for (const m of await pg.evaluate(() => window.__vmiss || [])) (miss[m] = miss[m] || []).push(u); } catch (e) { console.error("lỗi", u, e.message.slice(0, 60)); } } };
  await Promise.all([worker(), worker(), worker()]);
  for (const [k, v] of Object.entries(miss)) console.log(k + "\t" + v[0]); console.error("xong:", Object.keys(miss).length, "câu thiếu"); await b.close(); srv.close();
});
