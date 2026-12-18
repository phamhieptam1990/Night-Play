/* Xuất ảnh nhận diện cho tài khoản mạng xã hội (Facebook Page, Instagram, TikTok) vào scripts/video/social/out/brand/.
   Dùng SVG linh vật THẬT của repo (shared/art, landing/ngoaingu/assets), không vẽ linh vật mới (MASCOT-ART-RULES).
   Chạy: NODE_PATH=<thư mục chứa puppeteer-core> node scripts/social/brand-assets.js
   Ra: avatar-1080.png, avatar-check-40.png (xem thử 40px tròn), fb-cover-1702x630.png (vùng an toàn: giữa 1120px),
       tiktok-bg-1080x1920.png (nền dọc TikTok), ig-highlight-{game,hocvui,ngoaingu}-1080x1920.png (vòng tròn chính giữa 1080px) */
const fs = require("fs"), path = require("path"), puppeteer = require("puppeteer-core");
const ROOT = path.resolve(__dirname, "../.."), OUT = path.join(ROOT, "scripts/video/social/out/brand");
const TMP = process.env.TMPDIR_BRAND || path.join(OUT, "_tmp");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const art = (p) => "file://" + path.join(ROOT, p);
const M = {
  mochi: art("shared/art/learn/math/math_base.svg"), mam: art("shared/art/learn/vietnamese/vietnamese_base.svg"),
  bibi: art("shared/art/learn/english/english_base.svg"), muc: art("landing/ngoaingu/assets/rp/ask-way.svg"),
  night: art("shared/art/mascot-night-xin-nghi.svg"), chim: art("shared/art/mascot-pop-pop-fly.svg"),
};
const FONT = "file://" + path.join(ROOT, "shared/fonts/be-vietnam-pro-700-vie.woff2");
const FONT_L = "file://" + path.join(ROOT, "shared/fonts/be-vietnam-pro-700-lat.woff2");
const CSS = `
@font-face{font-family:BV;font-weight:700;src:url("${FONT_L}") format("woff2");unicode-range:U+0000-00FF}
@font-face{font-family:BV;font-weight:700;src:url("${FONT}") format("woff2");unicode-range:U+0100-1EFF}
*{box-sizing:border-box;margin:0}html,body{background:#1B4FD0}body{font-family:BV,system-ui,sans-serif;color:#fff;overflow:hidden}
.abs{position:absolute}img{display:block}.dots{position:absolute;inset:0;background:radial-gradient(circle at 12% 20%,#ffffff22 0 3px,#0000 4px) 0 0/90px 90px}`;
const page = (w, h, body, bg) => `<!doctype html><meta charset=utf-8><style>${CSS}</style><body style="width:${w}px;height:${h}px;position:relative;background:${bg}">${body}</body>`;

const avatar = () => page(1080, 1080, `<div class=dots></div>
  <div class=abs style="left:0;top:0;width:1080px;height:1080px;background:radial-gradient(circle at 50% 46%,#ffffff55,#0000 55%)"></div>
  <img class=abs src="${M.mochi}" style="left:-110px;top:70px;width:1300px;height:1300px">`, "linear-gradient(135deg,#FFE08A,#FF9A3D)");

const SKY = "radial-gradient(520px 380px at 70% 70%,rgba(255,236,150,.5),transparent 70%),linear-gradient(180deg,#1B4FD0,#2A74F0 55%,#74B8FF)";
const star = (x, y, s) => `<div class=abs style="left:${x}px;top:${y}px;font-size:${s}px;line-height:1;text-shadow:0 0 12px #fff">✦</div>`;
const ttl = (px, c, ink) => `font-size:${px}px;font-weight:700;line-height:1.02;letter-spacing:-2px;color:${c};-webkit-text-stroke:${Math.round(px * .11)}px ${ink};paint-order:stroke fill;text-shadow:0 ${Math.round(px * .07)}px 0 ${ink},0 ${Math.round(px * .12)}px 24px rgba(0,0,30,.4)`;
const pill = (t, px) => `<div style="display:inline-block;font-size:${px}px;font-weight:700;color:#14339A;background:#fff;border-radius:99px;padding:${Math.round(px * .28)}px ${Math.round(px * .8)}px;box-shadow:0 0 0 4px rgba(255,255,255,.45),0 8px 22px rgba(0,30,120,.4)">🌐 ${t}</div>`;
const cover = () => page(1702, 630, `${star(340, 60, 30)}${star(860, 90, 22)}${star(1450, 70, 28)}${star(1360, 560, 20)}
  <div class=abs style="left:300px;top:120px;width:620px"><div style="${ttl(112, "#fff", "#14339A")}">Play Hub</div>
    <div style="${ttl(84, "#FFD83A", "#14339A")};margin-top:6px">chơi và học</div>
    <div style="margin-top:34px">${pill("nightplay.vn", 34)}</div></div>
  <img class=abs src="${M.mochi}" style="left:900px;top:150px;width:250px;filter:drop-shadow(0 10px 14px rgba(0,20,80,.4))">
  <img class=abs src="${M.muc}" style="left:1090px;top:230px;width:240px;filter:drop-shadow(0 10px 14px rgba(0,20,80,.4))">
  <img class=abs src="${M.bibi}" style="left:1200px;top:110px;width:210px;filter:drop-shadow(0 10px 14px rgba(0,20,80,.4))">`, SKY);

/* nền dọc cho TikTok (video/hồ sơ/ảnh nền story): chữ và linh vật nằm vùng an toàn, chừa đáy 320px và mép phải 140px cho giao diện TikTok */
const tiktok = () => page(1080, 1920, `${star(120, 200, 40)}${star(880, 330, 30)}${star(200, 1250, 30)}${star(820, 1180, 36)}
  <div class=abs style="left:90px;top:300px;width:850px"><div style="${ttl(170, "#fff", "#14339A")}">Play Hub</div>
    <div style="${ttl(120, "#FFD83A", "#14339A")};margin-top:8px">chơi và học</div></div>
  <img class=abs src="${M.mochi}" style="left:60px;top:880px;width:520px;filter:drop-shadow(0 14px 20px rgba(0,20,80,.4))">
  <img class=abs src="${M.muc}" style="left:430px;top:960px;width:470px;filter:drop-shadow(0 14px 20px rgba(0,20,80,.4))">
  <img class=abs src="${M.bibi}" style="left:300px;top:640px;width:380px;filter:drop-shadow(0 14px 20px rgba(0,20,80,.4))">
  <div class=abs style="left:90px;top:1470px">${pill("nightplay.vn", 52)}</div>`, SKY);

const hl = (imgs, bg) => page(1080, 1920, `<div class=dots></div><div class=abs style="left:90px;top:510px;width:900px;height:900px;border-radius:50%;background:#ffffff1f"></div>${imgs}`, bg);
const one = (src) => `<img class=abs src="${src}" style="left:160px;top:560px;width:760px">`;
const HL = {
  game: hl(one(M.night), "linear-gradient(160deg,#FF9A3D,#F2603A 60%,#B8381E)"),
  hocvui: hl(`<img class=abs src="${M.mam}" style="left:100px;top:760px;width:400px"><img class=abs src="${M.bibi}" style="left:580px;top:760px;width:400px">
    <img class=abs src="${M.mochi}" style="left:290px;top:700px;width:500px">`, "linear-gradient(160deg,#1B4FD0,#2A74F0 55%,#74B8FF)"),
  ngoaingu: hl(one(M.muc), "linear-gradient(160deg,#073B66,#0B7FA8 60%,#38C6D9)"),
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
  await shot("tiktok-bg-1080x1920", tiktok(), 1080, 1920);
  for (const k of Object.keys(HL)) await shot("ig-highlight-" + k + "-1080x1920", HL[k], 1080, 1920);
  /* xem thử avatar 40px tròn (và 160px) cạnh nhau, phóng 4x để nhìn */
  const a = "file://" + path.join(OUT, "avatar-1080.png");
  await shot("avatar-check-40", page(520, 200, `<div class=abs style="left:20px;top:20px;display:flex;gap:30px;align-items:center">
    ${[40, 80, 160].map((s) => `<img src="${a}" style="width:${s}px;height:${s}px;border-radius:50%">`).join("")}</div>`, "#fff"), 520, 200);
  await br.close();
})();
