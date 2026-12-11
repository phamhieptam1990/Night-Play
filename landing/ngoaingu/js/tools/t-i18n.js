/* Chữ của trang Công cụ (tự chứa, VI/EN). tt(key, vars). */
const VI = {
  grammarT: "Kiểm lỗi ngữ pháp", grammarD: "Dán đoạn tiếng Anh hoặc Nhật, gạch chân lỗi và sửa một chạm.", free: "Miễn phí", login: "Đăng nhập",
  t2T: "Chấm IELTS Task 2", t2D: "Bài luận: band 4 tiêu chí, lỗi cụ thể, đoạn viết lại.", t1T: "Chấm IELTS Task 1", t1D: "Mô tả biểu đồ, có thể tải ảnh biểu đồ của bạn.",
  dictT: "Tra từ điển", dictD: "Mở ô tra từ: nghĩa, phiên âm, ví dụ.", ipaT: "Bảng IPA tiếng Anh", ipaD: "44 âm, bấm nghe từ ví dụ, xem khẩu hình.",
  tools: "Công cụ", back: "Quay lại", backTools: "Tất cả công cụ", lang: "Ngôn ngữ", en: "Tiếng Anh", ja: "Tiếng Nhật",
  ph: "Dán hoặc gõ bài ở đây…", phJa: "ここに文章を入力…", words: "{n} từ", wordsMin: "{n}/{m} từ", chars: "{n}/5000 ký tự",
  check: "Kiểm lỗi", checking: "Đang kiểm…", grade: "Chấm band", gradeLeft: "Chấm band · còn {n}", gradeNone: "Hết lượt", grading: "Đang chấm… 20–40 giây",
  found: "Tìm thấy {n} lỗi. Bấm chữ gạch chân để sửa.", clean: "Không thấy lỗi nào. Máy chỉ bắt lỗi chính tả, ngữ pháp, dấu câu, không chấm ý hay mạch lạc.",
  stale: "Bài đã sửa. Bấm Kiểm lỗi để kiểm lại.", offline: "Kiểm lỗi đang tạm nghỉ (máy chủ chưa bật). Bạn vẫn có thể chấm band.", offlineOnly: "Kiểm lỗi đang tạm nghỉ, thử lại sau ít phút.",
  rate: "Bạn kiểm nhiều quá, đợi một phút nhé.", tooLong: "Bài dài quá 5000 ký tự, hãy kiểm từng đoạn.", empty: "Hãy viết gì đó trước đã.", net: "Không kết nối được. Bài của bạn vẫn còn đây.",
  fix: "Sửa", ignore: "Bỏ qua", next: "Lỗi tiếp", close: "Đóng", noRepl: "Không có gợi ý, bạn tự sửa nhé.", issues: "Lỗi tìm thấy", copy: "Sao chép", copied: "Đã sao chép",
  tSpell: "Chính tả", tGrammar: "Ngữ pháp", tStyle: "Văn phong", tPunct: "Dấu câu", tOther: "Khác",
  lt1: "Kiểm lỗi bằng", lt2: "(mã nguồn mở) chạy trên máy chủ của Học Vui; bài của bạn không gửi cho bên thứ ba và không được lưu.",
  ltNote: "Kiểm lỗi máy, không phải chấm điểm: máy không đánh giá ý, mạch lạc hay từ vựng.",
  prompt: "Đề bài", pick: "Chọn đề", own: "Tự nhập đề", ownPh: "Dán đề bài vào đây…", ownShort: "Đề bài cần ít nhất 15 ký tự.", chart: "Biểu đồ",
  img: "Ảnh biểu đồ", imgAdd: "Tải ảnh biểu đồ", imgDel: "Bỏ ảnh", imgBad: "Không đọc được ảnh này.", imgNote: "Ảnh được thu nhỏ trên máy và chỉ gửi để chấm, không lưu.",
  needLogin: "Cần đăng nhập (miễn phí) để chấm band.", tooShort: "Cần ít nhất 40 từ để chấm. Bạn đã viết {n} từ.", under: "Bài ngắn hơn {m} từ: giám khảo sẽ trừ điểm.",
  pending: "AI chưa chấm được lúc này (hết lượt hoặc đang bận). Bài được giữ trên máy, thử lại sau ít phút. Chúng tôi không chấm giả.", err: "Chấm chưa được. Bài của bạn vẫn còn đây.",
  rateG: "Bạn đã dùng hết lượt chấm trong giờ này. Lượt mới sau khoảng {t} phút.", draft: "Bản nháp tự lưu trên máy này.",
  result: "Kết quả", overall: "Band tổng", of9: "trên 9", crit: "Bốn tiêu chí", ta1: "Hoàn thành yêu cầu", ta2: "Trả lời đề", cc: "Mạch lạc", lr: "Từ vựng", gra: "Ngữ pháp",
  errors: "Lỗi cần sửa", orig: "Bạn viết", better: "Nên viết", why: "Vì sao", tips: "Cách nâng band", model: "Đoạn viết lại (khoảng band 8)", yourEssay: "Bài của bạn",
  estimate: "Đây là ước lượng của AI để luyện tập, không phải điểm thi chính thức và không liên kết với tổ chức thi IELTS.", howT: "Cách chấm",
  how: "Bốn tiêu chí như bài thi thật: trả lời đề, mạch lạc, từ vựng, ngữ pháp. Điểm từng tiêu chí theo bước 0,5; band tổng là trung bình làm tròn.",
  again: "Viết lại", ipaAll: "Tất cả", g_short: "Nguyên âm ngắn", g_long: "Nguyên âm dài", g_diph: "Nguyên âm đôi", g_unvoiced: "Phụ âm vô thanh", g_voiced: "Phụ âm hữu thanh",
  ipaHear: "Nghe từ {w}", ipaNote: "Bấm vào từ để nghe cả từ bằng giọng đọc của máy. Mô tả khẩu hình chỉ mang tính hướng dẫn.", ipaFail: "Không tải được bảng IPA.",
    ipaNoVoice: "Máy chưa có giọng đọc.",
};
const EN = {
  ...VI, grammarT: "Grammar check", grammarD: "Paste English or Japanese text, see mistakes underlined, fix in one tap.", free: "Free", login: "Log in",
  t2T: "IELTS Task 2 marking", t2D: "Essay: four band scores, specific mistakes, a model rewrite.", t1T: "IELTS Task 1 marking", t1D: "Describe a chart, optionally upload your own chart image.",
  dictT: "Dictionary", dictD: "Open the word lookup: meaning, phonetics, examples.", ipaT: "English IPA chart", ipaD: "44 sounds, tap to hear example words, see mouth shape.",
  tools: "Tools", back: "Back", backTools: "All tools", lang: "Language", en: "English", ja: "Japanese",
  ph: "Paste or type your text here…", words: "{n} words", wordsMin: "{n}/{m} words", chars: "{n}/5000 characters",
  check: "Check", checking: "Checking…", grade: "Mark band", gradeLeft: "Mark band · {n} left", gradeNone: "No turns left", grading: "Marking… 20-40 seconds",
  found: "{n} mistakes found. Tap an underlined word to fix it.", clean: "No mistakes found. The checker only finds spelling, grammar and punctuation, not ideas or coherence.",
  stale: "Text changed. Press Check to check again.", offline: "The checker is resting (server is off). You can still mark your band.",
    offlineOnly: "The checker is resting, try again in a few minutes.",
  rate: "Too many checks, wait a minute.", tooLong: "Over 5000 characters, check it part by part.", empty: "Write something first.", net: "No connection. Your text is still here.",
  fix: "Fix", ignore: "Ignore", next: "Next", close: "Close", noRepl: "No suggestion, fix it yourself.", issues: "Mistakes found", copy: "Copy", copied: "Copied",
  tSpell: "Spelling", tGrammar: "Grammar", tStyle: "Style", tPunct: "Punctuation", tOther: "Other",
  lt1: "Mistakes are found by", lt2: "(open source) running on the Hoc Vui server; your text is not sent to third parties and is not stored.",
  ltNote: "A machine check, not marking: it does not judge ideas, coherence or vocabulary.",
  prompt: "Task", pick: "Choose a prompt", own: "Write my own", ownPh: "Paste the task here…", ownShort: "The task needs at least 15 characters.", chart: "Chart",
  img: "Chart image", imgAdd: "Upload chart image", imgDel: "Remove image", imgBad: "Cannot read this image.", imgNote: "The image is shrunk on your device and only sent for marking, not stored.",
  needLogin: "A free account is needed to mark your band.", tooShort: "At least 40 words are needed. You wrote {n}.", under: "Under {m} words: examiners penalise this.",
  pending: "The AI cannot mark right now (limit reached or busy). Your text is kept on this device: try again in a few minutes. We never give a fake mark.",
    err: "Marking failed. Your text is still here.",
  rateG: "All marking turns for this hour are used. New turns in about {t} min.", draft: "Draft is saved on this device.",
  result: "Result", overall: "Overall band", of9: "out of 9", crit: "The four criteria", ta1: "Task Achievement", ta2: "Task Response", cc: "Coherence", lr: "Vocabulary", gra: "Grammar",
  errors: "Mistakes to fix", orig: "You wrote", better: "Better", why: "Why", tips: "How to raise your band", model: "Model rewrite (about band 8)", yourEssay: "Your essay",
  estimate: "This is an AI estimate for practice only: not an official score, and not affiliated with the organisation that runs IELTS.", howT: "How it is marked",
  how: "Four criteria like the real test: answering the task, coherence, vocabulary, grammar. Each in 0.5 steps; the overall band is the rounded average.",
  again: "Write again", ipaAll: "All", g_short: "Short vowels", g_long: "Long vowels", g_diph: "Diphthongs", g_unvoiced: "Unvoiced consonants", g_voiced: "Voiced consonants",
  ipaHear: "Hear {w}", ipaNote: "Tap a word to hear the whole word in your device voice. Mouth descriptions are a guide only.", ipaFail: "Could not load the IPA chart.",
    ipaNoVoice: "No voice on this device.",
};
export const tools = (ui) => {
  const D = ui === "en" ? EN : VI;
  return (k, v) => String(D[k] != null ? D[k] : k).replace(/\{(\w+)\}/g, (m, n) => (v && v[n] != null ? v[n] : ""));
};
export const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
