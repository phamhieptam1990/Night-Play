/* KIỂM CHỮ BỊ NÉN Ở CỠ CHỮ LỚN (mobile). Chạy:
   NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-fs-squeeze.js <đường dẫn…> [--click=sel[::regex-chữ]]… [--fs=1,2,3,4] [--theme=both|light|dark] [--size=375x553,390x664]
     [--eval=js]… (chạy sau các click) [--ls=khoá=giá trị]… [--ss=khoá=giá trị]… (sessionStorage, vd --ss=m-me-open=1 mở sheet Tôi) [--base=http://localhost:3000] [--shot=thư-mục]
   Mỗi tổ hợp cỡ chữ (khoá ng-rp-fs) × sáng/tối × cỡ màn: mở trang, bấm lần lượt các --click (đợi selector), rồi đo phần tử đang NHÌN THẤY:
   (a) nút/chip chữ ngắt >2 dòng, hoặc rộng <84px mà chữ dài >8 ký tự, hoặc một từ bị bẻ giữa chữ
   (b) chữ bị cắt/tràn (scrollWidth>clientWidth khi overflow ẩn, hoặc tràn ra ngoài khung nhìn)
   (c) hai phần tử tương tác chồng nhau, hoặc chồng lên nút linh vật #m-dict-btn
   (d) vùng nội dung cuộn còn <30% chiều cao màn (thanh nút đáy quá cao)
   (e) vùng chạm <44px.  In danh sách lỗi, thoát mã 1 nếu có lỗi. */
const pp = require("puppeteer-core"), fs = require("fs"), path = require("path");
const A = process.argv.slice(2), many = (k) => A.filter((x) => x.startsWith("--" + k + "=")).map((x) => x.slice(k.length + 3));
const opt = (k, d) => many(k)[0] || d;
const urls = A.filter((x) => !x.startsWith("--")), BASE = opt("base", process.env.BASE || "http://localhost:3000");
const FS = opt("fs", "1,2,3,4").split(",").map(Number), TH = opt("theme", "both"), SIZES = opt("size", "375x553,390x664").split(",").map((s) => s.split("x").map(Number));
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", SHOT = opt("shot", "");
if (!urls.length) { console.log("Cách dùng: node scripts/ngoaingu/check-fs-squeeze.js </đường/dẫn…> [--click=sel] [--fs=1,2,3,4] [--theme=both] [--size=375x553,390x664]"); process.exit(2); }
/* máy dev có hot-reload (/__reload): trang tải lại mỗi khi tệp tĩnh đổi (vd agent khác đang ghi data) → phép đo chập chờn; kiểm thì tắt */
const NO_HOT = () => {
  const E = window.EventSource;
  window.EventSource = function (u, o) { return /__reload/.test(String(u)) ? { close() {}, addEventListener() {}, set onmessage(f) {} } : new E(u, o); };
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function measure() {   /* chạy TRONG trang */
  const REAL = 'a[href],button,[role=button],[role=tab],[role=radio],[role=switch],[role=checkbox],input:not([type=hidden]),select,textarea,summary';
  const INT = REAL + ',[class*="chip"],[class*="-bd"]';   // chip/nhãn tĩnh chỉ kiểm chữ (a), không kiểm vùng chạm (e)
  const vw = innerWidth, vh = innerHeight, out = [], desc = (e) => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05; };
  const shown = (e) => { const r = e.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) return false;
    const x = Math.min(vw - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(vh - 1, Math.max(0, r.top + r.height / 2)), h = document.elementFromPoint(x, y); return !!h && (e === h || e.contains(h) || h.contains(e)); };
  const txt = (e) => (e.innerText || e.value || "").replace(/\s+/g, " ").trim(), add = (type, e, note) => out.push({ type, sel: desc(e), text: txt(e).slice(0, 40), note });
  const lines = (e) => {   // số dòng CHỮ (chỉ nút văn bản, bỏ icon svg)
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), by = new Map(); let nd;   // thẻ nhiều khối (tiêu đề + phụ đề): đếm riêng từng khối chữ
    while ((nd = w.nextNode())) { if (!nd.data.trim()) continue; const rg = document.createRange(), k = nd.parentElement; rg.selectNodeContents(nd);
      if (!by.has(k)) by.set(k, new Set()); [...rg.getClientRects()].filter((r) => r.width > 1).forEach((r) => by.get(k).add(Math.round(r.top / 4))); }
    return Math.max(0, ...[...by.values()].map((v) => v.size));
  };
  const ints = [...document.querySelectorAll(INT)].filter((e) => vis(e) && shown(e) && !e.matches(".skip,[hidden]") && !e.closest("[aria-hidden=true],header.top,.foot"));
  const cand = ints.filter((e) => !ints.some((o) => o !== e && e.contains(o)));   // phần tử trong cùng (bỏ khung bọc)
  for (const e of cand) {
    const r = e.getBoundingClientRect(), t = txt(e);
    if (t.length > 1) {
      const n = lines(e);
      if (n > 2 && !(r.width >= 300 && n <= 4)) add("A.nhiều-dòng", e, n + " dòng, rộng " + Math.round(r.width) + "px");
      else if (r.width < 84 && t.length > 8 && n > 1) add("A.nút-hẹp", e, "rộng " + Math.round(r.width) + "px, " + n + " dòng");
      const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let nd, broken = "";
      while ((nd = w.nextNode()) && !broken) for (const m of nd.data.matchAll(/\S{5,}/g)) { const rg = document.createRange(); rg.setStart(nd, m.index); rg.setEnd(nd, m.index + m[0].length);
        if (new Set([...rg.getClientRects()].map((q) => Math.round(q.top / 4))).size > 1) { broken = m[0]; break; } }
      if (broken) add("A.từ-bị-bẻ", e, "«" + broken + "»");
    }
    if (e.matches(REAL) && Math.min(r.width, r.height) < 43.5) add("E.vùng-chạm<44", e, Math.round(r.width) + "×" + Math.round(r.height));
  }
  for (const e of document.querySelectorAll("body *")) {   // (b) chữ bị cắt / tràn
    if (!vis(e) || !shown(e) || e.closest("header.top,.foot,[aria-hidden=true]") || !txt(e) || ![...e.childNodes].some((c) => c.nodeType === 3 && c.data.trim())) continue;
    const s = getComputedStyle(e), r = e.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2) continue;   // chữ chỉ dành cho trình đọc màn hình (sr-only)
    if (/hidden|clip/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 2 && s.textOverflow !== "ellipsis-ok") add("B.chữ-bị-cắt", e, "scrollWidth " + e.scrollWidth + " > " + e.clientWidth);
    else if (r.right > vw + 2 || r.left < -2) add("B.tràn-khung", e, "left " + Math.round(r.left) + " right " + Math.round(r.right) + " / " + vw);
  }
  const crect = (e) => {   // khung nhìn thật của phần tử: cắt theo mọi tổ tiên overflow ẩn/cuộn
    let r = e.getBoundingClientRect(), a = { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) { const s = getComputedStyle(p);
      if (/auto|scroll|hidden|clip/.test(s.overflowX + s.overflowY)) { const q = p.getBoundingClientRect(); a = { left: Math.max(a.left, q.left), right: Math.min(a.right, q.right), top: Math.max(a.top, q.top), bottom: Math.min(a.bottom, q.bottom) }; } }
    return a;
  };
  const fab = document.getElementById("m-dict-btn"), fr = fab && vis(fab) ? fab.getBoundingClientRect() : null, hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4;
  const pinned = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/fixed|sticky/.test(s.position)) { const q = p.getBoundingClientRect(); if (q.width >= vw * 0.98 && q.height >= vh * 0.9) continue; return p; } } return null; };
  const scrolls = (e) => { for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 4) return true; }
    const doc = document.documentElement; if (doc.scrollHeight <= vh + 4) return false;   // cả trang cuộn được: phần tử không dính/cố định thì cuộn qua dưới linh vật bình thường
    for (let p = e; p && p !== doc; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return false;
    return true; };
  for (let i = 0; i < cand.length; i++) {   // (c) chồng nhau (nội dung đang cuộn dưới thanh nút dính/linh vật thì bỏ qua: đó là cuộn bình thường)
    const a = cand[i], ra = crect(a);
    if (a === fab) continue;
    if (fr && !fab.contains(a) && hit(ra, fr) && !scrolls(a)) add("C.chồng-linh-vật", a, "chồng nút #m-dict-btn");
    for (let j = i + 1; j < cand.length; j++) { const b = cand[j]; if (b === fab || a.contains(b) || b.contains(a)) continue;
      if (hit(ra, crect(b)) && !((!pinned(a) !== !pinned(b)) && scrolls(pinned(a) ? b : a))) add("C.chồng-nhau", a, "chồng " + desc(b)); }
  }
  let sc = null;   // (d) vùng cuộn còn lại
  for (const e of document.querySelectorAll("body *")) { const s = getComputedStyle(e); if (/auto|scroll/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 4 && vis(e) && (!sc || e.clientHeight > sc.clientHeight)) sc = e; }
  if (sc && sc.getBoundingClientRect().height / vh < 0.3) add("D.vùng-cuộn-thấp", sc, Math.round((100 * sc.getBoundingClientRect().height) / vh) + "% chiều cao màn");
  return out;
}

(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: "new" });
  let bad = 0;
  if (SHOT) fs.mkdirSync(SHOT, { recursive: true });
  for (const u of urls) for (const th of TH === "both" ? ["light", "dark"] : [TH]) for (const [W, H] of SIZES) for (const f of FS) for (let attempt = 0; attempt < 2; attempt++) {
    const p = await br.newPage(), tag = "[" + W + "×" + H + " " + th + " fs" + f + "]", url = u.startsWith("http") ? u : BASE + u;
    await p.evaluateOnNewDocument((th, f, ls) => { localStorage.setItem("theme", th); localStorage.setItem("ng-rp-fs", String(f)); localStorage.setItem("ng-rp-age", "teen");
      for (const kv of ls) { const j = kv.indexOf("="); localStorage.setItem(kv.slice(0, j), kv.slice(j + 1)); } }, th, f, many("ls"));
    await p.evaluateOnNewDocument(NO_HOT); await p.evaluateOnNewDocument((ss) => { for (const kv of ss) { const j = kv.indexOf("="); sessionStorage.setItem(kv.slice(0, j), kv.slice(j + 1)); } }, many("ss"));
    await p.setViewport({ width: W, height: H, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    try {
      await p.goto(url, { waitUntil: "load", timeout: 30000 }); await p.evaluate(() => document.fonts && document.fonts.ready).catch(() => 0); await sleep(1500);
      if (many("ss").some((x) => /^m-me-open=/.test(x))) { await p.waitForFunction(() => { const m = document.querySelector(".m-me"); return m && !m.hidden; }, { timeout: 8000 }).catch(() => 0); await sleep(1200); }   // sheet Tôi trượt lên mất ~1s: đợi xong mới đo (tránh đo giữa chừng khi tải chậm)
      for (const s of many("click")) { const [q0, rx] = s.split("::");   // "selector::regex chữ" = bấm phần tử khớp selector có chữ khớp regex
        await p.waitForSelector(q0, { timeout: 5000 }).catch(() => 0);
        await p.evaluate((q, r) => { const e = [...document.querySelectorAll(q)].find((x) => !r || new RegExp(r, "i").test(x.textContent)); e && e.click(); }, q0, rx); await sleep(700); }
      for (const code of many("eval")) { await p.evaluate(code); await sleep(700); }
      if (SHOT) await p.screenshot({ path: path.join(SHOT, (u + many("click").join("_")).replace(/[^a-z0-9]+/gi, "_") + "_" + W + "x" + H + "_" + th + "_fs" + f + ".png") });
      const res = await p.evaluate(measure), seen = new Set();
      const uniq = res.filter((r) => { const k = r.type + r.sel + r.text; if (seen.has(k)) return false; seen.add(k); return true; });
      bad += uniq.length;
      for (const r of uniq) console.log("✗ " + u + " " + tag + " " + r.type + ": " + r.sel + " «" + r.text + "» — " + r.note);
      if (!uniq.length) console.log("✓ " + u + " " + tag);
    } catch (e) {
      if (/context was destroyed/.test(e.message) && attempt === 0) { await p.close(); continue; }   // trang tự tải lại giữa chừng: thử lại 1 lần
      bad++; console.log("✗ " + u + " " + tag + " lỗi chạy: " + e.message);
    }
    await p.close(); break;
  }
  await br.close();
  console.log(bad ? "✗ " + bad + " lỗi chữ bị nén" : "✓ không có chữ bị nén");
  process.exit(bad ? 1 : 0);
})();
