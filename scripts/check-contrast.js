/* KIỂM TƯƠNG PHẢN CHỮ (WCAG AA) trên trình duyệt thật — dùng cho mọi agent làm layout trước khi báo xong.
   Chạy: NODE_PATH=<thư mục chứa puppeteer-core> node scripts/check-contrast.js <url> [url…] [--w=390] [--h=844] [--theme=light|dark|both]
         [--ls=khoá=giá trị] (đặt localStorage trước khi tải, lặp được) [--click=selector] (bấm trước khi đo, lặp được, theo thứ tự)
   Đo mọi phần tử có chữ đang hiện TRONG KHUNG NHÌN: màu chữ so với nền thật (các lớp dưới tâm chữ theo elementsFromPoint, cộng dồn nền trong suốt).
   Ngưỡng: 4.5 (chữ thường), 3 (chữ lớn ≥24px hoặc ≥18.66px đậm). Nền là ảnh/gradient → không tự đo được, ghi "?" (tự nhìn ảnh).
   Thoát mã 1 nếu có lỗi tương phản. */
const pp = require("puppeteer-core");
const args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find((x) => x.startsWith("--" + k + "=")); return a ? a.split("=").slice(1).join("=") : d; };
const many = (k) => args.filter((x) => x.startsWith("--" + k + "=")).map((x) => x.split("=").slice(1).join("="));
const urls = args.filter((x) => !x.startsWith("--"));
const W = +opt("w", 390), H = +opt("h", 844), TH = opt("theme", "both");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
if (!urls.length) { console.log("Cách dùng: node scripts/check-contrast.js <url> [--w=390] [--theme=both] [--ls=k=v] [--click=sel]"); process.exit(2); }

function measure() {
  const rgba = (s) => {   // rgb()/rgba() và color(srgb r g b / a) (do color-mix sinh ra, giá trị 0–1)
    s = String(s); const c = s.match(/color\(srgb\s+([^)]+)\)/);
    if (c) { const p = c[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p.length > 3 ? p[3] : 1 }; }
    const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const over = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const bgOf = (el) => {   // các lớp THẬT nằm dưới tâm chữ (elementsFromPoint: cả cha lẫn lớp nền anh em/fixed); gặp ảnh/gradient thì không đo được
    const r = el.getBoundingClientRect(), x = Math.min(innerWidth - 1, Math.max(0, r.left + Math.min(r.width / 2, 12))), y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
    const stack = document.elementsFromPoint(x, y), i0 = stack.indexOf(el), layers = [];
    for (const c of i0 > 0 ? stack.slice(0, i0) : []) {   // chữ bị lớp phủ che (nền màu/mờ): không phải chữ đang đọc → bỏ qua
      const k = getComputedStyle(c); const cb = rgba(k.backgroundColor);
      if (!el.contains(c) && !c.contains(el) && ((cb && cb.a > 0.05) || (k.backdropFilter && k.backdropFilter !== "none"))) return "covered";
    }
    const list = i0 >= 0 ? stack.slice(i0) : [el, ...stack];
    for (const e of list) {
      const cs = getComputedStyle(e);
      if (+cs.opacity === 0 || cs.visibility === "hidden") continue;
      if (cs.backgroundImage && cs.backgroundImage !== "none" && !/^url\(.*\.svg/.test(cs.backgroundImage)) return null;
      const c = rgba(cs.backgroundColor);
      for (const ps of ["::before", "::after"]) { const q = getComputedStyle(e, ps); if (q.content !== "none" && q.backgroundImage !== "none") return null; }
      if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
    }
    if (!layers.length || layers[layers.length - 1].a < 1) return null;   // không thấy nền đặc (nền nằm ở lớp không đọc được): không đoán là trắng
    let base = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base);
    return base;
  };
  const out = [], seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode()); ) {
    const t = n.textContent.trim(); if (!t) continue;
    const el = n.parentElement; if (!el || seen.has(el)) continue; seen.add(el);
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    if (cs.visibility === "hidden" || +cs.opacity === 0 || r.width < 2 || r.height < 2 || el.closest("[hidden],[aria-hidden=true]")) continue;
    { const dt = el.closest("details:not([open])"); if (dt && !el.closest("summary")) continue; }   /* nội dung <details> đóng: có khung nhưng không vẽ */
    if (el.closest("svg")) continue;
    if (r.bottom < 0 || r.top > innerHeight || r.right <= 0 || r.left >= innerWidth) continue;   // ngoài khung nhìn: cuộn/--click để đo phần khác
    { // chữ đã cuộn ra ngoài khung cuộn/cắt của tổ tiên (overflow ≠ visible): không hiện thật, không đo
      const mx = r.left + r.width / 2, my = r.top + r.height / 2; let hid = false;
      for (let a = el.parentElement; a && a !== document.body && !hid; a = a.parentElement) {
        const o = getComputedStyle(a); if (o.overflowX === "visible" && o.overflowY === "visible") continue;
        const q = a.getBoundingClientRect(); if (mx < q.left || mx > q.right || my < q.top || my > q.bottom) hid = true;
      }
      if (hid) continue;
    }
    { // bị lớp phủ (sheet/modal/scrim) che: không đo chữ nằm phía sau
      const cx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), cy = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
      const top = document.elementFromPoint(cx, cy);
      if (top && !el.contains(top) && !top.contains(el) && top.closest('[aria-modal="true"], [class*="scrim"], .m-fs')) continue;
    }
    const fg = rgba(cs.color); if (!fg) continue;
    const bg = bgOf(el), px = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
    const need = px >= 24 || (px >= 18.66 && bold) ? 3 : 4.5;
    const label = (el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "")) + " «" + t.slice(0, 40) + "»";
    if (bg === "covered") continue;
    if (!bg) { out.push({ ok: null, label }); continue; }
    const k = ratio(over(fg, bg), bg);
    out.push({ ok: k >= need, k: +k.toFixed(2), need, label });
  }
  return out;
}

(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: "new" });
  let bad = 0;
  for (const url of urls) for (const theme of TH === "both" ? ["light", "dark"] : [TH]) {
    const p = await br.newPage();
    await p.evaluateOnNewDocument((theme, ls) => { localStorage.setItem("theme", theme); for (const kv of ls) { const i = kv.indexOf("="); localStorage.setItem(kv.slice(0, i), kv.slice(i + 1)); } }, theme, many("ls"));
    await p.setViewport({ width: W, height: H });
    await p.goto(url, { waitUntil: "load", timeout: 30000 });
    await new Promise((r) => setTimeout(r, 1500));
    for (const sel of many("click")) { await p.evaluate((s) => document.querySelector(s)?.click(), sel); await new Promise((r) => setTimeout(r, 700)); }
    const res = await p.evaluate(measure);
    const fails = res.filter((x) => x.ok === false), unk = res.filter((x) => x.ok === null).length;
    bad += fails.length;
    console.log((fails.length ? "✗ " : "✓ ") + url + " [" + theme + " " + W + "×" + H + "] đo " + res.length + " chữ, lỗi " + fails.length + (unk ? ", nền ảnh/gradient (tự nhìn): " + unk : ""));
    for (const f of fails.slice(0, 40)) console.log("   " + f.k + " < " + f.need + "  " + f.label);
    await p.close();
  }
  await br.close();
  console.log(bad ? "✗ có " + bad + " chỗ thiếu tương phản" : "✓ tương phản đạt");
  process.exit(bad ? 1 : 0);
})();
