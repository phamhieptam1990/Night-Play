/* TOPIK 3: TOPIK I ôn từ vựng + ngữ pháp (đề tự soạn): chọn từ/đuôi nối đúng cho chỗ trống */
const { L, mc, fill, order, listen, unit, R_ASK } = require("./k");
module.exports = unit(3, {
  title: L("TOPIK I: ôn từ vựng và ngữ pháp (chờ người bản ngữ duyệt)", "TOPIK I: vocabulary and grammar review (awaiting native-speaker review)"),
  cando: {
    vi: ["Chọn đúng từ hoặc đuôi nối cho chỗ trống", "Phân biệt ~아/어서 và ~(으)니까 (chỉ lý do)", "Dùng cặp từ trái nghĩa trong câu mô tả"],
    en: ["I can choose the right word or connective for a blank", "I can tell ~아/어서 from ~(으)니까 (reasons)", "I can use opposite pairs in descriptions"],
  },
  vocab: {
    title: L("Từ vựng: tính từ hay gặp trong đề", "Vocabulary: adjectives common in exams"),
    words: [
      { t: "편리해요", vi: "tiện lợi", ipa: "pyeollihaeyo", ex: "지하철은 아주 편리해요.", exVi: "Tàu điện ngầm rất tiện." },
      { t: "불편해요", vi: "bất tiện", ipa: "bulpyeonhaeyo", ex: "이 의자는 불편해요.", exVi: "Cái ghế này không thoải mái." },
      { t: "복잡해요", vi: "phức tạp, đông đúc", ipa: "bokjaphaeyo", ex: "출근 시간에는 길이 복잡해요.", exVi: "Giờ đi làm đường đông đúc." },
      { t: "깨끗해요", vi: "sạch sẽ", ipa: "kkaekkeuthaeyo", ex: "방이 정말 깨끗해요.", exVi: "Phòng thật sạch." },
      { t: "위험해요", vi: "nguy hiểm", ipa: "wiheomhaeyo", ex: "밤길은 위험해요.", exVi: "Đường ban đêm nguy hiểm." },
      { t: "안전해요", vi: "an toàn", ipa: "anjeonhaeyo", ex: "이 동네는 안전해요.", exVi: "Khu này an toàn." },
      { t: "유명해요", vi: "nổi tiếng", ipa: "yumyeonghaeyo", ex: "이 식당은 아주 유명해요.", exVi: "Nhà hàng này rất nổi tiếng." },
      { t: "중요해요", vi: "quan trọng", ipa: "jungyohaeyo", ex: "시간 약속이 중요해요.", exVi: "Giữ hẹn đúng giờ rất quan trọng." },
      { t: "필요해요", vi: "cần thiết", ipa: "piryohaeyo", ex: "우산이 필요해요.", exVi: "Cần một cái ô." },
      { t: "비슷해요", vi: "giống nhau, tương tự", ipa: "biseushaeyo", ex: "두 가방이 비슷해요.", exVi: "Hai cái túi giống nhau." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~아/어서 và ~(으)니까", "Grammar: ~아/어서 vs ~(으)니까"),
    body: {
      point: L("Hai cách nói lý do: ~아/어서 và ~(으)니까", "Two ways to give a reason: ~아/어서 and ~(으)니까"),
      rule: L(
        "Cả hai đều là \"vì ... nên\". Khác biệt hay ra đề: sau ~아/어서 KHÔNG đặt câu mệnh lệnh (~(으)세요) hay rủ (~(으)ㄹ까요?, ~ㅂ시다); sau ~(으)니까 thì được. " +
        "~아/어서 không gắn thì quá khứ (아파서, không phải 아팠어서); ~(으)니까 gắn được (아팠으니까). ~아/어서 còn nghĩa \"rồi\" nối hai hành động (친구를 만나서 영화를 봤어요). Ví dụ gốc: 하다→해서, 먹다→먹어서, 가다→가서.",
        "Both mean \"because\". A favourite exam point: after ~아/어서 you cannot put a command (~(으)세요) or suggestion (~(으)ㄹ까요?, ~ㅂ시다); after ~(으)니까 you can. " +
        "~아/어서 takes no tense marker (아파서, not 아팠어서); ~(으)니까 does (아팠으니까). ~아/어서 also means \"and then\" for sequences (친구를 만나서 영화를 봤어요). Stems: 하다→해서, 먹다→먹어서, 가다→가서."
      ),
      examples: [
        { t: "비가 와서 집에 있었어요.", vi: "Vì mưa nên mình ở nhà." },
        { t: "비가 오니까 우산을 가져가세요.", vi: "Vì mưa nên hãy mang ô." },
        { t: "길이 복잡해서 지하철을 탔어요.", vi: "Đường đông nên mình đi tàu điện." },
        { t: "시간이 없으니까 빨리 갑시다.", vi: "Vì không có thời gian nên đi nhanh nào." },
        { t: "시장에 가서 과일을 샀어요.", vi: "Mình đến chợ rồi mua trái cây." },
      ],
      quiz: [
        fill("날씨가 추우___ 따뜻하게 입으세요.", "니까", ["니까", "서", "지만"], ["Sau đó là mệnh lệnh nên dùng ~(으)니까.", "A command follows, so use ~(으)니까."]),
        fill("머리가 아파___ 병원에 갔어요.", "서", ["서", "니까", "으면"]),
        mc(["Câu nào sai?", "Which sentence is wrong?"], ["바빠서 같이 갑시다.", "바빠서 못 갔어요.", "바쁘니까 먼저 가세요."], 0),
        order(["길이", "복잡해서", "늦었어요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: nói về chỗ ở", "Listening: talking about housing"),
    body: {
      dialog: [
        { who: "A", t: "새 집은 어때요? 학교에서 멀지 않아요?", vi: "Nhà mới thế nào? Không xa trường à?" },
        { who: "B", t: "가까워서 아주 편리해요. 걸어서 십 분이에요.", vi: "Gần nên rất tiện. Đi bộ mười phút." },
        { who: "A", t: "동네는 안전해요?", vi: "Khu đó có an toàn không?" },
        { who: "B", t: "네, 밤에도 사람이 많아서 안전해요.", vi: "Có, ban đêm cũng đông người nên an toàn." },
        { who: "A", t: "그런데 방이 좀 좁다고 했죠?", vi: "Nhưng bạn nói phòng hơi hẹp đúng không?" },
        { who: "B", t: "맞아요. 좁지만 깨끗해요.", vi: "Đúng vậy. Hẹp nhưng sạch." },
        { who: "A", t: "다음에 놀러 가도 돼요?", vi: "Lần sau mình đến chơi được không?" },
        { who: "B", t: "그럼요. 주말에 오세요.", vi: "Dĩ nhiên. Cuối tuần cứ đến nhé." },
      ],
      quiz: [
        mc(["Vì sao nhà mới tiện?", "Why is the new home convenient?"], ["Gần trường", "Có nhiều phòng", "Giá rẻ"], 0),
        mc(["Phòng như thế nào?", "What is the room like?"], ["Hẹp nhưng sạch", "Rộng nhưng bẩn", "Cũ và tối"], 0),
        mc(["Vì sao khu đó an toàn?", "Why is the area safe?"], ["Ban đêm vẫn đông người", "Có cảnh sát", "Có đèn mới"], 0),
        listen("가까워서 아주 편리해요.", ["가까워서 아주 편리해요.", "가까우니까 같이 가요.", "멀어서 아주 불편해요."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tả nơi mình sống", "Talk to the AI teacher: describe where you live"),
    body: {
      goal: L("Tả nhà hoặc khu em sống bằng ít nhất ba tính từ, giải thích lý do bằng ~아/어서 và đưa lời khuyên bằng ~(으)니까.", "Describe your home or area with at least three adjectives, give reasons with ~아/어서 and advice with ~(으)니까."),
      mustUse: ["편리해요", "깨끗해요", "해서", "니까"],
      opener: { t: "어디에 살아요? 그곳은 어때요?", vi: "Bạn sống ở đâu? Nơi đó thế nào?" },
      persona: "buddy",
      sit: "studygroup",
      rubric: R_ASK(["Dùng ~아/어서 và ~(으)니까 đúng chỗ", "Uses ~아/어서 and ~(으)니까 in the right places"]),
    },
  },
  task: {
    title: L("Bài tập: tả khu phố của em", "Task: describe your neighbourhood"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu về khu em ở: một ưu điểm kèm lý do (~아/어서), một khuyết điểm và một lời khuyên cho người mới đến (~(으)니까).", "Say 3 to 4 sentences about your area: one plus point with a reason (~아/어서), one drawback, and advice for a newcomer (~(으)니까)."),
      model: { t: "우리 동네는 지하철역이 가까워서 편리해요. 하지만 출근 시간에는 길이 복잡해요. 복잡하니까 일찍 나오세요.", vi: "Khu mình gần ga tàu nên tiện. Nhưng giờ đi làm đường đông. Vì đông nên hãy ra khỏi nhà sớm." },
      rubric: R_ASK(["Có ưu điểm, khuyết điểm, lời khuyên", "Gives a plus, a drawback and advice"]),
    },
  },
  test: [
    mc(["\"편리해요\" trái nghĩa với từ nào?", "Which word is the opposite of 편리해요?"], ["불편해요", "필요해요", "유명해요"], 0),
    mc(["\"위험해요\" trái nghĩa với từ nào?", "Which word is the opposite of 위험해요?"], ["안전해요", "복잡해요", "비슷해요"], 0),
    mc(["\"중요해요\" nghĩa là gì?", "What does 중요해요 mean?"], ["Quan trọng", "Giống nhau", "Sạch sẽ"], 0),
    mc(["Câu nào đúng ngữ pháp?", "Which sentence is correct?"], ["피곤해서 일찍 잤어요.", "피곤해서 일찍 주무세요.", "피곤했어서 일찍 잤어요."], 0),
    mc(["Chỗ trống cần ~(으)니까: \"배가 고프___ 같이 먹읍시다.\" Đáp án?", "Blank needs ~(으)니까: \"배가 고프___ 같이 먹읍시다.\" Which?"], ["니까", "서", "지만"], 0),
    mc(["\"친구를 만나서 영화를 봤어요\" 서 chỉ ý nào?", "What does 서 show in \"친구를 만나서 영화를 봤어요\"?"], ["Hành động nối tiếp (rồi)", "Lý do", "Đối lập"], 0),
    fill("이 방은 ___ 기분이 좋아요.", "깨끗해서", ["깨끗해서", "깨끗하니까", "깨끗하지만"]),
    fill("길이 ___ 택시를 탔어요.", "복잡해서", ["복잡해서", "복잡하세요", "복잡할까요"]),
    fill("비가 오___ 우산을 가져가세요.", "니까", ["니까", "서", "고"]),
    order(["이", "식당은", "아주", "유명해요."]),
    listen("두 가방이 비슷해요.", ["두 가방이 비슷해요.", "두 가방이 필요해요.", "두 가방이 불편해요."], 0),
    listen("이 동네는 안전해서 좋아요.", ["이 동네는 안전해서 좋아요.", "이 동네는 위험해서 싫어요.", "이 동네는 안전하니까 가요."], 0),
  ],
});
