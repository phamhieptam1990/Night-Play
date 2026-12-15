/* KIỂM BỐ CỤC THẺ TỪ NGOẠI NGỮ (mobile) — Từ điển, Slide, Danh sách. Luật lấy từ docs/MOBILE-STYLE-V3.md + gu layout đã chốt.
   Chạy: NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-card-layout.js [baseURL=http://localhost:3013] [--shots=<thư mục>] [--quick]
   Ma trận: 375×667 và 375×553 × tối/sáng × cỡ chữ 100% (ng-rp-fs=1) và 150% (=4) × 5 màn (A gà, A vegetable, B slide, C danh sách, D /en/).
   --quick: chỉ 375×553, tối, 100%+150%. Thoát mã 1 nếu có luật ✗. */
const puppeteer = require("puppeteer-core"), fs = require("fs"), path = require("path");
const arg = process.argv.slice(2), BASE = (arg.find((a) => /^https?:/.test(a)) || "http://localhost:3013").replace(/\/$/, "");
const SHOTS = (arg.find((a) => a.startsWith("--shots=")) || "").slice(8), QUICK = arg.includes("--quick");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RULES = {
  1: "hàng một tay ở đáy: 🔊 ♡ ⋯ + pager cùng hàng, nửa dưới, ngay trên thanh đáy/ô tìm",
  2: "hàng nút đứng yên khi chuyển thẻ cao/thấp khác nhau",
  3: "thẻ không cuộn trong",
  4: "thẻ không bị che (elementFromPoint 5 điểm)",
  5: "cuộn tới cuối: đáy thẻ hiện đủ, cách hàng nút/thanh đáy ≤40px",
  6: "nút trong thẻ không tràn khỏi thẻ",
  7: "không cuộn ngang trang",
  8: "nhãn Theo nghĩa cùng hàng với tab Danh sách/Chỉ từ",
};
const ONLY = (arg.find((a) => a.startsWith("--only=")) || "").slice(7), VERBOSE = arg.includes("-v");   /* --only=<số thứ tự màn> ; -v: in từng ngữ cảnh lỗi */
const SCREENS0 = [
  { id: "A:gà", kind: "dict", url: "/ngoaingu/tu-vung/?q=g%C3%A0" },
  { id: "A:褒める", kind: "dict", url: "/ngoaingu/tu-vung/?q=%E8%A4%92%E3%82%81%E3%82%8B" },
  { id: "A:homeru", kind: "dict", url: "/ngoaingu/tu-vung/?q=homeru" },
  { id: "A:vegetable", kind: "dict", url: "/ngoaingu/tu-vung/?q=vegetable" },
  { id: "B:slide", kind: "slide", url: "/ngoaingu/tu-vung/" },
  { id: "C:danh-sách", kind: "list", url: "/ngoaingu/tu-vung/" },
  { id: "D:en gà", kind: "dict", url: "/en/ngoaingu/vocab/?q=g%C3%A0" },
  { id: "D:en chicken", kind: "dict", url: "/en/ngoaingu/vocab/?q=chicken" },
];
const SCREENS = ONLY === "" ? SCREENS0 : SCREENS0.filter((_, i) => ONLY.split(",").includes(String(i)));
let combos = [];
for (const [w, h] of QUICK ? [[375, 553]] : [[375, 667], [375, 553]]) for (const theme of QUICK ? ["dark"] : ["dark", "light"]) for (const fs_ of ["1", "4"]) combos.push({ w, h, theme, fs: fs_ });

/* ----- đo trong trang: trả về {ok:false,...} hoặc các số đo; mọi hàm nhỏ, chạy trong evaluate ----- */
const IN_PAGE = `(() => {
  const vw = innerWidth, vh = innerHeight;
  const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && r.right > 0 && r.left < vw; };
  const first = (sel) => [...document.querySelectorAll(sel)].find(vis) || null;
  const R = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, b: r.bottom, r: r.right, cy: r.y + r.height / 2 }; };
  const vArea = (r) => Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
  const out = { vw, vh, f: {} };
  const bad = (n, m) => { (out.f[n] = out.f[n] || []).push(m); };
  const cards = [...document.querySelectorAll(".vc")].filter((c) => c.getBoundingClientRect().width > 0);
  const curCards = KIND === "list" ? cards.filter((c) => vArea(c.getBoundingClientRect()) > 0) : cards.filter((c) => { const r = c.getBoundingClientRect(); return vArea(r) > 0.5 * r.width * r.height; });
  out.ncards = cards.length; out.ncur = curCards.length;
  if (!curCards.length) { out.noCard = true; return out; }
  /* hàng nút + pager + thanh đáy */
  const hear = first(".sa-hear, .m-dk-hear"), save = first(".sa-save, .m-dk-save"), more = first(".sa-more, .m-dk-more"), pg = first(".sp");
  const bars = [".m-fs-bar", ".vs-box"].map(first).filter((b) => b && b.getBoundingClientRect().y > vh / 2).map((b) => b.getBoundingClientRect().y);
  const barTop = bars.length ? Math.min(...bars) : vh;
  let rowTop = barTop;
  if (pg || hear) {
    const parts = { "🔊": hear, "♡": save, "⋯": more, pager: pg };
    const miss = Object.keys(parts).filter((k) => !parts[k] && !(k === "pager" && cards.length <= 1));   /* 1 kết quả: không cần pager */
    const ys = Object.values(parts).filter(Boolean).map((e) => R(e));
    out.rowY = { hear: hear ? R(hear).cy : null, pager: pg ? R(pg).cy : null };
    rowTop = Math.min(...ys.map((r) => r.y));
    const rowB = Math.max(...ys.map((r) => r.b)), spread = Math.max(...ys.map((r) => r.cy)) - Math.min(...ys.map((r) => r.cy));
    if (miss.length) bad(1, "thiếu " + miss.join(","));
    else if (spread > 8) bad(1, "lệch tâm y " + spread.toFixed(0) + "px (" + ys.map((r) => r.cy.toFixed(0)).join("/") + ")");
    else if (rowB > barTop + 2) bad(1, "hàng đè lên thanh đáy (đáy hàng " + rowB.toFixed(0) + " > " + barTop.toFixed(0) + ")");
    else if (barTop - rowB > 30) bad(1, "hàng cách thanh đáy " + (barTop - rowB).toFixed(0) + "px");
    else if (ys.reduce((a, r) => a + r.cy, 0) / ys.length < vh / 2) bad(1, "hàng nằm nửa trên màn");
  } else if (KIND !== "list") bad(1, "không thấy hàng nút/pager");
  /* 3 + 6 cho các thẻ đang hiện */
  curCards.forEach((c, i) => {
    const ov = getComputedStyle(c).overflowY, r = c.getBoundingClientRect();
    if (c.scrollHeight > c.clientHeight + 2 || /auto|scroll/.test(ov)) { if (c.scrollHeight > c.clientHeight + 2 || /auto|scroll/.test(ov)) bad(3, "thẻ#" + i + " scrollH " + c.scrollHeight + " > clientH " + c.clientHeight + " overflow-y " + ov); }
    const out6 = [...c.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0 && vis(b)).filter((b) => { const q = b.getBoundingClientRect(); return q.left < r.left - 1 || q.right > r.right + 1 || q.top < r.top - 1 || q.bottom > r.bottom + 1; });
    if (out6.length) { const q = out6[0].getBoundingClientRect(); bad(6, "thẻ#" + i + " nút '" + (out6[0].getAttribute("aria-label") || out6[0].textContent.trim().slice(0, 8)) + "' x" + q.left.toFixed(0) + "-" + q.right.toFixed(0) + " y" + q.top.toFixed(0) + "-" + q.bottom.toFixed(0) + " ngoài thẻ y" + r.top.toFixed(0) + "-" + r.bottom.toFixed(0) + " x" + r.left.toFixed(0) + "-" + r.right.toFixed(0)); }
  });
  /* 4: thẻ có phần hiện nhiều nhất, 5 điểm dọc trục giữa trong vùng trên hàng nút */
  const c0 = curCards.slice().sort((a, b) => vArea(b.getBoundingClientRect()) - vArea(a.getBoundingClientRect()))[0], r0 = c0.getBoundingClientRect();
  const top = Math.max(r0.top, 0), bot = Math.min(r0.bottom, rowTop - 1), cx = Math.min(Math.max(r0.left + r0.width / 2, 1), vw - 1);
  if (bot - top > 20) {
    const hits = [0.1, 0.3, 0.5, 0.7, 0.9].map((k) => { const y = top + (bot - top) * k, e = document.elementFromPoint(cx, y); return e && c0.contains(e) ? null : (e ? (e.className && e.className.baseVal === undefined ? e.tagName + "." + String(e.className).split(" ")[0] : e.tagName) : "null") + "@y" + y.toFixed(0); }).filter(Boolean);
    if (hits.length) bad(4, "bị che bởi " + hits.join(", "));
  } else bad(4, "phần thẻ nhìn thấy trên hàng nút chỉ " + Math.max(0, bot - top).toFixed(0) + "px");
  /* 7 */
  const de = document.documentElement;
  if (de.scrollWidth > vw + 1 || document.body.scrollWidth > vw + 1) bad(7, "scrollWidth " + Math.max(de.scrollWidth, document.body.scrollWidth) + " > " + vw);
  /* 8 */
  const tag = first(".vr-tag"), tabs = first(".vt-seg, .cl-vbar");
  if (tag && tabs) { const a = R(tag), b = R(tabs); if (Math.min(a.b, b.y + b.h) - Math.max(a.y, b.y) < 1) bad(8, "nhãn y" + a.y.toFixed(0) + "-" + a.b.toFixed(0) + " nằm hàng riêng, tab y" + b.y.toFixed(0) + "-" + b.b.toFixed(0)); }
  if (tag && tabs) { const a = tag.getBoundingClientRect(), b = [...tabs.querySelectorAll("button")].map((x) => x.getBoundingClientRect()).find((q) => a.left < q.right - 1 && a.right > q.left + 1 && a.top < q.bottom - 1 && a.bottom > q.top + 1); if (b) bad(8, "nhãn đè lên nút tab (nhãn x" + a.left.toFixed(0) + "-" + a.right.toFixed(0) + ", tab x" + b.left.toFixed(0) + "-" + b.right.toFixed(0) + ")"); }
  out.hasTag = !!tag; out.rowTop = rowTop; out.barTop = barTop; out.cardH = Math.round(r0.height);
  return out;
})()`;
/* 5: cuộn tới cuối rồi đo đáy thẻ cuối (list) hoặc thẻ đang hiện */
const END_PAGE = `(() => {
  const vw = innerWidth, vh = innerHeight;
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden" && r.right > 0 && r.left < vw; };
  const first = (sel) => [...document.querySelectorAll(sel)].find(vis) || null;
  const cards = [...document.querySelectorAll(".vc")].filter((c) => c.getBoundingClientRect().width > 0);
  const card = KIND === "list" ? cards[cards.length - 1] : cards.filter((c) => { const r = c.getBoundingClientRect(); return r.left >= -5 && r.left < vw; }).pop();
  if (!card) return { skip: "không có thẻ" };
  let sc = null;
  for (let e = card.parentElement; e && e !== document.body; e = e.parentElement) if (/auto|scroll|overlay/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 2) { sc = e; break; }
  const doc = document.scrollingElement;
  if (sc) sc.scrollTop = sc.scrollHeight; else if (doc.scrollHeight > vh + 2) doc.scrollTop = doc.scrollHeight;
  return new Promise((ok) => setTimeout(() => {
    const rows = [".sa-hear, .m-dk-hear", ".sa-save, .m-dk-save", ".sa-more, .m-dk-more", ".sp"].map(first).filter(Boolean).map((e) => e.getBoundingClientRect().y);
    const bars = [".m-fs-bar", ".vs-box"].map(first).filter((b) => b && b.getBoundingClientRect().y > vh / 2).map((b) => b.getBoundingClientRect().y);
    const lim = rows.length ? Math.min(...rows) : bars.length ? Math.min(...bars) : vh;
    const r = card.getBoundingClientRect(), clipB = sc ? Math.min(sc.getBoundingClientRect().bottom, lim) : lim;
    const e = document.elementFromPoint(Math.min(Math.max(r.left + r.width / 2, 1), vw - 1), Math.max(0, Math.min(r.bottom - 6, vh - 1)));
    const gap = lim - r.bottom;
    let m = null;
    if (r.bottom > clipB + 1) m = "đáy thẻ y" + r.bottom.toFixed(0) + " thấp hơn hàng nút/đáy vùng cuộn y" + clipB.toFixed(0) + (sc ? "" : " (không có vùng cuộn)");
    else if (e && !card.contains(e) && r.bottom - 6 < lim) m = "đáy thẻ bị che bởi " + e.tagName + "." + String(e.className).split(" ")[0];
    else if (sc && gap > 40) m = "đáy thẻ cách hàng nút " + gap.toFixed(0) + "px (>40)";
    /* lớp giả (::before/::after) có pointer-events:none không bị elementFromPoint thấy → đo hình học: fade/nền đè lên thẻ (ca 褒める, chữ 150%) */
    if (!m) for (const host of [document.querySelector(".m-dk"), document.documentElement]) for (const ps of ["::before", "::after"]) {
      if (!host) continue;
      const cs = getComputedStyle(host, ps);
      if (cs.content === "none" || cs.display === "none" || cs.position !== "fixed" || cs.backgroundImage === "none" && cs.backgroundColor === "rgba(0, 0, 0, 0)") continue;
      const hb = host === document.documentElement ? vh : host.getBoundingClientRect().bottom, h = parseFloat(cs.height) || 0, t = hb - h;
      const ov = Math.min(r.bottom, hb) - Math.max(r.top, t, 0);
      if (ov > 4 && r.bottom > t) { m = "lớp " + (host.className || "html").toString().split(" ")[0] + ps + " (fade/nền) đè " + ov.toFixed(0) + "px lên thẻ"; break; }
    }
    ok({ msg: m, scroller: !!sc });
  }, 350));
})()`;
const NEXT_PAGE = `(() => { const b = [...document.querySelectorAll(".sp-next")].find((e) => e.getBoundingClientRect().width > 0 && !e.disabled); if (!b) return false; b.click(); return true; })()`;
/* chờ bố cục đứng yên (fit chữ/animation trượt xong): lấy mẫu vị trí hàng nút + thẻ tới khi 3 lần liền không đổi, tối đa 3s */
const SIG = "(() => [\".sp\", \".sa-hear, .m-dk-hear\", \".vc\"].map((q) => { const e = document.querySelector(q); if (!e) return 0; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(); }).join(\"|\") + scrollY)()";
async function settle(pg, min) {
  await sleep(min || 300);
  for (let i = 0, last = "", same = 0; i < 20 && same < 3; i++) { const v = await pg.evaluate(SIG); same = v === last ? same + 1 : 0; last = v; await sleep(150); }
}
const withKind = (src, kind) => src.replace(/KIND/g, JSON.stringify(kind));

async function runScreen(pg, S, ctx, results, shotName) {
  const fail = (n, m) => results.push({ rule: n, ctx, msg: m });
  await pg.goto(BASE + S.url, { waitUntil: "domcontentloaded", timeout: 20000 });
  if (S.kind === "dict") await pg.waitForSelector(".vc", { timeout: 8000 }).catch(() => {});
  else {
    await pg.waitForSelector(".vs-topic", { timeout: 8000 }).catch(() => {});
    await pg.evaluate(() => document.querySelector(".vs-topic") && document.querySelector(".vs-topic").click());
    await pg.waitForSelector(".vs-slide .vc, .vs-grid .vc", { timeout: 8000 }).catch(() => {});
    if (S.kind === "list") {
      await pg.evaluate(() => { const b = [...document.querySelectorAll(".vt-segb")].find((x) => /Danh sách|List/i.test(x.textContent)); if (b) b.click(); });
      await pg.waitForSelector(".vs-grid .vc", { timeout: 5000 }).catch(() => {});
    }
  }
  await pg.waitForSelector(".sa-hear, .m-dk-hear", { visible: true, timeout: 8000 }).catch(() => {});   /* hàng nút dựng muộn: chờ nó trước khi đo */
  await settle(pg, 600);
  const fl = {}, add = (o) => Object.entries(o.f || {}).forEach(([n, ms]) => ms.forEach((m) => (fl[n] = fl[n] || new Set()).add(m)));
  const ys = [];
  let m0 = await pg.evaluate(withKind(IN_PAGE, S.kind));
  for (let k = 0; k < 4 && m0.f && m0.f[1] && /không thấy|thiếu/.test(m0.f[1][0]); k++) { await settle(pg, 2000); m0 = await pg.evaluate(withKind(IN_PAGE, S.kind)); }   /* máy tải nặng: đo lại 1 lần */
  if (m0.noCard) { fail(4, "không thấy thẻ .vc nào (màn không mở được?)"); return; }
  add(m0); if (m0.rowY) ys.push(m0.rowY);
  const hs = [m0.cardH];
  if (S.kind !== "list") for (let i = 0; i < 3; i++) {    /* bấm › vài lần: đo lại rule 3,4,6 và y hàng nút trên thẻ cao/thấp khác nhau */
    if (!(await pg.evaluate(NEXT_PAGE))) break;
    await settle(pg, 400);
    const m = await pg.evaluate(withKind(IN_PAGE, S.kind));
    if (m.noCard) break;
    for (const k of Object.keys(m.f || {})) m.f[k] = m.f[k].map((x) => "thẻ kế " + (i + 2) + ": " + x);
    add(m); hs.push(m.cardH); if (m.rowY) ys.push(m.rowY);
  }
  for (const key of ["hear", "pager"]) { const v = ys.map((y) => y[key]).filter((x) => x != null); if (v.length > 1 && Math.max(...v) - Math.min(...v) > 2) (fl[2] = fl[2] || new Set()).add(key + " y đổi " + (Math.max(...v) - Math.min(...v)).toFixed(0) + "px khi chuyển thẻ (cao thẻ " + hs.join("/") + ")"); }
  if (S.kind !== "list" && m0.ncards > 1 && ys.length < 2 && !fl[1]) (fl[2] = fl[2] || new Set()).add("không chuyển được thẻ để đo (không có ›)");
  if (Object.keys(fl).length && SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, shotName + ".png") }); }
  /* 5b: CUỘN THẬT bằng cử chỉ chạm (không ép scrollTop): vùng cuộn có nội dung dài hơn khung mà vuốt dọc không nhúc nhích = bị chặn (vd overscroll-behavior:contain trên .vs-grid, ca homeru 150%) */
  if (S.kind === "dict") {
    const sc0 = await pg.evaluate(() => { const b = document.querySelector(".m-fs-body"); if (!b || b.scrollHeight <= b.clientHeight + 4) return null; b.scrollTop = 0; return b.scrollHeight - b.clientHeight; });
    if (sc0) {
      const cdp = await pg.createCDPSession(), vp = pg.viewport();
      await cdp.send("Input.synthesizeScrollGesture", { x: vp.width / 2, y: vp.height * 0.4, yDistance: -Math.min(300, sc0), speed: 800, gestureSourceType: "touch" });
      await sleep(400);
      const st = await pg.evaluate(() => document.querySelector(".m-fs-body").scrollTop);
      if (st < 8) (fl[5] = fl[5] || new Set()).add("vuốt chạm dọc không cuộn được (scrollTop " + st + ", cần cuộn " + sc0 + "px): vùng cuộn bị chặn");
      await cdp.detach();
    }
  }
  const e5 = await pg.evaluate(withKind(END_PAGE, S.kind));
  if (e5.msg) (fl[5] = fl[5] || new Set()).add(e5.msg);
  for (const [n, set] of Object.entries(fl)) fail(+n, [...set].slice(0, 2).join(" | "));
  if (e5.msg && SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, shotName + "_end.png") }); }
}

(async () => {
  const t0 = Date.now(), results = [];
  const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox"] });
  const queue = combos.slice();
  const worker = async () => {
    for (let c; (c = queue.shift()); ) for (const S of SCREENS) {   /* mỗi màn một tab mới: không dính trạng thái của màn trước */
      const cx = await (b.createBrowserContext || b.createIncognitoBrowserContext).call(b);   /* ngữ cảnh riêng: localStorage không chia sẻ giữa các tab chạy song song */
      const pg = await cx.newPage();
      await pg.setViewport({ width: c.w, height: c.h, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
      await pg.evaluateOnNewDocument((th, f) => { try { localStorage.setItem("theme", th); localStorage.setItem("ng-rp-fs", f); } catch (e) {} }, c.theme, c.fs);
      const ctx = S.id + " " + c.w + "x" + c.h + " " + c.theme + " " + (c.fs === "1" ? "100%" : "150%");
      try { await runScreen(pg, S, ctx, results, SCREENS0.indexOf(S) + "_" + c.w + "x" + c.h + "_" + c.theme + "_" + c.fs); }
      catch (e) { results.push({ rule: 4, ctx, msg: "lỗi chạy: " + String(e.message).slice(0, 80) }); }
      await cx.close();
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  await b.close();
  let bad = 0;
  for (const n of Object.keys(RULES)) {
    const f = results.filter((r) => r.rule === +n);
    if (!f.length) { console.log("✓ " + n + ". " + RULES[n]); continue; }
    bad++;
    const ctxs = [...new Set(f.map((r) => r.ctx))];
    console.log("✗ " + n + ". " + RULES[n] + "  [" + ctxs.length + " ngữ cảnh]");
    console.log("    vd " + f[0].ctx + ": " + f[0].msg);
    const other = [...new Set(f.map((r) => r.ctx.split(" ")[0]))];
    console.log("    màn lỗi: " + other.join(", "));
    if (VERBOSE) f.forEach((r) => console.log("      - " + r.ctx + ": " + r.msg));
  }
  console.log((bad ? "✗ " + bad + "/8 luật lỗi" : "✓ tất cả đạt") + "  (" + ((Date.now() - t0) / 1000).toFixed(0) + "s)");
  process.exit(bad ? 1 : 0);
})();
