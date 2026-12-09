/* Chương 7: Phương ngữ và ngôn ngữ các thế hệ (~(으)ㄹ 만도 하다 / ~(으)ㄹ 법하다: chuyện cũng dễ hiểu, hẳn là) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(7, {
  title: L("Phương ngữ và ngôn ngữ các thế hệ", "Dialects and generational language"),
  cando: {
    vi: ["Nhận biết sự khác nhau giữa tiếng chuẩn, phương ngữ và ngôn ngữ của từng thế hệ", "Dùng ~(으)ㄹ 만도 하다 và ~(으)ㄹ 법하다 để nói điều cũng dễ hiểu, hẳn là như vậy", "Bàn về khoảng cách thế hệ trong cách nói một cách tế nhị"],
    en: ["I can tell standard speech, dialects and generational language apart", "I can use ~(으)ㄹ 만도 하다 and ~(으)ㄹ 법하다 for what is understandable or only to be expected", "I can discuss the generation gap in speech tactfully"],
  },
  vocab: {
    title: L("Từ vựng: phương ngữ và thế hệ", "Vocabulary: dialects and generations"),
    words: [
      { t: "사투리", vi: "giọng địa phương, tiếng địa phương", ipa: "sature", ex: "그는 서울에 산 지 십 년이 지났는데도 아직 사투리를 쓴다.", exVi: "Anh ấy sống ở Seoul đã mười năm mà vẫn còn nói giọng địa phương." },
      { t: "표준어", vi: "tiếng chuẩn", ipa: "pyojuneo", ex: "방송에서는 대개 표준어를 사용한다.", exVi: "Trên đài truyền hình thường dùng tiếng chuẩn." },
      { t: "억양", vi: "ngữ điệu", ipa: "eogyang", ex: "억양만 들어도 어느 지역 사람인지 알 수 있다.", exVi: "Chỉ nghe ngữ điệu cũng biết người đó đến từ vùng nào." },
      { t: "방언", vi: "phương ngữ", ipa: "bangeon", ex: "제주 방언은 유네스코가 소멸 위기 언어로 지정했다.", exVi: "Phương ngữ Jeju được UNESCO xếp vào ngôn ngữ có nguy cơ biến mất." },
      { t: "신조어", vi: "từ mới", ipa: "sinjoeo", ex: "청소년 사이에서 매달 새로운 신조어가 생겨난다.", exVi: "Trong giới thiếu niên, tháng nào cũng xuất hiện từ mới." },
      { t: "줄임말", vi: "từ viết tắt, từ rút gọn", ipa: "jurimmal", ex: "줄임말이 너무 많아서 부모님은 대화를 따라가기 어려워하신다.", exVi: "Từ rút gọn nhiều quá nên bố mẹ khó theo kịp cuộc trò chuyện." },
      { t: "세대 차이", vi: "khoảng cách thế hệ", ipa: "sedae chai", ex: "말투에서 세대 차이를 크게 느꼈다.", exVi: "Tôi cảm nhận khoảng cách thế hệ rất rõ qua cách nói." },
      { t: "꼰대", vi: "người lớn tuổi hay áp đặt, hay lên lớp", ipa: "kkonde", ex: "자기 경험만 옳다고 하면 꼰대 소리를 듣기 쉽다.", exVi: "Hễ cứ cho rằng chỉ có kinh nghiệm của mình là đúng thì dễ bị gọi là người hay lên lớp." },
      { t: "유행어", vi: "câu nói thịnh hành", ipa: "yuhaengeo", ex: "그 드라마의 대사가 유행어가 되었다.", exVi: "Câu thoại của bộ phim đó đã trở thành câu nói thịnh hành." },
      { t: "은어", vi: "tiếng lóng, biệt ngữ", ipa: "eoneo", ex: "그 업계에서만 통하는 은어가 많다.", exVi: "Có nhiều biệt ngữ chỉ thông dụng trong ngành đó." },
      { t: "말투", vi: "giọng điệu, cách nói", ipa: "maltu", ex: "그의 말투에는 고향의 정서가 묻어 있다.", exVi: "Trong cách nói của anh ấy thấm đượm tình cảm quê nhà." },
      { t: "토박이", vi: "người bản địa", ipa: "tobagi", ex: "부산 토박이인 할머니는 사투리를 고집하신다.", exVi: "Bà là người gốc Busan nên khăng khăng giữ giọng địa phương." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㄹ 만도 하다, ~(으)ㄹ 법하다", "Grammar: ~(으)ㄹ 만도 하다, ~(으)ㄹ 법하다"),
    body: {
      point: L("Chuyện cũng dễ hiểu, hẳn là như vậy", "It is understandable, only to be expected"),
      rule: L(
        "V/A + (으)ㄹ 만도 하다: 'cũng dễ hiểu / cũng có lý do để ...', người nói thừa nhận một phản ứng là hợp lẽ (화가 날 만도 하다). Thường đi với ~(으)ㄹ 만도 한데 + vế đối lập: 'hẳn là ... nhưng thực tế lại không'. " +
        "V/A + (으)ㄹ 법하다 (cũng ~(으)ㄹ 법도 하다): 'hẳn là, lẽ ra sẽ như vậy', nói điều khả dĩ theo lẽ thường, hay dùng ở dạng ~(으)ㄹ 법한 + danh từ hoặc ~(으)ㄹ 법한데. Cả hai là văn viết hoặc nói trang trọng, mang sắc thái cảm thông, nhẹ nhàng hơn ~는 것도 당연하다. " +
        "Không dùng cho việc đã chắc chắn xảy ra trong hiện tại. Thì quá khứ: ~았/었을 만도 하다, ~았/었을 법하다.",
        "V/A + (으)ㄹ 만도 하다: 'it is understandable that ...', the speaker grants that a reaction is reasonable (화가 날 만도 하다). Often ~(으)ㄹ 만도 한데 + a contrasting clause: 'you would expect it, but ...'. " +
        "V/A + (으)ㄹ 법하다 (also ~(으)ㄹ 법도 하다): 'it would be natural for ...', what one would expect in the normal course of things; common as the modifier ~(으)ㄹ 법한 + noun or ~(으)ㄹ 법한데. " +
        "Both are formal or written, with a sympathetic nuance. Past: ~았/었을 만도 하다, ~았/었을 법하다."
      ),
      examples: [
        { t: "낯선 사투리가 이해되지 않아 당황할 만도 해요.", vi: "Giọng địa phương lạ khó hiểu nên bối rối cũng là dễ hiểu." },
        { t: "서울에서 오래 살았으면 표준어에 익숙해질 법한데 아직도 억양이 그대로예요.", vi: "Sống ở Seoul lâu thế hẳn đã quen tiếng chuẩn rồi, vậy mà ngữ điệu vẫn y nguyên." },
        { t: "줄임말을 모르는 할머니가 대화에서 소외감을 느낄 만도 하다.", vi: "Bà không biết từ rút gọn cảm thấy bị bỏ ra ngoài cuộc trò chuyện cũng là dễ hiểu." },
        { t: "그가 그런 말투에 불쾌했을 법도 한데 웃으며 넘겼다.", vi: "Hẳn anh ấy đã khó chịu với cách nói đó, vậy mà vẫn cười cho qua." },
        { t: "젊은 세대가 쓸 법한 신조어를 부장님이 쓰셔서 모두 놀랐다.", vi: "Trưởng phòng dùng một từ mới mà chỉ giới trẻ mới hay dùng nên ai cũng ngạc nhiên." },
      ],
      quiz: [
        fill("그런 말을 들으면 화가 날 ___ 해요.", "만도", ["만도", "마다", "뿐도"], ["화가 날 만도 하다: cũng dễ hiểu là tức giận.", "화가 날 만도 하다: it is understandable to be angry."]),
        fill("오래 살았으면 사투리가 사라질 ___ 아직도 그대로예요.", "법한데", ["법한데", "법해서", "법하고"], ["~(으)ㄹ 법한데 + vế đối lập.", "~(으)ㄹ 법한데 + a contrasting clause."]),
        mc(["Câu nào hợp lý nhất để nói 'bối rối cũng dễ hiểu'?", "Which sentence best says 'it is understandable to be confused'?"], ["당황할 만도 해요.", "당황할 뿐이에요.", "당황하는 척해요."], 0),
        order(["젊은 사람이", "쓸 법한", "신조어를", "할아버지가", "쓰셨다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: nói chuyện về giọng quê và từ mới", "Listening: talking about accents and new words"),
    body: {
      dialog: [
        { who: "A", t: "할머니께서 손녀가 쓰는 줄임말을 하나도 못 알아들으세요.", vi: "Bà không hiểu được chút nào những từ rút gọn mà cháu gái hay dùng." },
        { who: "B", t: "그럴 만도 해요. 신조어는 몇 달만 지나도 바뀌니까요.", vi: "Cũng dễ hiểu thôi. Từ mới chỉ vài tháng là đổi rồi." },
        { who: "A", t: "저도 가끔 따라가기 어려워요. 제가 꼰대가 된 걸까요?", vi: "Thỉnh thoảng mình cũng theo không kịp. Mình thành người hay lên lớp rồi sao?" },
        { who: "B", t: "아니에요. 모르는 걸 물어보는 사람은 꼰대가 아니죠.", vi: "Không đâu. Người biết hỏi điều mình chưa biết thì không phải người hay lên lớp." },
        { who: "A", t: "그런데 지은 씨는 서울에 오래 살았으니 사투리가 없어질 법한데요.", vi: "Mà này, Ji-eun sống ở Seoul lâu thế hẳn giọng địa phương phải mất rồi chứ." },
        { who: "B", t: "그게 잘 안 돼요. 부산 토박이라 억양이 그대로예요.", vi: "Khó lắm. Mình là người gốc Busan nên ngữ điệu vẫn như cũ." },
        { who: "A", t: "저는 그 억양이 정겹던데요.", vi: "Mình lại thấy ngữ điệu đó thân thương." },
        { who: "B", t: "고마워요. 고향 말투는 마음의 집 같아요.", vi: "Cảm ơn bạn. Giọng quê giống như ngôi nhà của tâm hồn vậy." },
      ],
      quiz: [
        mc(["Vì sao bà không hiểu lời cháu?", "Why can't the grandmother follow her granddaughter?"], ["Cháu dùng nhiều từ rút gọn và từ mới", "Cháu nói quá nhỏ", "Cháu nói tiếng nước ngoài"], 0),
        mc(["Ji-eun là người vùng nào?", "Where is Ji-eun originally from?"], ["Busan", "Jeju", "Seoul"], 0),
        listen("모르는 걸 물어보는 사람은 꼰대가 아니죠.", ["모르는 걸 물어보는 사람은 꼰대가 아니죠.", "모르는 걸 물어보는 사람은 꼰대가 맞죠.", "아는 걸 가르치는 사람은 꼰대가 아니죠."], 0),
        mc(["Ji-eun nghĩ gì về giọng quê?", "How does Ji-eun feel about her hometown accent?"], ["Như ngôi nhà của tâm hồn", "Một điều đáng xấu hổ", "Cần phải sửa ngay"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: khoảng cách thế hệ trong lời nói", "Talk to the AI teacher: the generation gap in speech"),
    body: {
      goal: L("Kể một tình huống bạn và người khác thế hệ hiểu lầm nhau vì cách nói, dùng ~(으)ㄹ 만도 하다 và ~(으)ㄹ 법하다.", "Describe a misunderstanding between generations over a way of speaking, using ~(으)ㄹ 만도 하다 and ~(으)ㄹ 법하다."),
      mustUse: ["만도 하", "법하", "사투리", "신조어"],
      opener: { t: "안녕하세요. 오늘은 사투리와 세대 간 말투에 대해 이야기해 봐요. 가족 중에 말이 잘 안 통하는 분이 있어요?", vi: "Xin chào. Hôm nay mình nói về giọng địa phương và cách nói giữa các thế hệ nhé. Trong gia đình bạn có ai nói chuyện khó hiểu nhau không?" },
      persona: "new-friend",
      sit: "free",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~(으)ㄹ 만도 하다 và ~(으)ㄹ 법하다 đúng sắc thái", "Uses ~(으)ㄹ 만도 하다 and ~(으)ㄹ 법하다 with the right nuance"]),
    },
  },
  task: {
    title: L("Bài tập: một đoạn về khoảng cách thế hệ", "Task: a paragraph on the generation gap"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về sự khác biệt trong cách nói giữa các thế hệ hoặc vùng miền, dùng ~(으)ㄹ 만도 하다 và ~(으)ㄹ 법하다.", "Write 4 to 5 sentences on differences in speech between generations or regions, using ~(으)ㄹ 만도 하다 and ~(으)ㄹ 법하다."),
      model: { t: "할머니가 줄임말을 이해하지 못하시는 것도 그럴 만도 합니다. 신조어는 몇 달만 지나도 바뀌기 때문입니다. 서울에 오래 사셨다면 사투리가 사라질 법한데 억양은 그대로입니다. 세대 차이를 탓하기보다 서로의 말투를 이해하려고 노력해야 합니다.", vi: "Việc bà không hiểu từ rút gọn cũng là dễ hiểu, vì từ mới chỉ vài tháng là đổi. Sống ở Seoul lâu thì hẳn giọng địa phương phải mất, vậy mà ngữ điệu vẫn nguyên. Thay vì đổ lỗi cho khoảng cách thế hệ, ta nên cố gắng hiểu cách nói của nhau." },
      rubric: R(["Dùng đúng từ vựng về phương ngữ và thế hệ", "Uses dialect and generation vocabulary correctly"], ["Dùng ~(으)ㄹ 만도 하다 và ~(으)ㄹ 법하다 đúng", "Uses ~(으)ㄹ 만도 하다 and ~(으)ㄹ 법하다 correctly"]),
    },
  },
  test: [
    mc(["\"표준어\" nghĩa là gì?", "What does 표준어 mean?"], ["Tiếng chuẩn", "Tiếng địa phương", "Tiếng lóng"], 0),
    mc(["\"은어\" nghĩa là gì?", "What does 은어 mean?"], ["Tiếng lóng, biệt ngữ", "Ngữ điệu", "Người bản địa"], 0),
    mc(["\"토박이\" nghĩa là gì?", "What does 토박이 mean?"], ["Người bản địa", "Người nước ngoài", "Giáo viên"], 0),
    mc(["Câu nào nói 'cũng dễ hiểu là giận'?", "Which sentence says 'it is understandable to be angry'?"], ["화가 날 만도 해요.", "화가 날 뿐이에요.", "화가 나는 척해요."], 0),
    fill("몇 년을 살았으면 사투리가 사라질 ___ 아직 그대로예요.", "법한데", ["법한데", "법해서", "법하고"]),
    fill("그런 말을 들으면 서운할 ___ 해요.", "만도", ["만도", "마다", "뿐도"]),
    fill("그가 불쾌했을 ___ 한데 웃으며 넘겼다.", "법도", ["법도", "법이", "법만"]),
    fill("할머니가 신조어를 모르시는 것도 그럴 ___ 해요.", "만도", ["만도", "마다", "뿐도"]),
    order(["줄임말이", "많아서", "부모님이", "따라가기", "어려워하신다."]),
    order(["고향", "말투는", "마음의", "집", "같아요."]),
    listen("낯선 사투리에 당황할 만도 해요.", ["낯선 사투리에 당황할 만도 해요.", "낯선 사투리에 당황할 뿐이에요.", "익숙한 사투리에 당황할 만도 해요."], 0),
    listen("신조어는 몇 달만 지나도 바뀌니까요.", ["신조어는 몇 달만 지나도 바뀌니까요.", "신조어는 몇 년이 지나도 같으니까요.", "표준어는 몇 달만 지나도 바뀌니까요."], 0),
  ],
});
