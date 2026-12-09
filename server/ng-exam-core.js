"use strict";
/* LÕI THUẦN của bài thi cuối cấp Ngoại Ngữ (không DB, không mạng): lấy mẫu đề theo seed, bỏ đáp án, chấm tự động, quy tắc đạt, giới hạn lượt thi, mã chứng chỉ.
   Dùng bởi server/ng-course.js; thử bằng scripts/ngoaingu/test-ng-exam.js. Đề nằm ở server/ng-exam/<lang>-<level>.js (hoặc env NG_EXAM_BANK_JSON). */
const crypto = require("crypto");

const EXAMS = {
  "en-a1": () => require("./ng-exam/en-a1"),
  "en-a2": () => require("./ng-exam/en-a2"),
  "en-b1": () => require("./ng-exam/en-b1"),
  "en-b2": () => require("./ng-exam/en-b2"),
  "en-c1": () => require("./ng-exam/en-c1"),
  "en-c2": () => require("./ng-exam/en-c2"),
  "ja-a1": () => require("./ng-exam/ja-a1"),
  "ko-a1": () => require("./ng-exam/ko-a1"),
  "ja-a2": () => require("./ng-exam/ja-a2"),
  "ko-a2": () => require("./ng-exam/ko-a2"),
  "ja-b1": () => require("./ng-exam/ja-b1"),
  "ko-b1": () => require("./ng-exam/ko-b1"),
  "ja-b2": () => require("./ng-exam/ja-b2"),
  "ko-b2": () => require("./ng-exam/ko-b2"),
  "ja-c1": () => require("./ng-exam/ja-c1"),
  "ko-c1": () => require("./ng-exam/ko-c1"),
  "ja-c2": () => require("./ng-exam/ja-c2"),
  "ko-c2": () => require("./ng-exam/ko-c2"),
};
/* Có env NG_EXAM_BANK_JSON (chuỗi JSON {"en-a1": {lang, level, minutes, take, bank:{listening,reading}, writing, speaking}}) thì dùng nó thay tệp trong repo. */
function envBank(key) {
  const raw = process.env.NG_EXAM_BANK_JSON;
  if (!raw) return null;
  try { const j = JSON.parse(raw); return j && j[key] && j[key].bank ? j[key] : null; } catch (e) { return null; }
}
const SKILLS = ["listening", "reading", "writing", "speaking"];
const PASS_TOTAL = 70, PASS_SKILL = 50, MAX_TRIES = 3, WINDOW_MS = 7 * 86400000, EXAM_MS = 45 * 60000;
const CODE_ALPHA = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";   // bỏ 0/O/1/I/L cho dễ đọc

const examOf = (lang, level) => { const k = String(lang).toLowerCase() + "-" + String(level).toLowerCase(), f = EXAMS[k]; return envBank(k) || (f ? f() : null); };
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
  const item = (x) => { const o = { id: x.id, q: x.q, choices: x.choices }; if (x.tts) { o.audio = x.tts; o.hide = true; } if (x.text) o.text = x.text; return o; };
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

/* Thời gian làm bài theo đề (minutes trong ngân hàng đề), mặc định 45 phút. */
const examMs = (exam) => ((exam && +exam.minutes) || 45) * 60000;
module.exports = { examMs, EXAMS, SKILLS, PASS_TOTAL, PASS_SKILL, MAX_TRIES, WINDOW_MS, EXAM_MS, examOf, levelNeedsPlan, rng, sample, paper, strip, gradeAuto, total, passes, canStart, certCode, CODE_RE, cleanName, publicName, clamp };
