/* Chụp ảnh THẬT cho mục type=app của trang /moi/ (shots-moi.js chỉ chụp game). Mục cần shot.url (trang app) trong landing/moi/launches.json:
     landing/moi/img/<id>.webp (<=16KB, 480x624) và og-<id>.png (1200x630, <=120KB)
   Chạy: NODE_PATH=<thư mục puppeteer-core> [SHARP=<đường dẫn sharp>] node scripts/cozygame/shots-moi-app.js [id,id,...]
   Máy chủ tĩnh thử landing/ rồi thư mục gốc repo (css/js dùng chung). */
const FONTSTYLE = require("./fontface.js");
const http = require("http"), fs = require("fs"), path = require("path"), puppeteer = require("puppeteer-core");
const root = path.join(__dirname, "..", ".."), out = path.join(root, "landing", "moi", "img"), wait = ms => new Promise(r => setTimeout(r, ms));
const only = (process.argv[2] || "").split(",").filter(Boolean), MAX = 16 * 1024, OGMAX = 120 * 1024;
const L = JSON.parse(fs.readFileSync(path.join(root, "landing", "moi", "launches.json"), "utf8")).filter(x => x.type === "app" && x.shot && x.shot.url && (!only.length || only.includes(x.id)));
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2" };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const ogHtml = (title, tag, img) => `<!doctype html><meta charset=utf-8>${FONTSTYLE}<body style="margin:0;width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;color:#fff;background:radial-gradient(900px 500px at 85% 0,rgba(95,243,255,.24),transparent),linear-gradient(180deg,#101a3c,#05060c)">
<div style="position:absolute;left:64px;top:56px;font-size:40px;font-weight:800">Play Hub</div>
<div style="position:absolute;left:64px;top:170px;width:590px"><div style="display:inline-block;padding:8px 18px;border-radius:99px;background:#FFC857;color:#1B1E2F;font:800 26px/1 Inter,sans-serif">Mới</div>
<div style="font:800 ${title.length > 34 ? 46 : title.length > 22 ? 56 : 68}px/1.08 Inter,sans-serif;margin-top:22px">${esc(title)}</div><div style="font-size:27px;line-height:1.35;margin-top:18px;opacity:.9">${esc(tag)}</div></div>
<div style="position:absolute;left:64px;bottom:44px;font-size:30px;font-weight:700;opacity:.95">nightplay.vn/moi/</div>
<div style="position:absolute;right:56px;top:36px;width:436px;height:558px;border-radius:34px;padding:10px;background:linear-gradient(145deg,#d9dbe6,#7b7f94 18%,#2b2e40 45%,#9aa0b8 70%,#3a3d52);transform:rotate(3deg)"><img src="${img}" style="width:100%;height:100%;object-fit:cover;object-position:top left;border-radius:26px;display:block"></div>`;
(async () => {
  const srv = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html";
    for (const b of [path.join(root, "landing"), root]) { const f = path.join(b, u); if (f.startsWith(b) && fs.existsSync(f) && fs.statSync(f).isFile()) { r.setHeader("content-type", MIME[path.extname(f)] || "application/octet-stream"); return fs.createReadStream(f).pipe(r); } }
    r.statusCode = 404; r.end("nf");
  });
  const PORT = await new Promise(r => srv.listen(0, "127.0.0.1", () => r(srv.address().port)));
  const br = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--mute-audio"] });
  for (const s of L) {
    const pg = await br.newPage(); await pg.setViewport({ width: 400, height: 520, deviceScaleFactor: 1.2, isMobile: true, hasTouch: true });
    await pg.evaluateOnNewDocument(() => { try { localStorage.setItem("theme", "dark"); localStorage.setItem("lang", "vi"); localStorage.setItem("ng-rp-age", "teen"); localStorage.setItem("rb-coach", "1"); } catch (e) {} });
    await pg.goto("http://127.0.0.1:" + PORT + s.shot.url, { waitUntil: "networkidle0" }); await wait(1500);
    if (s.shot.js) { await pg.evaluate(s.shot.js); await wait(2500); }   // lệnh chạy thêm tuỳ chọn (vd xáo khối Rubik)
    let q = 72, buf; do { buf = await pg.screenshot({ type: "webp", quality: q }); q -= 6; } while (buf.length > MAX && q > 20);
    fs.writeFileSync(path.join(out, s.id + ".webp"), buf); console.log(s.id + ".webp", buf.length + " bytes"); await pg.close();
    const og = await br.newPage(); await og.setViewport({ width: 1200, height: 630 });
    await og.setContent(ogHtml(s.name.vi, s.tagline.vi, "data:image/webp;base64," + Buffer.from(buf).toString("base64")), { waitUntil: "load" }); await wait(600);
    let b = await og.screenshot({ type: "png" }); await og.close();
    try { const sharp = require(process.env.SHARP || path.join(root, "node_modules", "sharp")); for (const c of [192, 128, 96, 64, 48]) { b = await sharp(b).png({ palette: true, colours: c, dither: 0.6, effort: 8 }).toBuffer(); if (b.length <= OGMAX) break; } } catch (e) { console.log("  (không có sharp)"); }
    fs.writeFileSync(path.join(out, "og-" + s.id + ".png"), b); console.log("og-" + s.id + ".png", b.length + " bytes" + (b.length > OGMAX ? " ✗ >120KB" : ""));
  }
  await br.close(); srv.close();
})();
