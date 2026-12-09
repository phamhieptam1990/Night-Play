/* P3c: câu đề do BỘ MÁY (learn/engine: bank + bộ sinh số ngẫu nhiên, LearnEngine.round) sinh ra khi chơi → danh-sach-engine.csv.
   Chạy trình duyệt thật (puppeteer-core + Chrome) lấy hàng nghìn đề, mô phỏng speak.js, câu có số chỉ lấy khung chữ giữa các số (mảnh số đã có).
   Chạy: NODE_PATH=<thư mục puppeteer-core> node scripts/learn/voice-collect-engine.js [số vòng mỗi môn×lớp×ngôn ngữ, mặc định 60] */
"use strict";
const fs = require("fs"), path = require("path"), http = require("http");
const pp = require("puppeteer-core");
const { collector, V } = require("./voice-csv.js"), P = require("../../learn/voice-parts.js");
const c = collector("engine"), ROUNDS = +process.argv[2] || 60, ROOT = path.join(__dirname, "../..");
const MAP = { vi: { "×": " nhân ", "+": " cộng ", "−": " trừ ", "÷": " chia ", "=": " bằng ", "%": " phần trăm " }, en: { "×": " times ", "+": " plus ", "−": " minus ", "÷": " divided by ", "=": " equals ", "%": " percent " } };
const EMO = /\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*/gu;
function spoken(q, lang, subj) {
  const m = MAP[lang], blank = lang === "vi" ? " chỗ trống " : " blank ";
  if (q.speak != null) return String(q.speak).replace(EMO, " ").replace(/[×+−÷=%]/g, x => m[x]).replace(/(\d)\s*-\s*(?=\d)/g, "$1" + m["−"]).replace(/\s+/g, " ").trim();
  const t = String(q.q).split(/<br\s*\/?>/i).map(x => x.replace(/<[^>]+>/g, "")).filter(x => /\p{L}/u.test(x.replace(EMO, ""))).join(". ").replace(EMO, " ");
  return t.replace(/[×+−÷=%]/g, x => m[x]).replace(/\?/g, " ").replace(/_+/g, blank).replace(/\s+/g, " ").trim();
}
function addText(lang, text) {
  if (!text) return;
  const sp = P.split(text);
  if (sp && sp.some(p => p.n != null)) { sp.forEach(p => { if (p.t) c.add(lang, p.t); }); return; }   /* có số ghép được: chỉ khung chữ */
  c.add(lang, text);
}

const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(""); } r.end(fs.readFileSync(f)); }).listen(0, async () => {
  const b = await pp.launch({ executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" }), pg = await b.newPage();
  await pg.goto("http://localhost:" + srv.address().port + "/learn/index.html?grade=3&subj=toan&free=1", { waitUntil: "load" }); await new Promise(r => setTimeout(r, 2500));
  let n = 0;
  for (const subj of ["toan", "tviet", "tanh"]) for (let g = 1; g <= 5; g++) for (const ui of ["vi", "en"]) {
    const qs = await pg.evaluate((subj, g, ui, R) => { const out = []; for (let i = 0; i < R; i++) { let l = []; try { l = LearnEngine.round(subj, g, { lang: ui, n: 10 }); if (window.LearnTypes && LearnTypes.mix) l = LearnTypes.mix(l, subj, g, ui) || l; } catch (e) {}
      l.forEach(q => { if (q && q.q) out.push({ q: q.q, speak: q.speak, passage: q.passage, speakLang: q.speakLang }); }); } return out; }, subj, g, ui, ROUNDS);
    const seen = new Set();
    for (const x of qs) { const key = x.q + "|" + x.speak; if (seen.has(key)) continue; seen.add(key);
      const q = { q: (x.passage ? x.passage + ". " : "") + x.q, speak: x.speak }, txt = spoken(q, ui, subj); if (!txt) continue; n++;
      if (!x.speakLang && (subj === "tanh" ? ui === "vi" : subj === "tviet" && ui === "en")) { V.splitMix(txt, ui).forEach(s => addText(s.l, s.t)); continue; }
      addText(x.speakLang || (subj === "tanh" ? "en" : ui), txt); }
  }
  await b.close(); srv.close(); console.log(n + " đề khác nhau"); c.write("danh-sach-engine.csv");
});
