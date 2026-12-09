/* Chương 3: Văn phong trang trọng và thân mật (register, văn học thuật cao) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(3, {
  title: L("Văn phong trang trọng và thân mật", "Formal and informal register"),
  cando: {
    vi: ["Chuyển đổi nhuần nhuyễn giữa văn phong thân mật và trang trọng", "Dùng câu bị động khách quan và từ học thuật cao", "Nhận ra văn phong không hợp với tình huống"],
    en: ["I can shift smoothly between informal and formal register", "I can use impersonal passives and high-level academic words", "I can spot register that does not fit the situation"],
  },
  vocab: {
    title: L("Từ vựng: văn phong học thuật cao", "Vocabulary: elevated academic style"),
    words: [
      { t: "ascertain", vi: "xác định chắc chắn, làm rõ", ipa: "ˌæsərˈteɪn", ex: "The committee sought to ascertain the cause of the delay.", exVi: "Hội đồng tìm cách xác định nguyên nhân của sự chậm trễ." },
      { t: "commence", vi: "bắt đầu (trang trọng)", ipa: "kəˈmɛns", ex: "The ceremony will commence at noon.", exVi: "Buổi lễ sẽ bắt đầu vào buổi trưa." },
      { t: "endeavour", vi: "nỗ lực, cố gắng (trang trọng)", ipa: "ɛnˈdɛvər", ex: "We shall endeavour to reply within two days.", exVi: "Chúng tôi sẽ cố gắng trả lời trong hai ngày." },
      { t: "notwithstanding", vi: "mặc dù, bất chấp", ipa: "ˌnɑtwɪθˈstændɪŋ", ex: "Notwithstanding the objections, the plan went ahead.", exVi: "Bất chấp các phản đối, kế hoạch vẫn được tiến hành." },
      { t: "pursuant to", vi: "căn cứ theo, theo quy định của", ipa: "pərˈsuənt tu", ex: "The fee is charged pursuant to clause four.", exVi: "Khoản phí được thu căn cứ theo điều bốn." },
      { t: "hitherto", vi: "cho đến nay, từ trước tới giờ", ipa: "ˌhɪðərˈtu", ex: "The data hitherto available was incomplete.", exVi: "Dữ liệu có sẵn từ trước đến nay chưa đầy đủ." },
      { t: "reside", vi: "cư trú (trang trọng)", ipa: "rɪˈzaɪd", ex: "Applicants must reside in the region.", exVi: "Người nộp đơn phải cư trú trong khu vực." },
      { t: "forthwith", vi: "ngay lập tức (văn bản pháp lý)", ipa: "ˌfɔrθˈwɪθ", ex: "The tenant must vacate the premises forthwith.", exVi: "Người thuê phải rời khỏi nhà ngay lập tức." },
      { t: "kid around", vi: "đùa giỡn (thân mật)", ipa: "kɪd əˈraʊnd", ex: "We kid around a lot in the office.", exVi: "Chúng tôi hay đùa giỡn trong văn phòng." },
      { t: "colloquial", vi: "thông tục, văn nói", ipa: "kəˈloʊkwiəl", ex: "That phrase is too colloquial for a thesis.", exVi: "Cụm đó quá thông tục cho một luận văn." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: bị động khách quan và chuyển văn phong", "Grammar: impersonal passives and register shifts"),
    body: {
      point: L("Văn phong trang trọng dùng bị động khách quan, danh từ trừu tượng; văn phong thân mật dùng động từ ngắn, rút gọn", "Formal style uses impersonal passives and abstract nouns; informal uses short verbs and contractions"),
      rule: L(
        "Cấu trúc khách quan: It is widely believed that…, The suspect is said to have…, It has been argued that… thay cho 'People think…'. Động từ trang trọng thay động từ ngắn: commence (start), ascertain (find out), reside (live). " +
        "Văn thân mật dùng rút gọn, cụm động từ và từ lóng: I can't be bothered, We'll sort it out. Hai văn phong không nên trộn: viết 'Hi, we shall commence the thing' nghe lạ. " +
        "Với người cùng chức vụ nên giữ trung tính. Đảo ngữ trang trọng như Should you require assistance… thay cho If you need help… Hãy chọn văn phong theo người nhận, mục đích và kênh (email, báo cáo, tin nhắn).",
        "Impersonal structures: It is widely believed that…, The suspect is said to have…, It has been argued that… replace 'People think…'. Formal verbs replace short ones: commence (start), ascertain (find out), reside (live). " +
        "Informal writing uses contractions, phrasal verbs and slang: I can't be bothered, We'll sort it out. The two registers should not be mixed: 'Hi, we shall commence the thing' sounds odd. " +
        "With peers, stay neutral. Formal inversion such as Should you require assistance… replaces If you need help… Choose register by reader, purpose and channel (email, report, text message)."
      ),
      examples: [
        { t: "It is widely believed that the policy has failed.", vi: "Người ta tin rộng rãi rằng chính sách đã thất bại." },
        { t: "The minister is said to have resigned.", vi: "Bộ trưởng được cho là đã từ chức." },
        { t: "Should you require further assistance, please do not hesitate to contact us.", vi: "Nếu quý vị cần thêm hỗ trợ, xin đừng ngần ngại liên hệ." },
        { t: "Cheers, we'll sort it out tomorrow.", vi: "Cảm ơn nhé, mai mình xử lý." },
        { t: "The study commenced in 2019 and ascertained several key factors.", vi: "Nghiên cứu bắt đầu năm 2019 và xác định được vài yếu tố then chốt." },
      ],
      quiz: [
        mc(["Chọn dạng trang trọng cho 'People say he left'.", "Choose the formal form of 'People say he left'."], ["He is said to have left.", "He's reckoned gone.", "They say he left."], 0),
        fill("___ you require assistance, please contact us. (Should)", "Should"),
        mc(["Từ nào trang trọng nhất?", "Which word is the most formal?"], ["start", "begin", "commence"], 2),
        order(["It", "is", "widely", "believed", "that", "prices", "will", "rise."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: hai cách nói cùng một việc", "Listening: two ways to say the same thing"),
    body: {
      dialog: [
        { who: "A", t: "Hey, did you get the email about the meeting? It's a bit of a mouthful.", vi: "Này, cậu nhận email về cuộc họp chưa? Nó hơi dài dòng." },
        { who: "B", t: "Yes. It says the session will commence at nine, pursuant to the new policy.", vi: "Rồi. Nó ghi phiên họp sẽ bắt đầu lúc chín giờ, theo chính sách mới." },
        { who: "A", t: "Such a stuffy tone. Why not just say it starts at nine?", vi: "Giọng gì mà cứng nhắc. Sao không nói thẳng là chín giờ bắt đầu?" },
        { who: "B", t: "Because it goes to the board. Hitherto we have always used a formal style for them.", vi: "Vì nó gửi cho hội đồng. Từ trước đến nay chúng ta luôn dùng văn phong trang trọng với họ." },
        { who: "A", t: "Fair enough. And attendees must reside in the region, apparently.", vi: "Cũng đúng. Nghe nói người tham dự phải cư trú trong khu vực." },
        { who: "B", t: "Notwithstanding that rule, remote staff can join online.", vi: "Bất chấp quy định đó, nhân viên từ xa vẫn có thể tham gia trực tuyến." },
        { who: "A", t: "Great. I'll keep my jokes colloquial for the coffee break, then.", vi: "Tuyệt. Vậy tôi để dành các câu đùa thân mật cho giờ giải lao." },
      ],
      quiz: [
        mc(["Phiên họp bắt đầu lúc mấy giờ?", "When does the session begin?"], ["Nine", "Ten", "Noon"], 0),
        mc(["Vì sao email dùng văn phong trang trọng?", "Why is the email formal?"], ["It goes to the board", "It is a joke", "It is for friends"], 0),
        mc(["Nhân viên từ xa có thể làm gì?", "What can remote staff do?"], ["Join online", "Skip the meeting", "Vote later"], 0),
        listen("Hitherto we have always used a formal style.", ["Hitherto we have always used a formal style.", "We have never used a formal style.", "Here we have a formal style."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: đổi giọng theo người nghe", "Talk to the AI teacher: shifting register"),
    body: {
      goal: L("Nói cùng một thông báo hai lần: một cho bạn bè (thân mật) và một cho hội đồng (trang trọng), dùng bị động khách quan và Should you…", "Give the same announcement twice: once to a friend (informal) and once to a board (formal), using an impersonal passive and Should you…"),
      mustUse: ["It is widely believed", "Should you require", "commence", "notwithstanding"],
      opener: { t: "Imagine the office will close early on Friday. First tell your friend, then announce it to the board. Go ahead.", vi: "Hãy tưởng tượng văn phòng sẽ đóng cửa sớm vào thứ Sáu. Trước tiên nói với bạn, rồi thông báo cho hội đồng. Bắt đầu nhé." },
      persona: "new-friend",
      sit: "meeting",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết hai phiên bản của một thông báo", "Task: write two versions of a notice"),
    body: {
      kind: "write",
      prompt: L("Viết 3 câu thân mật cho bạn và 4 câu trang trọng cho ban quản lý về cùng một thay đổi lịch. Dùng ít nhất hai từ trong bài.", "Write 3 informal sentences to a friend and 4 formal sentences to management about the same schedule change. Use at least two words from the lesson."),
      model: { t: "Hey, heads up: we're starting at nine now, so don't be late! Dear Sir or Madam, the workshop will commence at nine o'clock, pursuant to the revised timetable. It is widely believed that an earlier start improves attendance. Should you require any further information, please do not hesitate to contact me.", vi: "Này, báo trước nhé: giờ mình bắt đầu lúc chín giờ, đừng đến muộn! Kính gửi quý vị, buổi hội thảo sẽ bắt đầu lúc chín giờ theo lịch trình điều chỉnh. Người ta tin rộng rãi rằng bắt đầu sớm sẽ tăng số người tham dự. Nếu cần thêm thông tin, xin đừng ngần ngại liên hệ với tôi." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Bắt đầu\" (trang trọng) là gì?", "Which is the formal word for \"start\"?"], ["Kick off", "Commence", "Get going"], 1),
    mc(["\"Thông tục, văn nói\" là gì?", "Which word means \"văn nói, thông tục\"?"], ["Colloquial", "Forthwith", "Hitherto"], 0),
    mc(["Câu nào trang trọng?", "Which sentence is formal?"], ["Let's sort it out.", "It has been argued that the plan is flawed.", "I can't be bothered."], 1),
    mc(["'Notwithstanding' gần nghĩa nhất với?", "'Notwithstanding' is closest to?"], ["Despite", "Because of", "Instead of"], 0),
    fill("The fee is charged ___ to clause four. (pursuant)", "pursuant"),
    fill("Applicants must ___ in the region. (reside)", "reside"),
    fill("We shall ___ to reply within two days. (endeavour)", "endeavour"),
    fill("The tenant must leave the premises ___. (forthwith)", "forthwith"),
    order(["The", "minister", "is", "said", "to", "have", "resigned."]),
    order(["Should", "you", "need", "help,", "please", "contact", "us."]),
    listen("The ceremony will commence at noon.", ["The ceremony will commence at noon.", "The ceremony commenced last noon.", "There is no ceremony at noon."], 0),
    listen("That phrase is too colloquial for a thesis.", ["That phrase is too colloquial for a thesis.", "That phrase is perfect for a thesis.", "A thesis has no phrases."], 0),
  ],
}, "c2");
