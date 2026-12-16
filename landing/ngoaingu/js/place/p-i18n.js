/* Chữ của trang Kiểm tra trình độ (tự chứa, VI/EN). t(key, vars). */
const VI = {
  introT: "Kiểm tra trình độ tiếng Anh", introLead: "Làm vài câu ngắn để biết bạn nên bắt đầu học từ cấp nào (A1–B2).",
  i1: "Khoảng 10 phút, 36 câu từ dễ đến khó.", i2: "Không tính điểm, không bắt buộc. Bạn vẫn tự chọn cấp được (nút Bỏ qua).", i3: "Có câu nghe: hãy bật loa và bấm ▶ để nghe (nghe lại thoải mái).",
  i4: "Sẽ không báo đúng/sai ngay; cuối bài có kết quả và đáp án.", start: "Bắt đầu", skip: "Bỏ qua", last: "Kết quả lần trước: {l}", seeLast: "Xem kết quả",
  q: "Câu {n}/{m}", skVocab: "Từ vựng", skGrammar: "Ngữ pháp", skRead: "Đọc", skListen: "Nghe", prVocab: "Chọn đáp án đúng nhất.", prGrammar: "Chọn đáp án đúng nhất.",
  prRead: "Đọc đoạn văn rồi trả lời.", prListen: "Bấm ▶ để nghe rồi trả lời.", passage: "Đoạn văn", play: "Nghe", replay: "Nghe lại", playing: "Đang phát…", next: "Câu tiếp",
  seeResult: "Xem kết quả", dontKnow: "Tôi không biết", quit: "Dừng", quitAsk: "Dừng bài kiểm tra? Câu đã làm sẽ không được lưu.",
  noVoice: "Máy này chưa có giọng đọc tiếng Anh. Thử mở bằng Chrome hoặc Safari; câu nghe sẽ tính là chưa làm được nếu bạn chọn \"Tôi không biết\".",
  voiceFail: "Không phát được tiếng. Kiểm tra âm lượng và chế độ im lặng.", picked: "Đã chọn", yourLevel: "Cấp ước lượng của bạn", ofLevel: "Cấp {l}",
  below: "Bạn chưa đạt A1 trong bài này, nên bắt đầu từ A1 là hợp lý. Đừng lo, ai cũng bắt đầu từ đây.", top: "Bạn đạt tới cấp cao nhất của bài kiểm tra (B2). Khoá học hiện có đến B2.",
  stopped: "Bài dừng sớm vì có nhiều câu sai liên tiếp ở một cấp; kết quả tính trên {n}/{m} câu đã làm.", full: "Bạn đã làm đủ {m} câu.",
  estimate: "Đây chỉ là ƯỚC LƯỢNG từ vài câu, không phải chứng chỉ. Bạn có thể học cấp thấp hơn hoặc cao hơn tuỳ ý.", skills: "Điểm từng kỹ năng", sk: "{r}/{a} câu · {p}%",
    skNone: "Chưa làm câu nào",
  levels: "Kết quả theo cấp", lv: "{l}: {r}/{a}", startFrom: "Bắt đầu từ cấp", review: "Xem đáp án", again: "Làm lại", back: "Về kết quả", mine: "Bạn chọn: {a}",
    noAns: "Bạn chọn: không biết",
  right: "Đúng", wrong: "Sai", answerIs: "Đáp án: {a}", heard: "Câu nghe", reviewT: "Xem lại đáp án", reviewSub: "Câu đã làm: {n}", legend: "✓ đúng · ✗ sai", hdLevel: "Cấp {l}",
  loadErr: "Không tải được câu hỏi. Kiểm tra mạng rồi thử lại.", retry: "Thử lại", loading: "Đang tải…",
};
const EN = {
  ...VI, introT: "English placement test", introLead: "Answer a few short questions to see which level (A1–B2) to start from.",
  i1: "About 10 minutes, 36 questions from easy to hard.", i2: "Not graded and not required. You can always pick your own level.",
    i3: "Some questions are listening: turn the sound on and tap ▶ (replay as often as you like).",
  i4: "You will not see right/wrong right away; the results and answers come at the end.", start: "Start", skip: "Skip", last: "Last result: {l}", seeLast: "See result",
  q: "Question {n}/{m}", skVocab: "Vocabulary", skGrammar: "Grammar", skRead: "Reading", skListen: "Listening", prVocab: "Choose the best answer.", prGrammar: "Choose the best answer.",
  prRead: "Read the text, then answer.", prListen: "Tap ▶ to listen, then answer.", passage: "Text", play: "Listen", replay: "Listen again", playing: "Playing…", next: "Next",
  seeResult: "See result", dontKnow: "I don't know", quit: "Stop", quitAsk: "Stop the test? Your answers so far will not be saved.",
  noVoice: "This device has no English voice. Try Chrome or Safari; listening questions count as missed if you choose \"I don't know\".",
  voiceFail: "Could not play audio. Check the volume and silent mode.", picked: "Selected", yourLevel: "Your estimated level", ofLevel: "Level {l}",
  below: "You did not reach A1 in this test, so starting at A1 makes sense. Don't worry, everyone starts here.",
    top: "You reached the top level of this test (B2). The course currently goes up to B2.",
  stopped: "The test stopped early after several wrong answers in a row at one level; the result uses the {n}/{m} questions you answered.", full: "You answered all {m} questions.",
  estimate: "This is only an ESTIMATE from a few questions, not a certificate. You can study a lower or higher level if you like.", skills: "Score by skill", sk: "{r}/{a} · {p}%",
    skNone: "Not answered",
  levels: "Result by level", lv: "{l}: {r}/{a}", startFrom: "Start at level", review: "Answers", again: "Retake", back: "Back to result", mine: "You chose: {a}",
    noAns: "You chose: don't know",
  right: "Correct", wrong: "Wrong", answerIs: "Answer: {a}", heard: "Listening", reviewT: "Review answers", reviewSub: "Questions answered: {n}", legend: "✓ right · ✗ wrong",
    hdLevel: "Level {l}",
  loadErr: "Could not load the questions. Check your connection and try again.", retry: "Try again", loading: "Loading…",
};
export function tr(ui) {
  const D = ui === "en" ? EN : VI;
  return (k, v) => String(D[k] == null ? k : D[k]).replace(/\{(\w+)\}/g, (m, n) => (v && v[n] != null ? v[n] : m));
}
