/* Chữ của trang Luyện đọc (tự chứa, VI/EN). t(key, vars). Tên chủ đề: topicName(slug, ui) (thêm các chủ đề của bài đọc, còn lại dùng bảng của Luyện nghe). */
import { topicName as listenTopic } from "../listen/l-i18n.js";
const VI = {
  level: "Cấp độ", topic: "Chủ đề", allTopics: "Tất cả chủ đề", done: "Đã đọc {n}/{m}", avg: "điểm TB {n}", pts: "{n} điểm", words: "{n} từ", doneMark: "Đã làm",
  none: "Cấp này đang được soạn thêm bài. Bạn thử cấp khác nhé.", loadErr: "Không tải được bài đọc. Kiểm tra mạng rồi thử lại.", retry: "Thử lại", noneTopic: "Chủ đề này chưa có bài ở cấp này.",
  back: "Tất cả bài đọc", tapHint: "Chạm vào từ để xem nghĩa. Từ tô nền là từ khó của bài; gạch chân là từ đã lưu.", textLabel: "Bài đọc. Dùng phím mũi tên trái phải để chọn từ, Enter để xem nghĩa.",
  timeOn: "Đo tốc độ", timeOff: "Tắt đo", timeAria: "Đo tốc độ đọc (từ mỗi phút). Đang {s}", on: "bật", off: "tắt", startQuiz: "Làm bài", wpmNow: "Tốc độ {n} từ/phút",
  wordT: "Nghĩa của từ", hear: "Nghe từ", save: "Lưu vào sổ từ", saved: "Đã lưu vào sổ từ", noMean: "Chưa có nghĩa tiếng Việt cho từ này.", loading: "Đang tra từ…", example: "Ví dụ",
  q: "Câu hỏi {n}/{m}", right: "Đúng", wrong: "Sai", answerIs: "Đáp án: {a}", next: "Câu tiếp", seeResult: "Xem kết quả", peek: "Xem bài", unpeek: "Ẩn bài", T: "Đúng", F: "Sai",
  result: "Kết quả", score: "{n}/{m} câu đúng", great: "Rất tốt! Bạn hiểu bài rất chắc.", good: "Khá tốt. Đọc lại đoạn liên quan để chắc hơn.", tryMore: "Chưa chắc lắm. Đọc lại bài rồi thử lại nhé.",
  yourAnswers: "Câu trả lời và giải thích", again: "Làm lại", reread: "Đọc lại", toList: "Về danh sách", nextRead: "Đọc bài kế", legend: "✓ đúng · ✗ sai",
};
const EN = {
  ...VI, level: "Level", topic: "Topic", allTopics: "All topics", done: "{n}/{m} read", avg: "avg {n}", pts: "{n} pts", words: "{n} words", doneMark: "Done",
  none: "More lessons for this level are coming. Try another level.", loadErr: "Could not load the passages. Check your connection and try again.", retry: "Try again", noneTopic: "No passage for this topic at this level.",
  back: "All reading lessons", tapHint: "Tap a word to see its meaning. Shaded words are the hard words of this text; underlined words are saved.", textLabel: "Reading text. Use the left and right arrow keys to pick a word, Enter to see its meaning.",
  timeOn: "Timer", timeOff: "Stop timer", timeAria: "Reading speed timer (words per minute). Now {s}", on: "on", off: "off", startQuiz: "Start quiz", wpmNow: "Speed {n} words/min",
  wordT: "Word meaning", hear: "Listen", save: "Save to word book", saved: "Saved to word book", noMean: "No Vietnamese meaning for this word yet.", loading: "Looking up…", example: "Example",
  q: "Question {n}/{m}", right: "Correct", wrong: "Wrong", answerIs: "Answer: {a}", next: "Next", seeResult: "See result", peek: "Show text", unpeek: "Hide text", T: "True", F: "False",
  result: "Result", score: "{n}/{m} correct", great: "Great! You understood the text very well.", good: "Good. Reread the related part to be sure.", tryMore: "Not sure yet. Reread the text and try again.",
  yourAnswers: "Your answers and explanations", again: "Try again", reread: "Reread", toList: "Back to list", nextRead: "Next passage", legend: "✓ right · ✗ wrong",
};
const TOPIC = {
  people: ["Con người", "People"], animals: ["Động vật", "Animals"], "free time": ["Thời gian rảnh", "Free time"], culture: ["Văn hoá", "Culture"], education: ["Giáo dục", "Education"],
  environment: ["Môi trường", "Environment"], science: ["Khoa học", "Science"], history: ["Lịch sử", "History"], relationships: ["Các mối quan hệ", "Relationships"], volunteering: ["Tình nguyện", "Volunteering"],
  psychology: ["Tâm lý học", "Psychology"], economy: ["Kinh tế", "Economy"], "short story": ["Truyện ngắn", "Short story"], "urban life": ["Đời sống đô thị", "Urban life"], language: ["Ngôn ngữ", "Language"],
  literature: ["Văn học", "Literature"],
};
export function tr(ui) {
  const D = ui === "en" ? EN : VI;
  return (k, v) => String(D[k] == null ? k : D[k]).replace(/\{(\w+)\}/g, (m, n) => (v && v[n] != null ? v[n] : m));
}
export const topicName = (slug, ui) => (TOPIC[slug] ? TOPIC[slug][ui === "en" ? 1 : 0] : listenTopic(slug, ui));
