#!/usr/bin/env node
/* ĐÃ THAY BẰNG scripts/social/og-posters.js (kiểu poster 2026-12-18): đừng chạy tệp này kẻo ghi đè ảnh mới. Ảnh chung og.png = bản sao og-game.png. */
/* Sinh ảnh chia sẻ (Open Graph) 1200x630 cho hai mục Game và Học Vui (vi + en) -> landing/lp/img/og-game[-en].png, og-hocvui[-en].png.
   Ngoại Ngữ đã có ảnh riêng (scripts/ngoaingu/gen-og.js). Chọn ảnh theo đường dẫn: scripts/og-section.js. TỆP SINH TỰ ĐỘNG. (Học Vui: og-posters.js)
   Chạy: NODE_PATH=<thư mục chứa puppeteer-core> node scripts/social/og-sections.js */
"use strict";
const fs = require("fs"), path = require("path"), puppeteer = require("puppeteer-core");
const root = path.join(__dirname, "..", "..");
const OUT = path.join(root, "landing", "lp", "img");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const font = "file://" + path.join(root, "shared", "fonts", "inter-var-latin-vi.woff2");
const art = (p) => "data:image/svg+xml;base64," + fs.readFileSync(path.join(root, "shared", "art", "learn", p)).toString("base64");
const T = {
  game: {
    vi: { kick: "PLAY HUB · GAME", h: "Game ngắn,<br>không quảng cáo", p: "Chơi ngay trên trình duyệt, không cần cài, không cần tài khoản.", url: "nightplay.vn/play", a: ["🎈", "Pop Play", "Cho bé"], b: ["🌙", "Night Play", "Cho người lớn"] },
    en: { kick: "PLAY HUB · GAMES", h: "Quick games,<br>no ads", p: "Play right in your browser. No install, no account.", url: "nightplay.vn/en", a: ["🎈", "Pop Play", "For kids"], b: ["🌙", "Night Play", "For grown-ups"] },
    bg: "radial-gradient(520px 420px at 4% 96%,rgba(255,122,69,.30),transparent 70%),radial-gradient(560px 460px at 82% 45%,rgba(95,243,255,.22),transparent 70%),linear-gradient(160deg,#101a3c,#0b1128 55%,#05060c)", kc: "#FFB27A", tiles: ["🐦", "🐊", "🔤", "⏰", "💸", "🛒"],
  },
  hocvui: {
    vi: { kick: "HỌC VUI · LỚP 1–5", h: "Học qua<br>trò chơi", p: "Toán, Tiếng Việt, Tiếng Anh theo chương trình GDPT 2018, có trang theo dõi cho phụ huynh.", url: "nightplay.vn/hoc" },
    en: { kick: "FUN LEARNING · GRADES 1–5", h: "Learn by<br>playing", p: "Maths, Vietnamese and English for primary school, with a progress page for parents.", url: "nightplay.vn/en/hoc" },
    bg: "radial-gradient(600px 480px at 78% 48%,rgba(74,222,128,.26),transparent 70%),radial-gradient(480px 340px at 0% 100%,rgba(95,243,255,.10),transparent 70%),linear-gradient(160deg,#101a3c,#0b1128 55%,#05060c)", kc: "#4ADE80", heads: ["math/math_head.svg", "vietnamese/vietnamese_head.svg", "english/english_head.svg"],
  },
};
const tile = (e) => `<i>${e}</i>`;
function page(kind, lang) {
  const k = T[kind], t = k[lang];
  const right = kind === "game"
    ? `<div class="c"><div class="r"><b class="e">${t.a[0]}</b><span><strong>${t.a[1]}</strong><small>${t.a[2]}</small></span></div><div class="r"><b class="e n">${t.b[0]}</b><span><strong>${t.b[1]}</strong><small>${t.b[2]}</small></span></div><div class="tl">${k.tiles.map(tile).join("")}</div></div>`
    : `<div class="hd">${k.heads.map((h, i) => `<img class="h${i}" src="${art(h)}" alt="">`).join("")}</div>`;
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Inter;src:url("${font}");font-weight:100 900}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;font-family:Inter,system-ui,sans-serif;background:${k.bg};color:#fff;display:flex;align-items:center;padding:0 72px;gap:48px}
.l{flex:1}.kick{font-size:24px;font-weight:800;letter-spacing:.14em;color:${k.kc}}h1{font-size:${kind === "game" ? 66 : lang === "en" ? 62 : 84}px;line-height:1.02;font-weight:900;margin:16px 0 20px}
p{font-size:32px;line-height:1.35;font-weight:500;opacity:.95;max-width:560px}.u{position:absolute;right:72px;bottom:44px;font-size:30px;font-weight:800}
.c{width:440px;display:grid;gap:18px}.r{display:flex;align-items:center;gap:20px;background:#fff;color:#1B1830;border-radius:32px;padding:20px 26px 20px 20px;box-shadow:0 12px 30px rgba(0,0,0,.28)}
.e{font-weight:400;width:84px;height:84px;border-radius:24px;display:grid;place-items:center;font-size:48px;background:#FED7AA}.e.n{background:#C7D2FE}
strong{display:block;font-size:36px;line-height:1.15}small{display:block;font-size:24px;color:#5A5675;margin-top:4px}
.tl{display:flex;gap:10px}.tl i{font-style:normal;flex:1;aspect-ratio:1;border-radius:18px;background:#fff;display:grid;place-items:center;font-size:34px}
.hd{width:470px;height:470px;position:relative}.hd img{position:absolute;filter:drop-shadow(0 12px 22px rgba(0,0,0,.3))}
.h0{width:290px;left:0;top:10px}.h1{width:250px;right:0;top:60px}.h2{width:270px;left:100px;bottom:0}
</style><div class="l"><div class="kick">${t.kick}</div><h1>${t.h}</h1><p>${t.p}</p></div>${right}<div class="u">${t.url}</div>`;
}
(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: "new" });
  const pg = await b.newPage(); await pg.setViewport({ width: 1200, height: 630 });
  for (const kind of ["game"]) for (const lang of ["vi", "en"]) {
    await pg.setContent(page(kind, lang)); await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(OUT, `og-${kind}${lang === "en" ? "-en" : ""}.png`) });
  }
  await b.close();
})();
