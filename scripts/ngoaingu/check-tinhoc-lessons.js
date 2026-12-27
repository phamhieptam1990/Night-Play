/* Kiểm bài Tin học: node scripts/ngoaingu/check-tinhoc-lessons.js [lớp|all] [--warn]  (mặc định: lớp 10; thoát mã 1 nếu có lỗi).
   Mỗi bài trong READY: có đủ trường theo docs/TINHOC-FORMAT.md, tab/widget có tệp và đã khai trong config.widgets, nhiệm vụ trỏ đúng tab,
   đáp án trắc nghiệm đúng chỉ số, độ dài chữ trong giới hạn, ảnh hero có và <= 60KB, tệp bài <= 400 dòng. --warn: in thêm cảnh báo (dòng > 200 ký tự). */
const fs = require("fs"), path = require("path"), vm = require("vm");
const TH = path.join(__dirname, "..", "..", "landing/tinhoc"), ROOT = path.join(__dirname, "..", "..");
const args = process.argv.slice(2), warnOn = args.includes("--warn"), arg = args.find((a) => !a.startsWith("--")) || "10";
const grades = arg === "all" ? [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [parseInt(arg, 10)];
const LIM = { title: 90, head: 40, fox: 100, label: 16, mtext: 90, hint: 90, say: 80, ctitle: 40, ctext: 180, infoT: 8, infoX: 90, ask: 30, opt: 40 };
const EVENTS = { // sự kiện của widget đã có (when.type hợp lệ); widget khác: không kiểm
  bits: ["toggle", "value"], pipe: ["preset", "run"], units: ["unit", "value"], divide2: ["step", "done"], binadd: ["done"], shapes: ["mode", "move"], star: ["change"] };
const errs = [], warns = [];
function load(file, kind) {
  let out = null;
  const T = { registerClass: (c) => (out = c), defineLesson: (id, d) => (out = { id, d }) };
  vm.runInNewContext(fs.readFileSync(file, "utf8"), { TH: T }, { filename: file });
  return out;
}
grades.forEach((g) => {
  const dir = path.join(TH, "lop-" + g), cf = path.join(dir, "config.js");
  if (!fs.existsSync(cf)) return;
  const cfg = load(cf), widgets = cfg.widgets || [], ready = cfg.READY || [];
  if (cfg.house) { console.log("lop-" + g + ": bài ở be/ (không có lessons/); kiểm bằng scripts/ngoaingu/be/walk.js"); return; }
  ready.forEach((n) => {
    const id = "b" + (n < 10 ? "0" : "") + n, file = path.join(dir, "lessons", id + ".js"), P = "lop-" + g + "/" + id + ": ";
    const bad = (m) => errs.push(P + m);
    if (!fs.existsSync(file)) return bad("thiếu tệp");
    const src = fs.readFileSync(file, "utf8"), lines = src.split("\n");
    if (lines.length > 400) bad("tệp " + lines.length + " dòng (> 400)");
    lines.forEach((l, i) => { if (l.length > 200) warns.push(P + "dòng " + (i + 1) + " dài " + l.length + " (> 200)"); });
    let r; try { r = load(file); } catch (e) { return bad("lỗi cú pháp/chạy: " + e.message); }
    if (!r) return bad("không gọi TH.defineLesson");
    if (r.id !== id) bad("id " + r.id + " khác tên tệp");
    const d = r.d, str = (v, k, max, req) => { // kiểm chuỗi: bắt buộc, độ dài
      if (v == null || v === "") { if (req) bad("thiếu " + k); return; }
      if (typeof v !== "string") return bad(k + " không phải chuỗi");
      if (max && [...v].length > max) bad(k + " dài " + [...v].length + " (> " + max + "): " + v.slice(0, 30) + "…");
    };
    str(d.title, "title", LIM.title, true); str(d.fox, "fox", LIM.fox, true);
    const lt = (cfg.topics.flatMap((t) => t.lessons).find((l) => l.n === n) || {}).t;
    if (lt && d.title !== lt) bad("title khác mục lục config: " + lt);
    if (!Array.isArray(d.head) || d.head.length !== 2) bad("head phải là [đậm, nhấn]"); else d.head.forEach((h, i) => str(h, "head[" + i + "]", LIM.head, true));
    if (!d.hero) bad("thiếu hero"); else {
      const hp = path.join(ROOT, "landing", d.hero.replace(/^\//, ""));
      if (!fs.existsSync(hp)) bad("ảnh hero không có: " + d.hero); else if (fs.statSync(hp).size > 60 * 1024) bad("hero > 60KB");
    }
    if (!Array.isArray(d.tabs) || !d.tabs.length) return bad("thiếu tabs");
    d.tabs.forEach((t, i) => {
      const Q = "tabs[" + i + "] ";
      if (!t.name) return bad(Q + "thiếu name");
      if (!fs.existsSync(path.join(TH, "engine/widgets", t.name + ".js"))) bad(Q + "widget " + t.name + " không có tệp engine/widgets/" + t.name + ".js");
      if (!widgets.includes(t.name)) bad(Q + "widget " + t.name + " chưa khai trong config.widgets");
      str(t.label, Q + "label", LIM.label, d.tabs.length > 1);
      if (t.params != null && typeof t.params !== "object") bad(Q + "params phải là object");
      const info = t.info || [];
      if (info.length > 3) bad(Q + "info > 3 thẻ");
      info.forEach((c, j) => {
        str(c.t, Q + "info[" + j + "].t", 0, true); str(c.x, Q + "info[" + j + "].x", LIM.infoX, true); str(c.sel, Q + "info[" + j + "].sel", 0, true);
        if (c.t && c.t.trim().split(/\s+/).length > LIM.infoT) bad(Q + "info[" + j + "].t quá " + LIM.infoT + " chữ");
      });
    });
    if (!Array.isArray(d.missions) || d.missions.length < 3 || d.missions.length > 9) bad("cần 3-9 nhiệm vụ (có " + (d.missions || []).length + ")");
    (d.missions || []).forEach((m, i) => {
      const Q = "missions[" + i + "] ";
      if (!Number.isInteger(m.tab) || m.tab < 0 || m.tab >= d.tabs.length) return bad(Q + "tab " + m.tab + " ngoài phạm vi");
      str(m.text, Q + "text", LIM.mtext, true); str(m.hint, Q + "hint", LIM.hint, true); str(m.say, Q + "say", LIM.say, true);
      if (!m.when === !m.ask) bad(Q + "phải có đúng một trong when / ask");
      if (m.when) {
        const ev = EVENTS[d.tabs[m.tab].name], w = m.when;
        if (typeof w !== "function" && (!w.type || typeof w.type !== "string")) bad(Q + "when thiếu type");
        else if (typeof w !== "function" && ev && !ev.includes(w.type)) bad(Q + "when.type " + w.type + " không phát bởi " + d.tabs[m.tab].name + " (" + ev.join("/") + ")");
      }
      if (m.ask) {
        const a = m.ask; str(a.label || (a.type === "choice" ? "x" : ""), Q + "ask.label", LIM.ask, a.type === "num");
        if (a.type === "num") { if (typeof a.answer !== "string" || a.answer === "") bad(Q + "ask.answer num phải là chuỗi số"); }
        else if (a.type === "choice") {
          if (!Array.isArray(a.options) || a.options.length < 2 || a.options.length > 5) bad(Q + "choice cần 2-5 options");
          else { a.options.forEach((o, k) => str(o, Q + "options[" + k + "]", LIM.opt, true));
            if (!Number.isInteger(a.answer) || a.answer < 0 || a.answer >= a.options.length) bad(Q + "answer " + a.answer + " không là chỉ số trong options (" + a.options.length + ")");
            if (new Set(a.options).size !== a.options.length) bad(Q + "options trùng nhau"); }
        } else if (a.type === "tf") { if (typeof a.answer !== "boolean") bad(Q + "tf: answer phải là true/false"); }
        else bad(Q + "ask.type phải là num | choice | tf");
      }
      if (m.card) { str(m.card.title, Q + "card.title", LIM.ctitle, true); str(m.card.text, Q + "card.text", LIM.ctext, true); }
    });
    if (!Array.isArray(d.cards)) bad("thiếu cards (có thể là [])");
    (d.cards || []).forEach((c, i) => {
      const Q = "cards[" + i + "] ";
      if (!c.when || !c.when.type) bad(Q + "thiếu when.type");
      str(c.title, Q + "title", LIM.ctitle, true); str(c.text, Q + "text", LIM.ctext, true);
    });
  });
});
if (warnOn && warns.length) console.log(warns.join("\n"));
console.log(errs.length ? errs.join("\n") : "✓ bài Tin học hợp lệ (lớp " + grades.join(",") + ")");
process.exit(errs.length ? 1 : 0);
