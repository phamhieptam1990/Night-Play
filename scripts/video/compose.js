/* Ghép video: mở đầu + kết (hoạt cảnh từ stage) với clip QUAY THẬT từ app (truyện, trò chơi/kiểm tra). Chạy:
   node scripts/video/compose.js <toan|viet|anh|hub|all> [vi|en|all]   (cần NODE_PATH có puppeteer-core, FFMPEG; ra landing/hoc/video/<cảnh>-<lang>.mp4 + .jpg) */
const fs = require("fs"), os = require("os"), path = require("path"), { spawn, spawnSync } = require("child_process"), puppeteer = require("puppeteer-core");
const { Rec } = require("./real/rec"), seed = require("./real/seed"), clips = require("./real/clips"), mix = require("./audio"), { FFMPEG, FPS, CHROME, OUT } = require("./render");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "cmp-"));
const SUBJ = { toan: { g: 2, subj: "toan", topic: "g2_numbers_1000", n: "Mochi" }, viet: { g: 2, subj: "tviet", topic: "VI-G2-01", n: "Mầm" }, anh: { g: 2, subj: "tanh", topic: "EN-G2-01", n: "Bibi" } };
const CAP = (n) => ({
  vi: { s1: `Truyện phiêu lưu: <b>${n}</b> dẫn bé đi`, s2: "Mỗi chặng là <b>một bài học</b> 🏝️", q1: "Chơi để học: <b>chạm đáp án đúng</b>", q2: "Chọn nhầm thì sao…?", q3: `${n} <b>gợi ý</b>, không đưa đáp án`, q4: "Đúng là có <b>sao ⭐</b>", w1: "Học xong có <b>quà</b>: nuôi thú, mở khu chợ", w2: "Đổi sao lấy <b>đồ chơi, thú cưng</b>", p1: "Trang phụ huynh: <b>bản tin tuần</b> của bé", p2: "Thấy ngay con <b>vững, con yếu</b> ở đâu", p3: "Gợi ý <b>trò chuyện</b> với con tối nay" },
  en: { s1: `Story adventure: <b>${n}</b> leads the way`, s2: "Every stop is <b>a lesson</b> 🏝️", q1: "Learn by playing: <b>tap the right answer</b>", q2: "What if it’s wrong…?", q3: `${n} <b>hints</b>, never gives the answer`, q4: "Right answers earn <b>stars ⭐</b>", w1: "Finish a lesson, earn <b>rewards</b>: pets, a market", w2: "Trade stars for <b>toys and pets</b>", p1: "Parent page: your kid’s <b>weekly news</b>", p2: "See what’s <b>strong and what’s weak</b>", p3: "Tips to <b>chat with your kid</b> tonight" }
});
const durOf = (f) => { const r = spawnSync(FFMPEG, ["-i", f], { encoding: "utf8" }); const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(r.stderr); return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : 0; };
const enc = (args, out) => { const r = spawnSync(FFMPEG, ["-y", "-v", "error", ...args, "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", String(FPS), out]); if (r.status) throw new Error(String(r.stderr)); };

/* một đoạn hoạt cảnh [t0,t1] của stage → mp4 (video); trả {file, sfx:[[t,loại]], voice:[[t,chữ,giọng]]} với thời gian tính từ đầu đoạn */
async function stageSeg(br, id, lang, t0, t1, out) {
  const p = await br.newPage(); await p.setViewport({ width: 720, height: 1480, deviceScaleFactor: 1 });
  await p.goto("file://" + path.join(__dirname, "stage.html") + `?s=${id}&l=${lang}`); await p.evaluate(() => window.ready);
  const V = await p.evaluate(() => window.VIDEO);
  const ff = spawn(FFMPEG, ["-y", "-v", "error", "-framerate", String(FPS), "-f", "image2pipe", "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", out], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((r) => ff.on("close", r)), n = Math.round((t1 - t0) * FPS);
  for (let i = 0; i < n; i++) { await p.evaluate((t) => window.seek(t), t0 + i / FPS); if (!ff.stdin.write(await p.screenshot({ type: "jpeg", quality: 94 }))) await new Promise((r) => ff.stdin.once("drain", r)); }
  ff.stdin.end(); await done; await p.close();
  const pick = (a) => a.filter((x) => x[0] >= t0 && x[0] < t1).map((x) => [x[0] - t0].concat(x.slice(1)));
  return { file: out, sfx: pick(V.sfx), voice: pick(V.voice) };
}
async function clip(fn, spec, caps, name, lang, withSeed) { const r = await new Rec(lang, withSeed ? seed(3) : null).open(); const o = Object.assign({ out: path.join(TMP, name + ".mp4") }, spec); const info = await fn(r, o, caps); await r.close(); return { file: o.out, sfx: info.marks.concat(info.taps.map((t) => [t, "tap"])), voice: [] }; }
const trim = (src, a, len, out) => { enc(["-ss", String(a), "-t", String(len), "-i", src], out); return { file: out, sfx: [], voice: [], src, a, len }; };

const VT = (lang) => `/learn/vuon-thu/index.html?lang=${lang}`, KC = (lang) => `/learn/khu-cho/index.html?lang=${lang}`;
async function build(br, id, lang) {
  const name = `${id}-${lang}`, st = (t0, t1, k) => stageSeg(br, id, lang, t0, t1, path.join(TMP, `${name}-st${k}.mp4`)), segs = [];
  const part = (fn, spec, C, k, seeded) => clip(fn, spec, C, `${name}-${k}`, lang, seeded);
  const cut = async (full, a, len, k) => { const t = trim(full.file, a, len, path.join(TMP, `${name}-t${k}.mp4`)); t.sfx = full.sfx.filter((x) => x[0] >= a && x[0] < a + len).map((x) => [x[0] - a].concat(x.slice(1))); return t; };
  if (id === "hub") {
    const C = CAP("Mochi")[lang]; segs.push(await st(0, 3.2, 0));
    for (const [k, how, a] of [["toan", "quiz", .8], ["viet", "story", 2.5], ["anh", "quiz", .8]]) { const s = SUBJ[k]; segs.push(await cut(await part(clips[how], s, CAP(s.n)[lang], k + how), a, 3.5, k)); }
    segs.push(await cut(await part(clips.world, { url: VT(lang), to: 900, cap: C.w1 }, C, "vt"), .3, 3.4, "vt"), await cut(await part(clips.world, { url: KC(lang), to: 300, cap: C.w2 }, C, "kc"), .3, 3, "kc"));
    segs.push(await st(11.2, 14.0, 1), await cut(await part(clips.parent, {}, C, "pa", true), .2, 5.6, "pa"), await st(16.7, 20, 3));
  } else {
    const s = SUBJ[id], C = CAP(s.n)[lang];
    segs.push(await st(0, 3.2, 0), await part(clips.story, s, C, "story"), await part(clips.quiz, s, C, "quiz"), await cut(await part(clips.world, { url: VT(lang), to: 900, cap: C.w1 }, C, "vt"), .3, 3.4, "vt"),
      await cut(await part(clips.parent, {}, C, "pa", true), .2, 6.2, "pa"), await st(16.7, 20, 2));
  }
  let at = 0; const sfx = [], voice = [], list = [], cuts = [];
  for (const g of segs) { cuts.push(at); g.sfx.forEach((x) => sfx.push([x[0] + at].concat(x.slice(1)))); g.voice.forEach((x) => voice.push([x[0] + at].concat(x.slice(1)))); at += durOf(g.file); list.push(`file '${g.file}'`); }
  const lf = path.join(TMP, name + ".txt"); fs.writeFileSync(lf, list.join("\n")); const af = path.join(TMP, name + ".raw");
  fs.writeFileSync(af, mix(id, at, sfx, voice, FFMPEG, cuts));
  const out = path.join(OUT, name + ".mp4");
  const r = spawnSync(FFMPEG, ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lf, "-f", "s16le", "-ar", "44100", "-ac", "1", "-i", af, "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-pix_fmt", "yuv420p", "-profile:v", "main",
    "-movflags", "+faststart", "-c:a", "aac", "-b:a", "80k", "-t", at.toFixed(2), out]); if (r.status) throw new Error(String(r.stderr));
  const poster = id === "hub" ? segs[1] : segs[2]; spawnSync(FFMPEG, ["-y", "-v", "error", "-ss", id === "hub" ? "1.6" : "4.2", "-i", poster.src || poster.file, "-frames:v", "1", "-q:v", "4", path.join(OUT, name + ".jpg")]);
  console.log("✓", name, at.toFixed(1) + "s", (fs.statSync(out).size / 1024).toFixed(0) + " KB");
}
(async () => {
  const ids = process.argv[2] && process.argv[2] !== "all" ? [process.argv[2]] : ["toan", "viet", "anh", "hub"], langs = process.argv[3] && process.argv[3] !== "all" ? [process.argv[3]] : ["vi", "en"];
  fs.mkdirSync(OUT, { recursive: true });
  const br = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--allow-file-access-from-files", "--no-sandbox"] });
  for (const id of ids) for (const l of langs) await build(br, id, l);
  await br.close();
})();
