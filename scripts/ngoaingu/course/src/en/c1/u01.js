/* Chương 1: Lãnh đạo và nơi làm việc (đảo ngữ sau trạng từ phủ định) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(1, {
  title: L("Lãnh đạo và nơi làm việc", "Leadership and the workplace"),
  cando: {
    vi: ["Dùng đảo ngữ sau trạng từ phủ định để nhấn mạnh ý", "Nói về phong cách lãnh đạo và văn hoá công ty", "Trình bày một vấn đề quản lý bằng lời lẽ chuyên nghiệp"],
    en: ["I can use negative inversion for emphasis", "I can discuss leadership styles and company culture", "I can present a management issue in professional language"],
  },
  vocab: {
    title: L("Từ vựng: lãnh đạo và nơi làm việc", "Vocabulary: leadership and the workplace"),
    words: [
      { t: "delegate", vi: "giao việc, uỷ quyền", ipa: "ˈdɛləˌɡeɪt", ex: "A good manager knows when to delegate.", exVi: "Một người quản lý giỏi biết khi nào nên giao việc." },
      { t: "take the initiative", vi: "chủ động làm", ipa: "teɪk ðə ɪˈnɪʃətɪv", ex: "Juniors should take the initiative and suggest new ideas.", exVi: "Nhân viên trẻ nên chủ động đề xuất ý tưởng mới." },
      { t: "accountability", vi: "trách nhiệm giải trình", ipa: "əˌkaʊntəˈbɪləti", ex: "The company promised greater accountability to its staff.", exVi: "Công ty hứa sẽ có trách nhiệm giải trình nhiều hơn với nhân viên." },
      { t: "micromanage", vi: "quản lý quá chi li", ipa: "ˈmaɪkroʊˌmænɪdʒ", ex: "Nobody works well when the boss tries to micromanage.", exVi: "Không ai làm việc tốt khi sếp cứ quản lý quá chi li." },
      { t: "morale", vi: "tinh thần làm việc", ipa: "məˈræl", ex: "Morale dropped after the layoffs.", exVi: "Tinh thần làm việc sa sút sau đợt cắt giảm nhân sự." },
      { t: "streamline", vi: "tinh gọn (quy trình)", ipa: "ˈstrimˌlaɪn", ex: "We need to streamline the approval process.", exVi: "Chúng ta cần tinh gọn quy trình phê duyệt." },
      { t: "rally the team", vi: "tập hợp, thổi tinh thần cho cả nhóm", ipa: "ˈræli ðə tim", ex: "She managed to rally the team before the deadline.", exVi: "Cô ấy đã tập hợp được cả nhóm trước thời hạn." },
      { t: "hands-on", vi: "trực tiếp tham gia, thực tế", ipa: "ˈhændz ɑn", ex: "He prefers a hands-on style of leadership.", exVi: "Anh ấy thích phong cách lãnh đạo trực tiếp tham gia." },
      { t: "cut corners", vi: "làm ẩu để tiết kiệm", ipa: "kʌt ˈkɔrnərz", ex: "The firm cut corners and ignored safety rules.", exVi: "Công ty làm ẩu và bỏ qua các quy tắc an toàn." },
      { t: "buy-in", vi: "sự ủng hộ, đồng thuận", ipa: "ˈbaɪ ɪn", ex: "Without buy-in from staff, the plan will fail.", exVi: "Nếu nhân viên không ủng hộ thì kế hoạch sẽ thất bại." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: đảo ngữ sau trạng từ phủ định", "Grammar: negative inversion"),
    body: {
      point: L("Đặt trạng từ phủ định lên đầu câu rồi đảo trợ động từ lên trước chủ ngữ để nhấn mạnh", "Putting a negative adverbial first and inverting the auxiliary and subject for emphasis"),
      rule: L(
        "Khi các cụm như never, rarely, seldom, hardly, no sooner, not only, under no circumstances, little đứng đầu câu, trợ động từ đứng trước chủ ngữ: Never have I seen such a mess. Nếu câu gốc không có trợ động từ thì thêm do/does/did: Not only did she lead the team, she also trained it. " +
        "Hardly…when và No sooner…than dùng quá khứ hoàn thành ở vế đầu: Hardly had he sat down when the phone rang; No sooner had we started than the power failed (than, không phải when). " +
        "Cấu trúc này trang trọng, hay gặp trong bài viết, bài thuyết trình và IELTS. Chỉ đảo ngữ ở mệnh đề có trạng từ phủ định đứng đầu.",
        "When negative adverbials such as never, rarely, seldom, hardly, no sooner, not only, under no circumstances or little come first, the auxiliary goes before the subject: Never have I seen such a mess. If the normal sentence has no auxiliary, add do/does/did: Not only did she lead the team, she also trained it. " +
        "Hardly…when and No sooner…than take the past perfect in the first clause: Hardly had he sat down when the phone rang; No sooner had we started than the power failed (than, not when). " +
        "This pattern is formal and common in writing, presentations and IELTS. Only the clause that starts with the negative adverbial is inverted."
      ),
      examples: [
        { t: "Never have I worked with such a supportive manager.", vi: "Chưa bao giờ tôi làm việc với một người quản lý hỗ trợ đến vậy." },
        { t: "Rarely does a leader admit a mistake so openly.", vi: "Hiếm khi một người lãnh đạo thừa nhận sai lầm một cách thẳng thắn như vậy." },
        { t: "Not only did the director cut costs, but she also raised morale.", vi: "Giám đốc không những cắt giảm chi phí mà còn nâng cao tinh thần làm việc." },
        { t: "Hardly had the meeting started when the projector broke.", vi: "Cuộc họp vừa bắt đầu thì máy chiếu hỏng." },
        { t: "No sooner had she delegated the task than he began to complain.", vi: "Cô ấy vừa giao việc xong thì anh ta đã bắt đầu than phiền." },
        { t: "Under no circumstances should staff share these passwords.", vi: "Trong bất kỳ trường hợp nào nhân viên cũng không được chia sẻ các mật khẩu này." },
      ],
      quiz: [
        fill("Never ___ I seen a team work so hard. (have)", "have", ["Đảo trợ động từ lên trước chủ ngữ.", "Put the auxiliary before the subject."]),
        fill("Not only ___ she write the report, but she also presented it. (do)", "did", ["Không có trợ động từ sẵn nên thêm did.", "There is no auxiliary, so add did."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["No sooner she had left than the alarm rang.", "No sooner had she left than the alarm rang.", "No sooner had she left when the alarm rang."], 1, ["No sooner đi với than và đảo had she.", "No sooner takes than and the inversion had she."]),
        order(["Rarely", "do", "managers", "listen", "to", "every", "opinion."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: cuộc họp về văn hoá công ty", "Listening: a meeting about company culture"),
    body: {
      dialog: [
        { who: "A", t: "Thanks for coming, Daniel. Staff morale has been a concern lately, and I would like your view.", vi: "Cảm ơn anh đã đến, Daniel. Gần đây tinh thần làm việc của nhân viên là mối lo, và tôi muốn nghe ý kiến của anh." },
        { who: "B", t: "Honestly, the problem is micromanagement. Rarely does anyone on the team make a decision without approval.", vi: "Nói thật, vấn đề là quản lý quá chi li. Hiếm khi ai trong nhóm tự quyết định mà không cần phê duyệt." },
        { who: "A", t: "I see. Not only are people frustrated, but they are also slower because of it.", vi: "Tôi hiểu. Không những mọi người bực bội mà họ còn chậm hơn vì thế." },
        { who: "B", t: "Exactly. If you delegated more, they would take the initiative, and the process would be much more streamlined.", vi: "Đúng vậy. Nếu chị giao việc nhiều hơn thì họ sẽ chủ động, và quy trình sẽ tinh gọn hơn nhiều." },
        { who: "A", t: "That is fair. But under no circumstances can we cut corners on quality.", vi: "Điều đó hợp lý. Nhưng trong mọi trường hợp chúng ta không được làm ẩu về chất lượng." },
        { who: "B", t: "Of course. Accountability matters. Each person should own a clear result, and you review it at the end.", vi: "Dĩ nhiên. Trách nhiệm giải trình rất quan trọng. Mỗi người nên chịu trách nhiệm một kết quả rõ ràng và chị xem lại ở cuối." },
        { who: "A", t: "Hardly had I taken this job when I realised how much trust matters. How do we get buy-in from the senior staff?", vi: "Tôi vừa nhận công việc này thì đã nhận ra niềm tin quan trọng đến mức nào. Làm sao để các nhân viên cấp cao đồng thuận?" },
        { who: "B", t: "Start with a small pilot. Once they see results, they will rally behind you.", vi: "Hãy bắt đầu bằng một dự án thử nghiệm nhỏ. Khi họ thấy kết quả, họ sẽ ủng hộ chị." },
        { who: "A", t: "Good idea. Let us try it with the sales team next month.", vi: "Ý hay. Hãy thử với nhóm bán hàng vào tháng sau." },
      ],
      quiz: [
        mc(["Daniel cho rằng vấn đề chính là gì?", "What does Daniel think is the main problem?"], ["Low salaries", "Micromanagement", "Long meetings"], 1),
        mc(["Daniel đề nghị người quản lý làm gì?", "What does Daniel suggest the manager do?"], ["Delegate more", "Hire more staff", "Change the product"], 0),
        mc(["Họ sẽ thử ý tưởng ở nhóm nào?", "Which team will try the idea?"], ["Marketing", "Sales", "Support"], 1),
        listen("Under no circumstances can we cut corners on quality.", ["We can sometimes cut corners on quality.", "Under no circumstances can we cut corners on quality.", "We cannot cut costs on quality."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: họp với đồng nghiệp", "Talk to the AI teacher: a team meeting"),
    body: {
      goal: L("Thảo luận như trong cuộc họp: nêu một vấn đề của nơi làm việc, đề xuất giải pháp và dùng ít nhất hai câu đảo ngữ.", "Discuss as in a meeting: raise a workplace problem, propose a solution and use at least two inverted sentences."),
      mustUse: ["Never have I", "Not only did", "Rarely do", "under no circumstances", "buy-in"],
      opener: { t: "Thanks for joining. Our team morale is low. What do you think is going wrong, and what would you change?", vi: "Cảm ơn bạn đã tham gia. Tinh thần của nhóm đang thấp. Bạn nghĩ điều gì không ổn và bạn sẽ thay đổi gì?" },
      persona: "new-friend",
      sit: "meeting",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết email đề xuất cải tiến", "Task: write a proposal email"),
    body: {
      kind: "write",
      prompt: L("Viết 6 đến 8 câu gửi sếp, đề xuất một cải tiến ở nơi làm việc hoặc trường học. Dùng ít nhất hai câu đảo ngữ và hai từ trong bài.", "Write 6 to 8 sentences to your manager proposing an improvement at work or school. Use at least two inverted sentences and two words from the lesson."),
      model: { t: "Dear Ms Carter, I would like to propose a change to our approval process. Rarely do our teams finish a project on time, because every decision needs three signatures. Not only does this slow us down, but it also damages morale. If we delegated small decisions, staff would take the initiative. Under no circumstances would I suggest cutting corners on quality. Never have I seen a team so ready for more responsibility. I hope you will consider a short pilot next month. Kind regards, Linh", vi: "Kính gửi chị Carter, tôi muốn đề xuất thay đổi quy trình phê duyệt. Hiếm khi các nhóm hoàn thành dự án đúng hạn vì mọi quyết định cần ba chữ ký. Điều này không những làm chậm chúng ta mà còn làm giảm tinh thần. Nếu giao các quyết định nhỏ, nhân viên sẽ chủ động. Tôi tuyệt đối không đề nghị làm ẩu về chất lượng. Tôi chưa từng thấy nhóm nào sẵn sàng nhận thêm trách nhiệm như vậy. Tôi mong chị cân nhắc một đợt thử nghiệm ngắn vào tháng sau. Trân trọng, Linh" },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Tinh thần làm việc\" tiếng Anh là gì?", "Which word means \"tinh thần làm việc\"?"], ["Morale", "Buy-in", "Initiative"], 0),
    mc(["\"Giao việc, uỷ quyền\" tiếng Anh là gì?", "What is \"giao việc\" in English?"], ["Streamline", "Delegate", "Micromanage"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Seldom we see such honesty.", "Seldom do we see such honesty.", "Seldom we do see such honesty."], 1, ["Sau seldom đảo trợ động từ lên trước chủ ngữ.", "After seldom the auxiliary comes before the subject."]),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Hardly had they arrived when the meeting began.", "Hardly they had arrived when the meeting began.", "Hardly had they arrived than the meeting began."], 0, ["Hardly đi với when.", "Hardly goes with when."]),
    fill("Not only ___ he lead the project, but he also trained the new staff. (do)", "did"),
    fill("Under no circumstances ___ you share this file. (should)", "should"),
    fill("No sooner had we sat down ___ the manager arrived.", "than"),
    fill("Without buy-in from the team, the plan will ___. (fail)", "fail"),
    order(["Never", "have", "I", "met", "such", "a", "fair", "boss."]),
    order(["Rarely", "does", "she", "cut", "corners", "on", "quality."]),
    listen("Not only did she delegate the work, but she also checked it.", ["Not only did she delegate the work, but she also checked it.", "She did not delegate the work, but she checked it.", "Not only she delegated the work, but she checked it."], 0),
    listen("Hardly had the meeting started when the lights went out.", ["The meeting started when the lights went out.", "Hardly had the meeting started when the lights went out.", "The lights went out before the meeting."], 1),
  ],
}, "c1");
