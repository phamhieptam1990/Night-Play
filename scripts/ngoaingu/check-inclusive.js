/* KIỂM INCLUSIVE NGOẠI NGỮ (kế hoạch: docs/PLAN-NGOAINGU-INCLUSIVE.md). Chạy:
   NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-inclusive.js <url> [--theme=dark|light] [--ls=key=value]... [--click=selector]
     [--eval=js] [--size=WxH] [--base=http://localhost:3000] [--tag=ten] [--out=thu-muc] [--perf] [--extras] [--selftest]
   I1 chữ phóng (cỡ chữ của trang 130%, thử 150/200% bằng --ng-fs, zoom 200% ở 320px) · I3 Tab ×40 + viền focus · I4 nút/ảnh/heading
   I7 vùng chạm <44px, khoảng cách <8px, nút chính y<55% · --extras: I6 dòng/cỡ chữ, chuyển động giảm, ảnh lọc xám · --perf: 3G nhanh + CPU 4×.
   In bảng, exit 1 nếu có P1. Ảnh lưu ở --out (mặc định thư mục tạm). */
const fs = require("fs"), path = require("path"), os = require("os");
const A = process.argv.slice(2), opt = (k, d) => { const a = A.filter((x) => x.startsWith("--" + k + "=")).map((x) => x.slice(k.length + 3)); return a.length ? a : d === undefined ? [] : [d]; };
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- các hàm chạy TRONG trang (chuỗi hoá bằng toString) ---------- */
const inPage = {
  helpers() {
    const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05; };
    const desc = (e) => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
    const INT = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=menuitem],[role=switch],[role=checkbox],[tabindex]:not([tabindex="-1"])';
    window.__h = { vis, desc, INT };
  },
  /* cuộn hết mọi vùng cuộn rồi xem nút nổi (FAB) / dock đáy còn che chữ hoặc nút nào không */
  fabBottom() {
    const { vis, desc, INT } = window.__h, fab = [...document.querySelectorAll("#m-dict-btn")].filter(vis)[0];
    if (!fab) return { fab: false, hits: [] };
    const sc = [...document.querySelectorAll("*")].filter((e) => { const s = getComputedStyle(e); return /auto|scroll/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 4; });
    sc.forEach((e) => { e.scrollTop = e.scrollHeight; }); document.documentElement.style.scrollBehavior = "auto"; document.body.style.scrollBehavior = "auto"; window.scrollTo(0, document.documentElement.scrollHeight);
    const f = fab.getBoundingClientRect(), hits = [];
    for (const e of document.body.querySelectorAll("*")) {
      if (e === fab || fab.contains(e) || !vis(e)) continue;
      if (!(e.matches(INT) || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))) continue;
      const r = e.getBoundingClientRect(), x = Math.min(r.right, f.right) - Math.max(r.left, f.left), y = Math.min(r.bottom, f.bottom) - Math.max(r.top, f.top);
      if (x > 4 && y > 4 && x * y / (r.width * r.height) > 0.15 && r.bottom > 0 && r.top < innerHeight) hits.push(desc(e) + ' "' + e.textContent.trim().slice(0, 14) + '"');
    }
    return { fab: true, hits: hits.slice(0, 6), scrollers: sc.length };
  },
  /* tràn ngang, chữ bị cắt, chồng lên nhau */
  layout() {
    const { vis, desc, INT } = window.__h, out = { overflowX: 0, clipped: [], overlaps: [] }, vw = innerWidth;
    out.overflowX = Math.max(0, document.documentElement.scrollWidth - vw);
    const all = [...document.body.querySelectorAll("*")].filter(vis);
    for (const e of all) {
      const s = getComputedStyle(e), own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (own) { const r = e.getBoundingClientRect(); let a = e.parentElement;
        for (let k = 0; a && a !== document.body && k < 8; k++, a = a.parentElement) { const as = getComputedStyle(a); if (!/hidden|clip/.test(as.overflowX + as.overflowY)) continue;
          const ar = a.getBoundingClientRect();
          if (ar.width > 20 && r.right > ar.right + 3 && r.left < ar.right && r.left >= ar.left - 2) { out.clipped.push(desc(e) + ' "' + e.textContent.trim().slice(0,
            24) + '" cắt bởi ' + desc(a)); break; } } }
      if (own && e.getBoundingClientRect().height > 4 && /hidden|clip/.test(s.overflowX + s.overflowY) && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 2)
        && s.textOverflow !== "ellipsis" && !/^(html|body)$/i.test(e.tagName))
        out.clipped.push(desc(e) + ' "' + e.textContent.trim().slice(0, 24) + '"');
      if (own && s.textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 2 && e.clientWidth < 60) out.clipped.push(desc(e) + " (…)");
    }
    const reach = (e) => { const r = e.getBoundingClientRect(), x = Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 1), y = Math.min(Math.max(r.top + r.height / 2, 1), innerHeight - 1);
      return r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight && document.elementsFromPoint(x, y).includes(e); };
    const boxes = all.filter((e) => (e.matches(INT) || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) && reach(e)).slice(0, 700);
    const floats = (e) => { for (; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === "fixed") return true; return false; };
      // nút nổi/dock: nội dung cuộn trượt dưới là bình thường
    const R = boxes.map((e) => e.getBoundingClientRect());
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j]; if (a.contains(b) || b.contains(a)) continue;
      const x = Math.min(R[i].right, R[j].right) - Math.max(R[i].left, R[j].left), y = Math.min(R[i].bottom, R[j].bottom) - Math.max(R[i].top, R[j].top);
      if (x <= 2 || y <= 2) continue;
      const small = Math.min(R[i].width * R[i].height, R[j].width * R[j].height);
      if (x * y / small > 0.3) {
        const ia = a.matches(INT) || !!a.closest(INT), ib = b.matches(INT) || !!b.closest(INT);
        if (!(ia && ib && a.closest(INT) === b.closest(INT))) out.overlaps.push({ fab: floats(a) || floats(b), a: desc(a) + ' "' + a.textContent.trim().slice(0,
          14) + '"', b: desc(b) + ' "' + b.textContent.trim().slice(0, 14) + '"', both: ia && ib });
      }
    }
    out.overlaps = out.overlaps.slice(0, 12); out.clipped = [...new Set(out.clipped)].slice(0, 12); return out;
  },
  /* trạng thái focus hiện tại: tên, vị trí, có viền không */
  focusInfo() {
    const e = document.activeElement; if (!e || e === document.body) return null;
    const { desc } = window.__h, r = e.getBoundingClientRect(), pick = (el) => { const s = getComputedStyle(el); return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow,
      s.borderColor, s.backgroundColor, s.textDecorationLine].join("|"); };
    const on = getComputedStyle(e), outline = on.outlineStyle !== "none" && parseFloat(on.outlineWidth) > 0 && !/rgba\(\d+, \d+, \d+, 0\)/.test(on.outlineColor);
    const anc = [e.parentElement, e.parentElement && e.parentElement.parentElement].filter(Boolean), pa = anc.map(pick); const a = pick(e); e.blur(); const b = pick(e);
      const pb = anc.map(pick); e.focus({ preventScroll: true });
    const parentRing = pa.some((x, i) => x !== pb[i]);
    const sh = on.boxShadow !== "none" && a.split("|")[3] !== b.split("|")[3];
    const other = a !== b || parentRing; const s = getComputedStyle(e);
    return { d: desc(e), n: (e.getAttribute("aria-label") || e.textContent || e.value || "").trim().slice(0, 20), ring: outline || sh || other, strong: outline || sh,
      shown: r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && s.visibility !== "hidden", y: Math.round(r.top) };
  },
  /* tên truy cập, alt, heading, aria-live */
  a11y() {
    const { vis, desc, INT } = window.__h, out = { unnamed: [], noalt: [], h1: 0, headings: [], jumps: [], live: 0, nolang: !document.documentElement.lang };
    const nameOf = (e) => {
      const lb = e.getAttribute("aria-labelledby"); if (lb) { const t = lb.split(/\s+/).map((i) => (document.getElementById(i) || {}).textContent || "").join(" ").trim(); if (t) return t; }
      const al = (e.getAttribute("aria-label") || "").trim(); if (al) return al;
      if (e.labels && e.labels.length && [...e.labels].some((l) => l.textContent.trim())) return "label";
      if ((e.textContent || "").replace(/\s+/g, "").length > 0) return "text";
      if (e.querySelector("img[alt]:not([alt=''])")) return "alt"; if ((e.getAttribute("title") || "").trim()) return "title";
      if (e.tagName === "INPUT" && (e.value || e.placeholder)) return "value"; return "";
    };
    for (const e of document.querySelectorAll(INT)) if (vis(e) && !e.matches("[tabindex]:not(a,button,input,select,textarea)") && !nameOf(e)) out.unnamed.push(desc(e));
    for (const e of document.querySelectorAll("img")) if (vis(e) && !e.hasAttribute("alt") && e.getAttribute("role") !== "presentation") out.noalt.push(desc(e) + " " + (e.getAttribute("src")
      || "").slice(-30));
    let last = 0;
    for (const h of document.querySelectorAll("h1,h2,h3,h4,h5,h6,[role=heading]")) { const hs = getComputedStyle(h); if (hs.display === "none" || hs.visibility === "hidden"
      || h.closest("[hidden],[aria-hidden=true]")) continue; const l = +h.tagName[1] || +h.getAttribute("aria-level") || 2; if (l === 1) out.h1++; out.headings.push(l);
      if (last && l > last + 1) out.jumps.push("h" + last + "→h" + l + ' "' + h.textContent.trim().slice(0, 18) + '"'); last = l; }
    out.live = document.querySelectorAll("[aria-live],[role=status],[role=alert]").length; return out;
  },
  /* vùng chạm */
  targets() {
    const { vis, desc, INT } = window.__h, els = [...document.querySelectorAll(INT)].filter((e) => vis(e) && !e.disabled), vh = innerHeight, small = [], gaps = [], primary = [];
    const rs = els.map((e) => e.getBoundingClientRect());
    els.forEach((e, i) => { const r = rs[i]; if (r.bottom < 0 || r.top > vh || r.right < 0) return;
      if (r.width < 44 || r.height < 44) small.push({ d: desc(e) + ' "' + (e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 14) + '"', w: Math.round(r.width),
        h: Math.round(r.height) });
      if (/primary|cta|start|submit|check|next|go|play|btn-main|\bmain\b/i.test(e.className + " " + e.id) && r.width > 60) primary.push({ d: desc(e),
        cy: Math.round((r.top + r.height / 2) / vh * 100) }); });
    for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
      const a = rs[i], b = rs[j]; if (els[i].contains(els[j]) || els[j].contains(els[i]) || a.top > vh || b.top > vh) continue;
      if (a.width >= 44 && a.height >= 44 && b.width >= 44 && b.height >= 44) continue;
      const gx = Math.max(a.left - b.right, b.left - a.right), gy = Math.max(a.top - b.bottom, b.top - a.bottom);
      if (gx < 8 && gy < 8 && !(gx < 0 && gy < 0)) { gaps.push(desc(els[i]) + " ~ " + desc(els[j])); }
    }
    return { total: els.length, small, gaps: gaps.slice(0, 10), primary: primary.slice(0, 6) };
  },
  /* dễ đọc */
  readable() {
    const { vis } = window.__h, b = getComputedStyle(document.body), res = { body: parseFloat(b.fontSize), lh: 0, maxCh: 0, maxChD: "", small: 0, italicLong: 0, upperLong: 0 };
    const lh = b.lineHeight === "normal" ? 1.2 : parseFloat(b.lineHeight) / parseFloat(b.fontSize); res.lh = +lh.toFixed(2);
    const ps = [...document.querySelectorAll("p,li,dd,blockquote,.desc,.sub")].filter((e) => vis(e) && e.textContent.trim().length > 60);
    for (const p of ps) { const s = getComputedStyle(p), fs = parseFloat(s.fontSize), r = p.getBoundingClientRect(), l = s.lineHeight === "normal" ? 1.2 : parseFloat(s.lineHeight) / fs;
      const ch = r.width / (fs * 0.5); if (ch > res.maxCh) { res.maxCh = Math.round(ch); res.maxChD = window.__h.desc(p); }
      if (fs < 12) res.small++; if (s.fontStyle === "italic" && p.textContent.length > 80) res.italicLong++; if (s.textTransform === "uppercase" && p.textContent.length > 40) res.upperLong++;
      if (r.height > fs * l * 1.5 && l < 1.4 && fs >= 12) res.lhLow = (res.lhLow || 0) + 1; }
    res.fonts = [...new Set([...document.querySelectorAll("p,li,span,a,button,h1,h2,h3")].filter(vis).map((e) => parseFloat(getComputedStyle(e).fontSize)))].sort((x, y) => x - y).slice(0, 4);
    return res;
  },
  anims() { return document.getAnimations().filter((a) => a.playState === "running" && (a.effect.getTiming().iterations === Infinity
    || a.effect.getTiming().duration > 400)).map((a) => (a.animationName || a.transitionProperty || "anim") + "@" + (a.effect.target ? window.__h.desc(a.effect.target) : "")).slice(0, 10); },
};
const inject = (page) => page.evaluate(inPage.helpers);
const call = async (page, name) => { await inject(page); return page.evaluate(inPage[name]); };

/* ---------- chạy 1 trang ---------- */
async function audit(browser, url, o) {
  const F = []; const add = (p, id, msg, where) => F.push({ p, id, msg, where: where || "" });
  const [w, h] = (o.size || "375x553").split("x").map(Number), shots = [];
  const page = await browser.newPage(); await page.evaluateOnNewDocument(() => { const E = window.EventSource; window.EventSource = function (u, o) { return /__reload/.test(String(u)) ? { close() {}, set onmessage(f) {} } : new E(u, o); }; });   // tắt hot-reload dev
  const cdp = await page.target().createCDPSession();
  const setSize = (ww, hh, dsf) => page.setViewport({ width: ww, height: hh, deviceScaleFactor: dsf || 2, isMobile: true, hasTouch: true });
  await setSize(w, h);
  await page.evaluateOnNewDocument((ls, theme) => { try { if (theme) localStorage.setItem("theme", theme); ls.forEach((kv) => { const i = kv.indexOf("="); localStorage.setItem(kv.slice(0,
    i), kv.slice(i + 1)); }); } catch (e) {} }, o.ls, o.theme || "");
  let t0 = Date.now(), perf = null;
  if (o.perf) {
    await cdp.send("Network.enable"); await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 562, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); let bytes = 0, reqs = 0;
    cdp.on("Network.loadingFinished", (e) => { bytes += e.encodedDataLength; reqs++; });
    await page.evaluateOnNewDocument(() => { window.__pt = {};
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.name === "first-contentful-paint") window.__pt.fcp = Math.round(e.startTime); })).observe({ type: "paint", buffered: true });
      new PerformanceObserver((l) => { const e = l.getEntries().pop(); window.__pt.lcp = Math.round(e.startTime); }).observe({ type: "largest-contentful-paint", buffered: true }); });
    t0 = Date.now(); await page.goto(url, { waitUntil: "load", timeout: 60000 }).catch(() => {}); const ms = Date.now() - t0; await sleep(1500);
    const pt = await page.evaluate(() => window.__pt || {}); perf = { kb: Math.round(bytes / 1024), reqs, loadMs: ms, ...pt };
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    if (perf.kb > 1500) add("P3", "I7", "Trang nặng " + perf.kb + " KB / " + perf.reqs + " yêu cầu"); if (perf.loadMs > 4000 || (perf.lcp || 0) > 4000) add("P3", "I7",
      "Tải chậm ở 3G nhanh + CPU 4×: load " + perf.loadMs + "ms, LCP " + (perf.lcp || "?") + "ms");
  } else { await page.goto(url, { waitUntil: "domcontentloaded", timeout: 8000 }).catch(() => {}); }
  await sleep(2500);
  const tap = async (sel) => { const bb = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: "center" });
    const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
    if (!bb) { add("P2", "setup", "Không thấy phần tử " + sel); return; } await page.touchscreen.tap(bb.x, bb.y); await sleep(900); };
  if (o.click) await tap(o.click);
  if (o.eval) { await page.evaluate(o.eval).catch((e) => add("P3", "setup", "eval lỗi " + e.message)); await sleep(1200); }
  const shot = async (n) => { const f = path.join(o.out, o.tag + "-" + n + ".png"); await page.screenshot({ path: f }).catch(() => {}); shots.push(f); return f; };
  const base = await shot("100");

  /* I1: phóng chữ — đo cơ sở rồi so với 130% (cỡ lớn nhất của trang), 150%, 200%, zoom 200%@320 */
  const lay0 = await call(page, "layout"), known = new Set(lay0.clipped);
  const setFs = (v) => page.evaluate((x) => { document.documentElement.style.setProperty("--ng-fs", String(x)); window.dispatchEvent(new Event("resize")); }, v);
  const zoomRuns = [["130%", 1.3, 150], ["150%", 1.5, 150], ["200%", 2, 200]];
  const lvl = { "130%": "P1", "150%": "P1", "200%": "P2" };
  for (const [name, v] of zoomRuns) {
    await setFs(v); await sleep(500); const L = await call(page, "layout"), f = await shot("fs" + name.replace("%", ""));
    const newClip = L.clipped.filter((c) => !known.has(c)), newOv = L.overlaps.filter((x) => !lay0.overlaps.some((y) => y.a === x.a && y.b === x.b));
    if (newClip.length) add(lvl[name], "I1", "Chữ " + name + " bị cắt: " + newClip.slice(0, 4).join("; "), f);
    const ovN = newOv.filter((x) => !x.fab), ovF = newOv.filter((x) => x.fab);
    if (ovN.length) add(lvl[name], "I1", "Chữ " + name + " chồng nhau: " + ovN.slice(0, 3).map((x) => x.a + " × " + x.b).join("; "), f);
    if (ovF.length) add("P3", "FAB", "Nút linh vật che " + ovF.length + " mục ở " + name + ": " + ovF.slice(0, 2).map((x) => x.a + " × " + x.b).join("; "), f);
    if (L.overflowX > 2 && !lay0.overflowX) add("P2", "I1", "Tràn ngang " + L.overflowX + "px ở " + name, f);
  }
  for (const [name, v] of [["100%", 1], ["150%", 1.5]]) {
    await setFs(v); await sleep(500); const fb = await call(page, "fabBottom"), ff = fb.hits.length ? await shot("fabbottom" + name.replace("%", "")) : null;
    if (fb.hits.length) add("P2", "FAB", "Cuộn hết ở " + name + " nút linh vật vẫn che: " + fb.hits.join("; "), ff);
    await page.evaluate(() => { document.querySelectorAll("*").forEach((e) => { if (e.scrollTop) e.scrollTop = 0; }); scrollTo(0, 0); });
  }
  await setFs(1); await sleep(300);
  await setSize(160, Math.round(h / 2), 4); await sleep(700); const Lz = await call(page, "layout"), fz = await shot("zoom200");
  if (Lz.overflowX > 4) add("P2", "I1", "Zoom trình duyệt 200% ở 320px: cuộn ngang " + Lz.overflowX + "px", fz);
  if (Lz.clipped.filter((c) => !known.has(c)).length) add("P2", "I1", "Zoom 200%@320 chữ bị cắt: " + Lz.clipped.filter((c) => !known.has(c)).slice(0, 3).join("; "), fz);
  await setSize(w, h); await sleep(600);
  if (lay0.overflowX > 2) add("P2", "I1", "Tràn ngang " + lay0.overflowX + "px ngay ở 100%", base);
  for (const x of lay0.overlaps) add(x.fab ? "P3" : x.both ? "P2" : "P3", x.fab ? "FAB" : "I1", "Chồng nhau ở 100%: " + x.a + " × " + x.b, base);
  for (const c of lay0.clipped) add("P3", "I1", "Chữ cắt ở 100%: " + c, base);

  /* I3: Tab ×40 */
  await page.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.scrollTo(0, 0); });
  await inject(page); const seq = [], tot = (await page.evaluate(inPage.targets)).total;
  for (let i = 0; i < 40; i++) { await page.keyboard.press("Tab"); await sleep(40); seq.push(await page.evaluate(inPage.focusInfo).catch(async () => { await inject(page); return page.evaluate(inPage.focusInfo); })); }
  const f3 = await shot("tab"), ok = seq.filter(Boolean), uniq = new Set(ok.map((s) => s.d + s.n)).size;
  const noRing = [...new Set(ok.filter((s) => !s.ring).map((s) => s.d + ' "' + s.n + '"'))], hidden = [...new Set(ok.filter((s) => !s.shown).map((s) => s.d + ' "' + s.n + '"'))];
  let run = 1, maxRun = 1; for (let i = 1; i < seq.length; i++) { run = seq[i] && seq[i - 1] && seq[i].d === seq[i - 1].d && seq[i].n === seq[i - 1].n ? run + 1 : 1; maxRun = Math.max(maxRun, run); }
  if (ok.length === 0) add("P1", "I3", "Tab không tới được phần tử nào", f3);
  else if ((uniq < Math.min(4, tot) && tot > 3) || maxRun >= 6 || (tot >= 8 && uniq < tot * 0.5 && uniq < 20)) add("P1", "I3",
    "Có thể kẹt bàn phím: " + uniq + " phần tử khác nhau/40 lần Tab (có " + tot + " mục tương tác), lặp liên tiếp " + maxRun, f3);
  if (noRing.length) add("P2", "I3", "Không thấy viền focus (" + noRing.length + "): " + noRing.slice(0, 5).join("; "), f3);
  if (hidden.length) add("P2", "I3", "Focus vào phần tử ẩn/ngoài màn (" + hidden.length + "): " + hidden.slice(0, 5).join("; "), f3);
  const lost = seq.filter((s) => s === null).length; if (lost > 10 && ok.length) add("P3", "I3", "Focus rơi về body " + lost + "/40 lần Tab");
  await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());

  /* I4 */
  const a = await call(page, "a11y");
  if (a.unnamed.length) add("P1", "I4", "Nút/liên kết không tên (" + a.unnamed.length + "): " + [...new Set(a.unnamed)].slice(0, 6).join("; "), base);
  if (a.noalt.length) add("P2", "I4", "Ảnh thiếu alt (" + a.noalt.length + "): " + [...new Set(a.noalt)].slice(0, 4).join("; "), base);
  if (a.h1 !== 1) add("P2", "I4", "Số h1 = " + a.h1 + " (cần 1)", base); if (a.jumps.length) add("P3", "I4", "Heading nhảy cấp: " + a.jumps.slice(0, 3).join("; "), base);
  if (a.nolang) add("P2", "I4", "<html> thiếu lang"); if (!a.live) add("P3", "I4", "Không có vùng aria-live/role=status");
  let snapN = 0; try { const snap = await page.accessibility.snapshot({ interestingOnly: false }); (function walk(n) { if (/^(button|link)$/.test(n.role) && !(n.name || "").trim()) snapN++;
    (n.children || []).forEach(walk); })(snap); } catch (e) {}
  if (snapN && !a.unnamed.length) add("P1", "I4", "Cây accessibility: " + snapN + " nút/liên kết không tên", base);

  /* I7 */
  const t = await call(page, "targets"), vh = h;
  const tiny = t.small.filter((s) => s.w < 32 || s.h < 32);
  if (tiny.length) add("P2", "I7", "Vùng chạm <32px (" + tiny.length + "/" + t.total + "): " + tiny.slice(0, 5).map((s) => s.d + " " + s.w + "×" + s.h).join("; "), base);
  const mid = t.small.length - tiny.length; if (mid > 0) add("P3", "I7", "Vùng chạm 32–43px: " + mid + " phần tử, vd " + t.small.filter((s) => s.w >= 32 && s.h >= 32).slice(0,
    3).map((s) => s.d + " " + s.w + "×" + s.h).join("; "), base);
  if (t.gaps.length) add("P3", "I7", "Hai nút nhỏ sát nhau <8px: " + t.gaps.slice(0, 3).join("; "), base);
  for (const p of t.primary) if (p.cy < 55) add("P3", "I7", "Nút chính ở y=" + p.cy + "% màn (<55%, xa ngón cái): " + p.d, base);

  /* thêm: I6, chuyển động, lọc xám */
  let rd = null; if (o.extras) {
    rd = await call(page, "readable");
    if (rd.body < 15) add("P3", "I6", "Cỡ chữ thân " + rd.body + "px (<15)"); if (rd.lh < 1.4) add("P3", "I6", "Giãn dòng thân " + rd.lh + " (<1.4)");
    if (rd.maxCh > 75) add("P3", "I6", "Dòng dài ~" + rd.maxCh + " ký tự (>75): " + rd.maxChD); if (rd.small) add("P3", "I6", rd.small + " đoạn chữ <12px"); if (rd.lhLow) add("P3", "I6",
      rd.lhLow + " đoạn giãn dòng <1.4");
    if (rd.italicLong) add("P3", "I6", rd.italicLong + " đoạn dài in nghiêng"); if (rd.upperLong) add("P3", "I6", rd.upperLong + " đoạn dài VIẾT HOA");
    const before = await page.evaluate(inPage.anims); await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]); await sleep(900);
    const after = await page.evaluate(inPage.anims); if (after.length) add("P2", "motion", "prefers-reduced-motion vẫn còn animation lớn/vô hạn (" + after.length + "): " + after.slice(0,
      4).join("; "));
    await page.emulateMediaFeatures([]); await page.addStyleTag({ content: "html{filter:grayscale(1)!important}" }); await sleep(300); await shot("gray");
    rd.anims = before.length;
  }
  await page.close(); return { url, F, shots, perf, a, t, rd };
}

const ORDER = { P1: 0, P2: 1, P3: 2 };
function print(r, tag) {
  console.log("\n== " + tag + "  " + r.url); const c = { P1: 0, P2: 0, P3: 0 };
  if (r.perf) console.log("   tải 3G nhanh+CPU4×: " + r.perf.kb + " KB, " + r.perf.reqs + " yêu cầu, load " + r.perf.loadMs + "ms, FCP " + (r.perf.fcp || "?") + ", LCP " + (r.perf.lcp || "?"));
  console.log("   I4: h1=" + r.a.h1 + " heading=" + r.a.headings.join("") + " live=" + r.a.live + " | I7: " + r.t.total + " mục tương tác, " + r.t.small.length + " <44px");
  for (const f of r.F.sort((x, y) => ORDER[x.p] - ORDER[y.p])) { c[f.p]++; console.log("  " + f.p + " " + f.id.padEnd(6) + " " + f.msg + (f.where ? "  [" + path.basename(f.where) + "]" : "")); }
  console.log("   => P1:" + c.P1 + " P2:" + c.P2 + " P3:" + c.P3); return c.P1;
}

async function selftest(browser, out) {
  const html = '<!doctype html><html><head><meta charset=utf-8><style>*{outline:none}button:focus{outline:none}a{display:block}</style></head><body>' +
    '<h1>A</h1><h1>B</h1><h4>x</h4><button></button><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw="><button style="width:20px;height:20px">x</button>' +
    '<div style="width:100px;height:20px;overflow:hidden"><span style="display:inline-block;width:300px">texttexttexttexttext</span>text text text</div></body></html>';
  const f = path.join(out, "selftest.html"); fs.writeFileSync(f, html);
  const r = await audit(browser, "file://" + f, { ls: [], out, tag: "selftest", extras: false });
  const has = (id, re) => r.F.some((x) => x.id === id && re.test(x.msg));
  const checks = [["nút không tên", has("I4", /không tên/)], ["ảnh thiếu alt", has("I4", /alt/)], ["2 h1", has("I4", /h1/)], ["vùng chạm nhỏ", has("I7", /<32/)], ["thiếu viền focus",
    has("I3", /viền focus/)]];
  checks.forEach(([n, ok]) => console.log((ok ? "  ✓ " : "  ✗ ") + n)); const bad = checks.filter((c) => !c[1]).length; console.log(bad ? "SELFTEST HỎNG" : "SELFTEST ✓"); return bad;
}

(async () => {
  const puppeteer = require("puppeteer-core"), out = opt("out", path.join(os.tmpdir(), "inclusive"))[0]; fs.mkdirSync(out, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox", "--allow-file-access-from-files"] });
  try {
    if (A.includes("--selftest")) { process.exitCode = (await selftest(browser, out)) ? 1 : 0; return; }
    const arg = A.find((x) => !x.startsWith("--")); if (!arg) { console.error("Cần <url>. Xem đầu tệp."); process.exitCode = 2; return; }
    const url = /^https?:|^file:/.test(arg) ? arg : opt("base", "http://localhost:3000")[0] + arg;
    const o = { ls: opt("ls"), theme: opt("theme", "")[0], click: opt("click", "")[0], eval: opt("eval", "")[0], size: opt("size", "")[0], out, perf: A.includes("--perf"),
      extras: A.includes("--extras"),
      tag: opt("tag", url.replace(/^https?:\/\/[^/]+/, "").replace(/\W+/g, "_").slice(0, 40) || "page")[0] };
    const r = await audit(browser, url, o); const p1 = print(r, o.tag + (o.theme ? "/" + o.theme : "")); if (A.includes("--json")) fs.writeFileSync(path.join(out, o.tag + ".json"),
      JSON.stringify(r, null, 1));
    process.exitCode = p1 ? 1 : 0;
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(2); });
