// Kiểm 5 kỹ năng Tiếng Việt lớp 1 theo bài 01b–01f (vi1_*): chỉ dùng chữ đã học, mỗi câu đúng MỘT đáp án, đáp án theo luật độc lập.
// Chạy: node scripts/learn/check-vi1.js
const path = require("path"), root = path.join(__dirname, "..", "..");
const E = require(path.join(root, "learn/engine.js")), D = require(path.join(root, "learn/lang-skills.js")).DATA;
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log("  ✗ " + m); } };
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const taught = new Set("aăâoôơeêiuưbcdđghmntl".split("")), base = s => s.normalize("NFD").replace(/[̣̀́̃̉]/g, "").normalize("NFC");
const letters = w => [...base(w.toLowerCase().normalize("NFC"))].filter(c => /\p{L}/u.test(c));
const learned = (w, where) => letters(w).forEach(c => ok(taught.has(c), `${where}: chữ "${c}" chưa dạy trong "${w}"`));
const strip = h => String(h).replace(/<br>/g, " | ").replace(/<[^>]+>/g, "").trim();
const dup = a => a.filter((x, i) => a.indexOf(x) !== i);
D.v1Syl.forEach(([e, w, d]) => { learned(w, "v1Syl"); d.forEach(x => { learned(x, "v1Syl nhiễu"); ok(x !== w, "nhiễu trùng đáp án " + w); }); ok(d.length === 3, "cần 3 nhiễu: " + w); });
for (const [v, ws] of Object.entries(D.v1Van)) ws.forEach(w => { learned(w, "v1Van"); ok(base(w.normalize("NFC")).endsWith(base(v)) && base(w).length > base(v).length, `${w} không kết thúc bằng vần ${v}`); });
D.v1Ghep.forEach(([i, v, w]) => { learned(w, "v1Ghep"); ok(base(w) === i + v, `ghép sai: ${i}+${v}≠${w}`); ok(D.v1Ten[i], "thiếu tên âm " + i); });
D.v1Word.forEach(([e, w]) => learned(w, "v1Word")); D.v1Sent.forEach(([e, s]) => { learned(s, "v1Sent"); ok(/^[A-ZĐ]/.test(s) && /\.$/.test(s), "câu phải viết hoa + dấu chấm: " + s); });
ok(!dup(D.v1Word.map(x => x[0])).length && !dup(D.v1Sent.map(x => x[0])).length && !dup(D.v1Syl.map(x => x[0])).length, "hai mục dùng chung một hình");
D.v1Stroke.forEach(([t, l]) => ok(taught.has(l), "chữ nét chưa dạy " + l));
for (const sk of ["vi1_blend", "vi1_van", "vi1_word", "vi1_sent", "vi1_stroke"]) {
  ok(E.SKILLS[sk] && E.topicOf(sk, 1) && /^VI-G1-01[b-f]$/.test(E.topicOf(sk, 1)), sk + ": chủ đề lạ");
  E.setRng(seeded(sk.length * 97)); const seen = new Set();
  for (let i = 0; i < 400; i++) {
    const q = E.make(sk, { lang: "vi", grade: 1, used: {} }), t = strip(q.q), os = q.o.map(o => o.v);
    ok(q.o.length === 4 && new Set(os).size === 4 && q.o.filter(o => o.ok).length === 1, `${sk}: không đủ 4 lựa chọn/1 đáp án: ${t}`);
    ok(q.speak && q.speak.length < 90, `${sk}: thiếu lời đọc đề`); ok(os.every(x => x.length <= 12), `${sk}: đáp án dài`); seen.add(t);
    const a = q.o.find(o => o.ok).v; os.forEach(x => learned(x, sk + " đáp án")); (q.q.match(/<em>[^<]*<\/em>/g) || []).forEach(e => learned(e.replace(/<[^>]+>/g, "").replace(/\p{Extended_Pictographic}/gu, "").replace(/[+=?_]/g, " "), sk + " chữ trong đề"));
    if (sk === "vi1_blend" && /thêm/.test(t)) { const b = t.match(/^(\S+) thêm (dấu \S+)/), tone = D.tones.find(x => x[0] === b[2]); ok(a === (b[1] + tone[1]).normalize("NFC"), "thêm dấu sai: " + t); }
    if (sk === "vi1_van" && /\+/.test(t)) { const m = t.match(/^(\S+) \+ (\S+)/); ok(a === (m[1] + m[2]), "ghép vần sai: " + t + " → " + a); }
    if (sk === "vi1_van" && /có vần/.test(t)) ok(base(a.normalize("NFC")).endsWith(base(t.match(/vần (\S+)\?/)[1])), "tiếng không có vần: " + t + " → " + a);
    if (sk === "vi1_sent" && /viết đúng/.test(t)) ok(/^[A-ZĐ].*\.$/.test(a) && os.filter(x => /^[A-ZĐ].*\.$/.test(x)).length === 1, "chính tả câu: " + a);
  }
  ok(seen.size >= 5, sk + ": ít dạng câu (" + seen.size + ")");
}
console.log(bad ? "✗ " + bad + " lỗi" : "✓ kỹ năng Tiếng Việt lớp 1 (vi1_*) đạt (" + n + " phép kiểm)"); process.exit(bad ? 1 : 0);
