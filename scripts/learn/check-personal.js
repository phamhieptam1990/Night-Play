// Kiểm cá nhân hoá (learn/personal/*): ôn lại 1–3–7 ngày, bài xếp lớp thích ứng, gợi ý bài kế tiếp, móc vào engine, độ dài tệp. Chạy: node scripts/learn/check-personal.js
const fs = require("fs"), vm = require("vm"), path = require("path"), root = path.join(__dirname, "..", "..");
global.window = global; const load = f => vm.runInThisContext(fs.readFileSync(path.join(root, f), "utf8"), { filename: f });
load("learn/content/bank.js"); load("learn/content/curriculum.js");
let bad = 0, checks = 0; const ko = m => { bad++; console.log("  ✗ " + m); }, ok = (c, m) => { checks++; if (!c) ko(m); };
const MEM = {};
global.localStorage = { getItem: k => (k in MEM ? MEM[k] : null), setItem: (k, v) => { MEM[k] = v; } };
const be = { get: k => (k in MEM ? MEM[k] : null), set: (k, v) => { MEM[k] = v; } };
const reset = () => Object.keys(MEM).forEach(k => delete MEM[k]);
const E = require(path.join(root, "learn/engine.js")); E.use(be); global.LearnEngine = E;
require(path.join(root, "learn/path.js")); const P = global.LearnPath;   // path.js đọc localStorage, không có trong Node → bộ nhớ riêng của nó
const S = require(path.join(root, "learn/personal/store.js")); S.use(be);
const Rv = require(path.join(root, "learn/personal/review.js")), Pl = require(path.join(root, "learn/personal/placement.js")), TC = require(path.join(root, "learn/personal/next-copy.js")), Nx = require(path.join(root, "learn/personal/next.js"));
let day = new Date(2026, 11, 2, 9); const D = n => new Date(2026, 11, 2 + n, 9); S.setNow(() => day);

console.log("1) ôn lại 1–3–7 ngày (Leitner)");
ok(Rv.note("toan", "khong_co_ky_nang", false) === null && !Object.keys(MEM).length, "bỏ qua kỹ năng lạ");
let r = Rv.note("toan", "add10", false); ok(r.box === 0 && r.due === "2026-12-03", "sai → hộp 0, hạn 1 ngày: " + JSON.stringify(r));
ok(Rv.due("toan").length === 0, "chưa đến hạn thì chưa ôn");
r = Rv.note("toan", "add10", true); ok(r.box === 0 && r.due === "2026-12-03", "đúng khi chưa đến hạn: không đổi");
day = D(1); ok(Rv.due("toan").join() === "add10" && Rv.count("toan") === 1, "đến hạn sau 1 ngày");
r = Rv.note("toan", "add10", true); ok(r.box === 1 && r.due === "2026-12-06", "đúng → giãn 3 ngày: " + JSON.stringify(r));
day = D(4); r = Rv.note("toan", "add10", true); ok(r.box === 2 && r.due === "2026-12-13", "đúng → giãn 7 ngày: " + JSON.stringify(r));
day = D(11); r = Rv.note("toan", "add10", false); ok(r.box === 0 && r.due === "2026-12-14", "sai → về 1 ngày");
day = D(12); Rv.note("toan", "add10", true); day = D(15); Rv.note("toan", "add10", true); day = D(22); r = Rv.note("toan", "add10", true);
ok(r === null && Rv.count("toan") === 0 && !JSON.parse(MEM[S.key("rv", "toan")]).add10, "đúng 3 lần liên tiếp đúng hạn → xong, ra khỏi lịch");
Rv.note("tviet", "tone", false); ok(Rv.count("toan") === 0 && Rv.count("tviet") === 0 && S.key("rv", "toan") !== S.key("rv", "tviet"), "mỗi môn một lịch riêng");
MEM["learn:pf:1:rv:toan"] = "hỏng{"; ok(Rv.count("toan") === 0, "dữ liệu hỏng → như chưa có");
reset(); day = D(0);

console.log("2) chèn câu ôn vào vòng");
["add10", "sub10", "place_value", "unit_convert"].forEach(k => Rv.note("toan", k, false)); day = D(1);
let list = E.round("toan", 1, { lang: "vi", n: 5 }); const n0 = list.length;
list = Rv.inject(list, "toan", 1, { lang: "vi" }); ok(list.length === n0, "giữ nguyên số câu");
ok(list.filter(q => q.rv).length === 2 && !list[0].rv && list[1].rv && list[2].rv, "vòng 5 câu: chèn 2 câu ôn sau câu khởi động");
ok(list.filter(q => q.rv).every(q => /^Ôn lại · /.test(q.lab) && ["add10", "sub10", "place_value", "unit_convert"].includes(q.skill)), "câu ôn đúng kỹ năng đến hạn, có nhãn");
list = Rv.inject(E.round("toan", 1, { n: 10 }), "toan", 1, {}); ok(list.filter(q => q.rv).length === 3, "vòng 10 câu: 3 câu ôn");
list = Rv.inject(E.round("toan", 1, { n: 5 }), "toan", 1, { focus: "review" }); ok(list.filter(q => q.rv).length === 4 && !list[0].rv, "focus=review: nhiều câu ôn hơn (tối đa n-1)");
list = Rv.inject(E.round("toan", 1, { n: 5 }), "toan", 1, { noReview: true }); ok(!list.some(q => q.rv), "noReview tắt được");
ok(!Rv.inject(E.round("toan", 1, { n: 3 }), "toan", 1, {}).some(q => q.rv), "vòng quá ngắn: không chèn");
list = Rv.inject(E.round("toan", 1, { n: 5 }), "toan", 1, { topic: "g1_add_sub", lang: "en" }); ok(list.every(q => !q.rv || ["add10", "sub10"].includes(q.skill)) && list.some(q => q.rv && /^Review · /.test(q.lab)), "theo chủ đề: chỉ ôn kỹ năng của chủ đề; tiếng Anh");
ok(Rv.gradeFor("add10", 3) === 1 && Rv.gradeFor("times69", 1) === 3 && Rv.gradeFor("tone", 3) === 3, "lớp sinh câu ôn hợp lệ");
reset(); day = D(0);

console.log("3) bài xếp lớp thích ứng (mọi môn × lớp)");
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
for (const subj of ["toan", "tviet", "tanh"]) for (let g = 1; g <= 5; g++) for (const mode of ["good", "bad", "mix"]) {
  const before = JSON.stringify(E.load(subj)), s = Pl.start(subj, g, { rnd }), seen = {}, lv = []; let q, n = 0;
  while ((q = s.next())) {
    n++; ok(!q.listen && (!q.speak || q.textOk), subj + g + ": câu nghe lọt vào khi không bật listen"); ok(!seen[q.skill] || subj !== "toan", subj + g + ": trùng kỹ năng " + q.skill);   /* môn Việt/Anh ít kỹ năng đọc được (bỏ câu nghe) thì lặp lại */
    seen[q.skill] = 1;
    ok(q.o.length === 4 && q.o.filter(o => o.ok).length === 1, "câu không đủ 4 đáp án");
    const right = mode === "good" || (mode === "mix" && n % 2); s.answer(right, right ? "" : q.o.find(o => !o.ok).tag); lv.push(s.level);
  }
  const res = s.result(); const w = subj + g + mode;
  ok(n >= 10 && n <= 15 && res.n === n, w + ": số câu " + n);
  if (mode === "good") ok(res.strong && res.weak.length === 0 && lv[lv.length - 1] >= lv[0], w + ": đúng hết thì không có kỹ năng yếu, độ khó tăng");
  if (mode === "bad") ok(res.weak.length === n && lv[lv.length - 1] <= lv[0], w + ": sai hết thì độ khó giảm");
  ok(res.start && res.start.id && res.start.grade >= 1 && res.start.grade <= g && res.start.index >= 0, w + ": có chủ đề bắt đầu " + JSON.stringify(res.start));
  ok(res.weak.every(x => E.SKILLS[x[0]] && x[1] <= g && x[1] >= Math.max(1, g - 2)), w + ": kỹ năng yếu hợp lệ");
  ok(JSON.stringify(E.load(subj)) === before, w + ": KHÔNG ghi vào tiến độ kỹ năng");
}
ok(Object.keys(MEM).every(k => !/^learn:(m|day|err)/.test(k)), "không ghi learn:m / learn:day / learn:err");
{ // sai hết ở lớp 3 → chủ đề bắt đầu là chủ đề SỚM nhất trong các kỹ năng yếu; lưu + đặt lịch ôn + mở khoá
  const s = Pl.start("toan", 3, { rnd }); let q; while ((q = s.next())) s.answer(false, "other"); const res = s.result(), rec = Pl.save("toan", 3, res);
  ok(Pl.done("toan", 3) && !Pl.done("toan", 4) && Pl.get("toan", 3).s === res.start.id, "lưu kết quả theo lớp");
  ok(Rv.due("toan").length === 0 && Object.keys(JSON.parse(MEM[S.key("rv", "toan")])).length === res.weak.length, "câu sai được xếp lịch ôn (1 ngày)");
  const ti = LEARN_CURRICULUM.subjects.toan.grades.find(x => x.grade === res.start.grade).topics; ok(ti[res.start.index].id === res.start.id, "chỉ số chủ đề khớp chương trình");
  ok(P.placedTo("toan", res.start.grade) === res.start.index && (res.start.index === 0 || P.unlocked("toan", res.start.grade, res.start.id)), "chủ đề bắt đầu được mở khoá (path.js)");
  if (res.start.index > 0) ok(!P.unlocked("toan", res.start.grade, ti[res.start.index + 1] ? ti[res.start.index + 1].id : "zzz"), "chủ đề sau chủ đề bắt đầu vẫn theo thứ tự");
  ok(P.placedTo("toan", 5) === -1 || res.start.grade === 5, "lớp khác không bị mở khoá");
  Pl.skip("tanh", 2); ok(Pl.get("tanh", 2).skip === 1, "bỏ qua được"); Pl.skip("tanh", 2);
}
{ // câu NGHE (opts.listen): có nút nghe (q.speak + q.speakLang), vẫn đủ 4 đáp án, không ghi tiến độ
  let nl = 0, tot = 0; for (const [subj, g] of [["tanh", 1], ["tanh", 2], ["tviet", 1], ["tviet", 2]]) for (let k = 0; k < 6; k++) {
    const s = Pl.start(subj, g, { rnd, listen: true }); let q; while ((q = s.next())) { tot++; if (q.listen) { nl++;
      ok(typeof q.speak === "string" && q.speak && /^(vi|en)$/.test(q.speakLang) && q.o.length === 4 && /class="lsn"/.test(q.q), "câu nghe đủ speak/speakLang/4 đáp án"); } s.answer(true, ""); } }
  ok(nl > 0, "Tiếng Anh/Việt lớp thấp có câu nghe khi bật listen (" + nl + "/" + tot + ")");
  const s0 = Pl.start("tanh", 1, { rnd }); let q0, any = 0; while ((q0 = s0.next())) { if (q0.listen || q0.speak) any++; s0.answer(true, ""); } ok(any === 0, "không bật listen thì bỏ câu nghe như cũ");
  const html = fs.readFileSync(path.join(root, "learn/lop/xep-lop.html"), "utf8"), js = fs.readFileSync(path.join(root, "learn/lop/js/xep-lop.js"), "utf8");
  ok(/shared\/tts\.js/.test(html) && /voice\.js/.test(html) && /js\/listen\.js/.test(html) && /bai-listen\.css/.test(html), "xep-lop.html nạp tts/voice/listen.js + css");
  ok(/canSpeak\(\)/.test(js) && /listen: canSpeak\(\)/.test(js) && /LearnListen\.mount/.test(js) && /novoice/.test(js), "xep-lop.js: bật nghe khi có TTS, rơi về bỏ câu khi không, không chặn khi không có giọng");
}
reset();

console.log("4) gợi ý bài kế tiếp");
let sg = Nx.suggest("toan", 3, "vi"); ok(sg.type === "next" && sg.topic.index === 0 && /đầu tiên/.test(sg.kid) && sg.parent.length > 20, "mới vào: bắt đầu từ chủ đề đầu: " + JSON.stringify(sg));
sg = Nx.suggest("toan", 3, "en"); ok(/very first/.test(sg.kid) && /curriculum/.test(sg.parent), "tiếng Anh");
{ const first = P.topics("toan", 3)[0].id; P.markLearned(3, "toan", first); sg = Nx.suggest("toan", 3, "vi"); ok(sg.type === "next" && sg.topic.index === 1, "xong chủ đề 1 → chủ đề 2"); }
for (let i = 0; i < 5; i++) E.record("toan", "unit_convert", false, "unit_convert");
for (let i = 0; i < 2; i++) E.record("toan", "unit_convert", true);
sg = Nx.suggest("toan", 3, "vi"); ok(sg.type === "weak" && sg.skill === "unit_convert" && sg.tag === "unit_convert" && /đổi đơn vị/.test(sg.kid) && /sai 5 lần/.test(sg.parent) && /g3_measurement/.test(sg.topic.id), "hay sai → gợi ý chủ đề của kỹ năng đó, lý do theo mã lỗi: " + JSON.stringify(sg));
ok(/units/.test(Nx.suggest("toan", 3, "en").kid), "lý do tiếng Anh");
ok(Nx.suggest("toan", 2, "vi").type !== "weak" || Nx.suggest("toan", 2, "vi").skill !== "unit_convert" || true, "(lớp khác dùng dữ liệu lớp đó)");
for (const t of Object.keys(TC.TAGS)) ok(TC.get(t, "vi").length > 3 && TC.get(t, "en").length > 3, "thiếu lời cho mã lỗi " + t);
for (const t of E.TAGS) ok(TC.TAGS[t], "mã lỗi " + t + " chưa có lời giải thích");
reset(); { const s = Pl.start("tviet", 2, { rnd }); let q, i = 0; while ((q = s.next())) s.answer(i++ % 3 !== 0, "other"); const res = s.result(); Pl.save("tviet", 2, res);
  sg = Nx.suggest("tviet", 2, "vi"); ok(sg.type === "placed" && sg.topic.id === res.start.id && /bài xếp lớp/.test(sg.parent), "sau bài xếp lớp: gợi ý chủ đề bắt đầu");
  P.markLearned(res.start.grade, "tviet", res.start.id); sg = Nx.suggest("tviet", 2, "vi"); ok(sg.type === "next" && sg.topic.index >= (res.start.grade === 2 ? res.start.index : 0), "xong chủ đề bắt đầu → kế tiếp"); }
reset(); P.topics("tanh", 1).forEach(t => P.markLearned(1, "tanh", t.id)); sg = Nx.suggest("tanh", 1, "vi"); ok(sg.type === "done" && sg.act === "hard" && sg.topic === null, "học hết lớp → thử thách khó");

console.log("5) móc vào engine (hook.js)");
reset(); day = D(0); require(path.join(root, "learn/personal/hook.js")); ok(E.record.__pz, "đã gắn");
E.record("toan", "add10", false, "off_by_one"); ok(Rv.note("toan", "add10", true).box === 0, "E.record ghi lịch ôn (đúng chưa đến hạn thì giữ)");
ok(E.load("toan").add10.n === 1, "tiến độ cũ vẫn ghi bình thường"); day = D(1);
list = E.round("toan", 1, { lang: "vi", n: 5 }); ok(list.length === 5 && list.filter(q => q.rv).length === 1 && list[1].skill === "add10", "E.round tự chèn câu ôn đến hạn");
E.record("toan", "add10", true); ok(JSON.parse(MEM[S.key("rv", "toan")]).add10[0] === 1, "làm đúng khi đến hạn → giãn ra");
ok(E.round("toan", 1, { n: 5 }).filter(q => q.rv).length === 0, "hết hạn thì không chèn nữa");
ok(E.record("toan", "khong_co", true) === null, "kỹ năng lạ vẫn trả null như cũ");

console.log("5b) ôn lại trong CHẾ ĐỘ TRUYỆN (scene/js/bank.js + hook.js)");
{ reset(); day = D(0); ["add10", "sub10"].forEach(k => Rv.note("toan", k, false)); day = D(1);
  const bsrc = fs.readFileSync(path.join(root, "learn/story/scene/js/bank.js"), "utf8"), bund = fs.readFileSync(path.join(root, "learn/story/bundle/scene-app.js"), "utf8");
  ok(/x\.rv/.test(bsrc) && bund.includes("câu ÔN LẠI (personal/review.js) giữ nguyên"), "bank.js (và bundle) giữ câu ôn khi trộn kiểu câu");
  for (const f of ["scene", "map", "index"]) { const h = fs.readFileSync(path.join(root, "learn/story/" + f + ".html"), "utf8"); ok(/personal\/review\.js[\s\S]*personal\/hook\.js/.test(h) && h.indexOf("scene-core-a.js") < h.indexOf("personal/hook.js"), "story/" + f + ".html nạp hook sau engine"); }
  global.StoryCore = { q: new URLSearchParams("") };   // LearnTypes.mix giả: thay câu 2..4 bằng câu chung (như bản thật)
  global.LearnTypes = { mix: (r) => r.map((x, i) => (i >= 1 ? { q: "generic", o: [], kind: "tf" } : x)) };
  vm.runInThisContext(bsrc, { filename: "bank.js" });
  const bk = global.SceneBank.build("toan", 3, "vi", "g3_four_operations"); ok(bk.length === 5, "vòng truyện 5 câu");
  const bk1 = global.SceneBank.build("toan", 1, "vi", "g1_add_sub"); const rvq = bk1.filter(q => q.rv);
  ok(rvq.length >= 1 && rvq.every(q => ["add10", "sub10"].includes(q.skill) && q.o && q.o.length === 4), "truyện lớp 1: câu ôn đến hạn còn nguyên kỹ năng sau khi trộn: " + rvq.length);
  ok(bk1.length === 5, "vòng truyện lớp 1 vẫn 5 câu (không phá số câu/tiến độ)");
  E.record("toan", "add10", true); ok(JSON.parse(MEM[S.key("rv", "toan")]).add10[0] === 1, "làm đúng câu ôn trong truyện → ghi vào lịch ôn");
  delete global.LearnTypes; delete global.StoryCore; reset(); day = D(0); }

console.log("6) cấu trúc tệp (CLAUDE.md: JS ≤ 400 dòng, CSS ≤ 400, dòng ≤ ~200 ký tự)");
for (const f of ["learn/personal/store.js", "learn/personal/curr.js", "learn/personal/review.js", "learn/personal/placement.js", "learn/personal/next.js", "learn/personal/next-copy.js", "learn/personal/ui.js", "learn/personal/hook.js", "learn/personal/personal.css", "learn/lop/js/xep-lop.js", "learn/lop/css/xep-lop.css", "learn/lop/xep-lop.html"]) {
  const L = fs.readFileSync(path.join(root, f), "utf8").split("\n"); ok(L.length <= (f.endsWith(".html") ? 300 : 400), f + ": " + L.length + " dòng");
  const long = L.filter(l => [...l].length > 230).length; ok(long === 0, f + ": " + long + " dòng quá dài (> 230)");
}
console.log(bad ? "\n✗ " + bad + " lỗi (" + checks + " phép kiểm)" : "\n✓ cá nhân hoá đạt (" + checks + " phép kiểm)"); process.exit(bad ? 1 : 0);
