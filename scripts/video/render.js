/* Dựng video: node scripts/video/render.js <toan|viet|anh|hub|all> [vi|en|all] [--poster-only]
   Cần: NODE_PATH có puppeteer-core, biến FFMPEG (đường dẫn ffmpeg có libx264). Ra: landing/hoc/video/<cảnh>-<ngôn ngữ>.mp4 + .jpg */
const path = require("path"), fs = require("fs"), { spawn } = require("child_process");
const puppeteer = require("puppeteer-core");
const mix = require("./audio");
const FFMPEG = process.env.FFMPEG || "ffmpeg", FPS = 30;
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT = path.join(__dirname, "../../landing/hoc/video");
const POSTER_T = { toan: 9.9, viet: 9.9, anh: 9.9, hub: 9.5 };
async function one(browser, id, lang, posterOnly) {
  const page = await browser.newPage();
  await page.setViewport({ width: 720, height: 1480, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => console.error("LỖI TRANG:", e.message));
  await page.goto("file://" + path.join(__dirname, "stage.html") + `?s=${id}&l=${lang}`);
  await page.evaluate(() => window.ready);
  const V = await page.evaluate(() => window.VIDEO), name = `${id}-${lang}`;
  fs.mkdirSync(OUT, { recursive: true });
  await page.evaluate((t) => window.seek(t), POSTER_T[id]);
  await page.screenshot({ path: path.join(OUT, name + ".jpg"), type: "jpeg", quality: 78 });
  if (posterOnly) return page.close();
  const audio = mix(id, V.dur, V.sfx, V.voice, FFMPEG), af = path.join(require("os").tmpdir(), name + ".raw");
  fs.writeFileSync(af, audio);
  const ff = spawn(FFMPEG, ["-y", "-v", "error", "-framerate", String(FPS), "-f", "image2pipe", "-c:v", "mjpeg", "-i", "-", "-f", "s16le", "-ar", "44100", "-ac", "1", "-i", af,
    "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-pix_fmt", "yuv420p", "-profile:v", "main", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "80k",
    "-t", String(V.dur), path.join(OUT, name + ".mp4")], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((r) => ff.on("close", r));
  const n = Math.round(V.dur * FPS);
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.seek(t), i / FPS);
    const buf = await page.screenshot({ type: "jpeg", quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end(); await done; await page.close();
  console.log("✓", name, (fs.statSync(path.join(OUT, name + ".mp4")).size / 1024).toFixed(0) + " KB");
}
module.exports = { FFMPEG, FPS, CHROME, OUT };
if (require.main === module) (async () => {
  const ids = process.argv[2] && process.argv[2] !== "all" ? [process.argv[2]] : ["toan", "viet", "anh", "hub"];
  const langs = process.argv[3] && process.argv[3] !== "all" && !process.argv[3].startsWith("--") ? [process.argv[3]] : ["vi", "en"];
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--allow-file-access-from-files", "--no-sandbox"] });
  for (const id of ids) for (const l of langs) await one(browser, id, l, process.argv.includes("--poster-only"));
  await browser.close();
})();
