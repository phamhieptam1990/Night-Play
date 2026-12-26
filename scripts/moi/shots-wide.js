/* Chụp ảnh NGANG thật cho /moi/ từ app/game đang chạy: landing/moi/img/wide/<id>.webp (1600x900) + <id>-800.webp (800x450) + <id>-320.webp (320x180),
   rồi ghi trường "wide" vào landing/moi/launches.json. Chạy: NODE_PATH=<puppeteer-core + sharp> node scripts/cozygame/shots-moi.js --wide [id,id]
   RAW=<thư mục> : giữ thêm ảnh JPG để xem nhanh. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), { execSync } = require("child_process");
const puppeteer = require("puppeteer-core"), sharp = require("sharp");
const { APP, GAME, SCENES } = require("./shot-scenes.js");
const root = path.join(__dirname, "..", ".."), out = path.join(root, "landing", "moi", "img", "wide"), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const DATA = path.join(root, "landing", "moi", "launches.json");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp",
  ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".glb": "model/gltf-binary", ".wasm": "application/wasm" };

function serve() {
  const srv = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html";
    for (const b of [path.join(root, "landing"), root]) { const f = path.join(b, u); if (f.startsWith(b) && fs.existsSync(f) && fs.statSync(f).isFile()) { r.setHeader("content-type",
      MIME[path.extname(f)] || "application/octet-stream"); return fs.createReadStream(f).pipe(r); } }
    r.statusCode = 404; r.end();
  });
  return new Promise((res) => srv.listen(0, "127.0.0.1", () => res(srv)));
}
const seed = () => { try {
  const S = { theme: "dark", lang: "vi", "np-sound": "0", "np-welcome-seen": "1", "ng-rp-age": "teen", "rb-coach": "1" };
  for (const k in S) localStorage.setItem(k, S[k]);
  localStorage.setItem("pophelp-seen:" + location.pathname.split("/").slice(-2)[0], "1");
  for (const k of ["bg", "vn", "cb", "mt", "nn", "og", "ss", "sv", "xc", "xn", "dd", "xcp", "dr", "mz", "gc", "gm", "ch", "bh"]) localStorage.setItem(k + "-tut", "1");
  speechSynthesis.speak = () => {};
} catch (e) {} };
/* ẩn menu/nút/hộp thoại: app 3D chỉ giữ canvas; game giữ sân chơi, bỏ nút ở hai rìa, nhãn gói và lớp phủ chào */
const hideApp = () => { const cs = [...document.querySelectorAll("canvas")]; for (const e of document.querySelectorAll("body *")) if (e.tagName !== "CANVAS"
  && !cs.some((c) => e.contains(c))) e.style.setProperty("visibility", "hidden", "important"); };
const hideGame = () => {
  const W = innerWidth;
  for (const e of document.querySelectorAll("body > *")) if (+getComputedStyle(e).zIndex > 2e9) e.remove();
  for (const e of document.querySelectorAll("button,a,[role=button],#npDifBadge")) { const r = e.getBoundingClientRect(), x = r.left + r.width / 2; if (r.width <= 90 && r.height <= 70
    && (x < innerWidth * .28 || x > innerWidth * .72 || r.top < 40)) e.style.setProperty("visibility", "hidden", "important"); }
  for (const e of document.querySelectorAll("body *")) if (/blur/.test(getComputedStyle(e).filter)) e.style.setProperty("filter", "none", "important");
  const st = document.createElement("style"); st.textContent = "#game::after,#play::after{display:none!important}"; document.head.appendChild(st);
};
async function shoot(br, base, x) {
  const sc = SCENES[x.id] || {}, app = x.type === "app", vp = sc.vp || (app ? APP : GAME);
  const pg = await br.newPage(); await pg.setViewport(vp); await pg.evaluateOnNewDocument(seed);
  const url = sc.url || (app ? x.cta.href : "/" + (x.group === "pop" ? "popplay" : "cozyplay") + "/games/" + x.gameId + "/index.html?lang=vi");
  await pg.goto(base + url, { waitUntil: "load", timeout: 40000 }); await wait(sc.wait || (app ? 5000 : 3000));
  if (x.shot && x.shot.skin) {
    const src = execSync("node -e \"process.stdout.write(require('./server/pro/" + x.gameId + ".js').source({}))\"", { cwd: root }).toString();
    await pg.evaluate((s, k) => { (0, eval)(s); const A = Array.isArray(PF.skinSel), list = A ? PF.skins : [PF.skins]; list.forEach((m, t) => { if (m && m[k]) { if (A) PF.skinSel[t] = k;
      else PF.skinSel = k; } }); try { applySkin(); } catch (e) {} try { renderHome(); } catch (e) {} }, src, x.shot.skin);
    await wait(900);
  }
  const js = sc.js || (x.shot && x.shot.js); if (js) { await pg.evaluate(js); await wait(2600); }
  for (const sel of sc.tap || []) { const hit = await pg.evaluate((s) => { const e = document.querySelector(s); if (!e || !e.getBoundingClientRect().width) return false; e.click(); return true; },
    sel); if (hit) await wait(2200); }
  if (!sc.keepUi) await pg.evaluate(app ? hideApp : hideGame);
  await wait(500);
  const clip = sc.crop && { x: sc.crop[0], y: sc.crop[1], width: sc.crop[2], height: sc.crop[2] * 9 / 16 };
  const png = await pg.screenshot({ type: "png", clip: clip || undefined }); await pg.close();
  const big = async (w, max) => { let q = 82, b; do { b = await sharp(png).resize(w, w * 9 / 16, { fit: "cover" }).webp({ quality: q, effort: 6 }).toBuffer(); q -= 6;
    } while (b.length > max && q > 30); return b; };
  const a = await big(1600, 170 * 1024), s = await big(800, 55 * 1024), th = await big(320, 14 * 1024);
  fs.writeFileSync(path.join(out, x.id + ".webp"), a); fs.writeFileSync(path.join(out, x.id + "-800.webp"), s); fs.writeFileSync(path.join(out, x.id + "-320.webp"), th);
  if (process.env.RAW) fs.writeFileSync(path.join(process.env.RAW, x.id + ".jpg"), await sharp(png).resize(1067, 600).jpeg({ quality: 82 }).toBuffer());
  console.log(x.id, Math.round(a.length / 1024) + "KB / " + Math.round(s.length / 1024) + "KB");
}
async function run(only) {
  fs.mkdirSync(out, { recursive: true });
  const L = JSON.parse(fs.readFileSync(DATA, "utf8")), srv = await serve(), base = "http://127.0.0.1:" + srv.address().port;
  const br = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--mute-audio", "--use-angle=metal", "--enable-gpu"] });
  const done = [];
  for (const x of L) {
    if ((only.length && !only.includes(x.id)) || (SCENES[x.id] || {}).skip) continue;
    try { await shoot(br, base, x); done.push(x.id); } catch (e) { console.log("✗ " + x.id + ": " + e.message); process.exitCode = 1; }
  }
  await br.close(); srv.close();
  let txt = fs.readFileSync(DATA, "utf8");   // chèn "wide" ngay sau "image", giữ nguyên định dạng tệp
  for (const id of done) if (!txt.includes('"wide": "/moi/img/wide/' + id + '.webp"')) txt = txt.replace(new RegExp('("image": "/moi/img/' + id + '\\.webp",)(\\r?\\n)(\\s*)'), (m, a, nl, sp) => a
    + nl + sp + '"wide": "/moi/img/wide/' + id + '.webp",' + nl + sp);
  fs.writeFileSync(DATA, txt);
}
module.exports = { run, serve, seed, hideApp };
if (require.main === module) run((process.argv[2] || "").split(",").filter(Boolean));
