// Bài đo báo cáo tuần theo chủ đề (learn/parent/week-calc.js + content/parent-week-copy.js). Chạy: node scripts/learn/check-parent-week.js
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..", "..");
let bad = 0, checks = 0; const ok = (c, m) => { checks++; if (!c) { bad++; console.log("  ✗ " + m); } };
global.window = global; require(path.join(root, "learn/content/curriculum.js"));
const C = require(path.join(root, "learn/content/parent-copy.js")); global.PARENT_COPY = C; const PW = require(path.join(root, "learn/content/parent-week-copy.js")), E = require(path.join(root, "learn/engine.js")), WC = require(path.join(root, "learn/parent/week-calc.js"));
const cur = window.LEARN_CURRICULUM;
const jargon0 = /m[aã] l[oỗ]i|misconception|mastery|emerging/i;
const mem = {}; E.use({ get: k => (k in mem ? mem[k] : null), set: (k, v) => { mem[k] = v; } });
const G0 = k => (k in mem ? mem[k] : null), ago = i => { const d = new Date(); d.setDate(d.getDate() - i); return E.dayKey(d); };

console.log("1) chữ vi/en");
ok(Object.keys(PW.UI.vi).join() === Object.keys(PW.UI.en).join(), "UI vi/en lệch khoá");
for (const l of ["vi", "en"]) { for (const s of ["new", "learning", "review", "solid"]) ok(PW.UI[l].st[s], l + " thiếu nhãn trạng thái " + s); for (const sj of ["toan", "tviet", "tanh"]) ok(PW.UI[l].gen[sj].length >= 2 && PW.UI[l].gen[sj].every(x => x.length > 30 && x.length < 260), l + " gợi ý chung " + sj); }
ok(C.UI.vi.nav.week && C.UI.en.nav.week, "thiếu nhãn menu");
const jargon = /m[aã] l[oỗ]i|misconception|tag\b|mastery|emerging|developing|proficient/i;
for (const l of ["vi", "en"]) ok(!jargon.test(JSON.stringify(PW.UI[l])), l + " có thuật ngữ");

console.log("1b) gợi ý gắn từng chủ đề (phủ 100%)");
{ const TT = require(path.join(root, "learn/content/parent-week-topic-tips.js")); let n = 0; const ids = new Set();
  for (const sj in cur.subjects) for (const g of cur.subjects[sj].grades) for (const t of g.topics) { n++; ids.add(t.id);
    for (const l of ["vi", "en"]) { const x = TT[l][t.id]; ok(typeof x === "string" && x.length >= 60 && x.length <= 300, l + " thiếu/sai gợi ý chủ đề " + t.id); ok(!x || !jargon0.test(x), l + " thuật ngữ ở " + t.id); } }
  for (const l of ["vi", "en"]) for (const k in TT[l]) ok(ids.has(k), l + " gợi ý thừa, không có chủ đề " + k);
  ok(n >= 77, "đếm chủ đề " + n); ok(fs.readFileSync(path.join(root, "learn/content/parent-week-topic-tips.js"), "utf8").split("\n").length <= 400, "tips quá 400 dòng");
  ok(/"VI-G1-01b"/.test(JSON.stringify(Object.keys(TT.vi))) && TT.vi.g1_geometry.indexOf("hình") >= 0, "gợi ý Hình học nói về hình"); }
console.log("2) trạng thái chủ đề + so tuần");
const subj = "toan", grade = 2, G = E.goals(subj, grade, cur), tp = G.topics.filter(t => t.total);
ok(tp.length >= 3, "lớp 2 cần >= 3 chủ đề có bài");
const R0 = WC.build(E, C, cur, subj, grade, G0); ok(R0.topics.every(t => t.status === "new") && R0.suggestions.length >= 2 && R0.suggestions.length <= 3, "chưa học gì: mọi chủ đề 'new', 2–3 gợi ý chủ đề mới");
ok(R0.week.n === 0 && R0.week.acc === null && R0.prev.acc === null, "chưa học: số liệu rỗng");
/* dựng dữ liệu: chủ đề A nắm vững, B yếu (hay sai place_value), C mới làm tuần này; tuần trước làm ít hơn */
const [A, B, Cc] = tp, dk = {}, put = (i, id, n, okn) => { const d = ago(i); (dk[d] = dk[d] || {}); (dk[d][subj] = dk[d][subj] || {}); dk[d][subj][id] = [n, okn, 0]; };
const m = {}, sk = (t, i) => t.skills[i].id, mkS = (n, p, tags) => ({ n, ok: Math.round(n * p), p, tags: tags || {}, t: Date.now(), days: ["a", "b"], nh: n, fm: ["mc", "pop"] });
A.skills.forEach(k => { m[k.id] = mkS(15, .95); }); m[sk(B, 0)] = mkS(10, .5, { place_value: 5, wrong_op: 1 }); m[sk(Cc, 0)] = mkS(3, .67);
mem["learn:m:toan"] = JSON.stringify(m); put(1, sk(A, 0), 10, 9); put(2, sk(B, 0), 8, 3); put(9, sk(B, 0), 6, 5); put(10, sk(A, 0), 4, 4); put(3, sk(Cc, 0), 3, 2);
mem["learn:dayk"] = JSON.stringify(dk); mem["learn:time:" + ago(1)] = "600"; mem["learn:time:" + ago(9)] = "300";
const R = WC.build(E, C, cur, subj, grade, G0), by = id => R.topics.find(t => t.id === id);
ok(by(A.id).status === "solid", "A đã nắm, có " + by(A.id).status); ok(by(B.id).status === "review", "B cần ôn, có " + by(B.id).status); ok(by(Cc.id).status === "learning", "C đang học, có " + by(Cc.id).status);
ok(R.suggestions.every(s => s.total > 0), "chỉ gợi ý chủ đề có bài luyện");
ok(R.week.n === 21 && R.prev.n === 10, "số câu tuần này 21 / tuần trước 10, có " + R.week.n + "/" + R.prev.n);
ok(R.week.acc === Math.round(14 * 100 / 21) && R.prev.acc === Math.round(9 * 100 / 10), "đúng % tuần/tuần trước");
ok(R.week.min === 10 && R.prev.min === 5, "thời gian phút 10/5, có " + R.week.min + "/" + R.prev.min);
ok(by(B.id).wk.n === 8 && by(B.id).pw.n === 6, "số câu theo chủ đề B");
ok(R.suggestions[0].id === B.id && R.suggestions[0].tag === "place_value", "gợi ý đầu là chủ đề yếu B với mã lỗi place_value");
ok(R.suggestions.length >= 2 && R.suggestions.length <= 3 && R.suggestions.every(s => s.status !== "solid"), "2–3 gợi ý, không chọn chủ đề đã nắm");
ok(C.TAG.place_value[4].length > 20 && C.TAG.place_value[5].length > 20, "mã lỗi có gợi ý ôn vi/en");
/* tụt điểm so tuần trước → cần ôn dù kỹ năng chưa yếu theo ngưỡng */
{ const d2 = {}, pu = (i, n, o) => { const d = ago(i); d2[d] = { [subj]: { [sk(A, 0)]: [n, o, 0] } }; }; pu(1, 6, 2); pu(9, 6, 6); mem["learn:dayk"] = JSON.stringify(d2); mem["learn:m:toan"] = JSON.stringify(Object.fromEntries(A.skills.map(k => [k.id, mkS(15, .95)])));
  ok(WC.build(E, C, cur, subj, grade, G0).topics.find(t => t.id === A.id).status === "review", "tụt >= 20 điểm so tuần trước → cần ôn"); }
console.log("3) tắt ghi chi tiết + môn/lớp khác + riêng tư");
E.setDetail(false); const Rd = WC.build(E, C, cur, subj, grade, G0); ok(!Rd.detail && Rd.topics.every(t => t.wk === null), "tắt ghi chi tiết: không so từng chủ đề, không lỗi"); E.setDetail(true);
for (const sj of ["toan", "tviet", "tanh"]) for (let g = 1; g <= 5; g++) { let r; try { r = WC.build(E, C, cur, sj, g, G0); } catch (e) { ok(false, sj + g + " sập: " + e.message); continue; }
  ok(r.suggestions.length <= 3 && r.topics.every(t => ["new", "learning", "review", "solid"].includes(t.status)), sj + g + " trạng thái hợp lệ"); }
const src = fs.readFileSync(path.join(root, "learn/parent/week-calc.js"), "utf8") + fs.readFileSync(path.join(root, "learn/parent/js/week.js"), "utf8");
ok(!/backend\.set|localStorage\.setItem|fetch\(|XMLHttp|sendBeacon|location\.(href|search)\s*=/.test(src), "báo cáo chỉ đọc, không ghi/không gửi đi");
const pp = fs.readFileSync(path.join(root, "learn/parent/index.html"), "utf8"); ok(/id="gate"/.test(pp) && /id="dash" hidden/.test(pp) && pp.indexOf('id="s-week"') > pp.indexOf('id="dash"'), "báo cáo nằm trong bảng sau cổng phụ huynh");
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8"); for (const u of ["/learn/parent/week-calc.js", "/learn/parent/js/week.js", "/learn/parent/css/week.css", "/learn/content/parent-week-copy.js", "/learn/content/parent-week-topic-tips.js"]) ok(sw.includes('"' + u + '"'), "sw.js thiếu " + u);
for (const f of ["learn/parent/week-calc.js", "learn/parent/js/week.js", "learn/parent/css/week.css", "learn/content/parent-week-copy.js"]) ok(fs.readFileSync(path.join(root, f), "utf8").split("\n").length <= 400, f + " quá 400 dòng");
console.log(bad ? `\n✗ ${bad}/${checks} lỗi` : `\n✓ báo cáo tuần đạt (${checks} kiểm tra)`); process.exit(bad ? 1 : 0);
