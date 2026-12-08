/* Chương 5: Truyền thông và mạng xã hội ((으)ㄴ/는 반면에: trong khi; 기는 하지만: đúng là… nhưng) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(5, {
  title: L("Truyền thông và mạng xã hội", "Media and social networks"),
  cando: {
    vi: ["Nêu hai mặt trái ngược của một việc bằng ~(으)ㄴ/는 반면에", "Thừa nhận một ý rồi nêu ý trái lại bằng ~기는 하지만", "Nói về mạng xã hội, tin giả và thông tin cá nhân"],
    en: ["I can contrast two sides with ~(으)ㄴ/는 반면에", "I can concede a point and then object with ~기는 하지만", "I can talk about social media, fake news and personal data"],
  },
  vocab: {
    title: L("Từ vựng: mạng xã hội", "Vocabulary: social networks"),
    words: [
      { t: "게시물", vi: "bài đăng", ipa: "gesimul", ex: "친구가 새 게시물을 올렸어요.", exVi: "Bạn mình vừa đăng bài mới." },
      { t: "댓글", vi: "bình luận", ipa: "daetgeul", ex: "사진에 댓글이 백 개 달렸어요.", exVi: "Bức ảnh có một trăm bình luận." },
      { t: "팔로워", vi: "người theo dõi", ipa: "pallowo", ex: "그 가수는 팔로워가 많아요.", exVi: "Ca sĩ đó có nhiều người theo dõi." },
      { t: "인플루언서", vi: "người có sức ảnh hưởng", ipa: "inpeullueonseo", ex: "인플루언서가 신제품을 소개해요.", exVi: "Người có sức ảnh hưởng giới thiệu sản phẩm mới." },
      { t: "광고", vi: "quảng cáo", ipa: "gwanggo", ex: "영상 앞에 광고가 나와요.", exVi: "Quảng cáo xuất hiện trước video." },
      { t: "가짜 뉴스", vi: "tin giả", ipa: "gajja nyuseu", ex: "가짜 뉴스를 보면 먼저 확인해요.", exVi: "Thấy tin giả thì mình kiểm tra trước." },
      { t: "개인 정보", vi: "thông tin cá nhân", ipa: "gaein jeongbo", ex: "개인 정보를 함부로 올리면 안 돼요.", exVi: "Không được tuỳ tiện đăng thông tin cá nhân." },
      { t: "악플", vi: "bình luận ác ý", ipa: "akpeul", ex: "악플은 사람을 아프게 해요.", exVi: "Bình luận ác ý làm người ta đau lòng." },
      { t: "구독해요", vi: "đăng ký theo dõi (kênh)", ipa: "gudokaeyo", ex: "좋아하는 채널을 구독해요.", exVi: "Mình đăng ký kênh mình thích." },
      { t: "올려요", vi: "đăng lên", ipa: "ollyeoyo", ex: "여행 사진을 인터넷에 올려요.", exVi: "Mình đăng ảnh du lịch lên mạng." },
      { t: "공유해요", vi: "chia sẻ", ipa: "gongyuhaeyo", ex: "재미있는 영상을 친구와 공유해요.", exVi: "Mình chia sẻ video vui với bạn." },
      { t: "중독", vi: "nghiện", ipa: "jungdok", ex: "스마트폰 중독은 건강에 나빠요.", exVi: "Nghiện điện thoại có hại cho sức khoẻ." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㄴ/는 반면에, ~기는 하지만", "Grammar: ~(으)ㄴ/는 반면에, ~기는 하지만"),
    body: {
      point: L("Hai mặt trái ngược và \"đúng là… nhưng…\"", "Contrasting two sides and \"it is true… but…\""),
      rule: L(
        "~(으)ㄴ/는 반면에 = trong khi, ngược lại. Động từ + 는 반면에 (만날 수 있는 반면에), tính từ + (으)ㄴ 반면에 (편리한 반면에), danh từ + 인 반면에 (무료인 반면에). Hai vế nói hai điều đối lập; có thể rút gọn thành ~는 반면. " +
        "~기는 하지만 = đúng là… nhưng…. Động từ/tính từ + 기는 하지만 (재미있기는 하지만): thừa nhận ý trước rồi nêu ý trái lại; quá khứ ~기는 했지만.",
        "~(으)ㄴ/는 반면에 = whereas, on the other hand. Verb + 는 반면에, adjective + (으)ㄴ 반면에, noun + 인 반면에; the two clauses contrast. " +
        "~기는 하지만 = it is true that… but…. Verb/adjective + 기는 하지만; concede the first point, then object. Past: ~기는 했지만."
      ),
      examples: [
        { t: "SNS는 친구를 쉽게 만날 수 있는 반면에 시간을 많이 써요.", vi: "Mạng xã hội giúp dễ gặp bạn bè, nhưng mặt khác tốn nhiều thời gian." },
        { t: "인플루언서는 돈을 많이 버는 반면에 스트레스도 많아요.", vi: "Người có sức ảnh hưởng kiếm được nhiều tiền, nhưng áp lực cũng nhiều." },
        { t: "가짜 뉴스는 빨리 퍼지는 반면에 고치기는 어려워요.", vi: "Tin giả lan nhanh nhưng sửa lại thì khó." },
        { t: "이 앱은 무료인 반면에 광고가 너무 많아요.", vi: "Ứng dụng này miễn phí nhưng quá nhiều quảng cáo." },
        { t: "댓글이 재미있기는 하지만 악플은 무서워요.", vi: "Bình luận thì đúng là vui, nhưng bình luận ác ý đáng sợ." },
        { t: "자주 확인하기는 하지만 게시물을 올리지는 않아요.", vi: "Mình đúng là hay xem, nhưng không đăng bài." },
      ],
      quiz: [
        fill("SNS는 편리한 ___ 시간을 많이 써요.", "반면에", ["반면에", "때문에", "동안"]),
        fill("댓글이 재미있___ 하지만 악플은 무서워요.", "기는", ["기는", "기도", "는데"]),
        mc(["Chọn câu: \"Ứng dụng này miễn phí nhưng nhiều quảng cáo.\"", "Choose: \"This app is free but has many ads.\""], ["이 앱은 무료인 반면에 광고가 많아요.", "이 앱은 무료는 반면에 광고가 많아요.", "이 앱은 무료기 반면에 광고가 많아요."], 0),
        order(["가짜 뉴스는", "빨리", "퍼지는", "반면에", "고치기는", "어려워요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: bàn về mạng xã hội", "Listening: talking about social media"),
    body: {
      dialog: [
        { who: "A", t: "민수 씨, 어제 올린 게시물에 댓글이 정말 많았어요.", vi: "Min-su, bài bạn đăng hôm qua có rất nhiều bình luận." },
        { who: "B", t: "네, 팔로워가 늘어서 기분이 좋기는 한데 악플도 있었어요.", vi: "Ừ, người theo dõi tăng nên mình vui thật, nhưng cũng có bình luận ác ý." },
        { who: "A", t: "SNS는 친구를 쉽게 만날 수 있는 반면에 개인 정보가 걱정돼요.", vi: "Mạng xã hội giúp dễ gặp bạn, nhưng mình lo về thông tin cá nhân." },
        { who: "B", t: "맞아요. 인플루언서는 돈을 많이 버는 반면에 스트레스도 많대요.", vi: "Đúng thế. Nghe nói người có sức ảnh hưởng kiếm nhiều tiền, nhưng áp lực cũng nhiều." },
        { who: "A", t: "저는 가짜 뉴스가 제일 무서워요.", vi: "Mình sợ tin giả nhất." },
        { who: "B", t: "가짜 뉴스는 빨리 퍼지는 반면에 고치기는 어려워요.", vi: "Tin giả lan nhanh nhưng sửa lại thì khó." },
        { who: "A", t: "그래서 저는 공유하기 전에 꼭 확인해요.", vi: "Vì vậy trước khi chia sẻ mình luôn kiểm tra." },
        { who: "B", t: "좋은 습관이에요. 저도 그렇게 해야겠어요.", vi: "Thói quen tốt đấy. Mình cũng sẽ làm như vậy." },
      ],
      quiz: [
        mc(["Điều gì làm Min-su vui?", "What made Min-su happy?"], ["Số người theo dõi tăng", "Nhận được quà", "Có bài mới"], 0),
        mc(["Người nói đầu tiên sợ điều gì nhất?", "What does the first speaker fear most?"], ["Tin giả", "Quảng cáo", "Hết pin"], 0),
        listen("가짜 뉴스는 빨리 퍼지는 반면에 고치기는 어려워요.", ["가짜 뉴스는 빨리 퍼지는 반면에 고치기는 어려워요.", "가짜 뉴스는 느리게 퍼지는 반면에 고치기는 쉬워요.", "광고는 빨리 퍼지는 반면에 고치기는 어려워요."], 0),
        mc(["Trước khi chia sẻ, người nói làm gì?", "What does the speaker do before sharing?"], ["Kiểm tra lại", "Đăng ngay", "Xoá bình luận"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: ưu và nhược điểm của SNS", "Talk to the AI teacher: pros and cons of social media"),
    body: {
      goal: L("Nói hai mặt của mạng xã hội bằng ~는 반면에 và thừa nhận một điều bằng ~기는 하지만.", "Describe two sides of social media with ~는 반면에 and concede a point with ~기는 하지만."),
      mustUse: ["반면에", "기는 하지만", "댓글", "공유"],
      opener: { t: "SNS를 자주 해요? 좋은 점과 나쁜 점을 말해 주세요.", vi: "Bạn có hay dùng mạng xã hội không? Hãy nói mặt tốt và mặt xấu." },
      persona: "buddy",
      sit: "textmeet",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~는 반면에 và ~기는 하지만 đúng", "Uses ~는 반면에 and ~기는 하지만 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: viết về mạng xã hội", "Task: write about social media"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về ưu và nhược điểm của mạng xã hội, dùng ~(으)ㄴ/는 반면에 và ~기는 하지만.", "Write 4 to 5 sentences on the pros and cons of social media, using ~(으)ㄴ/는 반면에 and ~기는 하지만."),
      model: { t: "SNS는 친구와 쉽게 이야기할 수 있는 반면에 시간을 너무 많이 써요. 댓글을 보기는 하지만 악플은 무서워요. 가짜 뉴스는 빨리 퍼지는 반면에 고치기는 어려워요.", vi: "Mạng xã hội giúp dễ trò chuyện với bạn nhưng tốn quá nhiều thời gian. Mình đúng là hay đọc bình luận, nhưng bình luận ác ý thì đáng sợ. Tin giả lan nhanh nhưng sửa lại thì khó." },
      rubric: R(["Nêu được ưu và nhược điểm", "States pros and cons"], ["Dùng ~는 반면에 và ~기는 하지만 đúng", "Uses ~는 반면에 and ~기는 하지만 correctly"]),
    },
  },
  test: [
    mc(["\"댓글\" nghĩa là gì?", "What does 댓글 mean?"], ["Bình luận", "Bài đăng", "Quảng cáo"], 0),
    mc(["\"개인 정보\" nghĩa là gì?", "What does 개인 정보 mean?"], ["Thông tin cá nhân", "Tin giả", "Người theo dõi"], 0),
    mc(["\"중독\" nghĩa là gì?", "What does 중독 mean?"], ["Nghiện", "Chia sẻ", "Đăng ký theo dõi"], 0),
    mc(["\"공유해요\" nghĩa là gì?", "What does 공유해요 mean?"], ["Chia sẻ", "Đăng lên", "Kiểm tra"], 0),
    fill("이 가방은 가벼운 ___ 별로 안 튼튼해요.", "반면에", ["반면에", "동안", "바람에"]),
    fill("그 영화는 재미있기___ 하지만 너무 길어요.", "는", ["는", "도", "만"]),
    fill("학생들은 방학을 좋아하는 ___ 선생님들은 바빠요.", "반면에", ["반면에", "동안", "도록"]),
    fill("저는 영상을 자주 보___ 하지만 올리지는 않아요.", "기는", ["기는", "는데", "고는"]),
    order(["이 앱은", "무료인", "반면에", "광고가", "많아요."]),
    order(["SNS는", "편리하기는", "하지만", "시간을", "많이", "써요."]),
    listen("인플루언서는 돈을 많이 버는 반면에 스트레스도 많아요.", ["인플루언서는 돈을 많이 버는 반면에 스트레스도 많아요.", "인플루언서는 돈을 많이 버는 바람에 스트레스도 많아요.", "인플루언서는 돈을 조금 버는 반면에 스트레스는 적어요."], 0),
    listen("댓글이 재미있기는 하지만 악플은 무서워요.", ["댓글이 재미있는 반면에 악플은 무서워요.", "댓글이 재미있기는 하지만 악플은 무서워요.", "댓글은 무섭기는 하지만 재미있어요."], 1),
  ],
});
