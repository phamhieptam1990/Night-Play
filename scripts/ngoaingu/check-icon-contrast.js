/* KIỂM ICON CÙNG MÀU NỀN (icon trong nút có nhãn bị "mất tích": màu icon = màu nền hiệu dụng của chính nó).
   Chạy: NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-icon-contrast.js [--base=http://localhost:3000] [--size=1280x900]
     [--pages=/ngoaingu/tu-vung/?q=homeru,/ngoaingu/,/ngoaingu/hoc/,/ngoaingu/tinh-huong/] [--personas=default,cafe-order,rainy-day] [--theme=both|dark|light]
   Quét mọi button/a có chữ + (.ic|svg); báo ✗ khi màu icon trùng nền hiệu dụng của icon. Thoát mã 1 nếu có ✗. */
"use strict";
const puppeteer = require("puppeteer-core");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const A = process.argv.slice(2), opt = (k, d) => { const a = A.find((x) => x.startsWith("--" + k + "=")); return a ? a.split("=").slice(1).join("=") : d; };
const BASE = opt("base", process.env.BASE || "http://localhost:3000").replace(/\/$/, "");
const [W, H] = opt("size", "1280x900").split("x").map(Number);
const PAGES = opt("pages", "/ngoaingu/tu-vung/?q=homeru,/ngoaingu/,/ngoaingu/hoc/,/ngoaingu/tinh-huong/").split(",");
const PERSONAS = opt("personas", "default,cafe-order,rainy-day").split(",");
const TH = opt("theme", "both"), THEMES = TH === "both" ? ["dark", "light"] : [TH];
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

/* chạy TRONG trang: trả danh sách nút có icon + nhãn với màu icon và nền hiệu dụng */
function scan() {
  const out = [];
  const eff = (x) => {
    for (let n = x; n; n = n.parentElement) {
      const bg = getComputedStyle(n).backgroundColor;
      if (!/rgba?\(\d+, \d+, \d+, 0\)|transparent/.test(bg) && bg !== "rgba(0, 0, 0, 0)") return bg;
    }
    return "rgb(255,255,255)";
  };
  document.querySelectorAll("button,a").forEach((e) => {
    const ic = e.querySelector(".ic,svg");
    if (!ic || !e.textContent.trim() || !e.getBoundingClientRect().width) return;
    out.push({ t: e.textContent.trim().slice(0, 16), cls: e.className.toString().slice(0, 24), ic: getComputedStyle(ic).color, ibg: eff(ic) });
  });
  return out;
}

(async () => {
  const br = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox"], protocolTimeout: 120000 });
  const seen = new Set();
  let bad = 0, n = 0;
  for (const th of THEMES) for (const per of PERSONAS) for (const u of PAGES) {
    const pg = await br.newPage();
    try {
      await pg.setViewport({ width: W, height: H });
      await pg.evaluateOnNewDocument((t, p) => { localStorage.setItem("theme", t); if (p && p !== "default") localStorage.setItem("ng-rp-persona", p); }, th, per);
      await pg.goto(BASE + u, { waitUntil: "networkidle2", timeout: 30000 });
      await sleep(1200);
      for (const x of await pg.evaluate(scan)) {
        const k = th + per + x.cls + x.t;
        if (seen.has(k)) continue;
        seen.add(k); n++;
        if (x.ic === x.ibg) { bad++; console.log("✗", th, per, u, x.t, x.cls, x.ic); }
      }
    } catch (e) { console.log("! lỗi tải", th, per, u, String(e.message).slice(0, 80)); }
    await pg.close();
  }
  console.log(bad ? "✗ icon trùng nền: " + bad + " / " + n + " nút" : "✓ icon-vs-nền: " + n + " nút, không trùng màu");
  await br.close();
  process.exit(bad ? 1 : 0);
})();
