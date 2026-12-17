/* KIỂM THẺ KÍNH: mọi trang Ngoại Ngữ (mobile 375×553) không được còn "thẻ" nền đặc (alpha ≥ 0.95).
   Chạy: NODE_PATH=<thư mục puppeteer-core> node scripts/ngoaingu/check-glass-cards.js [--base=http://localhost:3000] [--only=chuỗi-tên-trang]
         [--theme=light|dark|both] [--ids=default,buddy] [--shot=thư-mục]
   "Thẻ" = phần tử cao ≥40, rộng ≥80, bo góc ≥10px, không phải button/a/input/chip, không phải nền cả trang/khung modal.
   In: tên trang · theme · linh vật · selector. ✓ khi không còn vi phạm (thoát mã 1 nếu còn). */
const pp = require("puppeteer-core"), fs = require("fs"), path = require("path");
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find((x) => x.startsWith("--" + k + "=")); return a ? a.split("=").slice(1).join("=") : d; };
const BASE = opt("base", process.env.BASE || "http://localhost:3000"), ONLY = opt("only", ""), TH = opt("theme", "both"), SHOT = opt("shot", ""), BLOCK = opt("block", "");   // --block=tên-tệp-css: bỏ nạp tệp đó (chụp "trước khi sửa")
const IDS = opt("ids", "default,buddy").split(","), CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TV = "/ngoaingu/tu-vung/", pick = (t) => ({ pick: t });
// mỗi trang: tên, url, các bước (click selector | {pick: chữ trong menu .vp-pick} | {text: chữ của nút} | {ls: [khoá,giá trị]})
const PAGES = [
  { n: "trang-chu", u: "/ngoaingu/" }, { n: "hoc", u: "/ngoaingu/hoc/" }, { n: "hoc-tuoi", u: "/ngoaingu/hoc/", s: [".cs-agecard"] },
  { n: "lo-trinh", u: "/ngoaingu/lo-trinh/" }, { n: "goi-ai", u: "/ngoaingu/goi-ai/" }, { n: "cong-cu", u: "/ngoaingu/cong-cu/" },
  { n: "chung-chi", u: "/ngoaingu/chung-chi/" }, { n: "tinh-huong", u: "/ngoaingu/tinh-huong/" }, { n: "hoc-cung-ai", u: "/ngoaingu/hoc-cung-ai/" },
  { n: "sap-ra-mat", u: "/ngoaingu/sap-ra-mat/" },
  { n: "tv-tong-quan", u: TV }, { n: "tv-so-tu", u: TV, s: [pick("Sổ từ")] }, { n: "ngu-phap", u: TV, s: [pick("Ngữ pháp")] },
  { n: "ngu-phap-the", u: TV, s: [pick("Ngữ pháp"), { first: ".gl-card,.gram-card,.gq-card,[class*=gram] [role=button],[class*=gram] li" }] },
  { n: "tra-ngu-phap", u: TV, s: [pick("Tra ngữ pháp")] }, { n: "tra-ngu-phap-chi-tiet", u: TV, s: [pick("Tra ngữ pháp"), { first: ".gl-card" }] },
  { n: "tv-cefr", u: TV, s: [pick("Theo cấp CEFR")] }, { n: "tv-ielts", u: TV, s: [pick("Chủ đề IELTS")] },
  { n: "tv-chu-de", u: TV, s: [".vs-topic"] },
];
// Lộ trình: dữ liệu giả (seed = số ngày đã xong; plan 7 và 30), rồi vào từng màn con
const LT = "/ngoaingu/lo-trinh/", go = { first: ".pk-go" };
[["chinh-3ngay", 3, []], ["30-ngay", 3, [{ first: ".pl-plan:nth-child(2)" }]], ["xong-het", 7, []], ["ngay-chip2", 3, [{ first: ".pl-chip:nth-child(2)" }, go]],
 ["ngay-chip3", 3, [{ first: ".pl-chip:nth-child(3)" }, go]], ["ngay-chip4", 3, [go]], ["ngay-chip5-7", 7, [{ first: ".pl-chip:nth-child(5)" }, go]],
 ["30-ngay-chi-tiet", 3, [{ first: ".pl-plan:nth-child(2)" }, go]], ["buoc1-cau", 3, [go]], ["buoc2-xay", 3, [go, { first: ".pdk-b" }]], ["buoc3-dien", 3, [go, { first: ".pdk-f" }]],
 ["buoc4-tinh-huong", 3, [go, { first: ".pdk-r" }]], ["buoc5-noi", 3, [go, { first: ".pdk-k" }]], ["hoan-thanh", 3, [go, { first: ".pl-finb" }]],
 ["on-bai", 3, [{ first: ".pk-rev-s" }]], ["nhac-nho", 3, [{ first: ".ng-remind-link" }]], ["menu-ngay", 3, [go, { first: ".m-fs-act, .m-pagebar-r button" }]],
].forEach(([n, seed, s]) => PAGES.push({ n: "lt-" + n, u: LT, seed, s }));
function scan() {   // chạy trong trang
  const out = [], vw = innerWidth, vh = innerHeight, seen = new Set();
  const rgba = (s) => { s = String(s); let m = s.match(/color\(srgb\s+([^)]+)\)/); if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return p.length > 3 ? p[3] : 1; }
    m = s.match(/rgba?\(([^)]+)\)/); if (!m) return 0; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return p.length > 3 ? p[3] : 1; };
  const sel = (e) => { let s = e.tagName.toLowerCase(); if (e.id) return s + "#" + e.id; const c = [...e.classList].slice(0, 3).join("."); if (c) s += "." + c; const p = e.parentElement; if (p && p !== document.body) { let ps = p.tagName.toLowerCase(); if (p.id) ps += "#" + p.id; else if (p.classList[0]) ps += "." + p.classList[0]; s = ps + ">" + s; } return s; };
  for (const e of document.querySelectorAll("body *")) {
    if (/^(BUTTON|A|SELECT|LABEL|SVG|IMG|SPAN|I|B|SCRIPT|STYLE)$/i.test(e.tagName) || e.closest("svg") || e.matches(".m-fs > .m-fs-bar, .sp, .m-dict-pg") || (e.matches(".vs-form") && e.closest(".m-dk"))) continue;   // thanh dock, pager .sp, ô tìm trong dock là ĐIỀU KHIỂN nổi, cố ý nền đặc --ctl-solid (không lộ chữ cuộn bên dưới)
    if (e.matches("[role=button],[role=tab],[role=switch],[role=dialog],.rp-login-in,.chip,[class*=chip],[class*=btn],[class*=pill],[class*=tab]")) continue;
    const cs = getComputedStyle(e); if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity < 0.1) continue;
    const r = e.getBoundingClientRect(); if (r.width < 80 || r.height < 40 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
    if (r.width >= vw - 2 && r.height >= vh * 0.6) continue;           // nền cả trang / khung toàn màn
    const br = parseFloat(cs.borderTopLeftRadius); if (!(br >= 10)) continue;
    if (rgba(cs.backgroundColor) < 0.95) continue;
    if (cs.position === "fixed" && r.width >= vw * 0.9 && r.height >= vh * 0.5) continue; // khung modal/sheet toàn màn
    const k = sel(e); if (seen.has(k)) continue; seen.add(k); out.push(k + "  bg=" + cs.backgroundColor);
  }
  return out;
}
async function step(p, s) {
  if (typeof s === "string") { const h = await p.$(s); if (h) { await h.click().catch(() => {}); } }
  else if (s.pick) { await p.click(".vp-pick").catch(() => {}); await sleep(400);
    await p.evaluate((t) => { const x = [...document.querySelectorAll(".vp-pick-r")].find((e) => e.textContent.trim().startsWith(t)); if (x) x.click(); }, s.pick); }
  else if (s.first) { await p.evaluate((q) => { const x = document.querySelector(q); if (x) x.click(); }, s.first); }
  await sleep(700);
}
(async () => {
  let br = await pp.launch({ executablePath: CHROME, headless: "new" }); const themes = TH === "both" ? ["dark", "light"] : [TH];
  let total = 0; const lines = [];
  for (const pg of PAGES.filter((x) => !ONLY || x.n.includes(ONLY))) for (const th of themes) for (const id of IDS) {
    if (!br.connected && !br.isConnected?.()) br = await pp.launch({ executablePath: CHROME, headless: "new" });
    const p = await br.newPage(); await p.setViewport({ width: 375, height: 553, deviceScaleFactor: SHOT ? 2 : 1, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument((t, i, sd) => { try { localStorage.setItem("theme", t); if (i === "default") localStorage.removeItem("ng-rp-persona"); else localStorage.setItem("ng-rp-persona", i); localStorage.setItem("ng-age-mode", "teen");
      if (sd) { const d = {}; for (let n = 1; n <= sd; n++) d[n] = { st: { s: 1, b: 1, f: 1, r: 1, k: 1 }, crit: [true], done: true }; localStorage.setItem("ng-plan", JSON.stringify({ last: { plan: "seven", day: Math.min(sd + 1, 7) }, en: { seven: d, thirty: d } })); } } catch (e) {} }, th, id, pg.seed || 0);
    try {
      if (BLOCK) { await p.setRequestInterception(true); p.on("request", (r) => (r.url().includes(BLOCK) ? r.abort() : r.continue())); }
      await p.goto(BASE + pg.u, { waitUntil: "networkidle2", timeout: 30000 }); await sleep(900);
      for (const s of pg.s || []) await step(p, s);
      const bad = await p.evaluate(scan);
      if (SHOT) { fs.mkdirSync(SHOT, { recursive: true }); await p.screenshot({ path: path.join(SHOT, "glass-" + pg.n + "-" + th + "-" + id + ".png") }); }
      bad.forEach((b) => lines.push(pg.n + " · " + th + " · " + id + " · " + b)); total += bad.length;
    } catch (e) { lines.push(pg.n + " · " + th + " · " + id + " · KHÔNG MỞ ĐƯỢC: " + String(e.message).slice(0, 80)); }
    await p.close().catch(() => {});
  }
  await br.close().catch(() => {}); lines.forEach((l) => console.log(l));
  console.log(total ? "✗ " + total + " thẻ nền đặc" : "✓ không còn thẻ nền đặc"); process.exit(total ? 1 : 0);
})();
