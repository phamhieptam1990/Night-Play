#!/usr/bin/env node
/* Sinh ảnh chia sẻ (Open Graph) 1200x630 cho Học Vui Ngoại Ngữ (vi + en) bằng Chrome thật -> landing/ngoaingu/assets/og/og-<lang>.png.
   Chạy: NODE_PATH=<thư mục chứa puppeteer-core> node scripts/ngoaingu/gen-og.js   (dùng linh vật assets/rp/<id>.svg + font Inter của site). TỆP SINH TỰ ĐỘNG. */
"use strict";
const fs = require("fs"), path = require("path"), puppeteer = require("puppeteer-core");
const root = path.join(__dirname, "..", "..");
const OUT = path.join(root, "landing", "ngoaingu", "assets", "og");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const font = "file://" + path.join(root, "shared", "fonts", "inter-var-latin-vi.woff2");
const svg = (id) => "data:image/svg+xml;base64," + fs.readFileSync(path.join(root, "landing", "ngoaingu", "assets", "rp", id + ".svg")).toString("base64");
const TXT = {
  vi: { kick: "HỌC VUI NGOẠI NGỮ", h: "Nói tiếng Anh, Nhật, Hàn cùng AI", p: "Chọn một tình huống, nói hoặc gõ, nhận điểm và cách nói tự nhiên hơn. Miễn phí, không cần cài app.", cta: "Học cùng AI" },
  en: { kick: "FUN LANGUAGES", h: "Speak English, Japanese, Korean with AI", p: "Pick a situation, talk or type, get a score and a more natural way to say it. Free, no app to install.", cta: "Learn with AI" },
};
const html = (l) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:I;src:url(${font});font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;font-family:I,system-ui,"Hiragino Sans","Apple SD Gothic Neo",sans-serif;color:#fff;overflow:hidden;position:relative;
 background:radial-gradient(700px 420px at 88% 8%,rgba(255,79,163,.55),transparent 70%),radial-gradient(640px 420px at 0% 100%,rgba(255,176,32,.28),transparent 70%),linear-gradient(135deg,#2a1b7a,#6a48f0 55%,#8b5cff)}
.star{position:absolute;width:6px;height:6px;border-radius:50%;background:#fff;opacity:.7}
.wrap{position:absolute;left:72px;top:0;bottom:0;width:600px;display:flex;flex-direction:column;justify-content:center}
.kick{font-weight:800;letter-spacing:.14em;font-size:24px;color:#ffd66b;margin-bottom:18px}
h1{font-size:62px;line-height:1.08;font-weight:850;letter-spacing:-.02em;margin-bottom:22px;text-shadow:0 4px 0 rgba(27,20,66,.35)}
p{font-size:28px;line-height:1.4;opacity:.92;margin-bottom:34px;max-width:600px}
.row{display:flex;gap:14px;align-items:center}
.cta{background:#ff6a2b;color:#fff;font-weight:800;font-size:30px;padding:16px 34px;border-radius:999px;box-shadow:0 6px 0 #9a3a10}
.chip{font-weight:800;font-size:28px;background:rgba(255,255,255,.16);border:2px solid rgba(255,255,255,.4);border-radius:16px;padding:10px 18px}
.m{position:absolute;right:56px;top:70px;width:440px;height:440px}
.ring{position:absolute;right:36px;top:50px;width:480px;height:480px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.28),rgba(255,255,255,.05) 62%,transparent 70%);border:6px solid rgba(255,255,255,.35)}
.url{position:absolute;right:72px;bottom:28px;font-weight:700;font-size:24px;opacity:.85}
</style><body>
<i class="star" style="left:640px;top:60px"></i><i class="star" style="left:1120px;top:40px"></i><i class="star" style="left:760px;top:560px"></i><i class="star" style="left:40px;top:40px"></i>
<div class="ring"></div><img class="m" src="${svg("buddy")}">
<div class="wrap"><div class="kick">${TXT[l].kick}</div><h1>${TXT[l].h}</h1><p>${TXT[l].p}</p>
<div class="row"><span class="cta">${TXT[l].cta}</span><span class="chip">A</span><span class="chip">あ</span><span class="chip">한</span></div></div>
<div class="url">nightplay.vn/ngoaingu</div></body>`;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const br = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--allow-file-access-from-files"] });
  for (const l of ["vi", "en"]) {
    const pg = await br.newPage(); await pg.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
    const f = path.join(OUT, ".tmp-" + l + ".html"); fs.writeFileSync(f, html(l));
    await pg.goto("file://" + f, { waitUntil: "load" }); await pg.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 400));
    await pg.screenshot({ path: path.join(OUT, "og-" + l + ".png") }); fs.unlinkSync(f); await pg.close();
    console.log("✓ og-" + l + ".png", fs.statSync(path.join(OUT, "og-" + l + ".png")).size + " B");
  }
  await br.close();
})();
