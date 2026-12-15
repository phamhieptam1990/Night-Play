/* KIỂM NGỮ PHÁP SLIDE (mobile): vuốt chạm THẬT (CDP synthesizeScrollGesture), không ép scrollTop.
   Luật: G1 thân màn cuộn được khi vuốt dọc từ thẻ; G2 bộ đếm ‹ n/N › ĐỨNG YÊN (y không đổi trước/sau cuộn + sau vuốt ngang), nằm trong màn và trên thanh đáy;
   G3 cuộn hết: đáy thẻ không bị bộ đếm/thanh đáy đè (đáy thẻ ≤ đỉnh bộ đếm); G4 vuốt ngang đổi được slide.
   Chạy: NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-grammar-slide.js [baseURL=http://localhost:3013]. Ma trận 375×667/553 × tối/sáng × chữ 100%/150%. Thoát 1 nếu ✗. */
const puppeteer = require("puppeteer-core");
const BASE = (process.argv.slice(2).find((a) => /^https?:/.test(a)) || "http://localhost:3013").replace(/\/$/, "");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const INFO = `(() => { const body = document.querySelector(".m-fs-body"), pg = document.querySelector(".m-dict-pg:not([hidden])"), bar = document.querySelector(".m-fs-bar"),
  cards = [...document.querySelectorAll(".gr-card")], cur = cards.find((c) => { const r = c.getBoundingClientRect(); return r.left > -5 && r.left < innerWidth / 2; }),
  R = (e) => e && e.getBoundingClientRect(), p = R(pg), b = R(bar), c = R(cur), cnt = pg && pg.textContent.replace(/\\s+/g, "");
  return { st: body ? body.scrollTop : -1, max: body ? body.scrollHeight - body.clientHeight : 0, pgTop: p && Math.round(p.top), pgBot: p && Math.round(p.bottom), barTop: b && Math.round(b.top), cardBot: c && Math.round(c.bottom), cnt, vh: innerHeight }; })()`;
(async () => {
  const br = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--no-sandbox"] });
  const bad = [];
  for (const [w, h] of [[375, 667], [375, 553]]) for (const th of ["dark", "light"]) for (const fs of ["1", "4"]) {
    const ctx = await br.createBrowserContext(), p = await ctx.newPage(), tag = `${w}x${h} ${th} ${fs === "1" ? "100%" : "150%"}`, f = (n, m) => bad.push(`G${n} ${tag}: ${m}`);
    await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await p.evaluateOnNewDocument((t, z) => { localStorage.setItem("theme", t); localStorage.setItem("ng-rp-fs", z); }, th, fs);
    await p.goto(BASE + "/ngoaingu/tu-vung/", { waitUntil: "networkidle2" }); await sleep(1200);
    await p.evaluate(() => { const it = [...document.querySelectorAll(".vp-item")].find((e) => /Ngữ pháp|Grammar/.test(e.textContent) && !/thư viện|library/i.test(e.textContent)); if (it) it.click(); });
    await p.waitForSelector(".gr-card", { timeout: 6000 }).catch(() => {}); await sleep(1000);
    const cdp = await p.createCDPSession(), g = (o) => cdp.send("Input.synthesizeScrollGesture", { x: w / 2, y: h * 0.4, speed: 900, gestureSourceType: "touch", ...o });
    const a = await p.evaluate(INFO);
    if (!a.pgTop && a.pgTop !== 0) { f(2, "không thấy bộ đếm ‹ n/N ›"); await ctx.close(); continue; }
    await g({ yDistance: -Math.min(300, a.max) }); await sleep(450);
    const b = await p.evaluate(INFO);
    if (a.max > 8 && b.st < 8) f(1, `vuốt dọc không cuộn được (scrollTop ${b.st}, cần ${a.max})`);
    if (Math.abs(b.pgTop - a.pgTop) > 1) f(2, `bộ đếm trôi theo cuộn y${a.pgTop} → y${b.pgTop}`);
    if (a.pgBot > a.barTop + 1 || a.pgTop < 0 || a.pgBot > a.vh) f(2, `bộ đếm y${a.pgTop}-${a.pgBot} ngoài màn / đè thanh đáy y${a.barTop}`);
    await g({ xDistance: -250 }); await sleep(700);
    const c = await p.evaluate(INFO);
    if (c.cnt === a.cnt) f(4, `vuốt ngang không đổi slide (${a.cnt})`);
    if (Math.abs(c.pgTop - a.pgTop) > 1) f(2, `bộ đếm đổi y sau khi chuyển slide y${a.pgTop} → y${c.pgTop}`);
    for (let i = 0; i < 4; i++) await g({ yDistance: -500, speed: 1500 }); await sleep(450);
    const e = await p.evaluate(INFO);
    if (e.cardBot > e.pgTop + 1 || e.cardBot > e.barTop) f(3, `cuộn hết: đáy thẻ y${e.cardBot} đè bộ đếm y${e.pgTop} / thanh đáy y${e.barTop}`);
    await ctx.close();
  }
  await br.close();
  bad.forEach((m) => console.log("✗", m));
  console.log(bad.length ? `✗ ${bad.length} lỗi` : "✓ tất cả đạt");
  process.exit(bad.length ? 1 : 0);
})();
