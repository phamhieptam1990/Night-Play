/* Chữ của trang Luyện nghe (tự chứa, VI/EN). t(key, vars). Tên chủ đề: topicName(slug, ui). */
const VI = {
  level: "Cấp độ", topic: "Chủ đề", allTopics: "Tất cả chủ đề", done: "Đã làm {n}/{m}", avg: "điểm TB {n}", pts: "{n} điểm", mins: "khoảng {n} phút", secs: "khoảng {n} giây",
  none: "Cấp này đang được soạn thêm bài. Bạn thử cấp khác nhé.", loadErr: "Không tải được bài nghe. Kiểm tra mạng rồi thử lại.", retry: "Thử lại", noneTopic: "Chủ đề này chưa có bài ở cấp này.",
  doneMark: "Đã làm", notDone: "Chưa làm", back: "Tất cả bài nghe", listen: "Luyện nghe",
  play: "Nghe cả bài", pause: "Dừng", speed: "Tốc độ", slow: "Chậm", normal: "Vừa", fast: "Nhanh", line: "Câu {n}/{m}", prevLine: "Câu trước", nextLine: "Câu sau", replayLine: "Nghe lại câu này",
  showText: "Hiện lời thoại", hideText: "Ẩn lời thoại", textHidden: "Lời thoại đang ẩn: hãy nghe trước, đoán nghĩa, rồi mới xem.", startQuiz: "Làm bài", dictate: "Chép chính tả",
    playing: "Đang đọc…",
  noVoice: "Máy này chưa có giọng đọc tiếng Anh. Bạn vẫn đọc được lời thoại bên dưới và làm bài; thử mở bằng Chrome hoặc Safari để có giọng.",
    voiceFail: "Không phát được tiếng. Kiểm tra âm lượng, chế độ im lặng, hoặc mở bằng Chrome/Safari.",
  q: "Câu hỏi {n}/{m}", hear: "Nghe lại", right: "Đúng", wrong: "Sai", answerIs: "Đáp án: {a}", next: "Câu tiếp", seeResult: "Xem kết quả", blank: "chỗ trống",
  result: "Kết quả", score: "{n}/{m} câu đúng", great: "Rất tốt! Tai bạn đang quen dần.", good: "Khá tốt. Nghe lại và xem lời thoại để chắc hơn.",
    tryMore: "Chưa chắc lắm. Xem lời thoại rồi nghe lại nhé.",
  transcript: "Lời thoại", relatedTo: "Liên quan câu hỏi {n}", yourAnswers: "Câu trả lời của bạn", again: "Làm lại", toList: "Về danh sách", nextLesson: "Bài tiếp", yours: "Bạn chọn: {a}",
  dictT: "Chép chính tả", dictLine: "Câu {n}/{m}", dictPh: "Gõ lại câu bạn vừa nghe…", check: "Kiểm tra", hint: "Gợi ý", hint1: "Gợi ý: {h}", hintAns: "Xem đáp án", dictNext: "Câu tiếp",
    dictFinish: "Xong",
  dictOk: "Chính xác", dictPart: "Gần đúng: {n}% từ", dictBad: "Chưa đúng: {n}% từ", missing: "từ thiếu hoặc sai", extra: "từ thừa", yourText: "Bạn gõ", model: "Đáp án",
    dictDone: "Chép xong", dictAcc: "Đúng {n}% số từ",
  legend: "✓ đúng · ✗ thiếu/sai", saved: "Đã lưu điểm", close: "Đóng",
};
const EN = {
  ...VI, level: "Level", topic: "Topic", allTopics: "All topics", done: "{n}/{m} done", avg: "avg {n}", pts: "{n} pts", mins: "about {n} min", secs: "about {n} sec",
  none: "More lessons for this level are coming. Try another level.", loadErr: "Could not load the lessons. Check your connection and try again.", retry: "Try again",
    noneTopic: "No lesson for this topic at this level.",
  doneMark: "Done", notDone: "Not done", back: "All listening lessons", listen: "Listening",
  play: "Play all", pause: "Stop", speed: "Speed", slow: "Slow", normal: "Normal", fast: "Fast", line: "Line {n}/{m}", prevLine: "Previous line", nextLine: "Next line",
    replayLine: "Replay this line",
  showText: "Show transcript", hideText: "Hide transcript", textHidden: "The transcript is hidden: listen first, guess, then check.", startQuiz: "Start quiz", dictate: "Dictation",
    playing: "Playing…",
  noVoice: "This device has no English voice. You can still read the transcript below and take the quiz; try Chrome or Safari for a voice.",
    voiceFail: "Could not play audio. Check the volume, silent mode, or open in Chrome/Safari.",
  q: "Question {n}/{m}", hear: "Listen again", right: "Correct", wrong: "Wrong", answerIs: "Answer: {a}", next: "Next", seeResult: "See result", blank: "blank",
  result: "Result", score: "{n}/{m} correct", great: "Great! Your ear is getting used to it.", good: "Good. Listen again and read the transcript to be sure.",
    tryMore: "Not sure yet. Read the transcript, then listen again.",
  transcript: "Transcript", relatedTo: "Related to question {n}", yourAnswers: "Your answers", again: "Try again", toList: "Back to list", nextLesson: "Next lesson", yours: "You chose: {a}",
  dictT: "Dictation", dictLine: "Line {n}/{m}", dictPh: "Type what you just heard…", check: "Check", hint: "Hint", hint1: "Hint: {h}", hintAns: "Show answer", dictNext: "Next line",
    dictFinish: "Finish",
  dictOk: "Perfect", dictPart: "Close: {n}% words", dictBad: "Not yet: {n}% words", missing: "missing or wrong words", extra: "extra words", yourText: "You typed", model: "Answer",
    dictDone: "Dictation done", dictAcc: "{n}% of words right",
  legend: "✓ right · ✗ missing/wrong", saved: "Score saved", close: "Close",
};
const TOPIC = {
  family: ["Gia đình", "Family"], shopping: ["Mua sắm", "Shopping"], travel: ["Du lịch", "Travel"], transport: ["Đi lại", "Transport"], food: ["Ăn uống", "Food"], health: ["Sức khoẻ", "Health"],
  work: ["Công việc", "Work"], study: ["Học tập", "Study"], school: ["Trường học", "School"], technology: ["Công nghệ", "Technology"], weather: ["Thời tiết", "Weather"], home: ["Nhà cửa", "Home"],
  hobbies: ["Sở thích", "Hobbies"], daily: ["Đời sống", "Daily life"], "daily-life": ["Đời sống", "Daily life"],
  accommodation: ["Chỗ ở", "Accommodation"], animals: ["Động vật", "Animals"], business: ["Kinh doanh", "Business"], culture: ["Văn hoá", "Culture"], economy: ["Kinh tế", "Economy"],
  education: ["Giáo dục", "Education"], environment: ["Môi trường", "Environment"], "free-time": ["Thời gian rảnh", "Free time"], history: ["Lịch sử", "History"], housing: ["Nhà ở", "Housing"],
  language: ["Ngôn ngữ", "Language"], literature: ["Văn học", "Literature"], media: ["Truyền thông", "Media"], neighbours: ["Hàng xóm", "Neighbours"], people: ["Con người", "People"],
  psychology: ["Tâm lý học", "Psychology"], relationships: ["Các mối quan hệ", "Relationships"], science: ["Khoa học", "Science"], services: ["Dịch vụ", "Services"],
  "short-story": ["Truyện ngắn", "Short story"], social: ["Xã hội", "Social"], society: ["Xã hội", "Society"], "urban-life": ["Đời sống đô thị", "Urban life"], volunteering: ["Tình nguyện", "Volunteering"], friends: ["Bạn bè", "Friends"], city: ["Thành phố", "City"], hotel: ["Khách sạn", "Hotel"], sport: ["Thể thao", "Sport"],
};
export function tr(ui) {
  const D = ui === "en" ? EN : VI;
  return (k, v) => String(D[k] == null ? k : D[k]).replace(/\{(\w+)\}/g, (m, n) => (v && v[n] != null ? v[n] : m));
}
export function topicName(slug, ui) {
  const x = TOPIC[slug] || TOPIC[String(slug || "").toLowerCase().replace(/[\s_]+/g, "-")];
  if (x) return x[ui === "en" ? 1 : 0];
  const s = String(slug || "").replace(/[-_]/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
