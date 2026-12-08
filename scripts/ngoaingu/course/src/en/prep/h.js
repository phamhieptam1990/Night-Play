/* Dùng chung cho các khoá luyện thi EN: tái xuất hàm dựng của A1 + lời tuyên bố + bộ rubric chuẩn.
   Bài AI chỉ có 3 tiêu chí máy chấm được (phrases/sentences/fluency); nhãn viết theo tiêu chí công khai của kỳ thi (diễn đạt lại, không chép). */
const h = require("../a1/h");
const L = h.L;
const NOTE = {
  vi: "Đề tự soạn theo dạng bài, không phải đề thi thật; không liên kết với tổ chức thi.",
  en: "Self-written practice in the style of the exam: not real exam papers, and not affiliated with the organisation that runs the exam.",
};
const rub = (a, b, c) => [a, b, c].map((x) => ({ k: x[0], vi: x[1], en: x[2] }));
const AI_SPEAK = rub(
  ["phrases", "Dùng các cụm từ cần học (vốn từ)", "Uses the target phrases (vocabulary)"],
  ["sentences", "Câu đủ ý, đúng ngữ pháp, có đa dạng cấu trúc", "Complete, accurate sentences with some variety"],
  ["fluency", "Nói trôi chảy, mạch lạc, phát âm rõ", "Fluent, coherent, clear pronunciation"]);
const AI_WORK = rub(
  ["phrases", "Dùng các mẫu câu cần học", "Uses the target phrases"],
  ["sentences", "Câu đầy đủ, lịch sự, đúng ngữ pháp", "Complete, polite, accurate sentences"],
  ["fluency", "Nói rõ ràng, trả lời đúng ý người hỏi", "Clear speech that answers the question asked"]);
const TASK_SPEAK = rub(
  ["fluency", "Trôi chảy và mạch lạc: nói liền ý, ít ngập ngừng", "Fluency and coherence: connected ideas, few long pauses"],
  ["vocab", "Vốn từ: dùng cụm từ phù hợp, ít lặp từ", "Vocabulary: suitable phrases, little repetition"],
  ["grammar", "Ngữ pháp: câu đa dạng, ít lỗi gây khó hiểu", "Grammar: varied sentences, few errors that block meaning"]);
const TASK_WRITE = rub(
  ["task", "Đáp ứng đề: trả lời đủ các phần được hỏi", "Task response: answers every part of the question"],
  ["coherence", "Bố cục và liên kết: đoạn rõ ràng, từ nối hợp lý", "Organisation: clear paragraphs and sensible linking"],
  ["language", "Từ vựng và ngữ pháp: chính xác, đa dạng", "Vocabulary and grammar: accurate and varied"]);
module.exports = { ...h, L, NOTE, AI_SPEAK, AI_WORK, TASK_SPEAK, TASK_WRITE };
