/* Gom các file công khai vào dist/ để Netlify chỉ xuất bản những thứ này (không lộ server/, .env, db). */
"use strict";
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const dist = process.env.DIST_DIR ? path.resolve(process.env.DIST_DIR) : path.join(root, "dist");   // DIST_DIR: thư mục đích khác (bài đo check-landing.js)
/* SITE_TARGET: "hub" = site công khai (không có admin) · "admin" = chỉ trang quản trị · bỏ trống = tất cả (chạy 1 site) */
const TARGET = process.env.SITE_TARGET || "all";
const HUB = ["sw.js", "manifest.webmanifest", "play", "subscribe.html", "privacy.html", "terms.html", "documents.html", "legal", "restricted.html", "help.html", "voice.html", "join.html", "shared.html", "leaderboard.html", "passcheck.html", "nightpass.html", "nightpass-theme.html", "nightpass-badges.html", "nightpass-mascot.html", "cozyplay", "popplay", "learn", "shared"];   // thêm mục mới ở đây (hub hai thẻ Pop/Night nằm ở play/; gốc "/" là landing, xem landing/ bên dưới)
const PUBLIC = TARGET === "hub" ? HUB : TARGET === "admin" ? ["admin", "shared", "restricted.html"] : [...HUB, "admin"];
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
for (const p of PUBLIC) {
  const src = path.join(root, p);
  if (!fs.existsSync(src)) { console.warn("bỏ qua (không tồn tại): " + p); continue; }
  /* mp3 giọng thu sẵn (shared/audio/voice/vi|en) KHÔNG đóng vào dist: phát từ R2 (voice.nightplay.vn, learn/voice.js). Muốn đóng gói như cũ: KEEP_VOICE=1 */
  fs.cpSync(src, path.join(dist, p), { recursive: true, filter: s => !path.basename(s).startsWith(".") && (process.env.KEEP_VOICE || !/shared\/audio\/voice\/(vi|en)$/.test(s.split(path.sep).join("/"))) });
}
/* Landing giới thiệu (landing/*): mỗi mục con được copy lên GỐC dist (/ = index.html VI, /en/, /lp/ = css/js/ảnh, /sitemap.xml, /robots.txt); chỉ site công khai, không có ở admin */
if (TARGET !== "admin") {
  const land = path.join(root, "landing");
  if (fs.existsSync(land)) for (const e of fs.readdirSync(land)) {
    if (e.startsWith(".")) continue;
    fs.cpSync(path.join(land, e), path.join(dist, e), { recursive: true, filter: s => !path.basename(s).startsWith(".") && !/ngoaingu\/audio\/voice\/(en|vi|ja|ko)$/.test(s.split(path.sep).join("/")) && (process.env.KEEP_VOICE || !/vu-tru\/(audio|img\/pano)$/.test(s.split(path.sep).join("/"))) && !/titanic\/models\/_candidates$/.test(s.split(path.sep).join("/")) && !/tomgionghuyhoang\/thu-3d\.html$/.test(s.split(path.sep).join("/")) });   /* mp3 Ngoại Ngữ sinh sẵn nằm ở R2 (docs/STATE-NGOAINGU-VOICE-PRE.md), không đóng vào dist */
  }
  require("./build-moi.js").build(dist);   // trang tin ra mắt /moi/, /en/moi/ (+ trang riêng) sinh từ landing/moi/launches.json, điền <!--MOI--> trong sitemap
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
  const sm = path.join(dist, "sitemap.xml");
  if (fs.existsSync(sm)) fs.writeFileSync(sm, require("./sitemap-lastmod.js")(fs.readFileSync(sm, "utf8"), root, day).replace(/__BUILD_DATE__/g, day));   /* lastmod = ngày commit cuối của tệp nguồn (scripts/sitemap-lastmod.js) */
}
/* Ghi ngày build (giờ Việt Nam) để hiển thị "Cập nhật lần cuối" ở cuối mỗi trang */
const upd = path.join(dist, "shared", "updated.js");
if (fs.existsSync(upd)) {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
  /* PHIÊN BẢN: "version" trong package.json (đặt theo ngày phát hành: 2026.11.12, cùng ngày phát hành lần hai thì 2026.11.12-2) + mã commit ngắn; hiện cạnh "Cập nhật lần cuối" và trùng tên tag git vX */
  let ver = ""; try { ver = require("../package.json").version || ""; } catch (e) {}
  let sha = ""; try { sha = require("child_process").execSync("git rev-parse --short HEAD", { cwd: path.join(__dirname, ".."), stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch (e) {}
  fs.writeFileSync(upd, 'window.SITE_BUILD = "' + day + '";window.SITE_VER = "' + ver + '";window.SITE_SHA = "' + sha + '";\n' + fs.readFileSync(upd, "utf8"));
}
/* Chặn DevTools: trang công khai chưa chép tay thẻ guard.js được gắn tự động (scripts/guard-inject.js); đặt TRƯỚC bước gắn ?v= */
if (TARGET !== "admin") console.log("Guard:", require("./guard-inject.js").apply(dist), "trang được gắn thêm");
/* Nút Góp ý: scripts/feedback-inject.js. Tắt bằng NO_FEEDBACK=1. */
if (TARGET !== "admin" && !process.env.NO_FEEDBACK) console.log("Góp ý:", require("./feedback-inject.js").apply(dist), "trang");
/* SEO cho các trang còn lại (og/twitter/JSON-LD): scripts/seo-pages.js. Tắt bằng NO_SEO=1. */
if (TARGET !== "admin" && !process.env.NO_SEO) console.log("SEO:", require("./seo-pages.js").apply(dist), "trang");
if (TARGET !== "admin" && !process.env.NO_SEO) console.log("Sitemap ảnh:", require("./seo-images.js").apply(dist), "ảnh");
let BUILD_ID = "";
/* Mã bản build: ghi vào dist/version.json và vào đầu shared/offline.js (NP_BUILD) để trang đang mở so sánh và nhắc tải lại khi có bản mới */
if (TARGET !== "admin") {
  let v = ""; try { v = require("../package.json").version || ""; } catch (e) {}
  let h = ""; try { h = require("child_process").execSync("git rev-parse --short HEAD", { cwd: root, stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch (e) {}
  const id = BUILD_ID = [v, h, Date.now().toString(36)].filter(Boolean).join(".");
  fs.writeFileSync(path.join(dist, "version.json"), JSON.stringify({ id, ver: v, sha: h }) + "\n");
  const off = path.join(dist, "shared", "offline.js");
  if (fs.existsSync(off)) fs.writeFileSync(off, 'var NP_BUILD = "' + id + '";\n' + fs.readFileSync(off, "utf8"));
}
/* Huy hiệu "Mới" của hai trang cổng: sinh lại shared/newbadge.js từ landing/moi/launches.json (cổng chạy offline, không fetch) */
if (TARGET !== "admin" && fs.existsSync(path.join(dist, "shared"))) require("./gen-newbadge.js").write(path.join(dist, "shared", "newbadge.js"));
/* CSS nội tuyến cho trang đầu (landing VI/EN và /play/): thay các <link rel=stylesheet> cục bộ bằng <style> ngay lúc build (nguồn không đổi) -> bỏ 4-5 request + 1 vòng RTT chặn vẽ,
   không có FOUC (CSS có sẵn trong HTML). Chỉ dist; url() tương đối được đổi thành tuyệt đối. Tắt bằng NO_INLINE_CSS=1. */
if (TARGET !== "admin" && !process.env.NO_INLINE_CSS) for (const f of ["index.html", "en/index.html", "play/index.html"]) {
  const hp = path.join(dist, f); if (!fs.existsSync(hp)) continue;
  const dirUrl = "/" + path.posix.dirname(f).replace(/^\.$/, "");
  let html = fs.readFileSync(hp, "utf8");
  html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, href) => {
    if (/^(https?:)?\/\//.test(href)) return m;
    const abs = href.startsWith("/") ? href : path.posix.normalize(path.posix.join(dirUrl, href));
    const cp = path.join(dist, abs); if (!fs.existsSync(cp)) return m;
    const cdir = path.posix.dirname(abs);
    const css = fs.readFileSync(cp, "utf8").replace(/url\((["']?)(?!data:|https?:|\/|#)([^"')]+)\1\)/g, (u, q, r) => "url(" + q + path.posix.normalize(path.posix.join(cdir, r)) + q + ")");
    return "<style>" + css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n") + "</style>";
  });
  fs.writeFileSync(hp, html);
}
/* Gắn ?v=<mã bản> vào mọi <script src>/<link href> .js/.css cục bộ trong HTML của dist: tên tệp không có hash nên trình duyệt (nhất là WebKit/iOS) giữ bản cũ trong bộ nhớ đệm HTTP
   dù reload; địa chỉ đổi mỗi lần build thì chắc chắn phải tải lại. HTML luôn được kiểm tra lại (must-revalidate). Service worker bỏ phần ?query khi lưu cache nên không ảnh hưởng offline. */
if (BUILD_ID) {
  const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (e.name.endsWith(".html")) ver(f); } };
  const ver = f => {
    const a = fs.readFileSync(f, "utf8");
    const b = a.replace(/(<script\b[^>]*?\bsrc=|<link\b[^>]*?\bhref=)"([^"#?]+\.(?:js|css))"/g, (m, pre, u) => /^(?:[a-z]+:)?\/\//i.test(u) || /^data:/i.test(u) ? m : pre + '"' + u + "?v=" + BUILD_ID + '"');
    if (b !== a) fs.writeFileSync(f, b);
  };
  walk(dist);
}
/* Tiêu đề phản hồi cho file tĩnh (Cloudflare Workers assets đọc dist/_headers; tương đương netlify.toml) */
fs.writeFileSync(path.join(dist, "_headers"), [
  /* Chống nhúng: chỉ cho chính domain mình đặt trang trong iframe (cổng nhúng game cùng origin). Mở link trực tiếp (Zalo, Messenger…) không bị ảnh hưởng. */
  "/*", "  Content-Security-Policy: frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'", "  X-Frame-Options: SAMEORIGIN",
  "  Strict-Transport-Security: max-age=31536000; includeSubDomains", "  X-Content-Type-Options: nosniff", "  Referrer-Policy: strict-origin-when-cross-origin",
  "  Permissions-Policy: camera=(self), microphone=(self), geolocation=(), payment=(), usb=()", "  Cross-Origin-Opener-Policy: same-origin-allow-popups", "",
  "/admin/*", "  X-Robots-Tag: noindex, nofollow", "  Cache-Control: no-store", "",
  "/sw.js", "  Cache-Control: no-cache", "",
  /* AR Vũ Trụ: iOS Quick Look cần model/vnd.usdz+zip, Android Scene Viewer cần model/gltf-binary */
  "/vu-tru/img/ar/*.usdz", "  Content-Type: model/vnd.usdz+zip", "  Cache-Control: public, max-age=604800", "",
  "/vu-tru/img/ar/*.glb", "  Content-Type: model/gltf-binary", "  Cache-Control: public, max-age=604800", "",
  /* Titanic: mô hình glb + âm thanh ít đổi (7 ngày; cập nhật phía người dùng vẫn qua sw.js + version), glb đúng MIME */
  "/titanic/models/*.glb", "  Content-Type: model/gltf-binary", "  Cache-Control: public, max-age=604800", "",
  "/titanic/audio/*", "  Cache-Control: public, max-age=604800", "",
  "/titanic/img/*", "  Cache-Control: public, max-age=604800", "",
  "/version.json", "  Cache-Control: no-store", "",
  /* Sitemap: Content-Type XML rõ ràng, cache ngắn để Google luôn thấy bản mới */
  "/sitemap.xml", "  Content-Type: application/xml; charset=utf-8", "  Cache-Control: public, max-age=3600", "",
  "/vu-tru/sitemap.xml", "  Content-Type: application/xml; charset=utf-8", "  Cache-Control: public, max-age=3600", "",
  "/titanic/sitemap.xml", "  Content-Type: application/xml; charset=utf-8", "  Cache-Control: public, max-age=3600", "",
  "/dai-duong/sitemap.xml", "  Content-Type: application/xml; charset=utf-8", "  Cache-Control: public, max-age=3600", "",
  "/rung-xanh/sitemap.xml", "  Content-Type: application/xml; charset=utf-8", "  Cache-Control: public, max-age=3600", "",
  "/bau-troi/sitemap.xml", "  Content-Type: application/xml; charset=utf-8", "  Cache-Control: public, max-age=3600", "",
  "/long-dat/sitemap.xml", "  Content-Type: application/xml; charset=utf-8", "  Cache-Control: public, max-age=3600", "",
  "/rubik/sitemap.xml", "  Content-Type: application/xml; charset=utf-8", "  Cache-Control: public, max-age=3600", "",
  "/robots.txt", "  Content-Type: text/plain; charset=utf-8", "  Cache-Control: public, max-age=3600", "",
  "/shared/fonts/*", "  Cache-Control: public, max-age=31536000, immutable", "",
  /* Cache (các mẫu KHÔNG chồng nhau: Cloudflare nối giá trị khi nhiều mẫu cùng khớp). Cập nhật phía người dùng vẫn qua sw.js (mạng-trước) + CACHE version.
     Ảnh ít đổi: 7 ngày. CSS/JS không có hash: no-cache (luôn hỏi lại, 304 rất nhẹ) — trước đây max-age=300 + stale-while-revalidate=86400 khiến bản cũ "dính" tới 1 ngày kể cả sau khi reload. HTML giữ mặc định (luôn kiểm tra lại). */
  "/shared/orbit-icons/*", "  Cache-Control: public, max-age=604800", "",
  "/lp/img/*", "  Cache-Control: public, max-age=604800", "",
  "/shared/*.js", "  Cache-Control: no-cache", "",
  "/shared/*.css", "  Cache-Control: no-cache", "",
  "/lp/*.css", "  Cache-Control: no-cache", "",
  "/lp/*.js", "  Cache-Control: no-cache", ""
].join("\n"));
/* Địa chỉ cũ của landing (/gioi-thieu/, /gioi-thieu/en/) chuyển vĩnh viễn về / và /en/; trang Học thử cũ (/ngoaingu/hoc-thu/, /en/ngoaingu/try/) về Trung tâm: _redirects (Cloudflare assets/Netlify) + trang tĩnh dự phòng (meta refresh + canonical) cho host không đọc _redirects */
/* Tin học (landing/tinhoc, /tinhoc/ = cổng chọn lớp, /tinhoc/lop-N/): /tinhocN (1, 3..12) -> /tinhoc/lop-N/; đường cũ /ngoaingu/tin-hoc/* và /ngoaingu/tin-hoc-10/ (giữ vĩnh viễn) -> 301 sang /tinhoc/... */
const TINHOC_REDIRECTS = ["/ngoaingu/tin-hoc-10  /tinhoc/lop-10/  301", "/ngoaingu/tin-hoc-10/  /tinhoc/lop-10/  301", "/ngoaingu/tin-hoc  /tinhoc/  301", "/ngoaingu/tin-hoc/  /tinhoc/  301", "/ngoaingu/tin-hoc/*  /tinhoc/:splat  301"]
  .concat([1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].flatMap(n => ["/tinhoc" + n + "  /tinhoc/lop-" + n + "/  301", "/tinhoc" + n + "/  /tinhoc/lop-" + n + "/  301"]));
if (TARGET !== "admin") {
  fs.writeFileSync(path.join(dist, "_redirects"), [...TINHOC_REDIRECTS, "/gioi-thieu/en/  /en/  301", "/gioi-thieu/en  /en/  301", "/gioi-thieu/  /  301", "/gioi-thieu  /  301", "/ngoaingu/hoc-thu  /ngoaingu/hoc/  301", "/ngoaingu/hoc-thu/  /ngoaingu/hoc/  301", "/ngoaingu/hoc-thu/*  /ngoaingu/hoc/  301",
    "/en/ngoaingu/try  /en/ngoaingu/learn/  301", "/en/ngoaingu/try/  /en/ngoaingu/learn/  301", "/en/ngoaingu/try/*  /en/ngoaingu/learn/  301", "/google3c394dfd6adb6f09.html  /google-verify.txt  200", ""].join("\n"));
  fs.writeFileSync(path.join(dist, "google-verify.txt"), "google-site-verification: google3c394dfd6adb6f09.html");   // Search Console: tệp .html bị Cloudflare chuyển 307 sang đường dẫn bỏ đuôi, nên phục vụ bằng rewrite 200
  for (const [dir, to] of [["gioi-thieu", "/"], ["gioi-thieu/en", "/en/"], ["ngoaingu/tin-hoc-10", "/tinhoc/lop-10/"], ["ngoaingu/tin-hoc", "/tinhoc/"], ["tinhoc10", "/tinhoc/lop-10/"]]) {
    fs.mkdirSync(path.join(dist, dir), { recursive: true });
    fs.writeFileSync(path.join(dist, dir, "index.html"), '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Play Hub</title><meta name="robots" content="noindex"><link rel="canonical" href="https://nightplay.vn' + to + '"><meta http-equiv="refresh" content="0;url=' + to + '"></head><body><a href="' + to + '">Play Hub</a></body></html>\n');
  }
}
if (TARGET === "admin") fs.writeFileSync(path.join(dist, "_redirects"), "/  /admin/  302\n");   // vào domain admin là thấy trang admin
if (TARGET !== "admin") require("./check-guard.js").warn(dist);
console.log("[" + TARGET + "] dist/ sẵn sàng:", fs.readdirSync(dist).join(", "));
