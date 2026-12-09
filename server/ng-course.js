"use strict";
/* KHOÁ HỌC Ngoại Ngữ phía máy chủ (docs/API-NG-EXAM.md; kế hoạch docs/PLAN-NGOAINGU-TRUNG-TAM.md GĐ3). Cần đăng nhập miễn phí (ng-free) hoặc gói AI.
   - POST /api/ng/course/progress {progress}      → gộp tiến độ theo điểm cao nhất, trả bản đã gộp
   - POST /api/ng/exam/start  {lang, level}       → {attemptId, sections (KHÔNG đáp án), expiresAt}
   - POST /api/ng/exam/submit {attemptId, answers, name?, showName?, kid?} → chấm ở máy chủ; đạt thì cấp chứng chỉ; AI chấm lỗi → {pending:true}
   - POST /api/ng/exam/regrade {attemptId} → chấm lại lượt pending_grade
   - GET  /api/ng/cert/:code                      → công khai: xác minh chứng chỉ (tên chỉ hiện khi người học cho phép và không phải trẻ em) */
const crypto = require("crypto");
const core = require("./ng-exam-core");
const { gradeOpen } = require("./ng-exam-llm");

/* cấp A1..B2 hoặc id khoá luyện thi (danh sách trắng PREP: en-ielts-u1-l1; level lưu IN HOA như cấp) */
const PREP = "ielts|toeic|jlpt|topik", LV = `([a-c][12]|${PREP})`;
const LESSON = new RegExp(`^([a-z]{2})-${LV}-u(\\d{1,2})-l([1-9])$`), UNIT = new RegExp(`^([a-z]{2})-${LV}-u(\\d{1,2})$`);
const LANGS = new Set(["en", "ja", "ko"]), UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const MAX_ENTRIES = 600;

/* {id:{done,score,at}|{test,at}} → [[lang, LEVEL, unit, lesson, score, atMs]] (id sai/ngoài danh sách bị bỏ) */
function parseProgress(p, now = Date.now()) {
  const rows = [];
  if (!p || typeof p !== "object" || Array.isArray(p)) return rows;
  for (const id of Object.keys(p).slice(0, MAX_ENTRIES)) {
    const v = p[id];
    if (!v || typeof v !== "object") continue;
    const at = Math.min(now, Math.max(0, +v.at || now));
    let m = LESSON.exec(id);
    if (m && LANGS.has(m[1]) && v.done) { rows.push([m[1], m[2].toUpperCase(), +m[3], +m[4], core.clamp(v.score, 0, 100), at]); continue; }
    m = UNIT.exec(id);
    if (m && LANGS.has(m[1]) && v.test != null) rows.push([m[1], m[2].toUpperCase(), +m[3], 0, core.clamp(v.test, 0, 100), at]);
  }
  return rows;
}
function toProgress(rows) {
  const o = {};
  for (const r of rows) {
    const base = `${r.lang}-${String(r.level).toLowerCase()}-u${r.unit}`, at = +new Date(r.at);
    if (r.lesson === 0) o[base] = { test: r.score, at };
    else o[`${base}-l${r.lesson}`] = { done: 1, score: r.score, at };
  }
  return o;
}

module.exports = function install(d) {
  const { route, out, limited, db, ipHash, noTable, accountOf, ngai, env } = d;
  const llm = d.llm || null, ready = d.ready || (() => !!llm), now = d.now || (() => Date.now());
  const budget = d.budget || (async () => {
    const day = new Date().toISOString().slice(0, 10), cap = Math.max(1, +env("ROLEPLAY_DAILY_CAP", "3000") || 3000);
    return !(await limited("rp:cap:" + day, cap, 86400000));
  });
  const migr = (e) => { if (noTable(e)) return out(503, { error: "migration_required" }); throw e; };
  const login = async (headers) => { try { return (await accountOf(headers)) || ""; } catch (e) { return ""; } };

  route("POST", /^\/api\/ng\/course\/progress$/, async ({ headers, body }) => {
    const u = await login(headers);
    if (!u) return out(401, { error: "login" });
    if (await limited("cp:" + u, 120, 3600000)) return out(429, { error: "rate_limited" });
    const rows = parseProgress(body && body.progress, now());
    try {
      await db.tx(async (c) => {
        for (const [lang, level, unit, lesson, score, at] of rows) {
          await c.query(
            `insert into ng_course_progress(user_id, lang, level, unit, lesson, score, at) values ($1,$2,$3,$4,$5,$6, to_timestamp($7 / 1000.0))
             on conflict (user_id, lang, level, unit, lesson) do update set score = greatest(ng_course_progress.score, excluded.score), at = greatest(ng_course_progress.at, excluded.at)`,
            [u, lang, level, unit, lesson, score, at]);
        }
      });
      const { rows: all } = await db.query("select lang, level, unit, lesson, score, at from ng_course_progress where user_id = $1", [u]);
      return out(200, { progress: toProgress(all) });
    } catch (e) { return migr(e); }
  });

  route("POST", /^\/api\/ng\/exam\/start$/, async ({ headers, body }) => {
    const u = await login(headers);
    if (!u) return out(401, { error: "login" });
    const lang = String((body && body.lang) || "").toLowerCase(), level = String((body && body.level) || "").toUpperCase();
    const exam = core.examOf(lang, level);
    if (!exam) return out(404, { error: "no_exam" });
    if (!ready()) return out(503, { error: "grader_unavailable" });   // chưa chấm được viết/nói thì không cho thi (không tốn lượt)
    if (core.levelNeedsPlan(level) && !(ngai && (await ngai.userOf(headers)))) return out(402, { error: "plan_required" });
    if (await limited("ex:" + u, 30, 3600000)) return out(429, { error: "rate_limited" });
    try {
      const r = await db.tx(async (c) => {
        await c.query("select pg_advisory_xact_lock(hashtext($1))", ["ngexam:" + u]);
        const { rows } = await c.query("select id, seed, started_at, finished_at from ng_exam_attempt where user_id = $1 and lang = $2 and level = $3 and status <> 'pending_grade' and started_at > now() - interval '7 days' order by started_at desc", [u, lang, level]);
        const open = rows.find((x) => !x.finished_at && now() - +new Date(x.started_at) < core.examMs(exam));
        if (open) return { id: open.id, seed: open.seed, at: +new Date(open.started_at), left: core.canStart(rows, now()).left };
        const g = core.canStart(rows, now());
        if (!g.ok) return { limit: g.retryAt };
        const seed = crypto.randomBytes(12).toString("hex");
        const { rows: [a] } = await c.query("insert into ng_exam_attempt(user_id, lang, level, seed) values ($1,$2,$3,$4) returning id, started_at", [u, lang, level, seed]);
        return { id: a.id, seed, at: +new Date(a.started_at), left: g.left - 1 };
      });
      if (r.limit) return out(429, { error: "attempt_limit", retryAt: r.limit });
      return out(200, { attemptId: r.id, lang, level, minutes: exam.minutes, expiresAt: r.at + core.examMs(exam), attemptsLeft: r.left, sections: core.strip(core.paper(exam, r.seed)) });
    } catch (e) { return migr(e); }
  });

  /* Chấm một lượt đã đóng (finished_at đã đặt). Chấm viết/nói bằng LLM lỗi → lưu "pending_grade" (không tính vào giới hạn 3 lượt, không cấp chứng chỉ) để /exam/regrade. */
  async function finish(u, id, a, ans, meta) {
    const exam = core.examOf(a.lang, a.level), p = core.paper(exam, a.seed);
    const li = core.gradeAuto(p.listening, ans.listening), re = core.gradeAuto(p.reading, ans.reading);
    const [wr, sp] = await Promise.all([
      gradeOpen({ lang: a.lang, level: a.level, kind: "writing", prompts: p.writing, answers: ans.writing, llm, budget }),
      gradeOpen({ lang: a.lang, level: a.level, kind: "speaking", prompts: p.speaking, answers: ans.speaking, llm, budget }),
    ]);
    if (wr.pending || sp.pending) {
      await db.query("update ng_exam_attempt set status = 'pending_grade', answers = $2::jsonb where id = $1", [id, JSON.stringify({ ans, meta })]);
      return out(200, { pending: true, attemptId: id });
    }
    const scores = { listening: li.pct, reading: re.pct, writing: wr.pct, speaking: sp.pct }, total = core.total(scores), passed = core.passes(scores, total);
    const cert = passed ? await issue(u, a, scores, meta) : null;
    await db.query("update ng_exam_attempt set scores = $2::jsonb, total = $3, passed = $4, status = 'done', answers = null where id = $1", [id, JSON.stringify(scores), total, passed]);
    const { rows: all } = await db.query("select started_at from ng_exam_attempt where user_id = $1 and lang = $2 and level = $3 and status <> 'pending_grade' and started_at > now() - interval '7 days'", [u, a.lang, a.level]);
    return out(200, {
      scores, total, passed, rule: { total: core.PASS_TOTAL, skill: core.PASS_SKILL }, wrong: { listening: li.n - li.right, reading: re.n - re.right },
      graded: { writing: wr.via, speaking: sp.via }, cert, attemptsLeft: core.canStart(all, now()).left,
    });
  }
  const metaOf = (b) => ({ name: b && b.name, showName: !!(b && b.showName === true), kid: !!(b && b.kid === true) });

  route("POST", /^\/api\/ng\/exam\/submit$/, async ({ headers, body }) => {
    const u = await login(headers);
    if (!u) return out(401, { error: "login" });
    const id = String((body && body.attemptId) || "");
    if (!UUID.test(id)) return out(400, { error: "bad_input" });
    if (await limited("exs:" + u, 20, 3600000)) return out(429, { error: "rate_limited" });
    try {
      const { rows: [a] } = await db.query("update ng_exam_attempt set finished_at = now() where id = $1 and user_id = $2 and finished_at is null returning lang, level, seed, started_at", [id, u]);
      if (!a) return out(409, { error: "not_open" });   // không có / không của bạn / đã nộp rồi
      if (now() - +new Date(a.started_at) > core.examMs(core.examOf(a.lang, a.level)) + 120000) { await db.query("update ng_exam_attempt set status = 'done' where id = $1", [id]); return out(410, { error: "expired" }); }
      return await finish(u, id, a, (body && body.answers) || {}, metaOf(body));
    } catch (e) { return migr(e); }
  });

  route("POST", /^\/api\/ng\/exam\/regrade$/, async ({ headers, body }) => {
    const u = await login(headers);
    if (!u) return out(401, { error: "login" });
    const id = String((body && body.attemptId) || "");
    if (!UUID.test(id)) return out(400, { error: "bad_input" });
    if (!ready()) return out(503, { error: "grader_unavailable" });
    if (await limited("exr:" + u, 20, 3600000)) return out(429, { error: "rate_limited" });
    try {
      const { rows: [a] } = await db.query("update ng_exam_attempt set status = 'grading' where id = $1 and user_id = $2 and status = 'pending_grade' returning lang, level, seed, started_at, answers", [id, u]);
      if (!a) return out(409, { error: "not_pending" });
      const saved = a.answers || {};
      try { return await finish(u, id, a, saved.ans || {}, saved.meta || {}); }
      catch (e) { await db.query("update ng_exam_attempt set status = 'pending_grade' where id = $1", [id]); throw e; }
    } catch (e) { return migr(e); }
  });

  /* mỗi người một chứng chỉ còn hiệu lực cho mỗi ngôn ngữ+cấp: đã có thì trả lại mã cũ. Trẻ em (kid) không lưu tên. */
  async function issue(u, a, scores, body) {
    const { rows: [old] } = await db.query("select code from ng_cert where user_id = $1 and lang = $2 and level = $3 and not revoked limit 1", [u, a.lang, a.level]);
    if (old) return { code: old.code, again: true };
    const kid = !!(body && body.kid === true), name = kid ? "" : core.cleanName(body && body.name), show = !kid && !!name && !!(body && body.showName === true);
    for (let i = 0; i < 5; i++) {
      const code = core.certCode(a.lang, a.level);
      try {
        await db.query("insert into ng_cert(code, user_id, display_name, show_name, kid, lang, level, scores) values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb)", [code, u, name || null, show, kid, a.lang, a.level, JSON.stringify(scores)]);
        return { code, again: false };
      } catch (e) { if (e && e.code !== "23505") throw e; }
    }
    throw new Error("cert_code_collision");
  }

  route("GET", /^\/api\/ng\/cert\/([A-Za-z0-9-]{6,32})$/, async ({ ip, m }) => {
    if (await limited("cc:" + ipHash(ip), 120, 60000)) return out(429, { error: "rate_limited" });
    const code = String(m[1]).toUpperCase();
    if (!core.CODE_RE.test(code)) return out(404, { valid: false });
    try {
      const { rows: [r] } = await db.query("select display_name, show_name, kid, lang, level, scores, issued_at, revoked from ng_cert where code = $1", [code]);
      if (!r || r.revoked) return out(404, { valid: false });
      return out(200, { valid: true, code, name: core.publicName(r), lang: r.lang, level: r.level, scores: r.scores, issued_at: new Date(r.issued_at).toISOString() });
    } catch (e) { return migr(e); }
  });
  return { parseProgress, toProgress };
};
module.exports.pure = { parseProgress, toProgress };
