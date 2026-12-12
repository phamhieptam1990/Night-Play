/* Xuất ảnh nhận diện cho tài khoản mạng xã hội (Facebook Page, Instagram, TikTok) vào scripts/video/social/out/brand/.
   Dùng SVG linh vật THẬT của repo (shared/art, landing/ngoaingu/assets), không vẽ linh vật mới (MASCOT-ART-RULES).
   Chạy: NODE_PATH=<thư mục chứa puppeteer-core> node scripts/social/brand-assets.js
   Ra: avatar-1080.png, avatar-check-40.png (xem thử 40px tròn), fb-cover-1702x630.png (vùng an toàn: giữa 1120px),
       ig-highlight-{game,hocvui,ngoaingu}-1080x1920.png (vòng tròn chính giữa 1080px) */
const fs = require("fs"), path = require("path"), puppeteer = require("puppeteer-core");
const ROOT = path.resolve(__dirname, "../.."), OUT = path.join(ROOT, "scripts/video/social/out/brand");
const TMP = process.env.TMPDIR_BRAND || path.join(OUT, "_tmp");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const art = (p) => "file://" + path.join(ROOT, p);
const M = {
  mochi: art("shared/art/learn/math/math_base.svg"), mam: art("shared/art/learn/vietnamese/vietnamese_base.svg"),
  bibi: art("shared/art/learn/english/english_base.svg"), muc: art("landing/ngoaingu/assets/mascot.svg"),
  night: art("shared/art/mascot-night-xin-nghi.svg"), chim: art("shared/art/mascot-pop-pop-fly.svg"),
};
const FONT = "file://" + path.join(ROOT, "shared/fonts/be-vietnam-pro-700-vie.woff2");
const FONT_L = "file://" + path.join(ROOT, "shared/fonts/be-vietnam-pro-700-lat.woff2");
const CSS = `
@font-face{font-family:BV;font-weight:700;src:url("${FONT_L}") format("woff2");unicode-range:U+0000-00FF}
@font-face{font-family:BV;font-weight:700;src:url("${FONT}") format("woff2");unicode-range:U+0100-1EFF}
*{box-sizing:border-box;margin:0}html,body{background:#171236}body{font-family:BV,system-ui,sans-serif;color:#fff;overflow:hidden}
.abs{position:absolute}img{display:block}.dots{position:absolute;inset:0;background:radial-gradient(circle at 12% 20%,#ffffff22 0 3px,#0000 4px) 0 0/90px 90px}`;
const page = (w, h, body, bg) => `<!doctype html><meta charset=utf-8><style>${CSS}</style><body style="width:${w}px;height:${h}px;position:relative;background:${bg}">${body}</body>`;

const avatar = () => page(1080, 1080, `<div class=dots></div>
  <div class=abs style="left:0;top:0;width:1080px;height:1080px;background:radial-gradient(circle at 50% 46%,#ffffff55,#0000 55%)"></div>
  <img class=abs src="${M.mochi}" style="left:-110px;top:70px;width:1300px;height:1300px">`, "linear-gradient(135deg,#FFE08A,#FF9A3D)");

const cover = () => page(1702, 630, `<div class=dots></div>
  <div class=abs style="left:-120px;top:-160px;width:700px;height:700px;border-radius:50%;background:#8B5CFF55"></div>
  <div class=abs style="right:-160px;bottom:-260px;width:760px;height:760px;border-radius:50%;background:#FF4FA340"></div>
  <img class=abs src="${M.night}" style="left:40px;top:250px;width:300px;opacity:.55">
  <img class=abs src="${M.chim}" style="right:30px;top:240px;width:300px;opacity:.55">
  <div class=abs style="left:310px;top:150px;width:540px">
    <div style="font-size:92px;font-weight:700;line-height:1;letter-spacing:-2px">Play Hub</div>
    <div style="font-size:30px;line-height:1.35;margin-top:22px;color:#FFE08A">Game ngắn cho bé và người lớn<br>Học Vui · Ngoại Ngữ</div>
    <div style="font-size:28px;margin-top:26px;background:#ffffff22;border-radius:40px;padding:8px 26px;display:inline-block">nightplay.vn</div></div>
  <img class=abs src="${M.mochi}" style="left:850px;top:120px;width:250px">
  <img class=abs src="${M.mam}" style="left:1030px;top:200px;width:250px">
  <img class=abs src="${M.bibi}" style="left:1160px;top:300px;width:250px">`, "linear-gradient(120deg,#171236,#2b2064 60%,#3a2a7a)");

const hl = (imgs, bg) => page(1080, 1920, `<div class=dots></div><div class=abs style="left:90px;top:510px;width:900px;height:900px;border-radius:50%;background:#ffffff1f"></div>${imgs}`, bg);
const one = (src) => `<img class=abs src="${src}" style="left:160px;top:560px;width:760px">`;
const HL = {
  game: hl(one(M.night), "linear-gradient(160deg,#1B1442,#8B5CFF 70%,#FF4FA3)"),
  hocvui: hl(`<img class=abs src="${M.mam}" style="left:100px;top:760px;width:400px"><img class=abs src="${M.bibi}" style="left:580px;top:760px;width:400px">
    <img class=abs src="${M.mochi}" style="left:290px;top:700px;width:500px">`, "linear-gradient(160deg,#FFB020,#34D399 55%,#60A5FA)"),
  ngoaingu: hl(one(M.muc), "linear-gradient(160deg,#171236,#2b2064 55%,#12B5D6)"),
};

(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const br = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--allow-file-access-from-files", "--no-sandbox"] });
  const shot = async (name, html, w, h, o) => {
    const f = path.join(TMP, name + ".html"); fs.writeFileSync(f, html);
    const p = await br.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await p.goto("file://" + f); await p.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 400));
    await p.screenshot(Object.assign({ path: path.join(OUT, name + ".png"), type: "png" }, o || {})); await p.close(); console.log("✓", name + ".png");
  };
  await shot("avatar-1080", avatar(), 1080, 1080);
  await shot("fb-cover-1702x630", cover(), 1702, 630);
  for (const k of Object.keys(HL)) await shot("ig-highlight-" + k + "-1080x1920", HL[k], 1080, 1920);
  /* xem thử avatar 40px tròn (và 160px) cạnh nhau, phóng 4x để nhìn */
  const a = "file://" + path.join(OUT, "avatar-1080.png");
  await shot("avatar-check-40", page(520, 200, `<div class=abs style="left:20px;top:20px;display:flex;gap:30px;align-items:center">
    ${[40, 80, 160].map((s) => `<img src="${a}" style="width:${s}px;height:${s}px;border-radius:50%">`).join("")}</div>`, "#fff"), 520, 200);
  await br.close();
})();
