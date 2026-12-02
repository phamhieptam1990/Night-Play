/* Kiểm landing có video: node check-page.js <đường dẫn trang, vd /hoc/toan/> <ảnh.png> [rộng] [cao]. Phục vụ tệp cục bộ bằng chặn request (không mở cổng mạng). */
const fs = require("fs"), path = require("path"), puppeteer = require("puppeteer-core");
const R = path.join(__dirname, "../..");
const T = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".png": "image/png", ".json": "application/json" };
(async () => {
  const [pg, out, w, h] = process.argv.slice(2);
  const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--autoplay-policy=no-user-gesture-required"] });
  const p = await b.newPage(); await p.setViewport({ width: +w || 390, height: +h || 844, deviceScaleFactor: 1 });
  await p.setRequestInterception(true);
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("request", (r) => {
    let u = new URL(r.url()).pathname; if (u.endsWith("/")) u += "index.html";
    for (const base of [R + "/landing", R]) { const f = path.join(base, decodeURIComponent(u)); if (fs.existsSync(f) && fs.statSync(f).isFile()) return r.respond({ status: 200, contentType: T[path.extname(f)] || "application/octet-stream", body: fs.readFileSync(f) }); }
    errs.push("404 " + u); r.respond({ status: 404, body: "" });
  });
  await p.goto("http://localhost" + pg, { waitUntil: "load" });
  await p.evaluate(() => { const d = document.querySelector(".vdev"); if (d) d.scrollIntoView({ block: "center" }); });
  await new Promise((r) => setTimeout(r, 4000));
  const st = await p.evaluate(() => { const v = document.querySelector("video.vid"); return v && { src: !!v.src, paused: v.paused, t: +v.currentTime.toFixed(1), rs: v.readyState, w: document.documentElement.scrollWidth, cw: innerWidth }; });
  console.log(JSON.stringify(st), errs.filter((e) => !/guard|404 \/(api|shared\/(track|site))/.test(e)).slice(0, 6));
  await p.screenshot({ path: out }); await b.close();
})();
