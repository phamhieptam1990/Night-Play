"use strict";
/* LÕI THUẦN của bài thi cuối cấp Ngoại Ngữ (không DB, không mạng): lấy mẫu đề theo seed, bỏ đáp án, chấm tự động, quy tắc đạt, giới hạn lượt thi, mã chứng chỉ.
   Dùng bởi server/ng-course.js; thử bằng scripts/ngoaingu/test-ng-exam.js. Đề nằm ở server/data/ng-exam/<lang>-<level>.js. */
const crypto = require("crypto");

const EXAMS = { "en-a1": () => require("./data/ng-exam/en-a1") };
const SKILLS = ["listening", "reading", "writing", "speaking"];
const PASS_TOTAL = 70, PASS_SKILL = 50, MAX_TRIES = 3, WINDOW_MS = 7 * 86400000, EXAM_MS = 45 * 60000;
const CODE_ALPHA = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";   // bỏ 0/O/1/I/L cho dễ đọc

const examOf = (lang, level) => { const f = EXAMS[String(lang).toLowerCase() + "-" + String(level).toLowerCase()]; return f ? f() : null; };
const levelNeedsPlan = (level) => String(level).toUpperCase() !== "A1";   // A1 miễn phí; A2+ cần gói AI

/* PRNG xác định (mulberry32) từ chuỗi seed */
function rng(seed) {
  let a = crypto.createHash("sha256").update(String(seed)).digest().readUInt32LE(0);
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function sample(list, n, rand) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, Math.min(n, a.length));
}
/* Bộ đề đầy đủ (CÓ đáp án) của một seed: cùng seed → cùng đề */
function paper(exam, seed) {
  const r = rng(seed), t = exam.take;
  return {
    listening: sample(exam.bank.listening, t.listening, r), reading: sample(exam.bank.reading, t.reading, r),
    writing: sample(exam.writing, t.writing, r), speaking: sample(exam.speaking, t.speaking, r),
  };
}
/* Bản gửi cho trình duyệt: KHÔNG có a, kw, min */
function strip(p) {
  const item = (x) => { const o = { id: x.id, q: x.q, choices: x.choices }; if (x.tts) o.tts = x.tts; if (x.text) o.text = x.text; return o; };
  return { listening: p.listening.map(item), reading: p.reading.map(item), writing: p.writing.map((x) => ({ id: x.id, prompt: x.prompt })), speaking: p.speaking.map((x) => ({ id: x.id, prompt: x.prompt })) };
}
/* answers: {id: chỉ số đáp án}; thiếu/sai kiểu = sai. Trả {pct 0..100, right, n} */
function gradeAuto(items, answers) {
  const ans = answers && typeof answers === "object" ? answers : {};
  let right = 0;
  for (const x of items) if (Number.isInteger(ans[x.id]) && ans[x.id] === x.a) right++;
  return { right, n: items.length, pct: items.length ? Math.round((right / items.length) * 100) : 0 };
}
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(+v) ? +v : lo));
const total = (s) => Math.round((SKILLS.reduce((a, k) => a + clamp(s[k], 0, 100), 0) / SKILLS.length) * 10) / 10;
const passes = (s, tot) => tot >= PASS_TOTAL && SKILLS.every((k) => clamp(s[k], 0, 100) >= PASS_SKILL);

/* Giới hạn lượt thi: rows = [{started_at}] của người đó, cùng ngôn ngữ+cấp. Tối đa 3 lượt / 7 ngày (tính từ lúc bắt đầu). */
function canStart(rows, now = Date.now()) {
  const recent = rows.map((r) => +new Date(r.started_at)).filter((t) => now - t < WINDOW_MS).sort((a, b) => a - b);
  if (recent.length < MAX_TRIES) return { ok: true, left: MAX_TRIES - recent.length };
  return { ok: false, left: 0, retryAt: recent[recent.length - MAX_TRIES] + WINDOW_MS };
}
const certCode = (lang, level, randInt = (n) => crypto.randomInt(0, n)) => {
  let s = "";
  for (let i = 0; i < 6; i++) s += CODE_ALPHA[randInt(CODE_ALPHA.length)];
  return `NG-${String(lang).toUpperCase()}-${String(level).toUpperCase()}-${s}`;
};
const CODE_RE = /^NG-[A-Z]{2}-[A-Z][0-9]-[2-9A-HJKMNP-Z]{6}$/;
const cleanName = (s) => String(s || "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 40);
/* Tên chỉ công khai khi người học chọn hiện VÀ không phải trẻ em (<13) */
const publicName = (row) => (row.show_name && !row.kid && row.display_name ? row.display_name : null);

/* Chấm dự phòng khi LLM không dùng được: đếm từ, số câu, từ gợi ý, dấu câu. Trần 75 để không cho điểm tuyệt đối khi chưa có người/AI đọc. */
function heuristic(text, p) {
  const t = String(text || "").trim(), words = t.toLowerCase().match(/[a-z']+/g) || [];
  if (words.length < 3) return 0;
  const len = Math.min(1, words.length / p.min), sent = Math.min(1, (t.match(/[.!?]/g) || []).length / 3);
  const kw = Math.min(1, words.filter((w) => p.kw.includes(w)).length / 3), cap = /^[A-Z]/.test(t) ? 1 : 0.5;
  return Math.round(75 * (0.4 * len + 0.2 * sent + 0.3 * kw + 0.1 * cap));
}
module.exports = { EXAMS, SKILLS, PASS_TOTAL, PASS_SKILL, MAX_TRIES, WINDOW_MS, EXAM_MS, examOf, levelNeedsPlan, rng, sample, paper, strip, gradeAuto, total, passes, canStart, certCode, CODE_RE, cleanName, publicName, heuristic, clamp };
