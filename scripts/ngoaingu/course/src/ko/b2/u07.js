/* Chương 7: Khác biệt văn hoá (다 보니: làm mãi thì…; (으)ㄹ수록: càng… càng…) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(7, {
  title: L("Khác biệt văn hoá", "Cultural differences"),
  cando: {
    vi: ["Nói kết quả của việc làm đi làm lại bằng ~다 보니", "Nói \"càng… càng…\" bằng ~(으)ㄹ수록", "Nói về hiểu lầm, định kiến và sự tôn trọng giữa các nền văn hoá"],
    en: ["I can give the result of doing something repeatedly with ~다 보니", "I can say \"the more… the more…\" with ~(으)ㄹ수록", "I can talk about misunderstandings, prejudice and respect between cultures"],
  },
  vocab: {
    title: L("Từ vựng: văn hoá và quan hệ", "Vocabulary: culture and relationships"),
    words: [
      { t: "문화 차이", vi: "khác biệt văn hoá", ipa: "munhwa chai", ex: "나라마다 문화 차이가 있어요.", exVi: "Mỗi nước có khác biệt văn hoá riêng." },
      { t: "예의", vi: "phép lịch sự", ipa: "yeui", ex: "어른께 예의를 지켜요.", exVi: "Mình giữ phép lịch sự với người lớn." },
      { t: "눈치", vi: "sự tinh ý, biết nhìn sắc mặt", ipa: "nunchi", ex: "한국에서는 눈치가 중요해요.", exVi: "Ở Hàn Quốc sự tinh ý rất quan trọng." },
      { t: "체면", vi: "thể diện", ipa: "chemyeon", ex: "체면 때문에 거절하지 못했어요.", exVi: "Vì giữ thể diện nên mình không từ chối được." },
      { t: "정", vi: "tình cảm gắn bó", ipa: "jeong", ex: "한국 사람들은 정이 많아요.", exVi: "Người Hàn giàu tình cảm gắn bó." },
      { t: "배려", vi: "sự quan tâm, nghĩ cho người khác", ipa: "baeryeo", ex: "친구의 배려에 감사했어요.", exVi: "Mình biết ơn sự quan tâm của bạn." },
      { t: "오해", vi: "hiểu lầm", ipa: "ohae", ex: "말이 달라서 오해가 생겼어요.", exVi: "Vì cách nói khác nhau nên đã có hiểu lầm." },
      { t: "편견", vi: "định kiến", ipa: "pyeongyeon", ex: "편견을 버리고 이야기해 봐요.", exVi: "Hãy bỏ định kiến và thử trò chuyện." },
      { t: "전통", vi: "truyền thống", ipa: "jeontong", ex: "전통 음식을 먹어 봤어요.", exVi: "Mình đã thử món ăn truyền thống." },
      { t: "다양성", vi: "sự đa dạng", ipa: "dayangseong", ex: "문화의 다양성을 존중해요.", exVi: "Mình tôn trọng sự đa dạng văn hoá." },
      { t: "존중해요", vi: "tôn trọng", ipa: "jonjunghaeyo", ex: "서로의 생각을 존중해요.", exVi: "Chúng mình tôn trọng suy nghĩ của nhau." },
      { t: "이해해요", vi: "hiểu, thông cảm", ipa: "ihaehaeyo", ex: "문화를 알면 사람을 이해해요.", exVi: "Biết văn hoá thì sẽ hiểu con người." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~다 보니, ~(으)ㄹ수록", "Grammar: ~다 보니, ~(으)ㄹ수록"),
    body: {
      point: L("Kết quả của việc làm lâu dài và \"càng… càng…\"", "The result of doing something for a while, and \"the more… the more…\""),
      rule: L(
        "~다 보니(까) = làm một việc liên tục/lặp lại thì nhận ra một kết quả hay một trạng thái mới. Động từ + 다 보니 + kết quả đã xảy ra (이야기하다 보니 눈치가 생겼어요). Vế sau không dùng mệnh lệnh hay lời rủ. " +
        "~(으)ㄹ수록 = càng… càng…. Động từ/tính từ có phụ âm cuối + 을수록 (많을수록), không có phụ âm cuối + ㄹ수록 (클수록); gốc ㄹ chỉ thêm 수록 (알수록, 길수록); ㅂ bất quy tắc: 어려울수록. Hay đi với 더, 점점.",
        "~다 보니(까) = after doing something continually, you notice a result or a new state. Verb + 다 보니 + a result that already happened. The second clause cannot be an order or a suggestion. " +
        "~(으)ㄹ수록 = the more… the more…. After a final consonant 을수록, otherwise ㄹ수록; stems ending in ㄹ add just 수록 (알수록); ㅂ-irregular: 어려울수록. Often with 더 or 점점."
      ),
      examples: [
        { t: "한국 사람들과 이야기하다 보니 눈치가 생겼어요.", vi: "Nói chuyện mãi với người Hàn nên mình dần biết ý hơn." },
        { t: "같이 살다 보니 문화 차이를 이해하게 됐어요.", vi: "Sống cùng nhau mãi nên mình hiểu được khác biệt văn hoá." },
        { t: "매일 김치를 먹다 보니 매운맛에 익숙해졌어요.", vi: "Ăn kim chi mỗi ngày nên mình quen với vị cay." },
        { t: "문화를 알수록 서로를 더 이해하게 돼요.", vi: "Càng hiểu văn hoá, chúng ta càng hiểu nhau hơn." },
        { t: "한국어는 배울수록 재미있어요.", vi: "Tiếng Hàn càng học càng thú vị." },
        { t: "문화 차이가 클수록 오해도 많아져요.", vi: "Khác biệt văn hoá càng lớn thì hiểu lầm càng nhiều." },
      ],
      quiz: [
        fill("한국 친구들과 이야기하___ 눈치가 생겼어요.", "다 보니", ["다 보니", "는 바람에", "도록"]),
        fill("문화를 알___ 서로를 더 이해하게 돼요.", "수록", ["수록", "을수록", "ㄹ수록"], ["Gốc ㄹ (알다) chỉ thêm 수록: 알수록.", "Stems ending in ㄹ (알다) add just 수록: 알수록."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["한국어는 배울수록 재미있어요.", "한국어는 배우을수록 재미있어요.", "한국어는 배우다수록 재미있어요."], 0),
        order(["문화 차이가", "클수록", "오해도", "많아져요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: làm quen với văn hoá Hàn", "Listening: getting used to Korean culture"),
    body: {
      dialog: [
        { who: "A", t: "란 씨, 처음에 한국 문화가 많이 낯설었죠?", vi: "Lan, lúc đầu văn hoá Hàn chắc rất lạ lẫm nhỉ?" },
        { who: "B", t: "네, 눈치가 중요하다는 걸 몰라서 오해도 있었어요.", vi: "Vâng, vì không biết sự tinh ý quan trọng nên cũng có hiểu lầm." },
        { who: "A", t: "지금은 어때요?", vi: "Bây giờ thì sao?" },
        { who: "B", t: "한국 친구들과 이야기하다 보니 눈치가 생겼어요.", vi: "Nói chuyện mãi với bạn Hàn nên mình dần biết ý hơn." },
        { who: "A", t: "문화 차이가 힘들지 않아요?", vi: "Khác biệt văn hoá có mệt không?" },
        { who: "B", t: "알수록 재미있어요. 한국 사람들은 정이 많고 배려도 많이 해요.", vi: "Càng hiểu càng thú vị. Người Hàn giàu tình cảm và hay quan tâm người khác." },
        { who: "A", t: "저도 편견을 버리고 이야기하다 보니 친구가 많아졌어요.", vi: "Mình cũng bỏ định kiến rồi nói chuyện mãi nên có thêm nhiều bạn." },
        { who: "B", t: "맞아요. 서로 존중하면 오해도 줄어요.", vi: "Đúng thế. Tôn trọng nhau thì hiểu lầm cũng giảm." },
      ],
      quiz: [
        mc(["Vì sao lúc đầu có hiểu lầm?", "Why were there misunderstandings at first?"], ["Không biết sự tinh ý quan trọng", "Nói tiếng chưa giỏi", "Không có bạn"], 0),
        mc(["Bây giờ Lan thấy văn hoá Hàn thế nào?", "How does Lan find Korean culture now?"], ["Càng hiểu càng thú vị", "Rất mệt", "Muốn về nước"], 0),
        listen("한국 친구들과 이야기하다 보니 눈치가 생겼어요.", ["한국 친구들과 이야기하다 보니 눈치가 생겼어요.", "한국 친구들과 이야기하는 바람에 눈치가 생겼어요.", "한국 친구들과 이야기할수록 눈치가 없어요."], 0),
        mc(["Lan nói người Hàn thế nào?", "How does Lan describe Koreans?"], ["Giàu tình cảm và biết quan tâm", "Lạnh lùng", "Ít nói"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: văn hoá và em", "Talk to the AI teacher: culture and you"),
    body: {
      goal: L("Kể điều đã thay đổi khi em làm quen văn hoá khác bằng ~다 보니 và nói cảm nhận bằng ~(으)ㄹ수록.", "Tell what changed as you got used to another culture with ~다 보니 and give feelings with ~(으)ㄹ수록."),
      mustUse: ["다 보니", "수록", "문화 차이", "오해"],
      opener: { t: "다른 나라의 문화를 경험해 본 적 있어요? 처음과 지금은 어떻게 달라요?", vi: "Bạn đã từng trải nghiệm văn hoá nước khác chưa? Lúc đầu và bây giờ khác nhau thế nào?" },
      persona: "new-friend",
      sit: "event",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~다 보니 và ~(으)ㄹ수록 đúng", "Uses ~다 보니 and ~(으)ㄹ수록 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: viết về khác biệt văn hoá", "Task: write about cultural differences"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về một khác biệt văn hoá em đã gặp, dùng ~다 보니 và ~(으)ㄹ수록.", "Write 4 to 5 sentences about a cultural difference you met, using ~다 보니 and ~(으)ㄹ수록."),
      model: { t: "한국 친구들과 이야기하다 보니 눈치가 생겼어요. 문화를 알수록 서로를 더 이해하게 돼요. 문화 차이가 클수록 오해도 많아지지만 서로 존중하면 괜찮아요.", vi: "Nói chuyện mãi với bạn Hàn nên mình dần biết ý hơn. Càng hiểu văn hoá, chúng ta càng hiểu nhau hơn. Khác biệt văn hoá càng lớn thì hiểu lầm càng nhiều, nhưng nếu tôn trọng nhau thì không sao." },
      rubric: R(["Kể được thay đổi và cảm nhận", "Tells a change and a feeling"], ["Dùng ~다 보니 và ~(으)ㄹ수록 đúng", "Uses ~다 보니 and ~(으)ㄹ수록 correctly"]),
    },
  },
  test: [
    mc(["\"눈치\" nghĩa là gì?", "What does 눈치 mean?"], ["Sự tinh ý, biết nhìn sắc mặt", "Thể diện", "Hiểu lầm"], 0),
    mc(["\"배려\" nghĩa là gì?", "What does 배려 mean?"], ["Sự quan tâm, nghĩ cho người khác", "Định kiến", "Truyền thống"], 0),
    mc(["\"오해\" nghĩa là gì?", "What does 오해 mean?"], ["Hiểu lầm", "Tôn trọng", "Phép lịch sự"], 0),
    mc(["\"편견\" nghĩa là gì?", "What does 편견 mean?"], ["Định kiến", "Sự đa dạng", "Tình cảm gắn bó"], 0),
    fill("매일 한국어를 공부하___ 실력이 늘었어요.", "다 보니", ["다 보니", "는 반면에", "도록"]),
    fill("친구와 같이 살___ 서로를 이해하게 됐어요.", "다 보니", ["다 보니", "는 바람에", "기는"]),
    fill("한국어는 배울___ 재미있어요.", "수록", ["수록", "때문", "동안"]),
    fill("문화 차이가 클___ 오해도 많아져요.", "수록", ["수록", "때문", "바람"]),
    order(["매일", "먹다", "보니", "매운맛에", "익숙해졌어요."]),
    order(["문화를", "알수록", "서로를", "더", "이해해요."]),
    listen("같이 살다 보니 문화 차이를 이해하게 됐어요.", ["같이 살다 보니 문화 차이를 이해하게 됐어요.", "같이 살수록 문화 차이를 이해하게 됐어요.", "같이 사는 바람에 문화 차이를 이해했어요."], 0),
    listen("한국어는 배울수록 재미있어요.", ["한국어는 배우다 보니 재미있어요.", "한국어는 배울수록 재미있어요.", "한국어는 배우기는 하지만 어려워요."], 1),
  ],
});
