/* Khung "poster" 1200x630 dùng chung cho ảnh chia sẻ (og:image): nền, nhãn, tiêu đề 2 dòng có viền, mô tả, nút địa chỉ, ô nổi, sao.
   Dùng: poster({ bg, pill, pillBg, a, b, bColor, desc, url, body }) -> HTML; shoot([{ html, out }]) chụp bằng Chrome. */
"use strict";
const fs = require("fs"), path = require("path"), puppeteer = require("puppeteer-core");
const root = path.join(__dirname, "..", "..");
const font = "file://" + path.join(root, "shared", "fonts", "inter-var-latin-vi.woff2");
const svg = (rel) => "data:image/svg+xml;base64," + fs.readFileSync(path.join(root, rel)).toString("base64");
const star = (x, y, s, o = 1) => `<i class="st" style="left:${x}px;top:${y}px;font-size:${s}px;opacity:${o}">✦</i>`;
const tile = (x, y, bg, fs_, rot, inner) => `<div class="tile" style="left:${x}px;top:${y}px;background:${bg};font-size:${fs_}px;transform:rotate(${rot}deg)">${inner}</div>`;
const STARS = [[560, 40, 26, .9], [640, 118, 18, .8], [1010, 170, 22, .9], [40, 400, 16, .7], [1150, 330, 20, .8], [700, 520, 16, .7], [1100, 560, 22, .9]].map((a) => star(...a)).join("");
function poster(o) {
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:I;src:url(${font});font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:I,system-ui,sans-serif;color:#fff;background:${o.bg}}
.st{position:absolute;color:#fff;font-style:normal;text-shadow:0 0 12px rgba(255,255,255,.9)}
.left{position:absolute;left:62px;top:46px;bottom:38px;width:600px;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start}
.pill{padding:12px 26px;border-radius:999px;font-weight:900;font-size:25px;letter-spacing:.04em;background:${o.pillBg};border:3px solid rgba(255,255,255,.55);box-shadow:0 6px 0 rgba(0,0,0,.28),0 10px 24px rgba(0,0,0,.25)}
.t1,.t2{margin-left:-4px;font-weight:900;line-height:1;letter-spacing:-.02em;-webkit-text-stroke:12px ${o.ink};paint-order:stroke fill;text-shadow:0 8px 0 ${o.ink},0 14px 26px rgba(0,0,30,.4);font-size:${o.size || 112}px;white-space:nowrap}
.t2{color:#FFD83A;margin-top:6px}
.desc{width:560px;font-size:27px;line-height:1.38;font-weight:600;padding-left:20px;border-left:6px solid #FFC83A;text-shadow:0 2px 8px rgba(0,20,80,.45)}
.desc em{font-style:normal;color:#FFE45C;font-weight:800}
.url{height:62px;padding:0 10px 0 22px;border-radius:999px;background:#fff;color:${o.ink};font-weight:800;font-size:29px;display:flex;align-items:center;gap:12px;box-shadow:0 0 0 4px rgba(255,255,255,.45),0 8px 22px rgba(0,30,120,.4)}
.url b{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:linear-gradient(180deg,#FFC93A,#FF9A1C);color:#fff;font-size:30px;line-height:1}
.tile{position:absolute;width:104px;height:104px;border-radius:26px;display:grid;place-items:center;font-weight:900;text-align:center;line-height:1.05;border:4px solid rgba(255,255,255,.85);box-shadow:0 8px 0 rgba(0,0,60,.25),0 14px 24px rgba(0,0,60,.3)}
.card{position:absolute;display:flex;align-items:center;gap:20px;background:#fff;color:#1B2440;border-radius:32px;padding:18px 26px 18px 18px;box-shadow:0 10px 0 rgba(0,0,40,.18),0 18px 34px rgba(0,0,40,.32)}
.card i{font-style:normal;width:78px;height:78px;border-radius:22px;display:grid;place-items:center;font-size:44px}
.card b{display:block;font-size:34px;line-height:1.15}.card small{display:block;font-size:23px;color:#566;margin-top:3px;font-weight:600}
.m{position:absolute;filter:drop-shadow(0 10px 14px rgba(0,20,80,.4))}
${o.css || ""}
</style><body>${STARS}${o.body}
<div class="left"><div class="pill">${o.pill}</div><div><div class="t1">${o.a}</div><div class="t2">${o.b}</div></div>
<div class="desc">${o.desc}</div><div class="url">🌐 ${o.url}<b>›</b></div></div></body>`;
}
async function shoot(jobs) {
  const br = await puppeteer.launch({ executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--allow-file-access-from-files"] });
  for (const j of jobs) {
    const pg = await br.newPage(); await pg.setViewport({ width: 1200, height: 630 });
    const f = path.join(path.dirname(j.out), ".tmp-poster.html"); fs.writeFileSync(f, j.html);
    await pg.goto("file://" + f); await pg.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 300));
    await pg.screenshot({ path: j.out }); fs.unlinkSync(f); await pg.close(); console.log("✓", path.relative(root, j.out), fs.statSync(j.out).size + " B");
  }
  await br.close();
}
module.exports = { poster, shoot, svg, tile, root };
