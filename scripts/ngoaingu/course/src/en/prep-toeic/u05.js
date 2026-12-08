/* TOEIC 5: Incomplete Sentences, điền từ vào câu (Part 5) */
const { L, mc, fill, order, listen, unit, AI_WORK, TASK_WRITE } = require("../prep/h");
module.exports = unit(5, {
  title: L("Điền từ vào câu (Incomplete Sentences)", "Incomplete sentences"),
  cando: {
    vi: ["Xác định loại từ cần điền (danh, động, tính, trạng từ)", "Chọn giới từ và liên từ đúng", "Chọn thì và dạng động từ phù hợp"],
    en: ["I can decide the part of speech needed", "I can pick the right preposition or conjunction", "I can choose the right tense and verb form"],
  },
  vocab: {
    title: L("Từ vựng: cụm thường gặp trong đề", "Vocabulary: frequent exam collocations"),
    words: [
      { t: "in accordance with", vi: "theo đúng, phù hợp với", ex: "All work must be done in accordance with the safety rules.", exVi: "Mọi việc phải làm theo đúng quy định an toàn." },
      { t: "eligible for", vi: "đủ điều kiện nhận", ex: "Employees are eligible for a bonus after one year.", exVi: "Nhân viên đủ điều kiện nhận thưởng sau một năm." },
      { t: "prior to", vi: "trước khi", ex: "Please arrive prior to the start of the session.", exVi: "Xin đến trước khi buổi học bắt đầu." },
      { t: "regardless of", vi: "bất kể", ex: "The fee is the same regardless of the distance.", exVi: "Phí như nhau bất kể quãng đường." },
      { t: "in order to", vi: "để (mục đích)", ex: "He called in order to cancel the order.", exVi: "Anh ấy gọi để huỷ đơn hàng." },
      { t: "as well as", vi: "cũng như", ex: "The package includes a manual as well as a warranty.", exVi: "Gói gồm sách hướng dẫn cũng như bảo hành." },
      { t: "on behalf of", vi: "thay mặt", ex: "I am writing on behalf of the whole team.", exVi: "Tôi viết thay mặt cả đội." },
      { t: "responsible for", vi: "chịu trách nhiệm về", ex: "She is responsible for training new staff.", exVi: "Cô ấy chịu trách nhiệm đào tạo nhân viên mới." },
      { t: "in addition to", vi: "ngoài ra, thêm vào", ex: "In addition to a salary, the job offers insurance.", exVi: "Ngoài lương, công việc có bảo hiểm." },
      { t: "carefully", vi: "một cách cẩn thận (trạng từ)", ex: "Please read the instructions carefully.", exVi: "Hãy đọc hướng dẫn cẩn thận." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: nhìn vị trí để đoán loại từ", "Grammar: use position to guess the part of speech"),
    body: {
      point: L("Sau mạo từ/tính từ sở hữu → danh từ; trước danh từ → tính từ; bổ nghĩa động từ → trạng từ", "After an article/possessive → noun; before a noun → adjective; modifying a verb → adverb"),
      rule: L(
        "Phần 5: 30 câu, mỗi câu khoảng 20 giây. Đừng dịch cả câu; nhìn chỗ trống. Sau the/a/his là danh từ (the decision). Trước danh từ là tính từ (a reliable system). Sau động từ hoặc giữa trợ động từ và động từ là trạng từ (will carefully review). Sau giới từ: danh từ hoặc V-ing (before leaving). Liên từ: although (nhượng bộ), because (lý do), while (đồng thời hoặc đối lập). Dạng từ: -tion/-ment/-ness danh từ, -ive/-al/-ous tính từ, -ly trạng từ.",
        "Part 5 has 30 questions, about 20 seconds each. Do not translate the whole sentence; look at the gap. After the/a/his comes a noun (the decision). Before a noun comes an adjective (a reliable system). After a verb or between an auxiliary and a verb comes an adverb (will carefully review). After a preposition: a noun or V-ing (before leaving). Conjunctions: although (concession), because (reason), while (simultaneous or contrast). Word endings: -tion/-ment/-ness noun, -ive/-al/-ous adjective, -ly adverb."),
      examples: [
        { t: "The manager made a quick decision.", vi: "Quản lý đã ra quyết định nhanh." },
        { t: "We need a reliable delivery system.", vi: "Chúng tôi cần một hệ thống giao hàng đáng tin." },
        { t: "Please review the contract carefully.", vi: "Hãy xem hợp đồng cẩn thận." },
        { t: "Prior to leaving, please lock the door.", vi: "Trước khi rời đi, hãy khoá cửa." },
        { t: "Although the price rose, sales stayed high.", vi: "Dù giá tăng, doanh số vẫn cao." },
      ],
      quiz: [
        fill("The company announced a new ___ (decide) yesterday.", "decision", ["Sau mạo từ + tính từ cần danh từ.", "After an article and adjective you need a noun."]),
        fill("Please read the manual ___ (careful).", "carefully"),
        mc(["Chỗ trống trước danh từ cần loại từ nào?", "What part of speech goes before a noun?"], ["Tính từ", "Trạng từ", "Giới từ"], 0),
        mc(["Từ nào chỉ sự nhượng bộ?", "Which word shows concession?"], ["although", "because", "so"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: giải thích một câu sai", "Listening: explaining a wrong sentence"),
    body: {
      dialog: [
        { who: "A", t: "Look at this sentence: The team made a quickly decision.", vi: "Xem câu này: The team made a quickly decision." },
        { who: "B", t: "Quickly is an adverb, but the gap is before a noun.", vi: "Quickly là trạng từ, mà chỗ trống đứng trước danh từ." },
        { who: "A", t: "So we need an adjective. Which one?", vi: "Vậy cần tính từ. Từ nào?" },
        { who: "B", t: "Quick. A quick decision.", vi: "Quick. A quick decision." },
        { who: "A", t: "What about: She will carefully review the report?", vi: "Còn câu: She will carefully review the report?" },
        { who: "B", t: "That is correct. The adverb is between the auxiliary and the verb.", vi: "Câu đó đúng. Trạng từ nằm giữa trợ động từ và động từ." },
      ],
      quiz: [
        mc(["Vì sao \"quickly decision\" sai?", "Why is \"quickly decision\" wrong?"], ["Trạng từ đứng trước danh từ", "Thiếu dấu phẩy", "Sai thì"], 0),
        mc(["Từ đúng là gì?", "What is the correct word?"], ["quick", "quickness", "quickest"], 0),
        mc(["Câu \"She will carefully review\" thì sao?", "What about \"She will carefully review the report\"?"], ["Đúng", "Sai", "Thiếu động từ"], 0),
        listen("The adverb is between the auxiliary and the verb.", ["The adverb is between the auxiliary and the verb.", "The adverb is between the auxiliary and the verbs.", "The adverb is between the ancillary and the verb."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với AI: sửa câu", "Talk to AI: fix the sentence"),
    body: {
      goal: L("Nói to một câu hoàn chỉnh dùng các cụm trong đề, ví dụ thông báo chính sách công ty.", "Say complete sentences with the exam collocations, for example announcing a company policy."),
      mustUse: ["in accordance with", "eligible for", "prior to", "responsible for"],
      opener: { t: "Let's practise formal sentences. Tell me one rule that new employees must follow.", vi: "Ta luyện câu trang trọng. Hãy nói một quy định nhân viên mới phải theo." },
      sit: "meeting",
      rubric: AI_WORK,
    },
  },
  task: {
    title: L("Bài viết: 5 câu hoàn chỉnh", "Writing: five complete sentences"),
    body: {
      kind: "write",
      prompt: L("Viết 5 câu về chính sách nghỉ phép của một công ty giả định, mỗi câu dùng một cụm: in accordance with, be eligible for, prior to, regardless of, in addition to.", "Write 5 sentences about an imaginary company's leave policy, each using one phrase: in accordance with, be eligible for, prior to, regardless of, in addition to."),
      model: { t: "All requests are handled in accordance with company policy. Employees are eligible for ten days of leave. Please submit a form prior to your holiday. The rule applies regardless of position. In addition to leave, staff receive a bonus.", vi: "Mọi yêu cầu được xử lý theo đúng chính sách công ty. Nhân viên đủ điều kiện nghỉ mười ngày. Hãy nộp đơn trước kỳ nghỉ. Quy định áp dụng bất kể chức vụ. Ngoài nghỉ phép, nhân viên còn có thưởng." },
      rubric: TASK_WRITE,
    },
  },
  test: [
    mc(["Sau \"the\" thường là loại từ nào?", "What usually follows \"the\"?"], ["Danh từ hoặc tính từ", "Trạng từ", "Động từ chia"], 0),
    mc(["The report was ___ prepared. Chọn từ.", "The report was ___ prepared. Choose."], ["carefully", "careful", "care"], 0),
    mc(["Chọn từ đúng cho: Prior to ___, please sign in.", "Prior to ___, please sign in."], ["entering", "enter", "entered"], 0),
    mc(["\"bất kể\" là…", "\"bất kể\" is…"], ["regardless of", "in order to", "as well as"], 0),
    mc(["Từ nào là tính từ?", "Which word is an adjective?"], ["reliable", "reliably", "reliability"], 0),
    fill("She is responsible ___ the budget.", "for"),
    fill("___ the price rose, sales stayed high.", "Although"),
    order(["Please", "review", "the", "contract", "carefully."]),
    listen("All work must be done in accordance with the rules.", ["All work must be done in accordance with the rules.", "All work must be done in accordance with the roles.", "All work must be done in accordance to the rules."], 0),
    listen("Employees are eligible for a bonus.", ["Employees are eligible for a bonus.", "Employees are illegible for a bonus.", "Employers are eligible for a bonus."], 0),
    listen("He called in order to cancel the order.", ["He called in order to cancel the order.", "He called in order to cancel the border.", "He called in order to counsel the order."], 0),
    listen("The fee is the same regardless of the distance.", ["The fee is the same regardless of the distance.", "The fee is the same regardless of the instance.", "The fee is the same regards of the distance."], 0),
  ],
}, "toeic", "en");
