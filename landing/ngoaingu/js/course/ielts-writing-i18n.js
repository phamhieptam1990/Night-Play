/* Chữ của công cụ Chấm bài viết IELTS (tự chứa, theo ui "vi"|"en"; không đụng bộ i18n chung). */
const VI = {
  title: "Chấm bài viết IELTS bằng AI", back: "Quay lại", backList: "Chọn đề khác", intro: "Viết bài, nhận band điểm 4 tiêu chí, lỗi cụ thể và bài mẫu. Đề tự soạn theo dạng bài thi.",
  note: "Đây là ước lượng của AI để luyện tập, không phải điểm thi chính thức và không liên kết với tổ chức thi IELTS.",
  task1: "Task 1 (biểu đồ)", task2: "Task 2 (bài luận)", tasks: "Chọn dạng bài", pickPrompt: "Chọn đề", hist: "Bài đã chấm", histNone: "Chưa có bài nào. Bài chấm xong sẽ lưu trên máy này.", histClear: "Xoá lịch sử",
  words: "{n} từ", wordsMin: "{n} / {m} từ", enough: "đủ độ dài", short: "còn thiếu {n} từ", minutes: "{m} phút", timerOn: "Bật đồng hồ {m} phút", timerOff: "Tắt đồng hồ", timeUp: "Hết giờ. Bạn vẫn có thể viết tiếp, nhưng khi thi thật sẽ phải nộp.",
  write: "Bài viết của bạn", ph: "Viết bài bằng tiếng Anh tại đây…", grade: "Chấm bài", grading: "Đang chấm… (khoảng 20–40 giây)", chart: "Biểu đồ của đề", yourTask: "Đề bài",
  underWarn: "Bài ngắn hơn {m} từ: giám khảo sẽ trừ điểm, và AI không cho tiêu chí đầu quá 5.5.", tooShort: "Cần ít nhất 40 từ để chấm. Bạn đã viết {n} từ.", tooLong: "Bài dài quá 600 từ, hãy rút gọn lại.",
  needLogin: "Cần đăng nhập (miễn phí) để dùng AI chấm bài.", login: "Đăng nhập", rate: "Bạn chấm nhiều quá. Vui lòng thử lại sau ít phút.", net: "Không kết nối được. Bài của bạn vẫn còn đây, hãy thử lại.", err: "Có lỗi khi chấm. Bài của bạn vẫn còn đây, hãy thử lại.",
  pending: "AI chưa chấm được lúc này (hết lượt hoặc đang bận). Bài của bạn được giữ trên máy, bấm Chấm lại sau ít phút. Chúng tôi không chấm giả.", retry: "Chấm lại", prep: "Luyện thi IELTS",
  overall: "Band tổng", of9: "trên 9", crit: "Bốn tiêu chí", ta1: "Task Achievement", ta2: "Task Response", cc: "Coherence & Cohesion", lr: "Lexical Resource", gra: "Grammar Range & Accuracy",
  errors: "Lỗi cần sửa", orig: "Bạn viết", fix: "Nên viết", why: "Vì sao", tips: "Cách nâng band", model: "Đoạn viết lại mẫu (khoảng band 8)", yourEssay: "Bài của bạn", showEssay: "Xem lại bài của bạn", again: "Viết lại bài này", other: "Chọn đề khác",
  types: { opinion: "Ý kiến", discussion: "Hai quan điểm", advantage: "Lợi và hại", problem: "Vấn đề và giải pháp", twopart: "Hai câu hỏi", line: "Đường", bar: "Cột", pie: "Tròn", table: "Bảng", process: "Quy trình", map: "Bản đồ" },
  quota: "Còn {n}/{m} lượt chấm trong giờ này", quotaNone: "Đã hết {m} lượt chấm trong giờ này. Lượt mới sau khoảng {t} phút.", quotaLow: "Chỉ còn {n}/{m} lượt chấm trong giờ này",
  kid: "Mục này dành cho người lớn.",
  lessonBtn: "Chấm bài viết bằng AI (băng điểm IELTS)", lessonHint: "Viết bài đầy đủ rồi nhận band, lỗi cụ thể và bài mẫu ở công cụ chấm IELTS ({t}).",
};
const EN = {
  ...VI, title: "AI IELTS Writing marker", back: "Back", backList: "Choose another prompt", intro: "Write an essay and get four band scores, specific mistakes and a model paragraph. Self-written prompts in the style of the exam.",
  note: "This is an AI estimate for practice only: not an official score, and not affiliated with the organisation that runs IELTS.",
  task1: "Task 1 (chart)", task2: "Task 2 (essay)", tasks: "Choose a task", pickPrompt: "Choose a prompt", hist: "Marked essays", histNone: "Nothing yet. Marked essays are saved on this device.", histClear: "Clear history",
  words: "{n} words", wordsMin: "{n} / {m} words", enough: "length reached", short: "{n} words short", minutes: "{m} min", timerOn: "Start {m}-minute timer", timerOff: "Stop timer", timeUp: "Time is up. You can keep writing, but in the real test you would have to stop.",
  write: "Your answer", ph: "Write your answer here…", grade: "Mark my essay", grading: "Marking… (about 20-40 seconds)", chart: "Chart for this task", yourTask: "Task",
  underWarn: "Under {m} words: examiners penalise this, and the AI will not give the first criterion more than 5.5.", tooShort: "At least 40 words are needed. You wrote {n}.", tooLong: "Over 600 words: please shorten it.",
  needLogin: "A free account is needed to use AI marking.", login: "Log in", rate: "Too many requests. Please try again in a few minutes.", net: "No connection. Your essay is still here, try again.", err: "Marking failed. Your essay is still here, try again.",
  pending: "The AI cannot mark right now (limit reached or busy). Your essay is kept on this device: press Mark again in a few minutes. We never give a fake mark.", retry: "Mark again", prep: "IELTS practice",
  overall: "Overall band", of9: "out of 9", crit: "The four criteria", errors: "Mistakes to fix", orig: "You wrote", fix: "Better", why: "Why", tips: "How to raise your band", model: "Model rewrite (about band 8)", yourEssay: "Your essay", showEssay: "Show your essay", again: "Write this one again", other: "Choose another prompt",
  types: { opinion: "Opinion", discussion: "Discussion", advantage: "Advantages", problem: "Problem-solution", twopart: "Two questions", line: "Line", bar: "Bar", pie: "Pie", table: "Table", process: "Process", map: "Map" },
  quota: "{n}/{m} marking turns left this hour", quotaNone: "All {m} marking turns for this hour are used. New turns in about {t} min.", quotaLow: "Only {n}/{m} marking turns left this hour",
  kid: "This section is for adults.",
  lessonBtn: "Mark my writing with AI (IELTS band)", lessonHint: "Write a full essay and get a band, specific mistakes and a model in the IELTS marker ({t}).",
};
export const tr = (ui) => {
  const D = ui === "en" ? EN : VI;
  return (k, v) => String(D[k] != null ? D[k] : k).replace(/\{(\w+)\}/g, (m, n) => (v && v[n] != null ? v[n] : ""));
};
export const typeName = (ui, k) => (ui === "en" ? EN : VI).types[k] || k;
