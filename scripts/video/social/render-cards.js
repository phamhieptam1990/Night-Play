/* Dựng phần "hoạt cảnh" bằng stage.html: thẻ mở/kết → mp4 (chụp từng khung theo thời gian), nền + mặt nạ + phụ đề → png. Trả về {sfx} của cảnh. */
const path = require("path"), { spawn } = require("child_process"), puppeteer = require("puppeteer-core");
const { W, H, FPS } = require("./theme");
const FFMPEG = process.env.FFMPEG || "ffmpeg", CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const url = (m, d) => "file://" + path.join(__dirname, "stage.html") + "?m=" + m + "&d=" + encodeURIComponent(JSON.stringify(d));
async function open() { return puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--allow-file-access-from-files", "--no-sandbox"] }); }
async function page(br, m, d, w, h) {
  const p = await br.newPage(); await p.setViewport({ width: w || W, height: h || H, deviceScaleFactor: 1 });
  p.on("pageerror", (e) => console.log("  lỗi stage:", e.message.slice(0, 120)));
  await p.goto(url(m, d)); await p.evaluate(() => window.ready); return p;
}
/* cảnh động → mp4 dur giây */
async function seg(br, m, d, dur, out) {
  const p = await page(br, m, d), sfx = await p.evaluate(() => window.VID.sfx.slice());
  const args = ["-y", "-v", "error", "-framerate", String(FPS), "-f", "image2pipe", "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", out];
  const ff = spawn(FFMPEG, args, { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((r) => ff.on("close", r)), n = Math.round(dur * FPS);
  for (let i = 0; i < n; i++) {
    await p.evaluate((t) => window.seek(t), i / FPS);
    if (!ff.stdin.write(await p.screenshot({ type: "jpeg", quality: 95 }))) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end(); await done; await p.close(); return { file: out, sfx };
}
/* cảnh động có nền trong → mov (png rgba) để overlay: dùng cho phụ đề pop/trượt */
async function segAlpha(br, m, d, dur, out, w, h) {
  const p = await page(br, m, Object.assign({}, d, { dur }), w, h);
  const ff = spawn(FFMPEG, ["-y", "-v", "error", "-framerate", String(FPS), "-f", "image2pipe", "-c:v", "png", "-i", "-", "-c:v", "png", "-pix_fmt", "rgba", out], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((r) => ff.on("close", r)), n = Math.max(1, Math.round(dur * FPS));
  for (let i = 0; i < n; i++) {
    await p.evaluate((t) => window.seek(t), i / FPS);
    if (!ff.stdin.write(await p.screenshot({ type: "png", omitBackground: true }))) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end(); await done; await p.close(); return out;
}
/* ảnh tĩnh (t giây) → png; transparent = nền trong */
async function still(br, m, d, out, o) {
  o = o || {}; const p = await page(br, m, d, o.w, o.h); await p.evaluate((t) => window.seek(t), o.t || 0);
  await p.screenshot({ path: out, type: /\.jpe?g$/.test(out) ? "jpeg" : "png", omitBackground: !!o.transparent }); await p.close(); return out;
}
module.exports = { open, seg, segAlpha, still };
