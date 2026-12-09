/* Chương 7: Văn hoá và lịch sử Hàn Quốc (-(으)ㄴ/는 셈이다: coi như là, xét cho cùng thì) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(7, {
  title: L("Văn hoá và lịch sử Hàn Quốc", "Korean culture and history"),
  cando: {
    vi: ["Đánh giá, quy kết một tình huống bằng ~(으)ㄴ/는 셈이다", "Giới thiệu di sản, nhân vật và giai đoạn lịch sử", "Giải thích ý nghĩa của truyền thống bằng văn phong trang trọng"],
    en: ["I can sum up a situation with ~(으)ㄴ/는 셈이다", "I can introduce heritage, figures and historical periods", "I can explain the meaning of traditions in a formal register"],
  },
  vocab: {
    title: L("Từ vựng: văn hoá và lịch sử", "Vocabulary: culture and history"),
    words: [
      { t: "전통", vi: "truyền thống", ipa: "jeontong", ex: "전통을 지키는 일은 쉽지 않다.", exVi: "Giữ gìn truyền thống không dễ." },
      { t: "유산", vi: "di sản", ipa: "yusan", ex: "이 궁궐은 세계 문화유산이다.", exVi: "Cung điện này là di sản văn hoá thế giới." },
      { t: "왕조", vi: "triều đại", ipa: "wangjo", ex: "조선 왕조는 오백 년 넘게 이어졌다.", exVi: "Triều đại Joseon kéo dài hơn năm trăm năm." },
      { t: "한글", vi: "chữ Hangul", ipa: "hangeul", ex: "한글은 세종대왕이 창제했다.", exVi: "Hangul do vua Sejong sáng tạo." },
      { t: "창제", vi: "sáng chế (chữ viết), sáng lập", ipa: "changje", ex: "훈민정음 창제는 큰 업적이다.", exVi: "Việc sáng chế Hunminjeongeum là một thành tựu lớn." },
      { t: "계승", vi: "kế thừa", ipa: "gyeseung", ex: "우리는 전통문화를 계승해야 한다.", exVi: "Chúng ta phải kế thừa văn hoá truyền thống." },
      { t: "의례", vi: "nghi lễ", ipa: "uirye", ex: "제사는 조상을 기리는 의례이다.", exVi: "Cúng giỗ là nghi lễ tưởng nhớ tổ tiên." },
      { t: "명절", vi: "ngày lễ tết", ipa: "myeongjeol", ex: "설날과 추석은 대표적인 명절이다.", exVi: "Seollal và Chuseok là hai ngày tết tiêu biểu." },
      { t: "공예", vi: "thủ công mỹ nghệ", ipa: "gongye", ex: "한국의 도자기 공예는 세계적으로 유명하다.", exVi: "Gốm sứ thủ công Hàn Quốc nổi tiếng thế giới." },
      { t: "식민지", vi: "thuộc địa", ipa: "singminji", ex: "한국은 일제 식민지 시기를 겪었다.", exVi: "Hàn Quốc từng trải qua thời kỳ thuộc địa Nhật." },
      { t: "독립운동", vi: "phong trào độc lập", ipa: "dongnibundong", ex: "삼일 독립운동은 전국으로 퍼졌다.", exVi: "Phong trào độc lập 1/3 lan ra cả nước." },
      { t: "한류", vi: "làn sóng Hàn (Hallyu)", ipa: "hallyu", ex: "한류는 한국 문화를 세계에 알렸다.", exVi: "Hallyu đã đưa văn hoá Hàn đến thế giới." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㄴ/는 셈이다", "Grammar: ~(으)ㄴ/는 셈이다"),
    body: {
      point: L("Đánh giá, quy kết: ~(으)ㄴ/는 셈이다", "Summing up: ~(으)ㄴ/는 셈이다"),
      rule: L(
        "Nghĩa 'coi như là, nói cho cùng thì', dùng để rút ra kết luận từ những sự thật đã nêu. Hình thức: Động từ quá khứ ~(으)ㄴ 셈이다 (끝낸 셈이다), động từ hiện tại ~는 셈이다 (사는 셈이다), tính từ ~(으)ㄴ 셈이다 (적은 셈이다), danh từ + 인 셈이다 (전문가인 셈이다). " +
        "Không khẳng định hoàn toàn, mà là cách nhìn 'thực chất là vậy'. Thường đi sau lý do hoặc con số.",
        "Meaning: 'it amounts to, in effect'. Forms: past verb ~(으)ㄴ 셈이다, present verb ~는 셈이다, adjective ~(으)ㄴ 셈이다, noun + 인 셈이다. " +
        "It does not state a plain fact, it states a conclusion drawn from stated facts."
      ),
      examples: [
        { t: "한글은 한국 문화의 뿌리인 셈이다.", vi: "Hangul có thể coi là gốc rễ của văn hoá Hàn." },
        { t: "조선은 오백 년 넘게 이어졌으니 세계에서도 드문 장수 왕조인 셈이다.", vi: "Joseon kéo dài hơn năm trăm năm nên coi như là triều đại trường thọ hiếm có." },
        { t: "십 년을 살았으니 거의 한국 사람이 다 된 셈이다.", vi: "Sống mười năm rồi nên coi như gần thành người Hàn." },
        { t: "김치는 겨울을 나기 위한 저장 식품인 셈이다.", vi: "Kim chi xét cho cùng là món bảo quản để qua mùa đông." },
        { t: "숙제를 절반이나 끝냈으니 반은 한 셈이다.", vi: "Đã xong tận một nửa bài tập nên coi như làm được nửa rồi." },
      ],
      quiz: [
        fill("한글은 한국 문화의 뿌리___ 셈이다.", "인", ["인", "은", "이는"], ["Danh từ + 인 셈이다.", "Noun + 인 셈이다."]),
        fill("두 시간이나 걸렸으니 하루를 거의 다 쓴 ___이다.", "셈", ["셈", "수", "뿐"]),
        mc(["Câu nào đúng?", "Which sentence is correct?"], ["이 마을은 전통을 잘 지켜 온 셈이다.", "이 마을은 전통을 잘 지켜 온 셈이다요.", "이 마을은 전통을 잘 지켜 온 셈하다."], 0),
        order(["한글은", "한국 문화의", "뿌리인", "셈이다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: thuyết minh ở cung điện", "Listening: a palace tour"),
    body: {
      dialog: [
        { who: "A", t: "이 궁궐은 조선 왕조의 중심이었습니다.", vi: "Cung điện này từng là trung tâm của triều đại Joseon." },
        { who: "B", t: "그럼 오백 년 동안 사용된 셈이네요.", vi: "Vậy thì coi như đã được dùng suốt năm trăm năm nhỉ." },
        { who: "A", t: "네, 하지만 전쟁으로 여러 번 불탔고 다시 지어졌습니다.", vi: "Vâng, nhưng đã nhiều lần cháy vì chiến tranh và được xây lại." },
        { who: "B", t: "지금 보는 건물은 대부분 복원한 것이겠군요.", vi: "Vậy các toà nhà ta thấy giờ phần lớn là phục dựng." },
        { who: "A", t: "그렇습니다. 이곳은 세계 문화유산으로 등록되었습니다.", vi: "Đúng vậy. Nơi này được đăng ký là di sản văn hoá thế giới." },
        { who: "B", t: "한글을 만든 세종대왕도 여기에서 일했나요?", vi: "Vua Sejong, người sáng tạo Hangul, cũng làm việc ở đây à?" },
        { who: "A", t: "네, 한글 창제는 이곳에서 이루어진 셈입니다.", vi: "Vâng, có thể nói Hangul được sáng tạo tại đây." },
        { who: "B", t: "오늘 한국 역사를 제대로 배운 셈이에요.", vi: "Hôm nay coi như mình đã học lịch sử Hàn cho ra trò." },
      ],
      quiz: [
        mc(["Cung điện từng là trung tâm của triều đại nào?", "Whose centre was the palace?"], ["Joseon", "Goryeo", "Silla"], 0),
        mc(["Nơi này được công nhận là gì?", "What was the place registered as?"], ["Di sản văn hoá thế giới", "Bảo tàng quốc gia", "Công viên"], 0),
        listen("한글 창제는 이곳에서 이루어진 셈입니다.", ["한글 창제는 이곳에서 이루어진 셈입니다.", "한글 창제는 다른 곳에서 이루어졌습니다.", "한글 사용은 이곳에서 시작된 셈입니다."], 0),
        mc(["Các toà nhà hiện nay phần lớn là gì?", "What are most buildings now?"], ["Phục dựng", "Nguyên bản", "Nhà mới thiết kế"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: giới thiệu một di sản", "Talk to the AI teacher: present a heritage site"),
    body: {
      goal: L("Giới thiệu một di sản hoặc nét văn hoá, rút kết luận bằng ~(으)ㄴ/는 셈이다.", "Present a heritage site or custom and draw a conclusion with ~(으)ㄴ/는 셈이다."),
      mustUse: ["셈이다", "전통", "유산", "계승"],
      opener: { t: "안녕하세요. 한국이나 베트남의 전통문화 중 소개하고 싶은 것이 있습니까?", vi: "Xin chào. Trong văn hoá truyền thống Hàn hoặc Việt, bạn muốn giới thiệu điều gì?" },
      persona: "new-friend",
      sit: "culture",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~(으)ㄴ/는 셈이다 đúng", "Uses ~(으)ㄴ/는 셈이다 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: nói về một truyền thống", "Task: talk about a tradition"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu về một truyền thống hoặc ngày lễ, dùng ít nhất hai lần ~(으)ㄴ/는 셈이다.", "Say 4 to 5 sentences about a tradition or festival, using ~(으)ㄴ/는 셈이다 at least twice."),
      model: { t: "설날은 한 해를 시작하는 가장 큰 명절인 셈입니다. 가족이 모여 조상께 의례를 올리니 전통을 계승하는 셈이지요. 한류 덕분에 이런 문화도 세계에 알려진 셈입니다.", vi: "Seollal có thể coi là ngày tết lớn nhất mở đầu năm. Gia đình quây quần cúng tổ tiên nên coi như kế thừa truyền thống. Nhờ Hallyu, văn hoá này cũng coi như đã được thế giới biết đến." },
      rubric: R(["Giải thích ý nghĩa truyền thống", "Explains the meaning of the tradition"], ["Dùng ~(으)ㄴ/는 셈이다 đúng", "Uses ~(으)ㄴ/는 셈이다 correctly"]),
    },
  },
  test: [
    mc(["\"왕조\" nghĩa là gì?", "What does 왕조 mean?"], ["Triều đại", "Nhà vua", "Cung điện"], 0),
    mc(["\"계승\" nghĩa là gì?", "What does 계승 mean?"], ["Kế thừa", "Phá bỏ", "Xuất khẩu"], 0),
    mc(["\"명절\" nghĩa là gì?", "What does 명절 mean?"], ["Ngày lễ tết", "Ngày thường", "Kỳ thi"], 0),
    mc(["\"식민지\" nghĩa là gì?", "What does 식민지 mean?"], ["Thuộc địa", "Thủ đô", "Biên giới"], 0),
    fill("한글은 문화의 뿌리___ 셈이다.", "인", ["인", "은", "이는"]),
    fill("십 년을 살았으니 한국 사람이 다 된 ___이다.", "셈", ["셈", "수", "뿐"]),
    fill("조선은 장수 왕조___ 셈이다.", "인", ["인", "은", "인은"]),
    fill("이 일은 거의 마무리된 ___이다.", "셈", ["셈", "만", "채"]),
    order(["조선은", "장수", "왕조인", "셈이다."]),
    order(["전통을", "계승하는", "셈이다."]),
    listen("조선 왕조는 오백 년 넘게 이어졌다.", ["조선 왕조는 오백 년 넘게 이어졌다.", "조선 왕조는 백 년 만에 끝났다.", "고려 왕조는 오백 년 넘게 이어졌다."], 0),
    listen("한류는 한국 문화를 세계에 알렸다.", ["한류는 한국 문화를 세계에 알렸다.", "한류는 한국 음식을 세계에 팔았다.", "한류는 외국 문화를 한국에 알렸다."], 0),
  ],
});
