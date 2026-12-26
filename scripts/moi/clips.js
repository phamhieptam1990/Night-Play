/* Quay clip hero NGẮN, KHÔNG TIẾNG từ chính app đang chạy: landing/moi/clip/<id>.mp4 (960x540, <=1,5 MB), rồi ghi trường "clip" vào launches.json.
   Chạy: NODE_PATH=<puppeteer-core + sharp> FFMPEG=<ffmpeg có libx264> node scripts/moi/clips.js [id,id]
   (ffmpeg: `cd <thư mục tạm> && npm i ffmpeg-static`). Khung cắt và cách ẩn giao diện giống ảnh ngang (shot-scenes.js) để clip nối liền ảnh tĩnh. */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process"), puppeteer = require("puppeteer-core");
const { serve, seed, hideApp } = require("./shots-wide.js"), { APP, SCENES } = require("./shot-scenes.js");
const root = path.join(__dirname, "..", ".."), out = path.join(root, "landing", "moi", "clip"), DATA = path.join(root, "landing", "moi", "launches.json");
const FF = process.env.FFMPEG || "ffmpeg", FPS = 24, SEC = 7, wait = (ms) => new Promise((r) => setTimeout(r, ms));
/* khung hình tạm của lần chạy này: xoá kể cả khi lỗi hoặc bị ngắt */
const temps = new Set();
process.on("exit", () => temps.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));
for (const [sig, code] of [["SIGINT", 130], ["SIGTERM", 143]]) process.once(sig, () => process.exit(code));
/* Rubik: xoay một chuỗi rồi xoay ngược lại nên khung cuối trùng khung đầu; hai cảnh kia chuyển động chậm, lặp bằng cách mờ chồng 0,6 giây */
const RUBIK = "(async()=>{const seq=\"R U R' U' F D D' F' U R U' R'\".split(' ');for(const m of seq){window.RB.notation.parse(m).forEach(x=>window.RB.anim.move(x,{source:'user',speed:380}));"
  + "await new Promise(r=>setTimeout(r,520))}})()";
const CLIPS = { "rubik-3d": { run: RUBIK }, "kham-pha-titanic": { fade: true }, "kham-pha-vu-tru": { fade: true } };

async function record(br, base, x, c) {
  const sc = SCENES[x.id] || {}, vp = { ...(sc.vp || APP), deviceScaleFactor: 1 };
  const pg = await br.newPage(); await pg.setViewport(vp); await pg.evaluateOnNewDocument(seed);
  await pg.goto(base + (sc.url || x.cta.href), { waitUntil: "load", timeout: 40000 }); await wait(sc.wait || 5000);
  if (x.shot && x.shot.js) { await pg.evaluate(x.shot.js); await wait(2600); }
  await pg.evaluate(hideApp); await wait(500);
  const cdp = await pg.target().createCDPSession(), fr = [];
  cdp.on("Page.screencastFrame", async (f) => { fr.push([f.metadata.timestamp, f.data]); try { await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }); } catch (e) {} });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, maxWidth: vp.width, maxHeight: vp.height });
  await wait(300); if (c.run) pg.evaluate(c.run).catch(() => {});
  await wait(SEC * 1000 + 600); await cdp.send("Page.stopScreencast"); await pg.close();
  const t0 = fr[0][0] + .3, tmp = fs.mkdtempSync(path.join(os.tmpdir(), "moi-clip-"));
  temps.add(tmp);
  for (let i = 0, k = 0; i < SEC * FPS; i++) {
    const t = t0 + i / FPS; while (k + 1 < fr.length && fr[k + 1][0] <= t) k++;
    fs.writeFileSync(path.join(tmp, String(i).padStart(4, "0") + ".jpg"), Buffer.from(fr[k][1], "base64"));
  }
  console.log(x.id, "khung chụp", fr.length);
  return { tmp, vp, crop: sc.crop || [0, 0, vp.width] };
}
function encode(x, c, r) {
  const [cx, cy, cw] = r.crop, N = SEC * FPS, XF = 14;
  const base = `crop=${cw}:${Math.round(cw * 9 / 16)}:${cx}:${cy},scale=960:540,format=yuv420p`;
  const vf = c.fade ? `[0:v]${base},split=3[a][b][c];[a]trim=start_frame=${XF}:end_frame=${N - XF},setpts=PTS-STARTPTS[mid];[b]trim=start_frame=${N - XF},setpts=PTS-STARTPTS[tl];`
    + `[c]trim=end_frame=${XF},setpts=PTS-STARTPTS[hd];[tl][hd]blend=all_expr='A*(1-N/${XF})+B*(N/${XF})'[bl];[mid][bl]concat=n=2:v=1[o]` : `[0:v]${base}[o]`;
  const file = path.join(out, x.id + ".mp4");
  for (const crf of [26, 29, 32, 35]) {
    execFileSync(FF, ["-y", "-v", "error", "-framerate", String(FPS), "-i", path.join(r.tmp, "%04d.jpg"), "-filter_complex", vf, "-map", "[o]", "-an", "-c:v", "libx264",
      "-preset", "slower", "-crf", String(crf), "-movflags", "+faststart", file]);
    if (fs.statSync(file).size <= 1.5 * 1024 * 1024) break;
  }
  fs.rmSync(r.tmp, { recursive: true, force: true });
  console.log(x.id, Math.round(fs.statSync(file).size / 1024) + "KB");
}
async function run(only) {
  fs.mkdirSync(out, { recursive: true });
  const L = JSON.parse(fs.readFileSync(DATA, "utf8")), srv = await serve(), base = "http://127.0.0.1:" + srv.address().port;
  const br = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--mute-audio", "--use-angle=metal", "--enable-gpu"] });
  const done = [];
  for (const x of L) {
    const c = CLIPS[x.id]; if (!c || (only.length && !only.includes(x.id))) continue;
    encode(x, c, await record(br, base, x, c)); done.push(x.id);
  }
  await br.close(); srv.close();
  let txt = fs.readFileSync(DATA, "utf8");
  for (const id of done) if (!txt.includes('"clip": "/moi/clip/' + id + '.mp4"')) txt = txt.replace(new RegExp('("wide": "/moi/img/wide/' + id + '\\.webp",)(\\r?\\n)(\\s*)'), (m, a, nl, sp) => a
    + nl + sp + '"clip": "/moi/clip/' + id + '.mp4",' + nl + sp);
  fs.writeFileSync(DATA, txt);
}
if (require.main === module) run((process.argv[2] || "").split(",").filter(Boolean));
