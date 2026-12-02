/* Chữ cho mục "Báo cáo tuần theo chủ đề" của trang phụ huynh (learn/parent/js/week.js). Hai ngôn ngữ vi / en, tiếng thường, không thuật ngữ.
   Nạp sau parent-copy.js: thêm nhãn menu vào PARENT_COPY.UI.nav. Kiểm thử: node scripts/learn/check-parent-week.js */
(function (root) {
  var UI = {
    vi: {
      h: "Báo cáo tuần theo chủ đề", p: "Mỗi chủ đề trong chương trình: bé đã nắm chưa, tuần này so với tuần trước, và nên ôn gì. Chỉ phụ huynh thấy, dữ liệu nằm trên máy này.",
      grade: "Lớp", thisW: "7 ngày qua", prevW: "7 ngày trước đó", q: "câu", right: "đúng ngay lần đầu", min: "phút", total: "Tổng thời gian chơi cả ba môn",
      st: { new: "Chưa học", learning: "Đang học", review: "Cần ôn", solid: "Đã nắm" },
      sum: "đã nắm", of: "trên", topicsK: "chủ đề", up: "tăng", down: "giảm", same: "ngang tuần trước", noPrev: "tuần trước chưa có số liệu", noThis: "tuần này bé chưa làm câu nào",
      topicsH: "Từng chủ đề", sugH: "Tuần này nên ôn", sugNone: "Chưa có gợi ý. Cho bé chơi vài vòng rồi quay lại nhé.", dropK: "Tuần này bé làm kém hơn tuần trước ở chủ đề này.",
      tryHome: "Thử ở nhà", detailOff: "Đang tắt ghi chi tiết nên chưa so được từng chủ đề. Bật lại ở mục “Bé đã học gì”.", onlyYou: "Chỉ hiện sau khi qua cổng phụ huynh, không chia sẻ ra ngoài.",
      none: "Chưa có chủ đề có bài luyện ở lớp này.",
      why: { review: "Tuần này bé còn lúng túng ở chủ đề này.", learning: "Bé đã làm quen, cần luyện thêm cho chắc.", new: "Bé chưa thử chủ đề này. Mở vài câu cho bé làm quen." },
      gen: {
        toan: ["Biến bài toán thành chuyện thật: hỏi “Mẹ có 8 cái kẹo, cho em 3 cái, còn mấy cái?” rồi để bé tự bày đồ vật ra đếm.", "Mỗi tối cho bé 3 phép tính ngắn, bé tự nói cách làm thành lời trước khi trả lời."],
        tviet: ["Cùng đọc to một đoạn ngắn, dừng lại hỏi “Chuyện gì vừa xảy ra?” và để bé kể lại bằng lời của mình.", "Cho bé tìm 3 từ có vần đang học trên biển hiệu hay bao bì trong nhà rồi đọc to."],
        tanh: ["Mỗi ngày cùng bé chỉ đồ vật và nói tên tiếng Anh: “This is a cup. A red cup.” Bé nhắc lại.", "Chơi đố nhau: bạn nói tên đồ vật bằng tiếng Anh, bé chỉ đúng đồ đó."]
      }
    },
    en: {
      h: "Weekly report by topic", p: "Every topic in the curriculum: has your child got it, this week vs last, and what to revisit. Only visible to parents, data stays on this device.",
      grade: "Grade", thisW: "Last 7 days", prevW: "The 7 days before", q: "questions", right: "right first try", min: "min", total: "Total play time, all three subjects",
      st: { new: "Not started", learning: "Learning", review: "Needs review", solid: "Got it" },
      sum: "got it", of: "of", topicsK: "topics", up: "up", down: "down", same: "same as last week", noPrev: "no data last week", noThis: "no questions this week",
      topicsH: "Each topic", sugH: "Worth revisiting this week", sugNone: "No suggestions yet. Let your child play a few rounds and come back.", dropK: "This week went worse than last week on this topic.",
      tryHome: "Try at home", detailOff: "Detailed logging is off, so topics cannot be compared. Turn it on under “What your child learned”.", onlyYou: "Shown only after the parent gate, never shared outside.",
      none: "No topic with practice for this grade yet.",
      why: { review: "Your child found this topic tricky this week.", learning: "Your child has met this and needs a bit more practice.", new: "Your child has not tried this topic. Open a few questions to get started." },
      gen: {
        toan: ["Turn a sum into a real story: “I have 8 sweets, I give you 3, how many are left?” and let your child lay out objects to count.", "Give 3 short sums each evening and ask your child to explain how they did it before answering."],
        tviet: ["Read a short passage aloud, pause and ask “What just happened?” and let your child retell it in their own words.", "Ask your child to find 3 words with the sound they are learning on signs or packaging at home and read them out."],
        tanh: ["Each day point at things and say their English names: “This is a cup. A red cup.” Your child repeats.", "Play a guessing game: you say an object in English, your child points to it."]
      }
    }
  };
  if (root.PARENT_COPY && root.PARENT_COPY.UI) { root.PARENT_COPY.UI.vi.nav.week = "Báo cáo tuần"; root.PARENT_COPY.UI.en.nav.week = "Weekly"; }
  var W = { UI: UI };
  if (typeof module !== "undefined" && module.exports) module.exports = W; else root.PARENT_WEEK = W;
})(typeof window !== "undefined" ? window : globalThis);
