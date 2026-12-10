/* Dò câu còn phải đọc bằng GIỌNG MÁY (thiếu mp3) ở cảnh truyện: mở từng chuyện (learn + test, vi + en), bấm "đi tiếp" vài lần, gom window.__vmiss (learn/voice.js).
   Chạy: NODE_PATH=<puppeteer-core> node scripts/learn/voice-miss-crawl.js [dist|.] > thieu.txt   (cần node 22 cho puppeteer-core; chạy build trước nếu dò dist) */
"use strict";
const p = require("puppeteer-core"), http = require("http"), fs = require("fs"), path = require("path");
const root = path.resolve(process.argv[2] || "dist"), T = { svg: "image/svg+xml", js: "text/javascript", css: "text/css", html: "text/html", json: "application/json" };
const ids = []; const dir = path.join(__dirname, "../../learn/story/data");
for (const f of fs.readdirSync(dir).filter(x => /-g\d\.js$/.test(x))) for (const m of fs.readFileSync(path.join(dir, f), "utf8").matchAll(/^window\.LearnStories\["([^"]+)"\]/gm)) ids.push([f.split("-")[0], f.match(/g(\d)/)[1], m[1]]);
const jobs = []; for (const [s, g, id] of ids) for (const step of ["learn", "test"]) for (const lang of ["vi", "en"]) jobs.push(`/learn/story/scene.html?grade=${g}&subj=${s}&topic=${id}&step=${step}&lang=${lang}`);
const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f += "/index.html"; if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(""); } const e = f.split(".").pop(); if (T[e]) r.setHeader("content-type", T[e]); r.end(fs.readFileSync(f)); });
srv.listen(0, async () => {
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" }), miss = {};
  const worker = async () => { const pg = await b.newPage(); await pg.setRequestInterception(true); pg.on("request", r => /voice\.nightplay\.vn.*\.mp3/.test(r.url()) ? r.abort() : r.continue());
    await pg.evaluateOnNewDocument(() => { window.__storySpk = true; localStorage.setItem("learn:auto", "1"); });
    while (jobs.length) { const u = jobs.shift(); try { await pg.goto("http://localhost:" + srv.address().port + u, { waitUntil: "domcontentloaded", timeout: 30000 });
      for (let i = 0; i < 14; i++) { await new Promise(r => setTimeout(r, 700)); await pg.evaluate(() => { const n = document.getElementById("nxt"); if (n && !n.hidden) n.click(); }); }
      for (const m of await pg.evaluate(() => window.__vmiss || [])) (miss[m] = miss[m] || []).push(u); } catch (e) { console.error("lỗi", u, e.message); } } };
  await Promise.all([worker(), worker(), worker()]);
  for (const [k, v] of Object.entries(miss)) console.log(k + "\t" + v[0]);
  console.error("xong:", Object.keys(miss).length, "câu thiếu"); await b.close(); srv.close();
});
