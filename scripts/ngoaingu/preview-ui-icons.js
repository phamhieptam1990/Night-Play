/* Sinh trang xem trước icon nét (scripts/ngoaingu/preview-ui-icons.html, ngoài landing) và chụp ảnh.
   Dùng: NODE_PATH=<puppeteer-core> node scripts/ngoaingu/preview-ui-icons.js [thư-mục-ảnh]  → icons-light.png, icons-dark.png */
const fs = require("fs"), path = require("path");
const { ICONS, FILLED } = require("./ui-icons-src.js");
const all = { ...ICONS, ...FILLED };
const svg = (els, px) => `<svg viewBox="0 0 24 24" width="${px}" height="${px}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${els.join("")}</svg>`;
const cell = ([k, els]) => `<div class="c"><div class="r"><i>${svg(els, 16)}</i><i>${svg(els, 20)}</i><i>${svg(els, 24)}</i><i>${svg(els, 32)}</i><i class="g">${svg(els, 48)}</i></div><b>${k}</b></div>`;
const panel = (th) => `<section class="${th}">${Object.entries(all).map(cell).join("")}</section>`;
const html = `<!doctype html><meta charset="utf-8"><title>Icon nét Ngoại Ngữ</title>
<style>body{margin:0;font:11px system-ui}section{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;padding:12px;width:1500px;box-sizing:border-box}
.light{background:#f6f3ff;color:#2a1f5c}.dark{background:#15112b;color:#e9e4ff}.c{border:1px solid #8884;border-radius:10px;padding:8px;text-align:center}
.r{display:flex;gap:8px;align-items:center;justify-content:center;height:56px}.r i{display:grid;place-items:center}.g{outline:1px dashed #8885}
b{font-weight:500;opacity:.8;display:block;margin-top:4px}</style>${panel("light")}${panel("dark")}`;
fs.writeFileSync(path.join(__dirname, "preview-ui-icons.html"), html);
(async () => {
  const out = process.argv[2];
  if (!out) return console.log("đã sinh preview-ui-icons.html (truyền thư mục ảnh để chụp)");
  const pp = require("puppeteer-core"), b = await pp.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  const p = await b.newPage(); await p.setViewport({ width: 1500, height: 900, deviceScaleFactor: 2 });
  await p.goto("file://" + path.join(__dirname, "preview-ui-icons.html")); fs.mkdirSync(out, { recursive: true });
  for (const th of ["light", "dark"]) { const e = await p.$("section." + th); await e.screenshot({ path: path.join(out, "icons-" + th + ".png") }); }
  await b.close();
})();
