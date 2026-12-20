/* KIỂM LỖI LAYOUT MOBILE trên trình duyệt thật (khu Ngoại Ngữ) — chạy trước khi báo xong mọi sửa giao diện mobile.
   Chạy: NODE_PATH=<thư mục chứa puppeteer-core> node scripts/check-mobile-layout.js <url|/đường-dẫn…> [--w=360,375,390] [--h=740,667,844]
         [--theme=light|dark|both] [--real] [--ls=khoá=giá trị] (lặp được) [--click=selector] (bấm theo thứ tự trước khi đo, lặp được) [--shot=thư-mục]
   Đường dẫn bắt đầu bằng "/" được ghép với $BASE (mặc định http://localhost:3000).
   Mỗi cặp w[i]×h[i] là một cỡ (mặc định 360×740, 375×667, 390×844; --real = 375×553, 390×664, 360×600; DPR 2, isMobile, hasTouch).
   Phát hiện 6 loại lỗi:
     trang-cuộn   trang cuộn dọc/ngang (thiết kế "1 màn hình")
     dải-trống    vùng cuộn chính còn nội dung nhưng đáy cách đáy màn hình > 24px; hoặc danh sách dài mà nội dung kết thúc sớm (>30% trống)
     bị-cắt       chữ/nút bị tổ tiên overflow hidden/clip (không cuộn được) cắt ngang một phần; hoặc chữ cắt dọc trong hộp overflow hidden
     nút-nổi-đè   #m-dict-btn đè lên phần tử bấm được khi đã cuộn tới cuối vùng cuộn chính
     chạm<40      vùng chạm thấp hơn 40px (tối đa 5 dòng/cỡ)
     chồng-lấn    hai phần tử chữ chồng nhau > 30% diện tích phần nhỏ (trừ cha-con)
   Thoát mã 1 nếu có lỗi. Dùng lại: require("./check-mobile-layout.js").measure là hàm chạy trong trang (page.evaluate). */
function measure() {
  const out = [], vw = innerWidth, vh = innerHeight, de = document.documentElement;
  const txt = (e) => (e.innerText || e.textContent || e.getAttribute("aria-label") || e.value || "").replace(/\s+/g, " ").trim().slice(0, 28);
  const sel = (e) => {
    if (e === document.body) return "body";
    let s = e.tagName.toLowerCase();
    if (e.id) return s + "#" + e.id;
    const c = [...e.classList].slice(0, 2).join(".");
    if (c) return s + "." + c;
    const p = e.parentElement;
    return (p && p !== document.body ? sel(p) + ">" : "") + s;
  };
  const add = (type, e, note) => out.push({ type, sel: sel(e), text: txt(e), note: note || "" });
  const cs = (e) => getComputedStyle(e);
  const sr = (s, r) => r.width <= 1.5 || r.height <= 1.5 || (s.clip && s.clip !== "auto" && /rect\(0/.test(s.clip)) || /inset\(50%\)/.test(s.clipPath || "");
  const shown = (e) => {   // hiện thật: có kích thước, không ẩn, không phải chữ chỉ-đọc-màn-hình (clip/1×1px)
    const r = e.getBoundingClientRect(), s = cs(e);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05 && !sr(s, r);
  };
  const hiddenUp = (e) => {
    for (let a = e; a && a !== de; a = a.parentElement) {
      const s = cs(a);
      if (s.display === "none" || s.visibility === "hidden" || +s.opacity < 0.05 || sr(s, a.getBoundingClientRect())) return true;
    }
    return false;
  };
  const inView = (r) => r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
  const isScr = (s, ax) => /(auto|scroll)/.test(ax === "y" ? s.overflowY : s.overflowX);
  const all = [...document.body.querySelectorAll("*")].filter((e) => !/^(SCRIPT|STYLE|SVG|PATH|NOSCRIPT|LINK|META)$/i.test(e.tagName) && !(e instanceof SVGElement && e.tagName !== "svg"));
  const vis = all.filter((e) => shown(e) && !hiddenUp(e));
  const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const textRect = (e) => {   // hộp bao thật của chữ trực tiếp (không tính phần tử con)
    let u = null;
    for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) {
      const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect();
      if (r.width && r.height) u = u ? { left: Math.min(u.left, r.left), top: Math.min(u.top, r.top), right: Math.max(u.right, r.right), bottom: Math.max(u.bottom,
        r.bottom) } : { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    }
    return u;
  };

  // 1. Trang cuộn / tràn ngang
  const sh = Math.max(de.scrollHeight, document.body.scrollHeight), sw = Math.max(de.scrollWidth, document.body.scrollWidth);
  if (sh > vh + 1) add("trang-cuộn", document.body, "dọc: scrollHeight " + sh + " > " + vh);
  if (sw > vw) {
    const w = vis.find((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 && !cs(e).position.match(/fixed/) && !(function (x) { for (let a = x.parentElement; a &&
      a !== document.body; a = a.parentElement) if (isScr(cs(a), "x") || /hidden|clip/.test(cs(a).overflowX)) return true; return false; })(e); });
    add("trang-cuộn", w || document.body, "ngang: scrollWidth " + sw + " > " + vw);
  }

  // 2. Dải trống đáy
  const scrollers = vis.filter((e) => e !== document.body && isScr(cs(e), "y") && inView(e.getBoundingClientRect()))
    .map((e) => { const r = e.getBoundingClientRect(); return { e, r, a: (Math.min(r.right, vw) - Math.max(r.left, 0)) * (Math.min(r.bottom, vh) - Math.max(r.top, 0)) }; })
    .filter((x) => x.a >= 0.2 * vw * vh && !x.e.closest("[data-float-panel]")).sort((p, q) => q.a - p.a);
  const main = scrollers[0] ? scrollers[0].e : null;
  if (main) {
    const gap = vh - main.getBoundingClientRect().bottom;
    if (gap > 24 && main.scrollHeight > main.clientHeight + 1) add("dải-trống", main,
      "đáy vùng cuộn cách đáy màn " + Math.round(gap) + "px, còn " + (main.scrollHeight - main.clientHeight) + "px nội dung chưa hiện");
  }
  const lists = new Map();
  for (const e of vis) { const p = e.parentElement; if (p && e.className && typeof e.className === "string") { const k = p; const m = lists.get(k) || {};
    m[e.className] = (m[e.className] || 0) + 1; lists.set(k, m); } }
  const longList = [...lists.values()].some((m) => Object.values(m).some((n) => n >= 8));
  const lowest = Math.max(0, ...vis.filter((e) => own(e) && cs(e).position !== "fixed").map((e) => Math.min(e.getBoundingClientRect().bottom, 1e5)).filter((b) => b > 0));
  if (longList && !main && sh <= vh + 1 && lowest < vh * 0.7) add("dải-trống", document.body, "danh sách dài nhưng nội dung chỉ tới y=" + Math.round(lowest) + "/" + vh);

  const hit = (e, r) => { const x = Math.min(vw - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(vh - 1, Math.max(0, r.top + r.height / 2)); const h = document.elementFromPoint(x,
    y); return h && (e.contains(h) || h.contains(e)); };
  // 3. Bị cắt
  const cands = vis.filter((e) => (own(e) || /^(BUTTON|A|INPUT)$/.test(e.tagName)) && inView(e.getBoundingClientRect()));
  for (const e of cands) {
    const r = e.getBoundingClientRect(), s0 = cs(e);
    if (s0.position === "fixed") continue;
    const cb = s0.position === "absolute" ? e.offsetParent : null;
    let between = !!cb && cb !== document.body, xScroll = false, yScr = null;
    for (let a = e.parentElement; a && a !== document.body && a !== de; a = a.parentElement) {
      const s = cs(a);
      if (between) { if (a === cb) between = false; else continue; }
      const hx = /hidden|clip/.test(s.overflowX), hy = /hidden|clip/.test(s.overflowY);
      if (isScr(s, "x")) xScroll = true;
      const ar0 = a.getBoundingClientRect(); if (isScr(s, "y") && a.scrollHeight > a.clientHeight + 1 && !yScr) yScr = ar0;
      const ar = a.getBoundingClientRect(); if (!ar.width || !ar.height) continue;
      const ix = Math.min(r.right, ar.right) - Math.max(r.left, ar.left), iy = Math.min(r.bottom, ar.bottom) - Math.max(r.top, ar.top);
      if (ix <= 0 || iy <= 0) continue;          // nằm hẳn ngoài = ẩn có chủ ý (băng chuyền, thu gọn)
      const inScr = yScr && yScr.bottom <= ar.bottom + 2 && yScr.top >= ar.top - 2;   // đã bị vùng cuộn con cắt đúng chủ ý
      const cutY = hy && !isScr(s, "y") && !inScr && (r.bottom > ar.bottom + 2 || r.top < ar.top - 2) && iy > 2;
      const cutX = hx && !isScr(s, "x") && !xScroll && (r.right > ar.right + 2 || r.left < ar.left - 2) && ix > 2 && !(s0.textOverflow === "ellipsis" && a === e);
      const vr = { left: Math.max(r.left, ar.left), top: Math.max(r.top, ar.top), width: ix, height: iy };   // phần còn thấy phải thật sự thấy được (không bị lớp khác che)
      if ((cutY || cutX) && r.width < vw * 2 && hit(e, vr)) {
        add("bị-cắt", e, (cutY ? "cắt dọc" : "cắt ngang") + " bởi " + sel(a) + " (overflow " + (cutY ? s.overflowY : s.overflowX) + ")");
        break;
      }
    }
  }
  for (const e of vis) {   // chữ cắt dọc trong hộp overflow hidden
    const s = cs(e);
    if (!own(e) || !/hidden|clip/.test(s.overflowY) || e.clientHeight < 4 || /line-clamp|-webkit-box/.test(s.webkitLineClamp + s.display)) continue;
    if (s.webkitLineClamp && s.webkitLineClamp !== "none") continue;
    if (e.scrollHeight > e.clientHeight + 3 && inView(e.getBoundingClientRect()) && s.textOverflow !== "ellipsis") add("bị-cắt", e, "chữ cao " + e.scrollHeight + " > hộp " + e.clientHeight);
  }

  // 5. Vùng chạm < 40px
  const taps = vis.filter((e) => e.matches('a[href],button,input:not([type=hidden]),select,textarea,[role=button]') && inView(e.getBoundingClientRect()) && cs(e).display !== "inline" &&
    !e.disabled);
  const small = taps.filter((e) => { const r = e.getBoundingClientRect(); return (r.height < 39.5 || (r.width < 39.5 && txt(e).length < 3)) && r.height > 0 && hit(e, r); });
  for (const e of small.slice(0, 5)) { const r = e.getBoundingClientRect(); add("chạm<40", e,
    Math.round(r.width) + "×" + Math.round(r.height) + (small.length > 5 ? " (+" + (small.length - 5) + " nữa)" : "")); }

  // 6. Chồng lấn chữ
  const clipBox = (e, r) => {   // chữ bị cắt bằng ellipsis/overflow hidden của chính phần tử: chỉ tính phần còn thấy
    if (!r) return r; let o = r;
    for (let x = cs(e).overflowX === "visible" ? e.parentElement : e; x && x !== de; x = x.parentElement) {   // cả tổ tiên cuộn/cắt: chữ đã cuộn ra ngoài khung không còn thấy
      const c = cs(x); if (x !== e && c.overflowX === "visible" && c.overflowY === "visible") continue;
      if (x === e && c.overflowX === "visible") continue;
      const b = x.getBoundingClientRect(); o = { left: Math.max(o.left, b.left), right: Math.min(o.right, b.right), top: Math.max(o.top, b.top), bottom: Math.min(o.bottom, b.bottom) };
    }
    return o; };
  const tx = cands.filter((e) => own(e)).slice(0, 500).map((e) => ({ e, r: clipBox(e, textRect(e)) })).filter((x) => x.r && x.r.right - x.r.left > 3 && x.r.bottom - x.r.top > 3 && inView(x.r));
  const exposed = tx.filter((x) => {
    const cx = Math.min(vw - 1, Math.max(0, (x.r.left + x.r.right) / 2)), cy = Math.min(vh - 1, Math.max(0, (x.r.top + x.r.bottom) / 2));
    const h = document.elementFromPoint(cx, cy); return h && (x.e.contains(h) || h.contains(x.e) || own(h) || /^(BUTTON|A|LABEL)$/.test(h.tagName));
  });
  const fixedRoot = (e) => { for (let x = e; x && x !== de; x = x.parentElement) if (/^(fixed|sticky)$/.test(cs(x).position)) return x; return null; };   // sticky: chân/đầu dính che nội dung cuộn bên dưới
  const seen = new Set();
  for (let i = 0; i < exposed.length; i++) for (let j = i + 1; j < exposed.length; j++) {
    const a = exposed[i], b = exposed[j];
    if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
    if (fixedRoot(a.e) !== fixedRoot(b.e)) continue;   // một bên nằm trong lớp nổi (menu/sheet/mFs) = chữ bị che, không phải chồng lấn
    const ix = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), iy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (ix <= 0 || iy <= 0) continue;
    const sm = Math.min((a.r.right - a.r.left) * (a.r.bottom - a.r.top), (b.r.right - b.r.left) * (b.r.bottom - b.r.top));
    if (ix * iy > 0.3 * sm && !seen.has(a.e) && !seen.has(b.e)) { seen.add(a.e); seen.add(b.e); add("chồng-lấn", a.e, "chồng với " + sel(b.e) + " «" + txt(b.e) + "»"); }
  }

  // 4. Nút nổi đè phần tử bấm được (đo cuối vì phải cuộn tới đáy)
  const fab = document.getElementById("m-dict-btn");
  if (fab && shown(fab) && !hiddenUp(fab)) {
    if (main) main.scrollTop = main.scrollHeight; window.scrollTo(0, 1e6);
    const fr = fab.getBoundingClientRect();
    for (const e of [...document.querySelectorAll('a[href],button,input,select,textarea,[role=button]')]) {
      if (e === fab || fab.contains(e) || e.contains(fab) || !shown(e) || hiddenUp(e)) continue;
      const r = e.getBoundingClientRect(), ix = Math.min(r.right, fr.right) - Math.max(r.left, fr.left), iy = Math.min(r.bottom, fr.bottom) - Math.max(r.top, fr.top);
      if (ix > 4 && iy > 4 && inView(r) && hit(e, { left: Math.max(r.left, fr.left), top: Math.max(r.top, fr.top), width: ix, height: iy })) add("nút-nổi-đè", e,
        "bị #m-dict-btn đè " + Math.round(ix) + "×" + Math.round(iy));
    }
  }
  return out;
}
exports.measure = measure;
if (require.main !== module) return;

const pp = require("puppeteer-core");
const args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find((x) => x.startsWith("--" + k + "=")); return a ? a.split("=").slice(1).join("=") : d; };
const many = (k) => args.filter((x) => x.startsWith("--" + k + "=")).map((x) => x.split("=").slice(1).join("="));
const urls = args.filter((x) => !x.startsWith("--")).map((u) => (u[0] === "/" ? (process.env.BASE || "http://localhost:3000") + u : u));
const REAL = args.includes("--real");   // cỡ "thật" khi thanh địa chỉ trình duyệt ăn chiều dọc: 375×553, 390×664, 360×600
const WS = (REAL ? "375,390,360" : opt("w", "360,375,390")).split(",").map(Number), TH = opt("theme", "both");
const HS = (REAL ? "553,664,600" : opt("h", "740,667,844")).split(",").map(Number);
const SHOT = opt("shot", ""), CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
if (!urls.length) { console.log("Cách dùng: node scripts/check-mobile-layout.js <url…> [--w=360,375,390] [--h=740,667,844] [--theme=both] [--ls=k=v] [--click=sel] [--shot=dir]");
  process.exit(2); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: "new" });
  const fs = require("fs"); if (SHOT) fs.mkdirSync(SHOT, { recursive: true });
  let bad = 0;
  for (const url of urls) for (const theme of TH === "both" ? ["light", "dark"] : [TH]) for (let i = 0; i < WS.length; i++) {
    const W = WS[i], H = HS[i] || HS[HS.length - 1], p = await br.newPage();
    await p.evaluateOnNewDocument((theme, ls) => { localStorage.setItem("theme", theme); for (const kv of ls) { const j = kv.indexOf("="); localStorage.setItem(kv.slice(0, j),
      kv.slice(j + 1)); } }, theme, many("ls"));
    await p.setViewport({ width: W, height: H, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const tag = "[" + W + "×" + H + " " + theme + "]", notes = [];
    try {
      await p.goto(url, { waitUntil: "load", timeout: 30000 });
      await p.evaluate(() => document.fonts && document.fonts.ready).catch(() => 0); await sleep(1500);
      for (const s of many("click")) {
        await p.waitForSelector(s, { timeout: 5000 }).catch(() => 0);   // đợi tới 5s cho phần tử xuất hiện (nội dung dựng bằng JS)
        const ok = await p.evaluate((q) => { const e = document.querySelector(q); if (e) e.click(); return !!e; }, s);
        if (!ok) notes.push("không thấy selector " + s); await sleep(700);
      }
      if (SHOT) {   // chụp trước khi đo (đo có thể cuộn tới đáy)
        const slug = (new URL(url).pathname + many("click").join("_")).replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "home";
        await p.screenshot({ path: SHOT + "/" + slug + "_" + W + "x" + H + "_" + theme + ".png" });
      }
      const res = await p.evaluate(measure);
      bad += res.length;
      for (const r of res) console.log("✗ " + url + " " + tag + " " + r.type + ": " + r.sel + (r.text ? " «" + r.text + "»" : "") + (r.note ? "  — " + r.note : ""));
      for (const n of notes) console.log("! " + url + " " + tag + " " + n);
      if (!res.length) console.log("✓ " + url + " " + tag);
    } catch (e) { bad++; console.log("✗ " + url + " " + tag + " lỗi tải: " + e.message); }
    await p.close();
  }
  await br.close();
  console.log(bad ? "✗ có " + bad + " lỗi" : "✓ layout đạt");
  process.exit(bad ? 1 : 0);
})();
