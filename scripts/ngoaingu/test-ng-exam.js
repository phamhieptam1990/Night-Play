"use strict";
/* Thi cuối cấp + chứng chỉ (server/ng-exam-core.js, ng-exam-llm.js, ng-course.js) với DB giả trong bộ nhớ và LLM giả. Chạy: node scripts/ngoaingu/test-ng-exam.js */
const core = require("../../server/ng-exam-core");
const { gradeOpen } = require("../../server/ng-exam-llm");
const install = require("../../server/ng-course");
let ok = 0, bad = 0;
const t = (n, c, x) => (c ? (ok++, console.log("  ✓ " + n)) : (bad++, console.log("  ✗ " + n + (x ? " → " + x : ""))));
const exam = core.examOf("en", "A1");

console.log("đề + lấy mẫu");
{
  const keep = process.env.NG_EXAM_BANK_JSON;
  process.env.NG_EXAM_BANK_JSON = JSON.stringify({ "en-a1": { lang: "en", level: "A1", minutes: 45, take: { listening: 1, reading: 1, writing: 1, speaking: 1 }, bank: { listening: [], reading: [] }, writing: [], speaking: [] } });
  t("NG_EXAM_BANK_JSON thay tệp đề", core.examOf("en", "A1").take.listening === 1);
  process.env.NG_EXAM_BANK_JSON = "{hỏng";
  t("NG_EXAM_BANK_JSON hỏng → dùng tệp", core.examOf("en", "A1").bank.listening.length >= 24);
  if (keep === undefined) delete process.env.NG_EXAM_BANK_JSON; else process.env.NG_EXAM_BANK_JSON = keep;
}
const b = exam.bank;
t("ngân hàng: nghe ≥ 24 và đọc ≥ 24", b.listening.length >= 24 && b.reading.length >= 24, b.listening.length + "+" + b.reading.length);
const ids = [...b.listening, ...b.reading, ...exam.writing, ...exam.speaking].map((x) => x.id);
t("id không trùng", new Set(ids).size === ids.length);
t("đáp án hợp lệ", [...b.listening, ...b.reading].every((x) => Number.isInteger(x.a) && x.a >= 0 && x.a < x.choices.length && x.choices.length >= 2));
t("nghe có tts, đọc có text", b.listening.every((x) => x.tts) && b.reading.every((x) => x.text));
for (const key of Object.keys(core.EXAMS)) {   // mọi đề đã đăng ký (en-a1, en-a2…) cùng hình dạng
  const [lg, lv] = key.split("-"), ex = core.examOf(lg, lv), bk = ex.bank, all = [...bk.listening, ...bk.reading, ...ex.writing, ...ex.speaking];
  t(key + ": ≥24 nghe + ≥24 đọc + ≥3 viết + ≥3 nói, level đúng", bk.listening.length >= 24 && bk.reading.length >= 24 && ex.writing.length >= 3 && ex.speaking.length >= 3 && ex.level.toLowerCase() === lv);
  t(key + ": id không trùng, đáp án hợp lệ, nghe có tts, đọc có text", new Set(all.map((x) => x.id)).size === all.length &&
    [...bk.listening, ...bk.reading].every((x) => Number.isInteger(x.a) && x.a >= 0 && x.a < x.choices.length && new Set(x.choices).size === x.choices.length) && bk.listening.every((x) => x.tts) && bk.reading.every((x) => x.text));
  t(key + ": đáp án nghe không dồn một vị trí", [0, 1, 2].every((i) => bk.listening.filter((x) => x.a === i).length >= 3));
  const pp = core.paper(ex, "x");
  t(key + ": mỗi lượt 10+10 nghe/đọc + 2 viết + 2 nói, bản gửi không lộ đáp án", pp.listening.length === 10 && pp.reading.length === 10 && pp.writing.length === 2 && pp.speaking.length === 2 && !/"a":|"kw"/.test(JSON.stringify(core.strip(pp))));
}
const p1 = core.paper(exam, "seed-1"), p1b = core.paper(exam, "seed-1"), p2 = core.paper(exam, "seed-2");
t("cùng seed → cùng đề", JSON.stringify(p1) === JSON.stringify(p1b));
t("khác seed → khác đề", JSON.stringify(p1) !== JSON.stringify(p2));
t("mỗi lượt 20 câu tự chấm + 2 viết + 2 nói", p1.listening.length + p1.reading.length === 20 && p1.writing.length === 2 && p1.speaking.length === 2);
t("không trùng câu trong một đề", new Set(p1.listening.concat(p1.reading).map((x) => x.id)).size === 20);
const s = JSON.stringify(core.strip(p1));
t("bản gửi client không có đáp án", !/"a":/.test(s) && !/"kw"/.test(s) && !/"min"/.test(s));
t("bản gửi vẫn có câu hỏi + lựa chọn + audio (hide:true), không có tts", /"choices"/.test(s) && /"audio"/.test(s) && /"hide":true/.test(s) && !/"tts"/.test(s) && /"prompt"/.test(s));

console.log("chấm điểm");
const all = (k) => Object.fromEntries(p1[k].map((x) => [x.id, x.a]));
t("đúng hết = 100", core.gradeAuto(p1.listening, all("listening")).pct === 100);
const half = Object.fromEntries(p1.reading.map((x, i) => [x.id, i < 5 ? x.a : (x.a + 1) % x.choices.length]));
t("đúng 5/10 = 50", core.gradeAuto(p1.reading, half).pct === 50);
t("thiếu/sai kiểu = sai", core.gradeAuto(p1.reading, { [p1.reading[0].id]: String(p1.reading[0].a) }).right === 0 && core.gradeAuto(p1.reading, null).pct === 0);
t("total = trung bình 4 kỹ năng", core.total({ listening: 100, reading: 80, writing: 60, speaking: 40 }) === 70);
t("đạt: total 70 và mỗi kỹ năng ≥ 50", core.passes({ listening: 90, reading: 80, writing: 60, speaking: 50 }, 70));
t("trượt: total 69.9", !core.passes({ listening: 70, reading: 70, writing: 70, speaking: 69.6 }, 69.9));
t("trượt: một kỹ năng 49 dù total cao", !core.passes({ listening: 100, reading: 100, writing: 100, speaking: 49 }, core.total({ listening: 100, reading: 100, writing: 100, speaking: 49 })));
t("total ≥ 70 nhưng kỹ năng 49 → trượt", !core.passes({ listening: 100, reading: 100, writing: 50, speaking: 49 }, 74.8));
t("A1 miễn phí, A2+ cần gói", !core.levelNeedsPlan("A1") && core.levelNeedsPlan("A2") && core.levelNeedsPlan("b1"));

console.log("giới hạn lượt thi");
const D = 86400000, now = Date.parse("2026-12-08T10:00:00Z"), at = (ago) => new Date(now - ago).toISOString();
t("0 lượt → còn 3", core.canStart([], now).left === 3);
t("2 lượt → còn 1", core.canStart([{ started_at: at(D) }, { started_at: at(2 * D) }], now).left === 1);
const three = [{ started_at: at(D) }, { started_at: at(2 * D) }, { started_at: at(3 * D) }], g3 = core.canStart(three, now);
t("3 lượt trong 7 ngày → chặn, retryAt = lượt cũ nhất + 7 ngày", !g3.ok && g3.retryAt === now - 3 * D + 7 * D);
t("lượt > 7 ngày không tính", core.canStart([{ started_at: at(8 * D) }, ...three.slice(0, 2)], now).ok);

console.log("mã chứng chỉ + tên");
const code = core.certCode("en", "A1");
t("định dạng NG-EN-A1-XXXXXX", core.CODE_RE.test(code), code);
t("không ký tự dễ nhầm", !/[01OIL]/.test(code.split("-")[3]));
t("1000 mã đều đúng định dạng", Array.from({ length: 1000 }, () => core.certCode("ja", "B2")).every((c) => core.CODE_RE.test(c)));
t("tên hiện khi cho phép + người lớn", core.publicName({ show_name: true, kid: false, display_name: "Lan" }) === "Lan");
t("không cho phép → ẩn", core.publicName({ show_name: false, kid: false, display_name: "Lan" }) === null);
t("trẻ em luôn ẩn dù show_name", core.publicName({ show_name: true, kid: true, display_name: "Bi" }) === null);
t("cleanName bỏ <>, cắt 40", core.cleanName("  <b>Lan</b>\n  Nguyen " + "x".repeat(60)).length <= 40 && !/[<>]/.test(core.cleanName("<b>x</b>")));

console.log("chấm viết/nói");
const wp = p1.writing, goodText = "My name is Lan. I am ten years old. I live in Hanoi. I like noodles and I have a cat.";
(async () => {
  const mock = async ({ messages }) => ({ obj: { items: [...messages[0].content.matchAll(/<answer id="(\w+)"/g)].map((m) => ({ id: m[1], task: 5, language: 4, accuracy: 4 })) } });
  const r1 = await gradeOpen({ kind: "writing", prompts: wp, answers: { [wp[0].id]: goodText, [wp[1].id]: goodText }, llm: mock, budget: async () => true });
  t("LLM: 13/15 = 87%", r1.pct === 87 && r1.via === "llm", JSON.stringify(r1));
  const bomb = async () => ({ obj: { items: [{ id: wp[0].id, task: 99, language: 99, accuracy: 99 }, { id: wp[1].id, task: -5, language: 0, accuracy: 0 }] } });
  const r2 = await gradeOpen({ kind: "writing", prompts: wp, answers: { [wp[0].id]: goodText, [wp[1].id]: goodText }, llm: bomb, budget: async () => true });
  t("điểm LLM bị kẹp 0..5", r2.per[wp[0].id] === 100 && r2.per[wp[1].id] === 0);
  const r3 = await gradeOpen({ kind: "writing", prompts: wp, answers: { [wp[0].id]: goodText, [wp[1].id]: goodText }, llm: async () => { throw new Error("x"); }, budget: async () => true });
  t("LLM lỗi → pending (không chấm tạm)", r3.pending === true && r3.pct === undefined, JSON.stringify(r3));
  const r4 = await gradeOpen({ kind: "writing", prompts: wp, answers: { [wp[0].id]: goodText }, llm: null });
  t("không có LLM → pending", r4.pending === true);
  const r5 = await gradeOpen({ kind: "speaking", prompts: p1.speaking, answers: {}, llm: mock, budget: async () => true });
  t("bỏ trống = 0, không gọi LLM", r5.pct === 0 && r5.via === "empty");
  const r6 = await gradeOpen({ kind: "writing", prompts: wp, answers: { [wp[0].id]: goodText, [wp[1].id]: goodText }, llm: mock, budget: async () => false });
  t("hết ngân sách → pending", r6.pending === true);

  let sys = "";
  const spy = async ({ system, messages }) => { sys = system; return mock({ messages }); };
  for (const lv of ["A1", "A2", "B1", "B2", "C1", "C2"]) {
    await gradeOpen({ lang: "en", level: lv, kind: "writing", prompts: wp, answers: { [wp[0].id]: goodText }, llm: spy, budget: async () => true });
    t("prompt chấm đúng cấp " + lv, sys.includes("CEFR level " + lv + " ") && !/\{(LANG|KIND)\}/.test(sys) && (lv === "A1") === sys.includes("do NOT reward advanced language more than A1"));
  }
  await gradeOpen({ lang: "ja", level: "b1", kind: "writing", prompts: wp, answers: { [wp[0].id]: "私は学生です。毎日学校に行きます。" }, llm: spy, budget: async () => true });
  t("JA B1 (chữ thường) → cấp B1, có tiếng Nhật", sys.includes("CEFR level B1 ") && sys.includes("Japanese") && sys.includes("ば/たら"));
  await gradeOpen({ kind: "writing", prompts: wp, answers: { [wp[0].id]: goodText }, llm: spy, budget: async () => true });
  t("không truyền level → giữ A1", sys.includes("CEFR level A1 ") && sys.includes("do NOT reward advanced language more than A1"));
  await gradeOpen({ lang: "en", level: "ZZ", kind: "writing", prompts: wp, answers: { [wp[0].id]: goodText }, llm: spy, budget: async () => true });
  t("level lạ → A1", sys.includes("CEFR level A1 "));

  console.log("API (DB giả)");
  await api();
  console.log(`\n${ok} đạt, ${bad} lỗi`);
  process.exit(bad ? 1 : 0);
})();

async function api() {
  const routes = [], attempts = [], certs = [], prog = new Map();
  let nid = 0;
  const db = {
    async query(sql, a = []) {
      sql = sql.replace(/\s+/g, " ");
      if (/^select pg_advisory/.test(sql)) return { rows: [] };
      if (/^select id, seed, started_at, finished_at from ng_exam_attempt/.test(sql)) return { rows: attempts.filter((x) => x.user_id === a[0] && x.lang === a[1] && x.level === a[2] && x.status !== "pending_grade").sort((x, y) => y.started_at - x.started_at) };
      if (/^insert into ng_exam_attempt/.test(sql)) { const r = { id: "00000000-0000-4000-8000-" + String(++nid).padStart(12, "0"), user_id: a[0], lang: a[1], level: a[2], seed: a[3], started_at: new Date(T.now), finished_at: null, status: "open" }; attempts.push(r); return { rows: [r] }; }
      if (/^update ng_exam_attempt set finished_at/.test(sql)) { const r = attempts.find((x) => x.id === a[0] && x.user_id === a[1] && !x.finished_at); if (r) r.finished_at = new Date(T.now); return { rows: r ? [r] : [] }; }
      if (/^update ng_exam_attempt set scores/.test(sql)) { const r = attempts.find((x) => x.id === a[0]); Object.assign(r, { scores: JSON.parse(a[1]), total: a[2], passed: a[3], status: "done", answers: null }); return { rows: [] }; }
      if (/^select started_at from ng_exam_attempt/.test(sql)) return { rows: attempts.filter((x) => x.user_id === a[0] && x.lang === a[1] && x.level === a[2] && x.status !== "pending_grade") };
      if (/^update ng_exam_attempt set status = 'done' where/.test(sql)) { attempts.find((x) => x.id === a[0]).status = "done"; return { rows: [] }; }
      if (/^update ng_exam_attempt set status = 'pending_grade', answers/.test(sql)) { Object.assign(attempts.find((x) => x.id === a[0]), { status: "pending_grade", answers: JSON.parse(a[1]) }); return { rows: [] }; }
      if (/^update ng_exam_attempt set status = 'pending_grade' where/.test(sql)) { attempts.find((x) => x.id === a[0]).status = "pending_grade"; return { rows: [] }; }
      if (/^update ng_exam_attempt set status = 'grading'/.test(sql)) { const r = attempts.find((x) => x.id === a[0] && x.user_id === a[1] && x.status === "pending_grade"); if (r) r.status = "grading"; return { rows: r ? [r] : [] }; }
      if (/^select code from ng_cert/.test(sql)) return { rows: certs.filter((c) => c.user_id === a[0] && c.lang === a[1] && c.level === a[2] && !c.revoked).slice(0, 1) };
      if (/^insert into ng_cert/.test(sql)) { certs.push({ code: a[0], user_id: a[1], display_name: a[2], show_name: a[3], kid: a[4], lang: a[5], level: a[6], scores: JSON.parse(a[7]), issued_at: new Date(T.now), revoked: false }); return { rows: [] }; }
      if (/^select display_name, show_name/.test(sql)) return { rows: certs.filter((c) => c.code === a[0]) };
      if (/^insert into ng_course_progress/.test(sql)) { const k = a.slice(0, 5).join("|"), o = prog.get(k); prog.set(k, { user_id: a[0], lang: a[1], level: a[2], unit: a[3], lesson: a[4], score: Math.max(o ? o.score : 0, a[5]), at: new Date(a[6]) }); return { rows: [] }; }
      if (/^select lang, level, unit, lesson, score, at from ng_course_progress/.test(sql)) return { rows: [...prog.values()].filter((r) => r.user_id === a[0]) };
      throw new Error("sql lạ: " + sql);
    },
    tx: async (f) => f(db),
  };
  const T = { now: Date.parse("2026-12-08T10:00:00Z") };
  const out = (status, body) => ({ status, body });
  install({ route: (m, re, fn) => routes.push({ m, re, fn }), out, limited: async () => false, db, ipHash: (x) => x, noTable: () => false, env: (k, d) => d,
    ready: () => T.ready !== false, ngai: { userOf: async (h) => h.plan || "" }, accountOf: async (h) => h.user || "", llm: async ({ messages }) => T.llmFail ? Promise.reject(new Error("x")) : ({ obj: { items: [...messages[0].content.matchAll(/<answer id="(\w+)"/g)].map((m) => ({ id: m[1], task: 4, language: 4, accuracy: 4 })) } }), now: () => T.now });
  const call = (m, path, headers, body) => { for (const r of routes) { const x = path.match(r.re); if (x && r.m === m) return r.fn({ m: x, headers: headers || {}, body: body || {}, ip: "1.1.1.1" }); } throw new Error("no route " + path); };
  const U = { user: "u1" };
  const solve = (sec, good) => ({
    listening: Object.fromEntries(sec.listening.map((x) => [x.id, good ? 0 : 99])), reading: Object.fromEntries(sec.reading.map((x) => [x.id, good ? 0 : 99])),
    writing: Object.fromEntries(sec.writing.map((x) => [x.id, "My name is Lan. I am ten. I live in Hanoi. I like noodles and I have a cat."])), speaking: Object.fromEntries(sec.speaking.map((x) => [x.id, "I like rice. My home is small."])),
  });
  const seedOf = (id) => attempts.find((x) => x.id === id).seed;
  const cheat = (seed, sec) => { const p = core.paper(exam, seed); return { ...solve(sec, true), listening: Object.fromEntries(p.listening.map((x) => [x.id, x.a])), reading: Object.fromEntries(p.reading.map((x) => [x.id, x.a])) }; };

  t("chưa đăng nhập → 401", (await call("POST", "/api/ng/exam/start", {}, { lang: "en", level: "A1" })).status === 401);
  t("đề không tồn tại → 404", (await call("POST", "/api/ng/exam/start", U, { lang: "en", level: "C3" })).status === 404);
  t("A2 không có gói AI → 402 plan_required", (await call("POST", "/api/ng/exam/start", U, { lang: "en", level: "A2" })).body.error === "plan_required");
  t("A2 có gói AI → 200", (await call("POST", "/api/ng/exam/start", { user: "u5", plan: "ngai30" }, { lang: "en", level: "A2" })).status === 200);
  const st = await call("POST", "/api/ng/exam/start", U, { lang: "en", level: "A1" });
  t("start 200 + attemptId + 45 phút", st.status === 200 && st.body.attemptId && st.body.expiresAt === T.now + 45 * 60000 && st.body.attemptsLeft === 2);
  t("payload start không lộ đáp án", !/"a":|"kw"|"seed"/.test(JSON.stringify(st.body)));
  const st2 = await call("POST", "/api/ng/exam/start", U, { lang: "en", level: "A1" });
  t("start lần 2 khi đang thi dở → trả lại cùng lượt, không tốn lượt", st2.body.attemptId === st.body.attemptId && attempts.filter((x) => x.user_id === "u1").length === 1);
  const sub = await call("POST", "/api/ng/exam/submit", U, { attemptId: st.body.attemptId, answers: cheat(seedOf(st.body.attemptId), st.body.sections), name: "Lan Nguyen", showName: true });
  t("nộp bài đúng → đạt + mã chứng chỉ", sub.status === 200 && sub.body.passed && core.CODE_RE.test(sub.body.cert.code), JSON.stringify(sub.body));
  t("điểm: nghe 100, đọc 100, viết/nói 80", sub.body.scores.listening === 100 && sub.body.scores.writing === 80 && sub.body.total === 90);
  t("nộp lại cùng lượt → 409", (await call("POST", "/api/ng/exam/submit", U, { attemptId: st.body.attemptId, answers: {} })).status === 409);
  t("nộp lượt của người khác → 409", (await call("POST", "/api/ng/exam/submit", { user: "u2" }, { attemptId: st.body.attemptId, answers: {} })).status === 409);
  t("attemptId rác → 400", (await call("POST", "/api/ng/exam/submit", U, { attemptId: "x" })).status === 400);
  const cv = await call("GET", "/api/ng/cert/" + sub.body.cert.code.toLowerCase());
  t("xác minh công khai: valid + tên + điểm", cv.status === 200 && cv.body.valid && cv.body.name === "Lan Nguyen" && cv.body.level === "A1" && cv.body.scores.reading === 100, JSON.stringify(cv.body));
  t("xác minh không lộ user_id", !/user|u1/.test(JSON.stringify(cv.body)));
  t("mã không tồn tại → 404 valid:false", (await call("GET", "/api/ng/cert/NG-EN-A1-ZZZZZZ")).status === 404);
  t("mã sai định dạng → 404", (await call("GET", "/api/ng/cert/hello-world")).status === 404);
  certs[0].revoked = true;
  t("chứng chỉ bị thu hồi → 404", (await call("GET", "/api/ng/cert/" + sub.body.cert.code)).status === 404);
  certs[0].revoked = false;

  const s3 = await call("POST", "/api/ng/exam/start", U, { lang: "en", level: "A1" });
  const bad1 = await call("POST", "/api/ng/exam/submit", U, { attemptId: s3.body.attemptId, answers: solve(s3.body.sections, false) });
  t("trả lời sai hết → trượt, không cấp chứng chỉ", bad1.body.passed === false && bad1.body.cert === null && bad1.body.scores.listening === 0 && bad1.body.attemptsLeft === 1);
  const s4 = await call("POST", "/api/ng/exam/start", U, { lang: "en", level: "A1" });
  const again = await call("POST", "/api/ng/exam/submit", U, { attemptId: s4.body.attemptId, answers: cheat(seedOf(s4.body.attemptId), s4.body.sections) });
  t("đã có chứng chỉ → trả lại mã cũ, không cấp thêm", again.body.cert.code === sub.body.cert.code && again.body.cert.again && certs.length === 1);
  const s5 = await call("POST", "/api/ng/exam/start", U, { lang: "en", level: "A1" });
  t("lượt thứ 4 trong 7 ngày → 429 attempt_limit + retryAt", s5.status === 429 && s5.body.error === "attempt_limit" && s5.body.retryAt === T.now + 7 * D);
  T.now += 8 * D;
  t("sau 7 ngày thi lại được", (await call("POST", "/api/ng/exam/start", U, { lang: "en", level: "A1" })).status === 200);

  const s6 = await call("POST", "/api/ng/exam/start", { user: "kid1" }, { lang: "en", level: "A1" });
  const k = await call("POST", "/api/ng/exam/submit", { user: "kid1" }, { attemptId: s6.body.attemptId, answers: cheat(attempts.find((x) => x.id === s6.body.attemptId).seed, s6.body.sections), name: "Bi Be", showName: true, kid: true });
  const kc = certs.find((c) => c.code === k.body.cert.code), kv = await call("GET", "/api/ng/cert/" + k.body.cert.code);
  t("trẻ em: không lưu tên, show_name=false", kc.display_name === null && kc.show_name === false && kc.kid === true);
  t("trẻ em: xác minh công khai name=null", kv.status === 200 && kv.body.name === null && !/Bi Be/.test(JSON.stringify(kv.body)));
  const s7 = await call("POST", "/api/ng/exam/start", { user: "u3" }, { lang: "en", level: "A1" });
  const k7 = await call("POST", "/api/ng/exam/submit", { user: "u3" }, { attemptId: s7.body.attemptId, answers: cheat(attempts.find((x) => x.id === s7.body.attemptId).seed, s7.body.sections), name: "An", showName: false });
  t("người lớn không bật hiện tên → name=null", (await call("GET", "/api/ng/cert/" + k7.body.cert.code)).body.name === null);
  const s8 = await call("POST", "/api/ng/exam/start", { user: "u4" }, { lang: "en", level: "A1" });
  T.now += 50 * 60000;
  t("nộp sau 47 phút → 410 expired", (await call("POST", "/api/ng/exam/submit", { user: "u4" }, { attemptId: s8.body.attemptId, answers: {} })).status === 410);

  console.log("AI chấm lỗi / chưa sẵn sàng");
  T.ready = false;
  const nAtt = attempts.length;
  const g503 = await call("POST", "/api/ng/exam/start", { user: "u6" }, { lang: "en", level: "A1" });
  t("chưa có AI chấm → start 503 grader_unavailable, không tốn lượt", g503.status === 503 && g503.body.error === "grader_unavailable" && attempts.length === nAtt);
  T.ready = true;
  const s9 = await call("POST", "/api/ng/exam/start", { user: "u6" }, { lang: "en", level: "A1" });
  T.llmFail = true;
  const pend = await call("POST", "/api/ng/exam/submit", { user: "u6" }, { attemptId: s9.body.attemptId, answers: cheat(seedOf(s9.body.attemptId), s9.body.sections), name: "Zed", showName: true });
  t("LLM lỗi lúc nộp → {pending:true}, không cấp chứng chỉ", pend.status === 200 && pend.body.pending === true && !pend.body.cert && !certs.some((c) => c.user_id === "u6"));
  t("lượt lưu pending_grade kèm bài làm", attempts.find((x) => x.id === s9.body.attemptId).status === "pending_grade" && !!attempts.find((x) => x.id === s9.body.attemptId).answers);
  const s10 = await call("POST", "/api/ng/exam/start", { user: "u6" }, { lang: "en", level: "A1" });
  t("lượt pending không tính vào giới hạn (vẫn còn 2 sau lượt mới)", s10.status === 200 && s10.body.attemptsLeft === 2, JSON.stringify(s10.body.attemptsLeft));
  const rg1 = await call("POST", "/api/ng/exam/regrade", { user: "u6" }, { attemptId: s9.body.attemptId });
  t("regrade khi LLM còn lỗi → vẫn pending, giữ nguyên trạng thái", rg1.body.pending === true && attempts.find((x) => x.id === s9.body.attemptId).status === "pending_grade");
  T.ready = false;
  t("regrade khi chưa có AI → 503", (await call("POST", "/api/ng/exam/regrade", { user: "u6" }, { attemptId: s9.body.attemptId })).status === 503);
  T.ready = true;
  t("regrade lượt của người khác → 409", (await call("POST", "/api/ng/exam/regrade", { user: "u7" }, { attemptId: s9.body.attemptId })).status === 409);
  T.llmFail = false;
  const rg2 = await call("POST", "/api/ng/exam/regrade", { user: "u6" }, { attemptId: s9.body.attemptId });
  t("regrade thành công → chấm xong, đạt, có chứng chỉ", rg2.body.passed === true && core.CODE_RE.test(rg2.body.cert.code) && rg2.body.graded.writing === "llm", JSON.stringify(rg2.body));
  const zc = await call("GET", "/api/ng/cert/" + rg2.body.cert.code);
  t("regrade giữ lựa chọn tên đã gửi lúc nộp", zc.body.name === "Zed");
  t("regrade lần nữa → 409 not_pending", (await call("POST", "/api/ng/exam/regrade", { user: "u6" }, { attemptId: s9.body.attemptId })).status === 409);
  t("regrade attemptId rác → 400", (await call("POST", "/api/ng/exam/regrade", { user: "u6" }, { attemptId: "x" })).status === 400);

  console.log("tiến độ");
  const pr = (await call("POST", "/api/ng/course/progress", U, { progress: { "en-a1-u1-l1": { done: 1, score: 80, at: T.now - 5000 }, "en-a1-u1": { test: 90, at: T.now }, "zz-a1-u1-l1": { done: 1, score: 1 }, "evil": { done: 1 }, "en-a1-u2-l3": { done: 0, score: 50 } } })).body.progress;
  t("lưu bài + test chương; bỏ id sai và bài chưa xong", pr["en-a1-u1-l1"].score === 80 && pr["en-a1-u1"].test === 90 && Object.keys(pr).length === 2, JSON.stringify(pr));
  const pr2 = (await call("POST", "/api/ng/course/progress", U, { progress: { "en-a1-u1-l1": { done: 1, score: 60, at: T.now }, "en-a1-u2-l1": { done: 1, score: 100, at: T.now } } })).body.progress;
  t("gộp theo điểm cao nhất (80 giữ, thêm bài mới)", pr2["en-a1-u1-l1"].score === 80 && pr2["en-a1-u2-l1"].score === 100 && pr2["en-a1-u1"].test === 90);
  t("người khác không thấy tiến độ của u1", Object.keys((await call("POST", "/api/ng/course/progress", { user: "u9" }, { progress: {} })).body.progress).length === 0);
  t("chưa đăng nhập → 401", (await call("POST", "/api/ng/course/progress", {}, { progress: {} })).status === 401);
  const pp = (await call("POST", "/api/ng/course/progress", { user: "u10" }, { progress: { "en-ielts-u1-l4": { done: 1, score: 77, at: T.now }, "en-ielts-u2": { test: 85, at: T.now }, "en-toeic-u6-l1": { done: 1, score: 60, at: T.now }, "en-evil-u1-l1": { done: 1, score: 99 }, "en-ielts-u1-l9x": { done: 1 } } })).body.progress;
  t("tiến độ khoá luyện thi (ielts/toeic) được lưu, id lạ bị bỏ", pp["en-ielts-u1-l4"].score === 77 && pp["en-ielts-u2"].test === 85 && pp["en-toeic-u6-l1"].score === 60 && Object.keys(pp).length === 3, JSON.stringify(pp));
}
