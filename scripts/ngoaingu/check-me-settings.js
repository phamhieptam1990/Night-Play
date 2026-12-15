/* KIỂM BẢNG "TÔI › CÀI ĐẶT" NGOẠI NGỮ (mobile) — bắt lỗi "bấm không đổi được" (vd rule pointer-events:none tắt chạm nút con).
   Chạy: NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-me-settings.js [baseURL=http://localhost:3013] [--inject-bug] [-v]
   Ma trận: 375×667 isMobile+hasTouch × tối/sáng × cỡ chữ 100% (ng-rp-fs=1), 115% (=2), 130% (=3), 150% (=4). Mỗi ô chạy trong context mới.
   Luật (mọi nút trong .m-me-set: Sáng/Tối, VI/EN, A−/A+, Trẻ em/Người lớn, công tắc Chữ dễ đọc, Giao diện điện thoại nếu có):
   1 elementFromPoint tại tâm nút = chính nút/con nút (công tắc gạt: hoặc hàng chứa nó)
   2 touchscreen.tap thật làm đổi trạng thái (data-theme/ng-fs/ng-read/age, localStorage, đường dẫn/ngôn ngữ sau khi tải lại)
   3 nhãn hàng .m-me-l không bị cắt (scrollWidth <= clientWidth+1)
   4 vùng chạm cao >= 44px (công tắc gạt: nút hoặc cả hàng >= 44px)
   --inject-bug: chèn lại rule pointer-events:none cũ bằng addStyleTag (không sửa tệp css) để chứng minh script bắt được lỗi. Thoát mã 1 nếu có ✗. */
const puppeteer = require("puppeteer-core");
const arg = process.argv.slice(2), BASE = (arg.find((a) => /^https?:/.test(a)) || "http://localhost:3013").replace(/\/$/, "");
const BUG = arg.includes("--inject-bug"), VERBOSE = arg.includes("-v");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RULES = { 1: "nút nhận chạm (elementFromPoint tại tâm)", 2: "tap thật đổi giá trị", 3: "nhãn hàng không bị cắt", 4: "vùng chạm >= 44px" };
const BUG_CSS = ".m-me :is(.m-me-row,.m-me-buddy) > *, .m-me .m-me-set button { pointer-events: none !important; }";
const fails = {}; const bad = (n, m) => { (fails[n] = fails[n] || []).push(m); };

/* đo mọi nút trong .m-me-set (chỉ đọc, không đổi trạng thái); nút cuộn vào giữa màn trước khi đo */
const MEASURE = `(() => [...document.querySelectorAll(".m-me-set")].flatMap((r, ri) => {
  const lab = r.querySelector(".m-me-l"), cut = lab ? lab.scrollWidth > lab.clientWidth + 1 : false;
  return [...r.querySelectorAll("button")].map((b, bi) => {
    b.scrollIntoView({ block: "center" });
    const q = b.getBoundingClientRect(), rr = r.getBoundingClientRect(), e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2);
    const sw = b.classList.contains("pn-sw");
    return { ri, bi, name: (lab ? lab.textContent.trim() : "?") + " › " + (b.getAttribute("aria-label") || b.textContent.trim() || b.className),
      sw, hit: !!e && (b.contains(e) || (sw && r.contains(e))), by: e ? e.tagName + "." + String(e.className && e.className.baseVal === undefined ? e.className : "").split(" ")[0] : "null",
      h: q.height, rowH: rr.height, cut, lw: lab ? lab.clientWidth : 0, dis: b.disabled, on: b.getAttribute("aria-checked") === "true", w: q.width, ok: q.width > 0 };
  });
}))()`;
const STATE = `(() => { const d = document.documentElement, ls = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls[k] = localStorage.getItem(k); } } catch (e) {}
  return JSON.stringify([d.dataset.theme, d.dataset.ngFs, d.dataset.ngRead, d.dataset.age, d.lang, location.pathname, ls]); })()`;
const OPEN = `(() => { if (!document.querySelector(".m-me-set") && window.mMe) mMe.open(); })()`;

async function openSheet(pg) {
  await pg.evaluate(OPEN); await sleep(700);
  await pg.waitForSelector(".m-me-set", { timeout: 5000 });
}
async function runCombo(browser, theme, fsv) {
  const tag = (theme === "dark" ? "tối" : "sáng") + " " + ({ 1: 100, 2: 115, 3: 130, 4: 150 }[fsv]) + "%";
  const cx = await browser.createBrowserContext(), pg = await cx.newPage();
  await pg.setViewport({ width: 375, height: 667, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await pg.evaluateOnNewDocument((t, f) => { try { if (!sessionStorage.getItem("ngset")) { localStorage.setItem("theme", t); localStorage.setItem("ng-rp-fs", f); sessionStorage.setItem("ngset", "1"); } } catch (e) {} }, theme, fsv);
  await pg.goto(BASE + "/ngoaingu/", { waitUntil: "networkidle2" }); await sleep(800);
  await openSheet(pg);
  if (BUG) await pg.addStyleTag({ content: BUG_CSS });
  let info = await pg.evaluate(MEASURE);
  if (!info.length) bad(1, `[${tag}] không thấy nút nào trong .m-me-set`);
  const seen = new Set();
  info.forEach((i) => {
    if (!i.ok) { bad(1, `[${tag}] ${i.name} không hiện`); return; }
    if (!i.hit) bad(1, `[${tag}] ${i.name} bị che bởi ${i.by}`);
    if (i.cut && !seen.has("c" + i.ri)) { seen.add("c" + i.ri); bad(3, `[${tag}] nhãn hàng "${i.name.split(" › ")[0]}" bị cắt (rộng ${Math.round(i.lw)}px)`); }
    if (i.h < 44 && !(i.sw && i.rowH >= 44)) bad(4, `[${tag}] ${i.name} cao ${Math.round(i.h)}px`);
  });
  /* luật 2: tap thật từng nút (bỏ nút đã chọn / vô hiệu); sau khi tải lại thì mở lại sheet rồi đo tiếp theo chỉ số */
  for (const t of info) {
    if (t.dis || !t.ok || (t.on && !t.sw)) continue;
    const cur = (await pg.evaluate(MEASURE)).find((i) => i.ri === t.ri && i.bi === t.bi);
    if (!cur || cur.dis || (cur.on && !cur.sw)) continue;
    const pos = await pg.evaluate((ri, bi) => { const b = document.querySelectorAll(".m-me-set")[ri].querySelectorAll("button")[bi]; b.scrollIntoView({ block: "center" }); const q = b.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }, t.ri, t.bi);
    const before = await pg.evaluate(STATE), nav = pg.waitForNavigation({ timeout: 1500, waitUntil: "load" }).catch(() => null);
    await pg.touchscreen.tap(pos[0], pos[1]); const navigated = await nav; await sleep(500);
    if (navigated) { await sleep(800); await openSheet(pg); if (BUG) await pg.addStyleTag({ content: BUG_CSS }); }
    const after = await pg.evaluate(STATE);
    if (before === after) bad(2, `[${tag}] tap "${t.name}" không đổi gì`);
    else if (VERBOSE) console.log(`  ok [${tag}] ${t.name}`);
  }
  await cx.close();
}
(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox"] });
  try {
    for (const theme of ["dark", "light"]) for (const f of ["1", "2", "3", "4"]) {
      try { await runCombo(browser, theme, f); } catch (e) { bad(1, `[${theme} fs${f}] lỗi chạy: ${e.message.split("\n")[0]}`); }
    }
  } finally { await browser.close(); }
  let ng = 0;
  for (const n of [1, 2, 3, 4]) {
    const f = fails[n] || [];
    if (f.length) { ng++; console.log(`✗ luật ${n}: ${RULES[n]} (${f.length} lỗi)`); f.slice(0, 8).forEach((m) => console.log("    " + m)); }
    else console.log(`✓ luật ${n}: ${RULES[n]}`);
  }
  if (ng) { console.log(`✗ ${ng} luật hỏng${BUG ? " (đang --inject-bug: đúng như mong đợi)" : ""}`); process.exit(1); }
  console.log("✓ tất cả đạt");
})();
