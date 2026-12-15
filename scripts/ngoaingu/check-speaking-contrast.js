/* KIỂM TƯƠNG PHẢN trạng thái đang đọc (.speaking) của ô loa trong thẻ từ (mobile): chữ/icon trong .vc-tile so với nền THẬT (lấy pixel từ ảnh chụp).
   Chạy: NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-speaking-contrast.js [http://localhost:3013]
   Ca: 2 theme (tối/sáng) × 4 linh vật × 2 từ (homeru, gà). Ngưỡng WCAG: chữ thường 4.5, chữ lớn 3. Exit 1 nếu có ✗. */
const puppeteer = require("puppeteer-core");
const BASE = (process.argv.find((a) => /^https?:/.test(a)) || "http://localhost:3013").replace(/\/$/, "");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PERSONAS = ["", "cafe-order", "rainy-day", "pet-shop"], WORDS = ["homeru", "g%C3%A0"];
const lum = (c) => {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};
/* màu CSS (rgb/rgba hoặc color(srgb …)) trộn lên nền px */
const mix = (s, px) => {
  const m = s.match(/rgba?\(([^)]+)\)/);
  if (m) { const p = m[1].split(/[ ,\/]+/).map(Number), a = p[3] === undefined ? 1 : p[3]; return [0, 1, 2].map((i) => p[i] * a + px[i] * (1 - a)); }
  const p = s.replace(/.*srgb\s+/, "").replace(")", "").split(/[ ,\/]+/).map(Number), a = p.length > 3 ? p[3] : 1;
  return [0, 1, 2].map((i) => p[i] * 255 * a + px[i] * (1 - a));
};
const ACTIVATE = () => {
  const t = [...document.querySelectorAll(".vc-tile")].find((e) => e.getBoundingClientRect().width > 0);
  if (!t) return false;
  t.classList.add("speaking"); t.style.animation = "none";
  t.querySelectorAll(".ic").forEach((i) => (i.style.animation = "none"));
  return true;
};
const INFO = () => {
  const t = document.querySelector(".vc-tile.speaking"), r = t.getBoundingClientRect();
  return { x: r.left + 8, y: r.bottom - 6, items: [...t.querySelectorAll("small,b,span")].map((e) => {
    const cs = getComputedStyle(e);
    return { n: e.textContent.slice(0, 6), c: cs.color, fs: parseFloat(cs.fontSize), fw: cs.fontWeight };
  }) };
};
const PIXEL = async (b64, x, y) => {
  const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode();
  const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
  const g = c.getContext("2d"); g.drawImage(im, 0, 0);
  const d = g.getImageData(Math.round(x), Math.round(y), 1, 1).data;
  return [d[0], d[1], d[2]];
};
(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: "new" });
  let bad = 0, n = 0;
  for (const theme of ["dark", "light"]) for (const persona of PERSONAS) for (const q of WORDS) {
    const pg = await b.newPage();
    await pg.setViewport({ width: 375, height: 553, deviceScaleFactor: 1 });
    await pg.evaluateOnNewDocument((t, p) => { localStorage.setItem("theme", t); if (p) localStorage.setItem("ng-rp-persona", p); }, theme, persona);
    await pg.goto(BASE + "/ngoaingu/tu-vung/?q=" + q, { waitUntil: "networkidle2" });
    await sleep(1200);
    if (!(await pg.evaluate(ACTIVATE))) { bad++; console.log(`✗ ${theme}/${persona || "def"}/${q}: không thấy .vc-tile`); await pg.close(); continue; }
    await sleep(400);
    const info = await pg.evaluate(INFO), png = await pg.screenshot({ encoding: "base64" });
    const px = await pg.evaluate(PIXEL, png, info.x, info.y), B = lum(px);
    for (const it of info.items) {
      const L = lum(mix(it.c, px)), r = (Math.max(L, B) + 0.05) / (Math.min(L, B) + 0.05);
      const need = it.fs >= 24 || (it.fs >= 18.66 && +it.fw >= 700) ? 3 : 4.5, ok = r >= need;
      n++; if (!ok) bad++;
      console.log(`${ok ? "✓" : "✗"} ${theme}/${persona || "def"}/${q.slice(0, 5)} '${it.n}' ${r.toFixed(1)} (cần ${need})`);
    }
    await pg.close();
  }
  await b.close();
  console.log(bad ? `✗ ${bad} lỗi / ${n} phép đo` : `✓ tất cả đạt (${n} phép đo)`);
  process.exit(bad ? 1 : 0);
})();
