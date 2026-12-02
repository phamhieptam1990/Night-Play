/* Phục vụ app thật cho Chrome bằng chặn request (host localhost nên guard.js tắt); api/ngoài mạng trả rỗng. Dùng chung cho chụp thử và quay clip. */
const fs = require("fs"), path = require("path");
const R = path.join(__dirname, "../../..");
const T = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".png": "image/png", ".json": "application/json", ".webp": "image/webp", ".mp3": "audio/mpeg" };
async function serve(page) {
  await page.setRequestInterception(true);
  page.on("request", (r) => {
    const url = new URL(r.url()); if (url.hostname !== "localhost") return r.abort();
    let u = decodeURIComponent(url.pathname); if (u.endsWith("/")) u += "index.html";
    for (const base of [R + "/landing", R]) { const f = path.join(base, u); if (fs.existsSync(f) && fs.statSync(f).isFile()) return r.respond({ status: 200, contentType: T[path.extname(f)] || "application/octet-stream", body: fs.readFileSync(f) }); }
    r.respond({ status: u.startsWith("/api/") ? 200 : 404, contentType: "application/json", body: u.startsWith("/api/") ? "{}" : "" });
  });
}
module.exports = { serve, R };
