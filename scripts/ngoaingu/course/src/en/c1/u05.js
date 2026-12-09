/* Chương 5: Giáo dục và học thuật (danh hoá và văn phong học thuật) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(5, {
  title: L("Giáo dục và học thuật", "Education and academia"),
  cando: {
    vi: ["Chuyển động từ và tính từ thành danh từ để viết trang trọng hơn", "Dùng các cấu trúc học thuật như The increase in…, Due to the rise of…", "Thảo luận về nghiên cứu và bằng chứng một cách chặt chẽ"],
    en: ["I can turn verbs and adjectives into nouns to write more formally", "I can use academic structures such as The increase in… and Due to the rise of…", "I can discuss research and evidence rigorously"],
  },
  vocab: {
    title: L("Từ vựng: nghiên cứu và học thuật", "Vocabulary: research and academia"),
    words: [
      { t: "rigorous", vi: "chặt chẽ, nghiêm ngặt", ipa: "ˈrɪɡərəs", ex: "The theory needs rigorous testing to be accepted.", exVi: "Lý thuyết này cần được kiểm chứng chặt chẽ thì mới được chấp nhận." },
      { t: "cohort", vi: "nhóm đối tượng cùng đặc điểm (trong nghiên cứu)", ipa: "ˈkoʊhɔrt", ex: "The study followed a cohort of two thousand students.", exVi: "Nghiên cứu theo dõi một nhóm hai nghìn sinh viên." },
      { t: "scrutinize", vi: "xem xét kỹ lưỡng", ipa: "ˈskrutənaɪz", ex: "Reviewers scrutinize every figure in the report.", exVi: "Những người phản biện xem xét kỹ từng số liệu trong báo cáo." },
      { t: "peer review", vi: "phản biện đồng cấp", ipa: "ˈpɪr rɪˈvju", ex: "The article passed peer review last month.", exVi: "Bài báo đã qua phản biện đồng cấp tháng trước." },
      { t: "dissertation", vi: "luận văn, luận án", ipa: "ˌdɪsərˈteɪʃən", ex: "She is writing her dissertation on urban planning.", exVi: "Cô ấy đang viết luận văn về quy hoạch đô thị." },
      { t: "retraction", vi: "việc rút lại bài báo đã đăng", ipa: "rɪˈtrækʃən", ex: "The journal issued a retraction after the data were found to be false.", exVi: "Tạp chí đã rút lại bài báo sau khi phát hiện số liệu sai." },
      { t: "attrition", vi: "tỷ lệ bỏ học, hao hụt dần", ipa: "əˈtrɪʃən", ex: "High attrition worries the faculty.", exVi: "Tỷ lệ bỏ học cao khiến khoa lo lắng." },
      { t: "draw a distinction", vi: "phân biệt rõ", ipa: "drɔ ə dɪˈstɪŋkʃən", ex: "It is important to draw a distinction between correlation and cause.", exVi: "Điều quan trọng là phân biệt rõ giữa tương quan và nguyên nhân." },
      { t: "substantiate", vi: "chứng minh, củng cố bằng bằng chứng", ipa: "səbˈstænʃiˌeɪt", ex: "You must substantiate your claims with data.", exVi: "Bạn phải củng cố nhận định của mình bằng số liệu." },
      { t: "seminal", vi: "có tính đột phá, mở đường (công trình)", ipa: "ˈsɛmənəl", ex: "Her seminal paper changed the field.", exVi: "Bài báo mang tính mở đường của bà đã thay đổi cả lĩnh vực." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: danh hoá trong văn viết học thuật", "Grammar: nominalisation in academic writing"),
    body: {
      point: L("Biến động từ/tính từ thành danh từ để câu gọn, trang trọng và khách quan", "Turning verbs and adjectives into nouns for concise, formal and objective sentences"),
      rule: L(
        "Danh hoá là biến động từ hoặc tính từ thành danh từ: increase thành the increase, develop thành development, effective thành effectiveness. Câu hội thoại: Prices rose quickly, so people complained. Câu học thuật: The rapid rise in prices led to public complaints. " +
        "Mẫu hay dùng: The increase in + danh từ; Due to the rise of…; The failure of … to…; There has been a decline in…. Sau danh từ hoá thường đi giới từ cố định: increase in, demand for, reason for, solution to, effect on. " +
        "Văn học thuật cũng ưa dùng bị động và cấu trúc không ngôi: It is widely believed that…, It has been argued that…. Đừng lạm dụng: quá nhiều danh từ làm câu nặng và khó đọc.",
        "Nominalisation turns a verb or adjective into a noun: increase becomes the increase, develop becomes development, effective becomes effectiveness. Spoken: Prices rose quickly, so people complained. Academic: The rapid rise in prices led to public complaints. " +
        "Useful patterns: The increase in + noun; Due to the rise of…; The failure of … to…; There has been a decline in…. The noun usually takes a fixed preposition: increase in, demand for, reason for, solution to, effect on. " +
        "Academic English also likes the passive and impersonal structures: It is widely believed that…, It has been argued that…. Do not overuse it: too many nouns make a sentence heavy and hard to read."
      ),
      examples: [
        { t: "The increase in tuition fees has discouraged many applicants.", vi: "Việc học phí tăng đã làm nhiều thí sinh nản lòng." },
        { t: "Due to the expansion of online courses, more adults can study part-time.", vi: "Nhờ sự mở rộng của các khoá học trực tuyến, nhiều người lớn có thể học bán thời gian." },
        { t: "The failure of the experiment to produce results surprised the team.", vi: "Việc thí nghiệm không cho ra kết quả đã khiến cả nhóm bất ngờ." },
        { t: "There has been a sharp decline in student attendance.", vi: "Đã có sự sụt giảm mạnh về số buổi học sinh viên có mặt." },
        { t: "It is widely believed that early education shapes later success.", vi: "Người ta tin rộng rãi rằng giáo dục sớm định hình thành công sau này." },
        { t: "The effectiveness of the programme was assessed by an independent panel.", vi: "Tính hiệu quả của chương trình được một hội đồng độc lập đánh giá." },
      ],
      quiz: [
        fill("Due to the rapid ___ of online learning, classes are more flexible. (expand)", "expansion", ["Danh hoá của expand là expansion.", "The noun form of expand is expansion."]),
        fill("There has been a sharp ___ in the number of applicants. (decline)", "decline", ["Dùng danh từ decline sau a sharp, đi với giới từ in.", "Use the noun decline after a sharp, followed by in."]),
        mc(["Chọn câu trang trọng, theo văn phong học thuật.", "Choose the sentence that is formal and academic."], ["Lots of students dropped out because it got too hard.", "The high rate of attrition resulted from the increasing difficulty of the course.", "Loads of people left, so the course was a mess."], 1, ["Câu học thuật dùng danh từ hoá: attrition, difficulty.", "The academic sentence uses nominalisation: attrition, difficulty."]),
        order(["It", "is", "widely", "believed", "that", "research", "improves", "teaching."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: trao đổi về luận văn", "Listening: a talk about a dissertation"),
    body: {
      dialog: [
        { who: "A", t: "Professor, I have finished the first draft of my dissertation on student attrition.", vi: "Thưa thầy, em đã viết xong bản nháp đầu của luận văn về tỷ lệ bỏ học." },
        { who: "B", t: "Good. I will scrutinize it this weekend. What is your main argument?", vi: "Tốt. Cuối tuần này thầy sẽ xem kỹ. Lập luận chính của em là gì?" },
        { who: "A", t: "That the rise in tuition fees, rather than poor teaching, explains most of the decline in enrolment.", vi: "Rằng việc học phí tăng, chứ không phải giảng dạy kém, giải thích phần lớn sự sụt giảm tuyển sinh." },
        { who: "B", t: "That is a strong claim. Can you substantiate it with empirical evidence?", vi: "Đó là nhận định mạnh. Em có chứng minh được bằng bằng chứng thực nghiệm không?" },
        { who: "A", t: "Yes. I followed one cohort of eight hundred students over three years.", vi: "Có ạ. Em đã theo dõi một nhóm tám trăm sinh viên trong ba năm." },
        { who: "B", t: "Then be careful to draw a distinction between correlation and cause. Reviewers will question that.", vi: "Vậy em nhớ phân biệt rõ tương quan và nguyên nhân. Người phản biện sẽ hỏi chỗ đó." },
        { who: "A", t: "I will. I have also cited the seminal paper on the subject, so there is no risk of a retraction later.", vi: "Em sẽ làm vậy. Em cũng đã trích dẫn bài báo mở đường về chủ đề này nên không có nguy cơ đạo văn." },
        { who: "B", t: "Good. If the data hold up, it could pass peer review without major changes.", vi: "Tốt. Nếu số liệu đứng vững, nó có thể qua phản biện đồng cấp mà không phải sửa nhiều." },
      ],
      quiz: [
        mc(["Luận văn của sinh viên nói về điều gì?", "What is the student's dissertation about?"], ["Student attrition", "Teacher training", "Online exams"], 0),
        mc(["Sinh viên cho rằng nguyên nhân chính là gì?", "What does the student say is the main cause?"], ["Poor teaching", "Rising tuition fees", "Long holidays"], 1),
        mc(["Giáo sư dặn em phải phân biệt điều gì?", "What does the professor tell the student to distinguish?"], ["Correlation and cause", "Theory and practice", "Data and opinion"], 0),
        listen("Can you substantiate it with empirical evidence?", ["Can you substantiate it with empirical evidence?", "Can you summarize it with empty evidence?", "Can you substitute it with empirical evidence?"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bảo vệ ý tưởng nghiên cứu", "Talk to the AI teacher: defending a research idea"),
    body: {
      goal: L("Trình bày một ý tưởng nghiên cứu ngắn bằng văn phong học thuật, dùng danh hoá và trả lời câu hỏi phản biện.", "Present a short research idea in an academic style, using nominalisation, and answer challenging questions."),
      mustUse: ["the increase in", "due to the", "it is widely believed that", "there has been a decline in", "substantiate"],
      opener: { t: "Welcome to the seminar. Please tell us briefly what your research is about, and why it matters.", vi: "Chào mừng đến buổi seminar. Hãy cho chúng tôi biết ngắn gọn nghiên cứu của bạn về gì và vì sao quan trọng." },
      persona: "new-friend",
      sit: "course",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết đoạn tóm tắt nghiên cứu", "Task: write a research abstract"),
    body: {
      kind: "write",
      prompt: L("Viết 5 đến 6 câu tóm tắt một nghiên cứu giả định về giáo dục (ví dụ: học trực tuyến và kết quả học tập). Dùng ít nhất ba danh từ hoá và một cấu trúc không ngôi như It is widely believed that.", "Write 5 to 6 sentences summarising an imaginary education study (for example, online learning and results). Use at least three nominalisations and one impersonal structure such as It is widely believed that."),
      model: { t: "It is widely believed that online learning improves flexibility. This study examines the effect of the expansion of online courses on student achievement. A cohort of five hundred students was followed for two years. The results show an increase in completion rates but a decline in motivation. These findings suggest that the effectiveness of online teaching depends on regular personal support.", vi: "Người ta tin rộng rãi rằng học trực tuyến giúp tăng tính linh hoạt. Nghiên cứu này xem xét tác động của việc mở rộng các khoá học trực tuyến đến thành tích học tập. Một nhóm năm trăm sinh viên được theo dõi trong hai năm. Kết quả cho thấy tỷ lệ hoàn thành khoá học tăng nhưng động lực giảm. Những phát hiện này gợi ý rằng hiệu quả của dạy học trực tuyến phụ thuộc vào sự hỗ trợ cá nhân thường xuyên." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Việc rút lại bài báo\" tiếng Anh là gì?", "Which word means \"việc rút lại bài báo\"?"], ["Retraction", "Attrition", "Cohort"], 0),
    mc(["\"Dựa trên thực nghiệm\" tiếng Anh là gì?", "Which word means \"dựa trên thực nghiệm\"?"], ["Seminal", "Empirical", "Rigid"], 1),
    mc(["Chọn câu văn phong học thuật.", "Choose the academic sentence."], ["The rise in fees led to a fall in enrolment.", "Fees went up so fewer folks came.", "People stopped coming as fees were crazy."], 0),
    mc(["Chọn danh từ đúng: \"the ___ of the new programme\" (introduce).", "Choose the correct noun: \"the ___ of the new programme\" (introduce)."], ["introduction", "introducing", "introduced"], 0, ["Danh hoá của introduce là introduction.", "The noun of introduce is introduction."]),
    fill("You must ___ your claims with data. (prove with evidence)", "substantiate"),
    fill("The study followed a ___ of one thousand students.", "cohort"),
    fill("There has been a sharp decline ___ student numbers.", "in"),
    fill("Due to the ___ of online courses, more adults study part-time. (expand)", "expansion"),
    order(["The", "increase", "in", "fees", "worried", "many", "parents."]),
    order(["It", "has", "been", "argued", "that", "attrition", "is", "rising."]),
    listen("Reviewers will scrutinize every figure in the report.", ["Reviewers will scrutinize every figure in the report.", "Reviewers will summarize every figure in the report.", "Viewers will scrutinize every figure in the sport."], 0),
    listen("It is important to draw a distinction between correlation and cause.", ["It is important to draw a conclusion between correlation and cause.", "It is important to draw a distinction between correlation and cause.", "It is important to draw attention to correlation and cause."], 1),
  ],
}, "c1");
