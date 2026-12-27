/* Tin học lớp 1 (landing/tinhoc/be): rút mọi câu trẻ / bố mẹ nghe được → shared/audio/voice/danh-sach-tinhoc1.csv cho voice-gen.py.
   Nguồn: be/bNN/loi.js (LOI, BOME) tự quét (thêm bài b06… chỉ cần chạy lại), be/core/house-loi.js, tên bài trong lop-1/config.js.
   Trang phát bằng Voice.say(câu, "def", "vi"): NGUYÊN CÂU, khoá = Voice.key("vi", câu), không tách đoạn.
   Tờ "Góc bố mẹ" chưa có nút đọc: vẫn sinh sẵn câu của nó.
     node scripts/learn/voice-collect-be.js          ghi csv
     node scripts/learn/voice-collect-be.js --gop    thêm vào index.json khoá có tệp mp3 thật (giữ nguyên khoá cũ và _v),
                                                     ghi danh-sach-tinhoc1-mp3.txt. KHÔNG dùng voice-index.js ở worktree thiếu mp3 cũ. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const { collector, V } = require("./voice-csv.js");
const ROOT = path.join(__dirname, "../.."), BE = path.join(ROOT, "landing/tinhoc/be"), DIR = path.join(ROOT, "shared/audio/voice");

/* tệp lời là ES module chỉ có "export const": nạp thẳng từ nội dung */
const load = f => import("data:text/javascript;base64," + fs.readFileSync(f).toString("base64"));

/* chữ cho máy đọc khi thu: số → chữ, "6-7" → "sáu đến bảy"; KHÔNG qua Voice.spoken (nó đổi "bé" thành "em", chỉ dành cho giọng máy) */
function docOf(text) {
  const P = require("../../learn/voice-parts.js");
  const num = m => { const w = P.numPieces(+m, "vi"); return w ? w.join(" ") : m; };
  return text.replace(/([?!]|\.\.\.)\.$/, "$1").replace(/\bBộ GD\b/g, "Bộ Giáo dục").replace(/(\d+)\s*-\s*(\d+)/g, (m, a, b) => num(a) + " đến " + num(b)).replace(/\d+/g, num);
}

async function collect() {
  const c = collector("tinhoc1");
  const add = t => c.add("vi", t, docOf(String(t).trim()));
  const lessons = fs.readdirSync(BE).filter(d => /^b\d\d$/.test(d) && fs.existsSync(path.join(BE, d, "loi.js"))).sort();
  for (const d of lessons) {
    const m = await load(path.join(BE, d, "loi.js"));
    Object.values(m.LOI).forEach(l => add(l[0]));
    Object.values(m.BOME).forEach(add);
  }
  const house = await load(path.join(BE, "core/house-loi.js"));
  Object.values(house.LOI).forEach(l => add(l[0]));
  house.BOME.forEach(([h, p]) => { add(h); add(p); });
  /* chạm món đồ ở căn nhà thì đọc tên bài: house.js ghép l.t + "." */
  let cfg;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "landing/tinhoc/lop-1/config.js"), "utf8"), { TH: { registerClass: x => (cfg = x) } });
  cfg.topics.forEach(t => t.lessons.forEach(l => add(l.t + ".")));
  console.log("bài quét: " + lessons.join(" "));
  return c;
}

/* chỉ THÊM khoá mới có tệp thật; chèn trước "_v", giữ định dạng JSON.stringify(…, null, 1) */
function merge(c) {
  const file = path.join(DIR, "index.json"), idx = JSON.parse(fs.readFileSync(file, "utf8")), { _v, ...out } = idx;
  const before = Object.keys(out).length, added = [], miss = [], mine = [];
  for (const [, f, lang] of c.rows) {
    const id = lang + "/" + f.replace(/\.mp3$/, ""), p = path.join(DIR, lang, f), has = fs.existsSync(p) && fs.statSync(p).size > 0;
    if (has) mine.push(lang + "/" + f);
    if (out[id]) continue;
    if (has) { out[id] = "mp3"; added.push(id); } else miss.push(id);
  }
  if (_v) out._v = _v;
  fs.writeFileSync(file, JSON.stringify(out, null, 1) + "\n");
  fs.writeFileSync(path.join(DIR, "danh-sach-tinhoc1-mp3.txt"), mine.sort().join("\n") + "\n");
  console.log("index: " + before + " → " + (before + added.length) + " khoá (thêm " + added.length + ", thiếu tệp " + miss.length + "); mp3 tại chỗ: " + mine.length);
}

collect().then(c => {
  if (process.argv.includes("--gop")) return merge(c);
  const idx = JSON.parse(fs.readFileSync(path.join(DIR, "index.json"), "utf8"));
  const had = c.rows.filter(r => idx[r[2] + "/" + r[1].replace(/\.mp3$/, "")]).length;
  c.write("danh-sach-tinhoc1.csv");
  console.log("đã có trong index: " + had + " · cần sinh: " + (c.rows.length - had));
});
module.exports = { docOf };
