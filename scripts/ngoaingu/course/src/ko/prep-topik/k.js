/* Hàm dựng cho khoá luyện thi TOPIK (đề tự soạn): dùng lại bộ hàm KO A1, đổi mã cấp thành "topik"; thêm rubric.
   Quy ước KO giữ nguyên: t = Hangul, ipa = phiên âm La-tinh chuẩn (Revised Romanization), order ghép bằng " ", fill luôn có choices.
   Rubric bài viết diễn đạt lại ba nhóm tiêu chí công khai của phần Viết TOPIK II (không chép nguyên văn). */
const K = require("../a1/k");
const H = require("../../en/a1/h");
const rub = (a, b, c) => [a, b, c].map((x) => ({ k: x[0], vi: x[1], en: x[2] }));
const R_WRITE = rub(
  ["task", "Nội dung và thực hiện đề: trả lời đủ các ý đề yêu cầu, đúng chủ đề", "Content and task: covers every point the prompt asks for, on topic"],
  ["structure", "Cấu trúc bài viết: mở đầu, triển khai, kết luận rõ; dùng từ nối hợp lý", "Structure: clear opening, development and conclusion with sensible connectors"],
  ["language", "Sử dụng ngôn ngữ: từ vựng, ngữ pháp, văn phong (한다체) chính xác và đa dạng", "Language use: accurate, varied vocabulary, grammar and register (한다체)"]);
const R_ASK = (g) => K.R(["Dùng các cụm cần luyện", "Uses the target phrases"], g);
module.exports = { ...K, unit: (u, d) => H.unit(u, d, "topik", "ko"), R_WRITE, R_ASK };
