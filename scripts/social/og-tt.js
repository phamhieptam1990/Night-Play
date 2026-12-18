/* ĐÃ THAY BẰNG scripts/social/og-posters.js (kiểu poster 2026-12-18): đừng chạy tệp này kẻo ghi đè ảnh mới. Ảnh chung og.png = bản sao og-game.png. */
/* Sinh ảnh xem trước link (Zalo/Facebook/Messenger) cho trang /tt/: landing/tt/og.png 1200×630.
   Chạy: NODE_PATH=<puppeteer-core> node scripts/social/og-tt.js */
const fs = require("fs"), path = require("path"), puppeteer = require("puppeteer-core");
const root = path.join(__dirname, "../..");
const av = "data:image/png;base64," + fs.readFileSync(path.join(root, "landing/tt/avatar.png")).toString("base64");
const row = (bg, ic, t, s) => `<div class="r"><i style="background:${bg}">${ic}</i><span><b>${t}</b><small>${s}</small></span></div>`;
const html = `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;font-family:-apple-system,"SF Pro Display","Helvetica Neue",Arial,sans-serif;
background:radial-gradient(520px 420px at 4% 96%,rgba(255,122,69,.30),transparent 70%),radial-gradient(560px 460px at 82% 45%,rgba(95,243,255,.22),transparent 70%),linear-gradient(160deg,#101a3c,#0b1128 55%,#05060c);color:#fff;display:flex;align-items:center;padding:0 70px;gap:56px}
.l{flex:1}.l img{width:150px;height:150px;border-radius:50%;box-shadow:0 10px 30px rgba(0,0,0,.35)}
h1{font-size:92px;line-height:1;font-weight:900;margin:22px 0 12px}p{font-size:36px;line-height:1.25;font-weight:600;opacity:.95}
.u{margin-top:26px;font-size:34px;font-weight:800}
.c{width:470px;display:grid;gap:18px}.r{display:flex;align-items:center;gap:20px;background:#fff;color:#1B1830;border-radius:34px;padding:18px 24px 18px 18px;box-shadow:0 12px 30px rgba(0,0,0,.28)}
.r i{font-style:normal;width:78px;height:78px;border-radius:22px;display:grid;place-items:center;font-size:44px}
.r b{display:block;font-size:34px;line-height:1.15}.r small{display:block;font-size:23px;color:#5A5675;margin-top:4px}
</style><div class="l"><img src="${av}"><h1>Play Hub</h1><p>Game ngắn, Học Vui lớp 1–5<br>và luyện ngoại ngữ</p><div class="u">nightplay.vn</div></div>
<div class="c">${row("#F59E0B", "🎮", "Game ngắn", "Không quảng cáo")}${row("#22C55E", "📚", "Học Vui lớp 1–5", "Toán · Tiếng Việt · Anh")}${row("#06B6D4", "🗣️", "Ngoại ngữ", "Anh · Nhật · Hàn")}</div>`;
(async () => {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  const pg = await b.newPage(); await pg.setViewport({ width: 1200, height: 630 });
  await pg.setContent(html); await pg.screenshot({ path: path.join(root, "landing/tt/og.png") }); await b.close();
})();
