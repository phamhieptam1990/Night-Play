/* Làm video dọc 1080×1920 (TikTok/Reels) từ app THẬT.
   Chạy:  NODE_PATH=<puppeteer-core> FFMPEG=<ffmpeg> node scripts/video/social/make.js <game|hocvui|ngoaingu> <clipId> [--frames] [--test]
          node scripts/video/social/make.js --list
   --frames: chỉ giữ 6 ảnh khung kiểm tra (vẫn chạy kịch bản + dựng thử, rồi xoá mp4) · --test: thêm hậu tố -test vào tên tệp ra.
   Ra scripts/video/social/out/<mảng>-<clip>[-test].mp4 + .jpg (bìa) + thư mục <mảng>-<clip>[-test]-frames/ (6 ảnh).
   THÊM CLIP MỚI: mở clips/<mảng>.js, thêm một object vào mảng xuất ra:
     { id, lang: "vi", frame?: "full"|"inset", hook: "câu móc (HTML, <em> tô màu)", hint?, mascot: "shared/art/….svg",
       find: "Tên game/mục để tìm", url: "link đầy đủ (dự phòng, không hiện)", note: "Chơi miễn phí · không quảng cáo",
       play: async (r, c) => { … } }
   frame: "full" = app phủ kín khung 9:16, phụ đề đè lên app (mặc định của mảng game); "inset" = clip nhỏ giữa nền có bo góc (theme.js).
   play dùng Rec (real/rec.js): r.go(url) · r.start() · r.tap(sel) · r.w(ms) · r.stop(); phụ đề bằng c.cap("chữ") (c.cap("") để tắt),
   tiếng thêm bằng c.mark("boop|star|cheer|whoosh"); xong gọi c.finish(r). Tổng 15–25s gồm thẻ mở 1,5s + thẻ kết 2,5s.
   Không đặt chữ ngoài vùng an toàn (theme.js). */
const fs = require("fs"), os = require("os"), path = require("path");
const { Rec } = require("../real/rec"), { THEMES, FRAMES, CAP } = require("./theme"), R = require("./render-cards"), C = require("./compose");
const REG = { game: require("./clips/game"), hocvui: require("./clips/hocvui"), ngoaingu: require("./clips/ngoaingu") };
const OUT = path.join(__dirname, "out"), OPEN = 1.5, END = 2.5, strip = (h) => h.replace(/<[^>]+>/g, "");

/* bối cảnh đưa cho hàm play: ghi phụ đề và mốc âm thanh theo đồng hồ clip */
function ctx() {
  const c = { caps: [], marks: [], fx: [], cur: null, r: null };
  c.cap = (text) => { const t = c.r.now(); if (c.cur) { c.cur.b = t; c.caps.push(c.cur); c.cur = null; } if (text) c.cur = { text, a: t }; };
  c.mark = (type) => c.marks.push([c.r.now(), type]);
  /* nhấn nhịp: c.fx("dim", "start"|"end") quanh khung dừng; c.fx("punch") lúc lộ giá (tại giờ t hoặc bây giờ) */
  c.dimA = null;
  c.fxe = (type, p, t) => { t = t === undefined ? c.r.now() : t; if (type === "dim") { if (p === "start") c.dimA = t; else c.fx.push({ type: "dim", a: c.dimA, b: t }); } else c.fx.push({ type: "punch", t }); };
  c.finish = (r) => { c.cap(""); c.taps = r.taps.slice(); r.save(c.file); };
  return c;
}
function list(a) {
  Object.keys(REG).forEach((k) => REG[k].forEach((c) => console.log(k, c.id, "·", strip(c.hook))));
  if (a.length < 2) console.log("cú pháp: make.js <mảng> <clipId> [--frames] [--test]");
}
async function main() {
  const a = process.argv.slice(2), flags = a.filter((x) => x.startsWith("--")), pos = a.filter((x) => !x.startsWith("--"));
  if (flags.includes("--list") || pos.length < 2) return list(pos);
  const clip = (REG[pos[0]] || []).find((x) => x.id === pos[1]); if (!clip) { console.log("không có clip", pos.join("/")); process.exit(1); }
  const th = THEMES[pos[0]], fr = FRAMES[clip.frame || th.frame], name = pos[0] + "-" + clip.id + (flags.includes("--test") ? "-test" : "");
  fs.mkdirSync(OUT, { recursive: true }); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "soc-")), c = ctx(); c.file = path.join(tmp, "game.mp4");
  const r = await new Rec(clip.lang || "vi", null, fr.view).open(); c.r = r;
  await clip.play(r, c); const first = r.frames[0].ts, clock = r.clock; await r.close();
  /* khung đầu của screencast sớm hơn đồng hồ r.now() */
  const dur = C.durOf(c.file), lead = clock / 1000 - first, shift = lead > 0 && lead < 1.5 ? lead : 0.3;
  console.log("  clip", dur.toFixed(2), "s; lệch", shift.toFixed(2), "; phụ đề", c.caps.map((k) => k.a.toFixed(1) + "-" + k.b.toFixed(1)).join(" "));
  const br = await R.open(), d = { theme: th }, mascot = "../../../" + clip.mascot, P = (f) => path.join(tmp, f);
  const op = await R.seg(br, "open", { theme: th, hook: clip.hook, mascot }, OPEN, P("open.mp4"));
  const en = await R.seg(br, "end", { theme: th, mascot, big: "nightplay.vn", find: "Tìm: " + clip.find, bio: "Link ở bio 👆", note: clip.note }, END, P("end.mp4"));
  const bg = fr.clip.r ? await R.still(br, "bg", d, P("bg.png")) : null, mask = fr.clip.r ? await R.still(br, "mask", d, P("mask.png"), { w: fr.clip.w, h: fr.clip.h }) : null;
  const caps = []; for (const [i, k] of c.caps.entries()) {
    const a = k.a + shift, b = Math.min(dur, k.b + shift), mov = P("cap" + i + ".mov");
    await R.segAlpha(br, "cap", { theme: th, text: k.text }, b - a, mov, CAP.w, CAP.h + 60);
    caps.push({ mov, a, b, x: CAP.x, y: CAP.y - 40 });
  }
  await R.still(br, "cover", { theme: th, hook: clip.hook, mascot }, path.join(OUT, name + ".jpg"));
  await br.close();
  const fx = c.fx.map((f) => Object.assign({}, f, f.t !== undefined ? { t: f.t + shift } : { a: f.a + shift, b: f.b + shift }));
  C.middle({ clip: fr.clip, bg, mask, game: c.file, caps, fx, dur, out: P("mid.mp4") });
  const st = C.starts([OPEN, dur, END]), ev = c.marks.concat(c.taps.map((t) => [t, "tap"]), c.fx.filter((f) => f.type === "punch").map((f) => [f.t, "boom"]));
  const sfx = [...op.sfx, ...en.sfx.map(([t, ...x]) => [t + st[2], ...x]), ...ev.map(([t, ...x]) => [t + shift + st[1], ...x])];
  const out = path.join(OUT, name + ".mp4"), total = C.finish([op.file, P("mid.mp4"), en.file], sfx, tmp, pos[0], out).total;
  const fd = path.join(OUT, name + "-frames"); fs.rmSync(fd, { recursive: true, force: true }); fs.mkdirSync(fd, { recursive: true });
  [0.5, 1.5, 2.5, 6, 10, total / 2, total - 0.3].forEach((t, i) => C.frame(out, Math.min(t, total - 0.1), path.join(fd, `f${i + 1}-${t.toFixed(1)}s.jpg`)));
  console.log("✓", name, total.toFixed(1) + "s", (fs.statSync(out).size / 1024).toFixed(0) + " KB", "→", out);
  if (flags.includes("--frames")) { fs.unlinkSync(out); console.log("(--frames: đã xoá mp4, giữ ảnh khung)"); }
}
main().catch((e) => { console.error(e); process.exit(1); });
