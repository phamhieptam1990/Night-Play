/* KIỂM TƯƠNG PHẢN TRẠNG THÁI ACTIVE (đang chọn / đang đọc / bật) của Ngoại Ngữ, mobile 375×553.
   Chạy: NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-active-contrast.js [--base=http://localhost:3000] [--lang=vi|en|both]
         [--theme=both] [--ids=default,buddy,lost-toy] [--page=tu-vung] [--clicks=10] [--shot=thư-mục]
   Mỗi (trang, theme, linh vật): tìm phần tử active (.on .active .sel .selected .playing .speaking .reading .current,
   aria-selected/pressed/current/checked=true…), bấm thử tab/chip/công tắc/nút loa rồi tìm tiếp. Đo chữ (nền hiệu dụng, gradient lấy
   điểm dừng xấu nhất, alpha/opacity cộng dồn) < 4.5 (chữ lớn < 3) và icon svg < 3. In selector + tệp CSS nghi ngờ. Mã 1 nếu có vi phạm. */
const pp = require("puppeteer-core");
const A = process.argv.slice(2), opt = (k, d) => { const a = A.find((x) => x.startsWith("--" + k + "=")); return a ? a.split("=").slice(1).join("=") : d; };
const BASE = opt("base", "http://localhost:3000"), LANG = opt("lang", "both"), TH = opt("theme", "both"), CL = +opt("clicks", 10), SHOT = opt("shot", "");
const IDS = opt("ids", "default,buddy,lost-toy").split(",");
const VI = { "": "", hoc: "hoc", "tu-vung": "tu-vung", "tinh-huong": "tinh-huong", "lo-trinh": "lo-trinh", "luyen-nghe": "luyen-nghe", "luyen-doc": "luyen-doc", "kiem-tra-trinh-do": "kiem-tra-trinh-do", "cong-cu": "cong-cu", "chung-chi": "chung-chi", "goi-ai": "goi-ai", "hoc-cung-ai": "hoc-cung-ai" };
const EN = { "": "", hoc: "learn", "tu-vung": "vocab", "tinh-huong": "situations", "lo-trinh": "plans", "luyen-nghe": "listening", "luyen-doc": "reading", "kiem-tra-trinh-do": "placement-test", "cong-cu": "tools", "chung-chi": "certificate", "goi-ai": "coming-soon", "hoc-cung-ai": "learn-with-ai" };
const only = opt("page", "");
const pages = [];
for (const k of Object.keys(VI)) {
  if (only && k !== only) continue;
  if (LANG !== "en") pages.push({ key: "vi/" + (k || "home"), url: "/ngoaingu/" + (VI[k] ? VI[k] + "/" : "") });
  if (LANG !== "vi") pages.push({ key: "en/" + (k || "home"), url: "/en/ngoaingu/" + (EN[k] ? EN[k] + "/" : "") });
}
const ACTIVE = ".on,.active,.is-on,.is-active,.sel,.selected,.playing,.speaking,.reading,.current,.is-playing,.is-reading,.is-speaking,.cur,.checked,.is-sel,.is-current,[aria-selected=true],[aria-pressed=true],[aria-current=true],[aria-current=page],[aria-checked=true]";
const FORCE = '.vc-tile,.spk-on,.spk-btn,.vc-round.hear,.vc-more-s,.sa-hear,[data-say],[data-speak]';
const CLICKABLE = '[role=tab],[role=switch],.chip,.tab,.pill,.seg button,button[aria-pressed],button[class*=spk],button[class*=speak],button[class*=play],[class*=listen],[class*=tgl],[class*=toggle],label';

function measure(ACTIVE) {
  const rgba = (s) => { s = String(s); const c = s.match(/color\(srgb\s+([^)]+)\)/);
    if (c) { const p = c[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p.length > 3 ? p[3] : 1 }; }
    const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const lum = (c) => 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const over = (t, b) => ({ r: t.r * t.a + b.r * (1 - t.a), g: t.g * t.a + b.g * (1 - t.a), b: t.b * t.a + b.b * (1 - t.a), a: 1 });
  const gradColors = (bi) => (bi.match(/(rgba?\([^)]+\)|color\(srgb[^)]+\))/g) || []).map(rgba).filter(Boolean);
  // trả về danh sách nền khả dĩ (mỗi gradient cho nhiều biến thể), hoặc null nếu là ảnh
  function bgVariants(el) {
    const chain = []; for (let e = el; e; e = e.parentElement) chain.push(e);
    let variants = [[]]; let opaque = false;
    for (const e of chain) {
      const cs = getComputedStyle(e); let layerSet = null;
      if (cs.backgroundImage && cs.backgroundImage !== "none") {
        if (/gradient/.test(cs.backgroundImage)) { let g = gradColors(cs.backgroundImage);
          const big = e !== el && e.getBoundingClientRect().width * e.getBoundingClientRect().height > 6 * el.getBoundingClientRect().width * el.getBoundingClientRect().height;
          if (big && g.length > 1) { const opq = g.filter((c) => c.a >= 0.5).sort((a, b) => lum(a) - lum(b)); g = opq.length ? [opq[Math.floor(opq.length / 2)]] : []; }   /* nền trang/panel lớn: lấy điểm dừng trung vị, không xét từng glow */
          if (g.length) layerSet = g; }
        else if (/url\(/.test(cs.backgroundImage) && !/\.svg/.test(cs.backgroundImage)) return null;
      }
      const c = rgba(cs.backgroundColor);
      const op = +cs.opacity;
      if (layerSet) { variants = variants.flatMap((v) => layerSet.map((g) => [...v, g])); if (layerSet.every((g) => g.a >= 1)) opaque = true; }
      if (c && c.a > 0) { variants = variants.map((v) => [...v, c]); if (c.a >= 1) opaque = true; }
      if (opaque) break; void op;
    }
    return variants.map((v) => { let base = { r: 255, g: 255, b: 255, a: 1 }; if (!opaque) base = matchPage(); for (const l of v.slice().reverse()) base = over(l, base); return base; });
  }
  const matchPage = () => rgba(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 };
  const op = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 2 && r.height > 2 && cs.visibility !== "hidden" && cs.display !== "none" && !el.closest("[hidden],[aria-hidden=true],details:not([open])") && op(el) > 0.3; };
  const sel = (el) => el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".") : "");
  const out = [], seen = new Set();
  const act = [...document.querySelectorAll(ACTIVE)].filter((e) => !e.closest("svg") && vis(e));
  for (const root of act) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode()); ) {
      const t = n.textContent.trim(); if (!t) continue; const el = n.parentElement; if (!el || seen.has(el) || !vis(el)) continue; seen.add(el);
      const cs = getComputedStyle(el); const fg = rgba(cs.color); const bgs = bgVariants(el); if (!fg || !bgs) continue;
      const px = parseFloat(cs.fontSize), need = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700) ? 3 : 4.5; const o = op(el);
      const k = Math.min(...bgs.map((b) => ratio(over({ ...fg, a: fg.a * o }, b), b)));
      if (k < need) out.push({ k: +k.toFixed(2), need, kind: "chữ", sel: sel(el), root: sel(root), t: t.slice(0, 24), fg: cs.color, bg: bgs.map((b) => [b.r, b.g, b.b].map(Math.round).join(",")).join("|") });
    }
    for (const sv of root.querySelectorAll("svg")) {
      if (seen.has(sv) || !vis(sv)) continue; seen.add(sv); const cs = getComputedStyle(sv);
      const cands = []; const walk = [sv, ...sv.querySelectorAll("path,circle,rect,line,polyline,polygon,ellipse")];
      for (const s of walk) { const k = getComputedStyle(s); const fl = rgba(k.fill), st = rgba(k.stroke); if (fl && fl.a > 0.1 && k.fill !== "none") cands.push(fl); if (st && st.a > 0.1 && k.stroke !== "none" && parseFloat(k.strokeWidth) > 0) cands.push(st); if (cands.length) break; }
      const c = cands[0] || (cs.fill === "currentcolor" ? rgba(cs.color) : null); const bgs = bgVariants(sv.parentElement || sv); if (!c || !bgs) continue;
      const o = op(sv); const k = Math.min(...bgs.map((b) => ratio(over({ ...c, a: c.a * o }, b), b)));
      if (k < 3) out.push({ k: +k.toFixed(2), need: 3, kind: "icon", sel: sel(sv), root: sel(root), t: "", fg: "" });
    }
  }
  return { n: act.length, out };
}

function cssHint(sel, files) { const cls = (sel.root.match(/\.[\w-]+/g) || []).concat(sel.sel.match(/\.[\w-]+/g) || []); const hit = new Set(); for (const c of cls) for (const f of files[c] || []) hit.add(f); return [...hit].slice(0, 4).join(", "); }

(async () => {
  const fs = require("fs"), path = require("path"); const cssDir = path.join(__dirname, "../../landing/ngoaingu/css"); const idx = {};
  for (const f of fs.readdirSync(cssDir).filter((x) => x.endsWith(".css"))) { const t = fs.readFileSync(path.join(cssDir, f), "utf8"); for (const m of t.matchAll(/\.([\w-]+)/g)) (idx["." + m[1]] ||= new Set()).add(f); }
  for (const k in idx) idx[k] = [...idx[k]].filter((f) => idx[k].size < 8 || true).slice(0, 4);
  const br = await pp.launch({ executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  const jobs = []; for (const pg of pages) for (const th of TH === "both" ? ["light", "dark"] : [TH]) for (const id of IDS) jobs.push({ pg, th, id });
  const agg = new Map(); let done = 0, loaded = 0;
  async function run(j) {
    const p = await br.newPage();
    try {
      if (["cyber-fox", "mang", "ho-phap", "hoa-si", "lap-trinh", "huong-nghiep"].includes(j.id)) {   // bạn chỉ của Tin học 10: thêm id vào IDS của persona-theme.js khi đo
        await p.setRequestInterception(true);
        p.on("request", async (rq) => {
          if (!/persona-theme\.js/.test(rq.url())) return rq.continue();
          const t = await (await fetch(rq.url())).text();
          rq.respond({ status: 200, contentType: "application/javascript", body: t.replace('"rainy-day"]', '"rainy-day", "' + j.id + '"]').replace('"Misty"]', '"Misty", "' + j.id + '"]') });
        });
      }
      await p.evaluateOnNewDocument((th, id) => { localStorage.setItem("theme", th); if (id !== "default") localStorage.setItem("ng-rp-persona", id); }, j.th, j.id);
      await p.setViewport({ width: 375, height: 553, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      const r = await p.goto(BASE + j.pg.url, { waitUntil: "domcontentloaded", timeout: 15000 }); if (!r || r.status() >= 400) return; loaded++;
      await new Promise((r) => setTimeout(r, 1800));
      const rec = async (tag) => { const m = await p.evaluate(measure, ACTIVE); for (const v of m.out) { const key = [j.pg.key, v.kind, v.root, v.sel].join("|"); const e = agg.get(key) || { ...v, page: j.pg.key, combos: new Set(), min: 99 }; e.combos.add(j.th + "/" + j.id); e.min = Math.min(e.min, v.k); e.tag = e.tag || tag; agg.set(key, e); } };
      await rec("load");
      // đi sâu vào thẻ từ / bài (nơi có trạng thái đang đọc): bấm chủ đề/thẻ đầu tiên rồi đo như trên
      if (j.pg.key.endsWith("tu-vung")) { await p.waitForSelector(".vs-topic", { timeout: 6000 }).catch(() => {}); await p.evaluate(() => document.querySelector(".vs-topic")?.click()); await p.waitForSelector(".vc-tile", { timeout: 6000 }).catch(() => {}); await new Promise((r) => setTimeout(r, 800)); await rec("card"); }
      // dock đáy Từ vựng: gõ "home" ở ô tra để hiện nút loa dock (.m-dk-hear) rồi đo cả lúc nghỉ lẫn lúc đang đọc (ép .speaking + aria-pressed)
      if (j.pg.key.endsWith("tu-vung")) { const inp = await p.$(".m-dk .vs-input"); if (inp) { await inp.click().catch(() => {}); await inp.type("home").catch(() => {}); await p.keyboard.press("Enter"); await new Promise((r) => setTimeout(r, 1500)); await rec("dock-rest");
        await p.evaluate(() => { const h = document.querySelector(".m-dk-hear"); if (h) { h.classList.add("speaking"); h.setAttribute("aria-pressed", "true"); }
          document.querySelectorAll(".m-dk-save,.vc-round.save,.sa-save").forEach((b) => { b.classList.add("on"); b.setAttribute("aria-pressed", "true"); }); }); await new Promise((r) => setTimeout(r, 300)); await rec("dock-speaking"); } }
      // ép trạng thái "đang đọc" (TTS không chạy được khi headless): gắn .speaking lên mọi nút/thẻ có thể đọc rồi đo
      await p.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation-play-state:paused!important}" });
      await p.evaluate((S) => document.querySelectorAll(S).forEach((e) => { e.classList.add("speaking"); if (e.tagName === "BUTTON") e.setAttribute("aria-pressed", "true"); }), FORCE);
      await new Promise((r) => setTimeout(r, 250)); await rec("forced-speaking");
      if (SHOT) { fs.mkdirSync(SHOT, { recursive: true }); await p.screenshot({ path: path.join(SHOT, j.pg.key.replace("/", "_") + "-" + j.th + "-" + j.id + "-spk.png") }); }
      await p.evaluate(() => document.querySelectorAll(".speaking").forEach((e) => e.classList.remove("speaking")));
      const n = await p.evaluate((S) => document.querySelectorAll(S).length, CLICKABLE);
      for (let i = 0; i < Math.min(n, CL * 3) && i < n; i += Math.max(1, Math.floor(n / CL))) {
        const url0 = p.url();
        await p.evaluate((S, i) => { const e = document.querySelectorAll(S)[i]; if (e && !e.closest("a[href]") && !/delete|reset|logout|xoa|xoá/i.test(e.className + e.id)) e.click(); }, CLICKABLE, i).catch(() => {});
        await new Promise((r) => setTimeout(r, 350));
        if (p.url() !== url0) { await p.goto(BASE + j.pg.url, { waitUntil: "domcontentloaded" }).catch(() => {}); await new Promise((r) => setTimeout(r, 1200)); continue; }
        await rec("click" + i);
        if (SHOT && agg.size && j.id === "default" && !j.shot) { }
      }
      if (SHOT) { fs.mkdirSync(SHOT, { recursive: true }); await p.screenshot({ path: path.join(SHOT, j.pg.key.replace("/", "_") + "-" + j.th + "-" + j.id + ".png") }); }
    } catch (e) { console.log("! " + j.pg.key + " " + j.th + " " + j.id + ": " + e.message.slice(0, 80)); } finally { await p.close(); done++; }
  }
  const q = jobs.slice(); await Promise.all(Array.from({ length: 4 }, async () => { while (q.length) await run(q.shift()); }));
  await br.close();
  const list = [...agg.values()].sort((a, b) => a.min - b.min);
  for (const v of list) console.log("✗ " + v.page + " " + v.kind + " " + v.min + " < " + v.need + "  " + v.root + " > " + v.sel + (v.t ? " «" + v.t + "»" : "") + (v.bg ? " fg=" + v.fg + " bg=" + v.bg : "") + " {" + v.tag + "}  [" + [...v.combos].slice(0, 4).join(" ") + (v.combos.size > 4 ? " +" + (v.combos.size - 4) : "") + "]  css? " + cssHint(v, idx));
  console.log((list.length ? "✗ " + list.length + " vi phạm" : "✓ 0 vi phạm") + " (" + loaded + "/" + jobs.length + " lượt tải)");
  process.exit(list.length ? 1 : 0);
})();
