/* Chương 3: Xã hội già hoá ((으)ㄹ 뿐만 아니라: không chỉ… mà còn; 는 한: chừng nào còn) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(3, {
  title: L("Xã hội già hoá", "An ageing society"),
  cando: {
    vi: ["Nêu hai mặt của một vấn đề bằng ~(으)ㄹ 뿐만 아니라", "Nói điều kiện \"chừng nào còn…\" bằng ~는 한", "Nói về già hoá dân số và phúc lợi"],
    en: ["I can add a second point with ~(으)ㄹ 뿐만 아니라", "I can say \"as long as…\" with ~는 한", "I can talk about population ageing and welfare"],
  },
  vocab: {
    title: L("Từ vựng: già hoá dân số", "Vocabulary: population ageing"),
    words: [
      { t: "고령화", vi: "già hoá dân số", ipa: "goryeonghwa", ex: "고령화는 큰 사회 문제예요.", exVi: "Già hoá dân số là một vấn đề xã hội lớn." },
      { t: "저출산", vi: "tỷ lệ sinh thấp", ipa: "jeochulsan", ex: "저출산 때문에 아이가 줄어요.", exVi: "Vì tỷ lệ sinh thấp nên trẻ em giảm." },
      { t: "노인", vi: "người già", ipa: "noin", ex: "노인에게 자리를 양보해요.", exVi: "Mình nhường chỗ cho người già." },
      { t: "연금", vi: "lương hưu", ipa: "yeongeum", ex: "연금으로 생활하는 노인이 많아요.", exVi: "Có nhiều người già sống bằng lương hưu." },
      { t: "복지", vi: "phúc lợi", ipa: "bokji", ex: "복지가 좋은 나라에서 살고 싶어요.", exVi: "Mình muốn sống ở đất nước có phúc lợi tốt." },
      { t: "돌봄", vi: "việc chăm sóc", ipa: "dolbom", ex: "아이 돌봄 서비스가 늘고 있어요.", exVi: "Dịch vụ chăm sóc trẻ đang tăng lên." },
      { t: "은퇴해요", vi: "nghỉ hưu", ipa: "euntoehaeyo", ex: "많은 사람이 육십 살쯤 은퇴해요.", exVi: "Nhiều người nghỉ hưu vào khoảng sáu mươi tuổi." },
      { t: "평균 수명", vi: "tuổi thọ trung bình", ipa: "pyeonggyun sumyeong", ex: "평균 수명이 점점 길어져요.", exVi: "Tuổi thọ trung bình dài ra dần." },
      { t: "인구", vi: "dân số", ipa: "ingu", ex: "이 도시는 인구가 많아요.", exVi: "Thành phố này đông dân." },
      { t: "세대", vi: "thế hệ", ipa: "sedae", ex: "젊은 세대와 노인 세대는 생각이 달라요.", exVi: "Thế hệ trẻ và thế hệ già nghĩ khác nhau." },
      { t: "노후", vi: "tuổi già, cuộc sống sau này", ipa: "nohu", ex: "노후를 위해 돈을 모아요.", exVi: "Mình tiết kiệm tiền cho tuổi già." },
      { t: "부양해요", vi: "phụng dưỡng", ipa: "buyanghaeyo", ex: "자녀가 부모님을 부양해요.", exVi: "Con cái phụng dưỡng cha mẹ." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㄹ 뿐만 아니라, ~는 한", "Grammar: ~(으)ㄹ 뿐만 아니라, ~는 한"),
    body: {
      point: L("Thêm ý thứ hai và nói điều kiện \"chừng nào còn\"", "Adding a second point and saying \"as long as\""),
      rule: L(
        "~(으)ㄹ 뿐만 아니라 = không chỉ… mà còn…. Động từ/tính từ + (으)ㄹ 뿐만 아니라 (돌볼 뿐만 아니라, 좋을 뿐만 아니라); danh từ + 뿐만 아니라 (한국뿐만 아니라). Vế sau thường có 도. " +
        "~는 한 = chừng nào còn…, miễn là…. Động từ (và 있다/없다) + 는 한: 노력하는 한, 사람이 있는 한. Vế sau nói kết quả hoặc dự đoán đi cùng điều kiện đó.",
        "~(으)ㄹ 뿐만 아니라 = not only… but also…. Verb/adjective + (으)ㄹ 뿐만 아니라; noun + 뿐만 아니라. The second clause usually has 도. " +
        "~는 한 = as long as…. Verb (and 있다/없다) + 는 한: 노력하는 한, 사람이 있는 한. The second clause gives the result that goes with that condition."
      ),
      examples: [
        { t: "고령화는 한국뿐만 아니라 다른 나라에서도 문제예요.", vi: "Già hoá không chỉ là vấn đề ở Hàn Quốc mà ở các nước khác cũng vậy." },
        { t: "연금은 노인뿐만 아니라 가족에게도 중요해요.", vi: "Lương hưu không chỉ quan trọng với người già mà với cả gia đình." },
        { t: "이 센터는 노인을 돌볼 뿐만 아니라 운동도 가르쳐 줘요.", vi: "Trung tâm này không chỉ chăm sóc người già mà còn dạy tập thể dục." },
        { t: "저출산이 계속되는 한 인구는 줄어들 거예요.", vi: "Chừng nào tỷ lệ sinh thấp còn tiếp diễn thì dân số vẫn sẽ giảm." },
        { t: "우리가 노력하는 한 노후 걱정은 줄어들 거예요.", vi: "Chừng nào chúng ta còn cố gắng thì nỗi lo tuổi già sẽ giảm." },
      ],
      quiz: [
        fill("이 센터는 노인을 돌___ 뿐만 아니라 운동도 가르쳐요.", "볼", ["볼", "보는", "본"], ["돌보다 không có phụ âm cuối nên thêm ㄹ 뿐만 아니라: 돌볼.", "돌보다 has no final consonant, so add ㄹ 뿐만 아니라: 돌볼."]),
        fill("사람이 있___ 한 이 마을은 사라지지 않아요.", "는", ["는", "은", "을"]),
        mc(["Chọn câu đúng ngữ pháp.", "Choose the correct sentence."], ["연금은 노인뿐만 아니라 가족에게도 중요해요.", "연금은 노인뿐만 가족에게도 중요해요.", "연금은 노인뿐이라서 가족에게도 중요해요."], 0),
        order(["평균 수명이", "길어질", "뿐만 아니라", "인구도", "줄어요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: chọn đề tài thuyết trình", "Listening: choosing a presentation topic"),
    body: {
      dialog: [
        { who: "A", t: "지은 씨, 발표 주제를 정했어요?", vi: "Ji-eun, bạn chọn xong đề tài thuyết trình chưa?" },
        { who: "B", t: "네, 고령화에 대해 발표하려고 해요.", vi: "Rồi, mình định thuyết trình về già hoá dân số." },
        { who: "A", t: "고령화는 한국뿐만 아니라 다른 나라에서도 문제죠?", vi: "Già hoá không chỉ ở Hàn Quốc mà ở nước khác cũng là vấn đề nhỉ?" },
        { who: "B", t: "맞아요. 평균 수명이 길어질 뿐만 아니라 아이도 줄고 있어요.", vi: "Đúng vậy. Tuổi thọ trung bình không chỉ dài ra mà trẻ em cũng đang ít đi." },
        { who: "A", t: "그럼 노후 걱정도 많아지겠네요. 연금은 충분할까요?", vi: "Vậy nỗi lo tuổi già chắc cũng nhiều hơn. Lương hưu có đủ không nhỉ?" },
        { who: "B", t: "연금이 없는 한 노인들은 계속 일해야 해요.", vi: "Chừng nào chưa có lương hưu thì người già vẫn phải tiếp tục làm việc." },
        { who: "A", t: "복지센터가 도와주면 좋겠어요.", vi: "Giá mà trung tâm phúc lợi giúp được thì tốt." },
        { who: "B", t: "맞아요. 복지센터는 돌봄뿐만 아니라 운동도 가르쳐 줘요.", vi: "Đúng thế. Trung tâm phúc lợi không chỉ chăm sóc mà còn dạy tập thể dục." },
      ],
      quiz: [
        mc(["Đề tài thuyết trình của Ji-eun là gì?", "What is Ji-eun's presentation topic?"], ["Già hoá dân số", "Bảo vệ môi trường", "Du học"], 0),
        mc(["Điều gì đang ít đi?", "What is getting less?"], ["Số trẻ em", "Tuổi thọ", "Số người già"], 0),
        listen("복지센터는 돌봄뿐만 아니라 운동도 가르쳐 줘요.", ["복지센터는 돌봄뿐만 아니라 운동도 가르쳐 줘요.", "복지센터는 돌봄만 하고 운동은 안 해요.", "복지센터는 운동뿐만 아니라 돌봄도 배워요."], 0),
        mc(["Nếu chưa có lương hưu thì người già phải làm gì?", "What must old people do without a pension?"], ["Tiếp tục làm việc", "Nghỉ hưu sớm", "Chuyển nhà"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: nói về già hoá dân số", "Talk to the AI teacher: population ageing"),
    body: {
      goal: L("Nói quan điểm về già hoá dân số: nêu hai mặt bằng ~뿐만 아니라 và một điều kiện bằng ~는 한.", "Give your view on population ageing: two sides with ~뿐만 아니라 and one condition with ~는 한."),
      mustUse: ["뿐만 아니라", "는 한", "고령화", "노후"],
      opener: { t: "고령화에 대해 어떻게 생각해요? 자기 생각을 말해 주세요.", vi: "Bạn nghĩ gì về già hoá dân số? Hãy nói suy nghĩ của bạn." },
      persona: "buddy",
      sit: "studygroup",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~뿐만 아니라 và ~는 한 đúng", "Uses ~뿐만 아니라 and ~는 한 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: viết về già hoá dân số", "Task: write about population ageing"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về già hoá dân số ở nước em, dùng ~(으)ㄹ 뿐만 아니라 và ~는 한.", "Write 4 to 5 sentences about population ageing in your country, using ~(으)ㄹ 뿐만 아니라 and ~는 한."),
      model: { t: "고령화는 한국뿐만 아니라 베트남에서도 문제가 될 거예요. 평균 수명이 길어질 뿐만 아니라 아이도 줄고 있어요. 저출산이 계속되는 한 인구는 줄어들 거예요. 그래서 노후를 준비하는 것이 중요해요.", vi: "Già hoá không chỉ là vấn đề ở Hàn Quốc mà ở Việt Nam cũng sẽ như vậy. Tuổi thọ trung bình dài ra và trẻ em cũng ít đi. Chừng nào tỷ lệ sinh thấp còn tiếp diễn thì dân số vẫn sẽ giảm. Vì vậy chuẩn bị cho tuổi già là quan trọng." },
      rubric: R(["Nêu được hai mặt và một điều kiện", "States two sides and a condition"], ["Dùng ~뿐만 아니라 và ~는 한 đúng", "Uses ~뿐만 아니라 and ~는 한 correctly"]),
    },
  },
  test: [
    mc(["\"고령화\" nghĩa là gì?", "What does 고령화 mean?"], ["Già hoá dân số", "Tỷ lệ sinh thấp", "Phúc lợi"], 0),
    mc(["\"연금\" nghĩa là gì?", "What does 연금 mean?"], ["Lương hưu", "Lương năm", "Tiền tiết kiệm"], 0),
    mc(["\"부양해요\" nghĩa là gì?", "What does 부양해요 mean?"], ["Phụng dưỡng", "Nghỉ hưu", "Chăm sóc trẻ"], 0),
    mc(["\"노후\" nghĩa là gì?", "What does 노후 mean?"], ["Tuổi già", "Thế hệ", "Dân số"], 0),
    fill("이 센터는 노인을 돌___ 뿐만 아니라 운동도 가르쳐요.", "볼", ["볼", "보는", "본"]),
    fill("그 책은 재미있을 뿐만 ___ 유익해요.", "아니라", ["아니라", "아니고", "아닌데"]),
    fill("노력하___ 한 꿈은 이루어질 거예요.", "는", ["는", "은", "을"]),
    fill("연금은 노인___ 아니라 가족에게도 중요해요.", "뿐만", ["뿐만", "만큼", "보다"]),
    order(["인구가", "줄어드는", "한", "문제는", "계속돼요."]),
    order(["고령화는", "한국뿐만", "아니라", "다른", "나라에서도", "문제예요."]),
    listen("저출산이 계속되는 한 인구는 줄어들 거예요.", ["저출산이 계속되는 한 인구는 줄어들 거예요.", "저출산이 계속될 뿐만 아니라 인구도 줄어요.", "고령화가 계속되는 한 연금은 늘어날 거예요."], 0),
    listen("평균 수명이 길어질 뿐만 아니라 아이도 줄고 있어요.", ["평균 수명이 길어지는 한 아이도 줄어요.", "평균 수명이 길어질 뿐만 아니라 아이도 줄고 있어요.", "평균 수명도 줄고 아이도 줄고 있어요."], 1),
  ],
});
