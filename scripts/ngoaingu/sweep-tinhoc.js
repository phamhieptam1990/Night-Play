/* Quét TỰ ĐỘNG toàn bộ bài Tin học: mọi bài × mọi tab × (điện thoại thường, điện thoại dài, máy tính) × sáng/tối.
   Mỗi ca: chụp ảnh + đo lỗi bố cục (tràn ngang, cuộn trong khung, nút <44px, chữ bị cắt, che nút linh vật, widget quá nhỏ/trống, lỗi console).
   Ra: <out>/report.json, <out>/index.html (lưới ảnh, ca lỗi lên đầu, lọc theo lỗi) để lướt mắt thay vì mở từng bài.
   Dùng: NODE_PATH=<puppeteer-core> node scripts/ngoaingu/sweep-tinhoc.js [--lop=10] [--bai=b04,b12] [--theme=dark|light|both] [--size=375x553,440x956,1280x800] [--out=thư-mục] [--base=http://localhost:3000] */
const fs = require("fs"), path = require("path"), pp = require("puppeteer-core");
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith("--" + k + "=")); return a ? a.split("=")[1] : d; };
const LOP = arg("lop", "10"), BASE = arg("base", "http://localhost:3000"), OUT = arg("out", "/tmp/sweep-tinhoc");
const SIZES = arg("size", "375x553,440x956,1280x800").split(",").map((s) => s.split("x").map(Number));
const THEMES = arg("theme", "dark") === "both" ? ["dark", "light"] : [arg("theme", "dark")];
const ids = arg("bai", "") ? arg("bai").split(",") : fs.readdirSync(path.join(__dirname, "../../landing/tinhoc/lop-" + LOP + "/lessons")).filter((f) => /^b\d+\.js$/.test(f)).map((f) => f.slice(0, -3));
fs.mkdirSync(OUT + "/img", { recursive: true });
const W = (ms) => new Promise((r) => setTimeout(r, ms));
/* chạy trong trang: đo widget đang hiện */
const MEASURE = () => {
  const sbox = document.querySelector(".th-sbox"), wb = document.querySelector(".th-wbox:not([hidden])"), vw = innerWidth, vh = innerHeight, flags = [];
  if (!sbox || !wb) return { flags: ["KHÔNG-CÓ-WIDGET"], m: {} };
  const sr = sbox.getBoundingClientRect(), wr = wb.getBoundingClientRect(), fab = document.getElementById("m-dict-btn"), fr = fab && fab.getBoundingClientRect();
  const vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 1 && r.height > 1 && cs.visibility !== "hidden" && cs.display !== "none"; };
  const all = [...wb.querySelectorAll("*")].filter(vis);
  const inScroller = (e) => { for (let n = e.parentElement; n && n !== wb.parentElement; n = n.parentElement) { const o = getComputedStyle(n).overflowX; if ((o === "auto" || o === "scroll") && n.scrollWidth > n.clientWidth) return true; } return false; }; /* dải cuộn ngang có chủ ý (chip dòng thời gian...) không phải lỗi */
  const over = all.filter((e) => { const r = e.getBoundingClientRect(); return (r.right > vw + 1 || r.left < -1) && !inScroller(e) && !e.closest(".pr-hl"); });
  if (over.length) flags.push("TRÀN-NGANG:" + over[0].className.toString().slice(0, 30));
  if (sbox.scrollWidth > sbox.clientWidth + 2) flags.push("CUỘN-NGANG");
  const sv = sbox.scrollHeight - sbox.clientHeight; if (sv > 2) flags.push("CUỘN-DỌC-" + sv + "px");
  const small = all.filter((e) => /^(BUTTON|INPUT|SELECT)$/.test(e.tagName) || e.getAttribute("role") === "button").filter((e) => { const r = e.getBoundingClientRect(); return (r.width < 40 || r.height < 40) && r.width > 8 && !e.closest(".sr, [hidden]"); });
  if (vw < 600 && small.length) flags.push("NÚT<44:" + small.length + " vd " + (small[0].className.toString().slice(0, 24) || small[0].tagName) + " " + Math.round(small[0].getBoundingClientRect().width) + "×" + Math.round(small[0].getBoundingClientRect().height));
  const clip = all.filter((e) => e.children.length === 0 && e.textContent.trim() && getComputedStyle(e).overflow !== "visible" && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).textOverflow !== "clip");
  if (clip.length) flags.push("CHỮ-CẮT:" + clip[0].textContent.trim().slice(0, 14));
  const brk = all.filter((e) => e.children.length === 0 && /^\S{4,}$/.test(e.textContent.trim())).filter((e) => {
    const rg = document.createRange(); rg.selectNodeContents(e); const tops = new Set([...rg.getClientRects()].map((q) => Math.round(q.top / 4)));
    return tops.size > 1; /* một từ không dấu cách mà nằm trên >1 dòng = bị bẻ giữa từ */
  });
  if (brk.length) flags.push("BẺ-TỪ:" + brk[0].textContent.trim().slice(0, 14));
  if (fr && vw < 600 && all.some((e) => { if (e.closest("#m-dict-btn")) return false; const r = e.getBoundingClientRect(); if (r.top < sr.top || r.bottom > sr.bottom) return false; return r.left < fr.right && r.right > fr.left && r.top < fr.bottom && r.bottom > fr.top && /^(BUTTON|INPUT)$/.test(e.tagName); })) flags.push("CHE-NÚT-LINH-VẬT");
  const use = (wr.width * wr.height) / (sr.width * sr.height); const info = use < 0.3 && sr.height > 300 ? "widget chiếm " + Math.round(use * 100) + "% khung" : "";
  const blank = wb.textContent.trim().length < 3 && !wb.querySelector("svg,canvas,img,input,button"); if (blank) flags.push("TRỐNG");
  return { flags, info, m: { sbox: [Math.round(sr.width), Math.round(sr.height)], wbox: [Math.round(wr.width), Math.round(wr.height)], use: Math.round(use * 100) } };
};
(async () => {
  const br = await pp.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  const rows = [], t0 = Date.now();
  for (const [w, h] of SIZES) for (const th of THEMES) {
    const pg = await br.newPage(), errs = [];
    pg.on("pageerror", (e) => errs.push(e.message)); pg.on("console", (m) => m.type() === "error" && !/favicon|404|Failed to load resource/.test(m.text()) && errs.push(m.text()));
    await pg.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: w < 600, hasTouch: w < 600 });
    for (const id of ids) {
      try {
        await pg.evaluateOnNewDocument((t) => { localStorage.setItem("ng-theme", t); }, th);
        await pg.goto(`${BASE}/tinhoc/lop-${LOP}/#${id}`, { waitUntil: "networkidle2" }); await pg.reload({ waitUntil: "networkidle2" });
        await pg.evaluate((t) => document.documentElement.setAttribute("data-theme", t), th); await W(700);
        await pg.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Bỏ qua/.test(x.textContent)); b && b.click(); }); await W(500);
        const n = await pg.evaluate(() => document.querySelectorAll(".th-tabs .thw-tab").length || 1);
        for (let i = 0; i < n; i++) {
          errs.length = 0;
          await pg.evaluate((i) => { const t = document.querySelectorAll(".th-tabs .thw-tab")[i]; t && t.click(); }, i); await W(450);
          const r = await pg.evaluate(MEASURE), key = `${id}-t${i}-${w}-${th}`;
          if (errs.length) r.flags.push("LỖI-CONSOLE:" + errs[0].slice(0, 60));
          await pg.screenshot({ path: `${OUT}/img/${key}.png` });
          rows.push({ id, tab: i, w, h, theme: th, key, flags: r.flags, info: r.info, m: r.m });
        }
      } catch (e) { rows.push({ id, tab: -1, w, h, theme: th, key: "", flags: ["LỖI-CHẠY:" + e.message.slice(0, 80)], m: {} }); }
    }
    await pg.close();
  }
  await br.close();
  fs.writeFileSync(OUT + "/report.json", JSON.stringify(rows, null, 1));
  const bad = rows.filter((r) => r.flags.length), cnt = {};
  bad.forEach((r) => r.flags.forEach((f) => { const k = f.split(/[:\-]\d|:/)[0]; cnt[k] = (cnt[k] || 0) + 1; }));
  const card = (r) => `<figure class="${r.flags.length ? "bad" : "ok"}" data-f="${r.flags.map((f) => f.split(/[:\-]\d|:/)[0]).join(" ")}"><img loading="lazy" src="img/${r.key}.png"><figcaption><b>${r.id} · tab ${r.tab + 1} · ${r.w}px ${r.theme}</b>${r.flags.map((f) => `<i>${f}</i>`).join("")}</figcaption></figure>`;
  const sorted = [...bad, ...rows.filter((r) => !r.flags.length)];
  fs.writeFileSync(OUT + "/index.html", `<!doctype html><meta charset=utf-8><title>Quét Tin học lớp ${LOP}</title><style>body{font:14px system-ui;background:#111;color:#eee;margin:12px}header{position:sticky;top:0;background:#111;padding:8px 0;z-index:2}button{margin:2px;padding:6px 10px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}figure{margin:0;border:2px solid #333;border-radius:8px;overflow:hidden;background:#000}figure.bad{border-color:#e5484d}img{width:100%;display:block}figcaption{padding:6px;font-size:12px}i{display:block;color:#ffb3b3;font-style:normal}</style><header><b>${rows.length} ca, ${bad.length} có cờ</b> ${Object.entries(cnt).map(([k, v]) => `<button onclick="f('${k}')">${k} (${v})</button>`).join("")}<button onclick="f('')">tất cả</button><button onclick="f('*')">chỉ ca lỗi</button></header><div class=g>${sorted.map(card).join("")}</div><script>function f(k){document.querySelectorAll('figure').forEach(e=>e.style.display=(!k||(k=='*'?e.classList.contains('bad'):e.dataset.f.includes(k)))?'':'none')}</script>`);
  console.log(`xong ${rows.length} ca trong ${Math.round((Date.now() - t0) / 1000)}s; ${bad.length} ca có cờ`); console.log(JSON.stringify(cnt)); console.log("mở: " + OUT + "/index.html");
})();
