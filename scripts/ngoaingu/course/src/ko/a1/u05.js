/* Chương 5: Việc hằng ngày (아요/어요, 에, 안, 았/었어요) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(5, {
  title: L("Việc hằng ngày", "Daily routine"),
  cando: {
    vi: ["Nói các việc làm hằng ngày bằng đuôi 아요/어요", "Nói giờ làm việc với 에 và phủ định với 안", "Nói việc đã làm hôm qua bằng 았/었어요"],
    en: ["I can describe daily activities with 아요/어요", "I can say when with 에 and negate with 안", "I can say what I did yesterday with 았/었어요"],
  },
  vocab: {
    title: L("Từ vựng: hoạt động hằng ngày", "Vocabulary: daily activities"),
    words: [
      { t: "일어나요", vi: "thức dậy", ipa: "ireonayo", ex: "아침 일곱 시에 일어나요.", exVi: "Mình thức dậy lúc 7 giờ sáng." },
      { t: "자요", vi: "ngủ", ipa: "jayo", ex: "밤 열 시에 자요.", exVi: "Mình đi ngủ lúc 10 giờ đêm." },
      { t: "가요", vi: "đi", ipa: "gayo", ex: "저는 매일 학교에 가요.", exVi: "Mình đi học mỗi ngày." },
      { t: "와요", vi: "đến", ipa: "wayo", ex: "친구가 우리 집에 와요.", exVi: "Bạn đến nhà mình." },
      { t: "먹어요", vi: "ăn", ipa: "meogeoyo", ex: "아침에 빵을 먹어요.", exVi: "Buổi sáng mình ăn bánh mì." },
      { t: "마셔요", vi: "uống", ipa: "masyeoyo", ex: "아침에 우유를 마셔요.", exVi: "Buổi sáng mình uống sữa." },
      { t: "봐요", vi: "xem, nhìn", ipa: "bwayo", ex: "저녁에 텔레비전을 봐요.", exVi: "Buổi tối mình xem tivi." },
      { t: "공부해요", vi: "học bài", ipa: "gongbuhaeyo", ex: "오후에 공부해요.", exVi: "Buổi chiều mình học bài." },
      { t: "아침", vi: "buổi sáng", ipa: "achim", ex: "아침에 일어나요.", exVi: "Buổi sáng mình thức dậy." },
      { t: "저녁", vi: "buổi tối", ipa: "jeonyeok", ex: "저녁에 숙제를 해요.", exVi: "Buổi tối mình làm bài tập." },
      { t: "매일", vi: "mỗi ngày", ipa: "maeil", ex: "매일 공부해요.", exVi: "Mình học bài mỗi ngày." },
      { t: "텔레비전", vi: "tivi", ipa: "tellebijeon", ex: "텔레비전을 봐요.", exVi: "Mình xem tivi." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 아요/어요, 에, 안, 았/었어요", "Grammar: 아요/어요, 에, 안, 았/었어요"),
    body: {
      point: L("Nói việc hằng ngày: đuôi 해요체, 에, 안 và thì quá khứ", "Daily activities: polite endings, 에, 안 and the past tense"),
      rule: L(
        "Đuôi lịch sự 해요체: thân động từ + 아요 (nếu nguyên âm cuối là ㅏ/ㅗ: 가요, 와요, 봐요) hoặc 어요 (còn lại: 먹어요), động từ 하다 thành 해요 (공부해요). " +
        "에 sau giờ/thời gian = \"vào lúc\" (일곱 시에); 에 sau nơi chốn khi đi/đến = \"đến\" (학교에 가요). Tân ngữ: 을 sau phụ âm, 를 sau nguyên âm (텔레비전을 봐요). " +
        "Phủ định: đặt 안 trước động từ (안 가요); với 하다 thì 공부 안 해요. Quá khứ: 았어요/었어요/했어요 (갔어요, 먹었어요, 공부했어요).",
        "Polite 해요 style: verb stem + 아요 (if the last vowel is ㅏ/ㅗ: 가요, 와요, 봐요) or 어요 (otherwise: 먹어요); 하다 becomes 해요 (공부해요). " +
        "에 after a time = \"at\" (일곱 시에); after a place with go/come = \"to\" (학교에 가요). Object particle: 을 after a consonant, 를 after a vowel (텔레비전을 봐요). " +
        "Negative: put 안 before the verb (안 가요); with 하다 verbs: 공부 안 해요. Past: 았어요/었어요/했어요 (갔어요, 먹었어요, 공부했어요)."
      ),
      examples: [
        { t: "아침 일곱 시에 일어나요.", vi: "Mình thức dậy lúc 7 giờ sáng." },
        { t: "저는 매일 학교에 가요.", vi: "Mình đi học mỗi ngày." },
        { t: "저녁에 텔레비전을 봐요.", vi: "Buổi tối mình xem tivi." },
        { t: "오늘은 학교에 안 가요.", vi: "Hôm nay mình không đi học." },
        { t: "어제는 텔레비전을 봤어요.", vi: "Hôm qua mình đã xem tivi." },
        { t: "열 시에 자요.", vi: "Mình đi ngủ lúc 10 giờ." },
      ],
      quiz: [
        fill("저는 아침 일곱 시___ 일어나요.", "에", ["에", "을", "는"], ["Sau giờ giấc dùng 에 (vào lúc).", "Use 에 after a time (at)."]),
        mc(["Phủ định của \"가요\" là gì?", "What is the negative of 가요?"], ["안 가요.", "가요 안.", "안이 가요."], 0),
        order(["저는", "매일", "학교에", "가요."]),
        mc(["Quá khứ của \"먹어요\" là gì?", "What is the past of 먹어요?"], ["먹었어요.", "먹았어요.", "먹겠어요."], 0, ["Nguyên âm ㅓ nên dùng 었어요.", "The vowel ㅓ takes 었어요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: một ngày của Min-su", "Listening: Min-su's day"),
    body: {
      dialog: [
        { who: "A", t: "민수 씨, 매일 몇 시에 일어나요?", vi: "Min-su, mỗi ngày bạn thức dậy lúc mấy giờ?" },
        { who: "B", t: "저는 아침 여섯 시에 일어나요.", vi: "Mình thức dậy lúc 6 giờ sáng." },
        { who: "A", t: "와, 일찍 일어나요! 아침에 뭐 먹어요?", vi: "Ồ, bạn dậy sớm thế! Buổi sáng bạn ăn gì?" },
        { who: "B", t: "빵을 먹어요. 우유도 마셔요.", vi: "Mình ăn bánh mì. Mình cũng uống sữa." },
        { who: "A", t: "저녁에는 뭐 해요?", vi: "Buổi tối bạn làm gì?" },
        { who: "B", t: "텔레비전을 봐요. 숙제도 해요.", vi: "Mình xem tivi. Mình cũng làm bài tập." },
        { who: "A", t: "몇 시에 자요?", vi: "Bạn đi ngủ lúc mấy giờ?" },
        { who: "B", t: "열 시에 자요.", vi: "Mình đi ngủ lúc 10 giờ." },
      ],
      quiz: [
        mc(["Min-su thức dậy lúc mấy giờ?", "What time does Min-su get up?"], ["5:00", "6:00", "7:00"], 1),
        mc(["Buổi sáng Min-su uống gì?", "What does Min-su drink in the morning?"], ["Nước", "Sữa", "Trà"], 1),
        listen("저녁에 텔레비전을 봐요.", ["저녁에 텔레비전을 봐요.", "아침에 텔레비전을 봐요.", "저녁에 공부해요."], 0),
        mc(["Min-su đi ngủ lúc mấy giờ?", "What time does Min-su go to bed?"], ["9:00", "10:00", "8:00"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: một ngày của bạn", "Talk to the AI teacher: your day"),
    body: {
      goal: L("Nói giờ thức dậy, đi học, đi ngủ và một việc em làm hằng ngày.", "Say when you get up, go to school and go to bed, plus one daily activity."),
      mustUse: ["일어나요", "에 가요", "매일", "자요"],
      opener: { t: "안녕하세요! 저는 매일 여섯 시에 일어나요. 란 씨는요?", vi: "Xin chào! Mình thức dậy lúc 6 giờ mỗi ngày. Còn bạn?" },
      persona: "buddy",
      sit: "neighbor",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng đuôi 아요/어요 và 에 đúng", "Uses 아요/어요 and 에 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: một ngày của em", "Task: your day"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 câu: mấy giờ em thức dậy, mấy giờ đi học, buổi tối làm gì, mấy giờ đi ngủ.", "Say 4 sentences: when you get up, when you go to school, what you do in the evening and when you go to bed."),
      model: { t: "저는 여섯 시에 일어나요. 일곱 시에 학교에 가요. 저녁에 텔레비전을 봐요. 열 시에 자요.", vi: "Mình thức dậy lúc 6 giờ. Mình đi học lúc 7 giờ. Buổi tối mình xem tivi. Mình đi ngủ lúc 10 giờ." },
      rubric: R(["Có giờ dậy, đi học, đi ngủ", "Includes wake-up, school and bedtime"], ["Dùng 에 và đuôi 아요/어요 đúng", "Uses 에 and 아요/어요 correctly"]),
    },
  },
  test: [
    mc(["\"일어나요\" nghĩa là gì?", "What does 일어나요 mean?"], ["Thức dậy", "Đi ngủ", "Ăn"], 0),
    mc(["\"매일\" nghĩa là gì?", "What does 매일 mean?"], ["Mỗi ngày", "Hôm qua", "Buổi tối"], 0),
    mc(["\"마셔요\" nghĩa là gì?", "What does 마셔요 mean?"], ["Uống", "Ăn", "Xem"], 0),
    mc(["Chữ \"안\" trước động từ làm gì?", "What does 안 do before a verb?"], ["Phủ định", "Hỏi", "Quá khứ"], 0),
    fill("아침 여덟 시___ 학교에 가요.", "에", ["에", "을", "도"]),
    fill("저는 텔레비전___ 봐요.", "을", ["을", "를", "가"], ["텔레비전 có phụ âm cuối nên dùng 을.", "텔레비전 has a final consonant, so use 을."]),
    fill("어제 학교에 ___.", "갔어요", ["갔어요", "가요", "안 가요"]),
    fill("오늘은 공부 ___ 해요.", "안", ["안", "에", "도"]),
    order(["저는", "열", "시에", "자요."]),
    order(["저는", "우유를", "마셔요."]),
    listen("아침에 우유를 마셔요.", ["아침에 우유를 마셔요.", "저녁에 우유를 마셔요.", "아침에 빵을 먹어요."], 0),
    listen("어제 텔레비전을 봤어요.", ["오늘 텔레비전을 봐요.", "어제 공부했어요.", "어제 텔레비전을 봤어요."], 2),
  ],
});
