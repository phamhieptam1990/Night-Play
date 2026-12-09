/* Chương 2: Tin tức và thời sự (~에 따르면, ~다고 밝혔다, ~것으로 알려졌다: dẫn lại theo văn phong báo chí) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(2, {
  title: L("Tin tức và thời sự", "News and current affairs"),
  cando: {
    vi: ["Hiểu và dẫn lại tin tức bằng ~에 따르면, ~다고 밝혔다, ~것으로 알려졌다", "Phân biệt nguồn tin chắc chắn và tin chưa kiểm chứng", "Tóm tắt một bản tin ngắn bằng văn phong báo chí"],
    en: ["I can quote the news with ~에 따르면, ~다고 밝혔다, ~것으로 알려졌다", "I can tell confirmed sources from unconfirmed reports", "I can summarize a short news item in journalistic style"],
  },
  vocab: {
    title: L("Từ vựng: báo chí và thời sự", "Vocabulary: media and current affairs"),
    words: [
      { t: "보도", vi: "đưa tin", ipa: "bodo", ex: "방송사들이 이 사건을 일제히 보도했습니다.", exVi: "Các đài truyền hình đồng loạt đưa tin vụ việc này." },
      { t: "속보", vi: "tin nóng", ipa: "sokbo", ex: "속보로 지진 소식이 전해졌습니다.", exVi: "Tin về trận động đất được đưa dưới dạng tin nóng." },
      { t: "발표하다", vi: "công bố", ipa: "balpyohada", ex: "정부는 새 경제 정책을 발표했습니다.", exVi: "Chính phủ đã công bố chính sách kinh tế mới." },
      { t: "논란", vi: "tranh cãi", ipa: "nollan", ex: "그 발언은 사회적 논란을 불러왔습니다.", exVi: "Phát ngôn đó đã gây ra tranh cãi trong xã hội." },
      { t: "의혹", vi: "nghi vấn, nghi ngờ", ipa: "uihok", ex: "경찰이 회사 비리 의혹을 수사하고 있습니다.", exVi: "Cảnh sát đang điều tra nghi vấn sai phạm của công ty." },
      { t: "여론조사", vi: "khảo sát dư luận", ipa: "yeoronjosa", ex: "여론조사에 따르면 찬성이 절반을 넘었습니다.", exVi: "Theo khảo sát dư luận, tỷ lệ ủng hộ vượt một nửa." },
      { t: "성명", vi: "tuyên bố, thông cáo", ipa: "seongmyeong", ex: "노조는 공식 성명을 내고 파업을 예고했습니다.", exVi: "Công đoàn đã ra thông cáo chính thức và báo trước đình công." },
      { t: "밝히다", vi: "cho biết, làm sáng tỏ", ipa: "balkida", ex: "회사 측은 사고 원인을 조사 중이라고 밝혔습니다.", exVi: "Phía công ty cho biết đang điều tra nguyên nhân tai nạn." },
      { t: "전망", vi: "triển vọng, dự báo", ipa: "jeonmang", ex: "전문가들은 내년 경기가 회복될 것이라는 전망을 내놓았습니다.", exVi: "Các chuyên gia đưa ra dự báo kinh tế năm sau sẽ phục hồi." },
      { t: "확산되다", vi: "lan rộng", ipa: "hwaksandoeda", ex: "가짜 뉴스가 빠르게 확산되고 있습니다.", exVi: "Tin giả đang lan rộng nhanh chóng." },
      { t: "출처", vi: "nguồn (thông tin)", ipa: "chulcheo", ex: "기사에는 정보의 출처를 분명히 써야 합니다.", exVi: "Trong bài báo phải ghi rõ nguồn của thông tin." },
      { t: "사실 확인", vi: "kiểm chứng sự thật", ipa: "sasil hwagin", ex: "보도하기 전에 사실 확인을 거쳐야 합니다.", exVi: "Trước khi đưa tin phải qua kiểm chứng sự thật." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~에 따르면 / ~다고 밝혔다 / ~것으로 알려졌다", "Grammar: ~에 따르면 / ~다고 밝혔다 / ~것으로 알려졌다"),
    body: {
      point: L("Dẫn nguồn và dẫn lời theo văn phong báo chí", "Citing sources and quoting in news style"),
      rule: L(
        "N + 에 따르면 / 에 의하면: \"theo ~\", nêu nguồn tin; vế sau thường kết thúc bằng ~다고 한다 hoặc ~다고 전해졌다. " +
        "Động từ dẫn lời trong tin tức: ~다고 밝혔다 (cho biết, nói rõ), ~다고 전했다 (đưa tin), ~다고 주장했다 (khẳng định, thường là điều chưa được chứng minh), ~(이)라고 보도했다. Báo viết dùng thể quá khứ ~았/었다, không dùng ~습니다. " +
        "V + (으)ㄴ/는 것으로 알려졌다 / 전해졌다 / 보인다: \"được biết là / có vẻ là\", dùng cho tin chưa chính thức. Khác 밝혔다: người nói chủ thể rõ ràng thì dùng 밝혔다, chưa xác nhận thì dùng 알려졌다.",
        "N + 에 따르면 / 에 의하면: \"according to ~\", giving the source; the clause often ends in ~다고 한다 or ~다고 전해졌다. " +
        "News reporting verbs: ~다고 밝혔다 (stated), ~다고 전했다 (reported), ~다고 주장했다 (claimed, often unproven), ~(이)라고 보도했다. Print news uses the plain past ~았/었다, not ~습니다. " +
        "V + (으)ㄴ/는 것으로 알려졌다 / 전해졌다 / 보인다: \"is known to / appears to\", used for unofficial information. 밝혔다 needs a clear speaker; 알려졌다 is for unconfirmed news."
      ),
      examples: [
        { t: "경찰에 따르면 사고 원인은 아직 확인되지 않았다.", vi: "Theo cảnh sát, nguyên nhân tai nạn vẫn chưa được xác nhận." },
        { t: "정부는 내년부터 새 제도를 시행한다고 밝혔다.", vi: "Chính phủ cho biết sẽ thực thi chế độ mới từ năm sau." },
        { t: "그는 의혹이 사실이 아니라고 주장했다.", vi: "Ông ấy khẳng định nghi vấn đó không đúng sự thật." },
        { t: "이번 사건으로 십여 명이 다친 것으로 알려졌다.", vi: "Được biết vụ việc lần này khiến hơn mười người bị thương." },
        { t: "전문가들은 물가가 계속 오를 것이라고 전망했다.", vi: "Các chuyên gia dự báo vật giá sẽ tiếp tục tăng." },
      ],
      quiz: [
        fill("여론조사___ 따르면 찬성이 60퍼센트다.", "에", ["에", "를", "와"], ["N + 에 따르면: theo ~.", "N + 에 따르면: according to ~."]),
        fill("회사는 사고 원인을 조사 중이라고 ___.", "밝혔다", ["밝혔다", "밝았다", "밝힌다고"]),
        mc(["Chọn câu dùng cho tin chưa chính thức.", "Choose the sentence for unofficial news."], ["두 명이 다친 것으로 알려졌다.", "두 명이 다쳤습니다라고 밝아졌다.", "두 명이 다친 것으로 밝아졌다."], 0),
        order(["정부는", "새", "정책을", "발표한다고", "밝혔다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: bản tin buổi tối", "Listening: the evening news"),
    body: {
      dialog: [
        { who: "A", t: "저녁 뉴스에서 보셨어요? 새 정책이 발표됐다고 해요.", vi: "Bạn xem tin tối chưa? Nghe nói chính sách mới đã được công bố." },
        { who: "B", t: "아니요, 못 봤어요. 어떤 내용이에요?", vi: "Chưa, mình chưa xem. Nội dung là gì vậy?" },
        { who: "A", t: "정부에 따르면 내년부터 대중교통 요금이 오른다고 해요.", vi: "Theo chính phủ, từ năm sau giá vé giao thông công cộng sẽ tăng." },
        { who: "B", t: "그래요? 논란이 크겠네요.", vi: "Vậy à? Chắc sẽ gây tranh cãi lớn." },
        { who: "A", t: "네, 여론조사에서는 반대가 절반을 넘는 것으로 나타났대요.", vi: "Vâng, nghe nói khảo sát dư luận cho thấy phản đối vượt một nửa." },
        { who: "B", t: "그런데 그 출처가 확실한가요? 가짜 뉴스가 많아서요.", vi: "Nhưng nguồn đó chắc chắn không? Vì có nhiều tin giả quá." },
        { who: "A", t: "공식 보도 자료에 나온 내용이라서 사실 확인은 끝난 것으로 보여요.", vi: "Vì là nội dung trong thông cáo báo chí chính thức nên có vẻ đã kiểm chứng xong." },
        { who: "B", t: "알겠어요. 저도 뉴스를 한번 찾아볼게요.", vi: "Mình hiểu rồi. Mình cũng sẽ tìm xem tin." },
      ],
      quiz: [
        mc(["Chính sách mới nói về điều gì?", "What does the new policy concern?"], ["Giá vé giao thông công cộng tăng", "Giảm thuế", "Tăng lương tối thiểu"], 0),
        mc(["Khảo sát dư luận cho thấy gì?", "What did the opinion poll show?"], ["Phản đối vượt một nửa", "Ủng hộ vượt một nửa", "Chưa có kết quả"], 0),
        listen("정부에 따르면 내년부터 대중교통 요금이 오른다고 해요.", ["정부에 따르면 내년부터 대중교통 요금이 오른다고 해요.", "정부에 따르면 올해부터 대중교통 요금이 내린다고 해요.", "경찰에 따르면 내년부터 대중교통 요금이 오른다고 해요."], 0),
        mc(["Vì sao người B lo về nguồn tin?", "Why does B worry about the source?"], ["Có nhiều tin giả", "Không có tivi", "Bản tin quá dài"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tóm tắt một bản tin", "Talk to the AI teacher: summarize a news item"),
    body: {
      goal: L("Kể lại một tin thời sự (thật hoặc tưởng tượng) bằng ~에 따르면, ~다고 밝혔다 và ~것으로 알려졌다.", "Retell a news item (real or imagined) using ~에 따르면, ~다고 밝혔다 and ~것으로 알려졌다."),
      mustUse: ["에 따르면", "다고 밝혔", "것으로 알려졌", "보도"],
      opener: { t: "안녕하세요. 오늘 본 뉴스 중에서 기억에 남는 소식이 있어요?", vi: "Xin chào. Trong số tin hôm nay bạn xem, có tin nào đáng nhớ không?" },
      persona: "new-friend",
      sit: "debate",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Phân biệt tin chính thức và tin chưa xác nhận", "Distinguishes official from unconfirmed news"]),
    },
  },
  task: {
    title: L("Bài tập: viết một bản tin ngắn", "Task: write a short news item"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu như một bản tin: có nguồn (~에 따르면), lời công bố (~다고 밝혔다) và thông tin chưa xác nhận (~것으로 알려졌다).", "Write 4 to 5 sentences like a news item: with a source (~에 따르면), an announcement (~다고 밝혔다) and unconfirmed information (~것으로 알려졌다)."),
      model: { t: "시 당국에 따르면 다음 달부터 도심 주차 요금이 오른다. 시는 교통 혼잡을 줄이기 위해서라고 밝혔다. 이번 조치로 약 십만 대가 영향을 받을 것으로 알려졌다. 시민 단체는 공청회를 열어야 한다고 주장했다.", vi: "Theo chính quyền thành phố, từ tháng sau phí đỗ xe trung tâm sẽ tăng. Thành phố cho biết nhằm giảm ùn tắc. Được biết khoảng một trăm nghìn xe sẽ bị ảnh hưởng. Tổ chức dân sự khẳng định cần tổ chức công khai lấy ý kiến." },
      rubric: R(["Văn phong báo chí, câu ở thể quá khứ/hiện tại viết", "News style in plain written form"], ["Dùng đúng các mẫu dẫn nguồn", "Uses the citing patterns correctly"]),
    },
  },
  test: [
    mc(["\"속보\" nghĩa là gì?", "What does 속보 mean?"], ["Tin nóng", "Khảo sát dư luận", "Nguồn tin"], 0),
    mc(["\"논란\" nghĩa là gì?", "What does 논란 mean?"], ["Tranh cãi", "Triển vọng", "Thông cáo"], 0),
    mc(["\"출처\" nghĩa là gì?", "What does 출처 mean?"], ["Nguồn thông tin", "Nghi vấn", "Lan rộng"], 0),
    mc(["\"확산되다\" nghĩa là gì?", "What does 확산되다 mean?"], ["Lan rộng", "Công bố", "Kiểm chứng"], 0),
    fill("통계청___ 따르면 인구가 줄고 있다.", "에", ["에", "를", "이"]),
    fill("대통령은 정책을 바꾸지 않겠다고 ___.", "밝혔다", ["밝혔다", "밝혔냐", "밝히자"]),
    fill("사고 원인은 아직 확인되지 않은 것으로 ___.", "알려졌다", ["알려졌다", "알았다", "알렸다"]),
    fill("전문가들은 경기가 회복될 것이라고 ___.", "전망했다", ["전망했다", "전망하자", "전망하냐"]),
    order(["경찰에", "따르면", "사고", "원인은", "조사", "중이다."]),
    order(["회사는", "공장을", "닫는다고", "밝혔다."]),
    listen("회사 측은 사고 원인을 조사 중이라고 밝혔습니다.", ["회사 측은 사고 원인을 조사 중이라고 밝혔습니다.", "회사 측은 사고 원인을 조사했냐고 밝혔습니다.", "경찰 측은 사고 원인을 조사 중이라고 밝혔습니다."], 0),
    listen("가짜 뉴스가 빠르게 확산되고 있습니다.", ["가짜 뉴스가 빠르게 확산되고 있습니다.", "가짜 뉴스가 천천히 확산되고 있습니다.", "좋은 뉴스가 빠르게 확산되고 있습니다."], 0),
  ],
});
