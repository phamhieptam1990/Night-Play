/* Chế độ bài học của giáo viên AI (hoc-cung-ai/?lesson=<id>): nạp bài từ dữ liệu khoá học, nhận diện cụm đã dùng, bọc api gửi kèm {goal, mustUse}.
   Hợp đồng dữ liệu: docs/STATE-NGOAINGU-TRUNG-TAM.md (bài type "ai": goal, mustUse, opener, persona, sit, rubric). */
import { isCJK, saidCJK } from "./rp-norm.js";
const ID = /^([a-z]{2})-([a-z]\d|[a-z]{3,12})-u(\d+)-l(\d+)$/;   // cấp (a1) hoặc khoá luyện thi (ielts)
/* so khớp không phân biệt hoa/thường, bỏ dấu câu và dấu nháy: "What's your name?" ~ "whats your name" (theo ranh giới từ, "at" không khớp "that") */
export const norm = (s) => " " + String(s || "").toLowerCase().replace(/[‘’`']/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim() + " ";
export const said = (text, phrase) => (isCJK(phrase) ? saidCJK(text, phrase) : norm(text).includes(norm(phrase)));
/* mức bài gửi cho máy chủ (danh sách trắng ở server/roleplay-lesson.js): A1–B2, IELTS/TOEIC, JLPT N5/N4/N3 theo chương (3 chương mỗi cấp), TOPIK I/II (chương 1–3 là I) */
export function levelCode(lang, key, n) {
  if (/^[a-z]\d$/.test(key)) return key.toUpperCase();
  if (key === "jlpt") return n <= 3 ? "N5" : n <= 6 ? "N4" : n <= 9 ? "N3" : "N4";
  if (key === "topik") return n <= 3 ? "TOPIK1" : "TOPIK2";
  return key === "ielts" ? "IELTS" : key === "toeic" ? "TOEIC" : "A1";
}
/* id → { lesson, unitId, lang, level }; null nếu id lạ / chưa có khoá / không phải bài "ai" */
export async function load(id) {
  const m = ID.exec(id || "");
  if (!m) return null;
  try {
    const lang = m[1], level = m[2].toUpperCase();
    const idx = await fetch("/ngoaingu/data/course/index.json").then((r) => r.json());
    const L = idx.langs && idx.langs[lang],
      lv = L && (m[2].length === 2 ? L.levels[level] : L.prep && L.prep[m[2]]);
    if (!lv || !lv.file) return null;
    const course = await fetch(lv.file).then((r) => r.json());
    const unitId = id.replace(/-l\d+$/, ""),
      unit = (course.units || []).find((u) => u.id === unitId),
      lesson = unit && unit.lessons.find((l) => l.id === id);
    return lesson && lesson.type === "ai" && lesson.mustUse && lesson.mustUse.length && lesson.opener ? { lesson, unitId, lang, level, lv: levelCode(lang, m[2], +m[3]) } : null;
  } catch (e) {
    return null;
  }
}
/* trạng thái một lần học: cụm đã dùng + lời người học */
export function track(lesson) {
  const used = new Set(),
    lines = [];
  return {
    used,
    lines,
    total: lesson.mustUse.length,
    /* trả về các cụm MỚI được tích ở lượt này */
    add(text) {
      lines.push(String(text || ""));
      return lesson.mustUse.filter((p) => !used.has(p) && said(text, p) && (used.add(p), true));
    },
  };
}
/* bọc api: lượt mở đầu = câu opener của bài (không tốn AI); mỗi lượt thường gửi thêm lesson:{goal, mustUse} và báo lời người học cho onSay.
   Cố ý KHÔNG đi qua đường nhanh/ý định/kho tri thức (withFast…): các đường đó trả lời thay AI, không biết mục tiêu bài. */
export function wrapApi(base, lesson, goalText, onSay, lv) {
  const body = (b) => ({ ...b, lesson: { goal: goalText, mustUse: lesson.mustUse.slice(0, 6), level: lv || "A1" } });
  return {
    ...base,
    local: base.local,
    postStream(path, b, onDelta, onMood) {
      if (path === "turn" && !(b.history && b.history.length) && !b.userText) return Promise.resolve({ reply: lesson.opener.t, done: false });
      if (path === "turn" && b.userText) onSay(b.userText);
      return base.postStream(path, path === "turn" ? body(b) : b, onDelta, onMood);
    },
    post: (path, b) => (path === "turn" && b.userText ? (onSay(b.userText), base.post(path, body(b))) : path === "turn" ? base.post(path, body(b)) : base.post(path, b)),
  };
}
/* chế độ cơ bản (AI không dùng được): giữ api của kịch bản, chỉ báo lời người học để tích chip */
export const tracked = (base, onSay) => ({
  ...base,
  postStream: (p, b, ...r) => (p === "turn" && b.userText && onSay(b.userText), base.postStream(p, b, ...r)),
});
