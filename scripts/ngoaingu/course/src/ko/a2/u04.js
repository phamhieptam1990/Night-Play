/* Chương 4: Giao thông và hỏi đường ((으)ㄹ 수 있어요/없어요: có thể/không thể, (으)로: bằng phương tiện) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(4, {
  title: L("Giao thông và hỏi đường", "Transport and directions"),
  cando: {
    vi: ["Nói đi bằng phương tiện nào với ~(으)로", "Nói mình có thể hoặc không thể làm gì bằng ~(으)ㄹ 수 있어요/없어요", "Hỏi đường và hỏi nơi xuống xe"],
    en: ["I can say how I travel with ~(으)로", "I can say what I can or cannot do with ~(으)ㄹ 수 있어요/없어요", "I can ask the way and where to get off"],
  },
  vocab: {
    title: L("Từ vựng: giao thông", "Vocabulary: transport"),
    words: [
      { t: "버스", vi: "xe buýt", ipa: "beoseu", ex: "버스로 학교에 가요.", exVi: "Mình đi học bằng xe buýt." },
      { t: "택시", vi: "taxi", ipa: "taeksi", ex: "택시로 갈 수 있어요.", exVi: "Mình có thể đi bằng taxi." },
      { t: "자전거", vi: "xe đạp", ipa: "jajeongeo", ex: "저는 자전거를 탈 수 있어요.", exVi: "Mình biết đi xe đạp." },
      { t: "정류장", vi: "bến xe buýt", ipa: "jeongnyujang", ex: "버스 정류장이 저기에 있어요.", exVi: "Bến xe buýt ở đằng kia." },
      { t: "길", vi: "đường, lối đi", ipa: "gil", ex: "저는 이 길을 몰라요.", exVi: "Mình không biết con đường này." },
      { t: "횡단보도", vi: "vạch qua đường", ipa: "hoengdanbodo", ex: "횡단보도에서 길을 건너요.", exVi: "Mình qua đường ở vạch qua đường." },
      { t: "신호등", vi: "đèn giao thông", ipa: "sinhodeung", ex: "신호등이 빨간색이에요.", exVi: "Đèn giao thông đang màu đỏ." },
      { t: "똑바로", vi: "thẳng", ipa: "ttokbaro", ex: "똑바로 가세요.", exVi: "Bạn cứ đi thẳng nhé." },
      { t: "건너요", vi: "băng qua", ipa: "geonneoyo", ex: "신호등에서 길을 건너요.", exVi: "Mình qua đường ở chỗ đèn giao thông." },
      { t: "내려요", vi: "xuống (xe)", ipa: "naeryeoyo", ex: "다음 정류장에서 내려요.", exVi: "Mình xuống ở bến tiếp theo." },
      { t: "타요", vi: "đi, lên (xe)", ipa: "tayo", ex: "저는 버스를 타요.", exVi: "Mình đi xe buýt." },
      { t: "갈아타요", vi: "đổi (tuyến) xe", ipa: "garatayo", ex: "다음 역에서 갈아타요.", exVi: "Mình đổi tuyến ở ga tiếp theo." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㄹ 수 있어요/없어요, ~(으)로", "Grammar: ~(eu)l su isseoyo/eopseoyo, ~(eu)ro"),
    body: {
      point: L("Nói \"có thể/không thể\" và nói đi bằng phương tiện nào", "Saying \"can/cannot\" and how you travel"),
      rule: L(
        "~(으)ㄹ 수 있어요 = có thể, biết làm: gốc không có phụ âm cuối thì thêm ㄹ 수 있어요 (갈 수 있어요), có phụ âm cuối thì thêm 을 수 있어요 (읽을 수 있어요); gốc có ㄹ thì giữ nguyên (만들 수 있어요). " +
        "Phủ định: 수 없어요 (갈 수 없어요 = không thể đi). Phương tiện: danh từ + (으)로 (버스로, 택시로; sau ㄹ cũng dùng 로: 지하철로).",
        "~(으)ㄹ 수 있어요 = can, be able to: add ㄹ 수 있어요 to a stem without a final consonant (갈 수 있어요) and 을 수 있어요 with one (읽을 수 있어요); keep a stem that ends in ㄹ (만들 수 있어요). " +
        "Negative: 수 없어요 (갈 수 없어요 = cannot go). Means of transport: noun + (으)로 (버스로, 택시로; also 로 after ㄹ: 지하철로)."
      ),
      examples: [
        { t: "저는 자전거를 탈 수 있어요.", vi: "Mình biết đi xe đạp." },
        { t: "버스로 학교에 갈 수 있어요.", vi: "Mình có thể đi học bằng xe buýt." },
        { t: "한국어 책을 읽을 수 있어요.", vi: "Mình đọc được sách tiếng Hàn." },
        { t: "지금은 택시를 탈 수 없어요.", vi: "Bây giờ mình không thể đi taxi." },
        { t: "빨간색 신호등에서는 건널 수 없어요.", vi: "Lúc đèn đỏ thì không qua đường được." },
        { t: "택시로 갈 수 있어요?", vi: "Mình có đi bằng taxi được không?" },
      ],
      quiz: [
        fill("버스를 탈 ___ 있어요.", "수", ["수", "것", "고"]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["이 책을 읽을 수 있어요.", "이 책을 읽 수 있어요.", "이 책을 읽으 수 있어요."], 0, ["읽 có phụ âm cuối nên dùng 을 수 있어요.", "읽 ends in a consonant, so use 을 수 있어요."]),
        fill("택시___ 갈 수 있어요.", "로", ["로", "를", "에서"]),
        order(["자전거를", "탈", "수", "없어요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: hỏi đường đến thư viện", "Listening: asking the way to the library"),
    body: {
      dialog: [
        { who: "A", t: "저기요, 도서관에 어떻게 가요?", vi: "Xin lỗi, đến thư viện đi thế nào ạ?" },
        { who: "B", t: "오 번 버스를 타요. 저기 정류장에서 타요.", vi: "Bạn đi xe buýt số 5. Lên xe ở bến đằng kia." },
        { who: "A", t: "택시로 갈 수 있어요?", vi: "Đi bằng taxi được không ạ?" },
        { who: "B", t: "네, 갈 수 있어요. 그런데 비싸요.", vi: "Được, đi được. Nhưng đắt đấy." },
        { who: "A", t: "어디에서 내려요?", vi: "Xuống xe ở đâu ạ?" },
        { who: "B", t: "도서관 앞에서 내려요.", vi: "Bạn xuống ở trước thư viện." },
        { who: "A", t: "길을 건너야 해요?", vi: "Mình có phải qua đường không ạ?" },
        { who: "B", t: "네, 신호등에서 건너요. 조심하세요!", vi: "Có, qua đường ở chỗ đèn giao thông nhé. Cẩn thận nhé!" },
      ],
      quiz: [
        mc(["Đến thư viện đi bằng gì?", "How do you get to the library?"], ["Xe buýt số 5", "Tàu điện ngầm", "Xe đạp"], 0),
        mc(["Taxi thì thế nào?", "What about a taxi?"], ["Đi được nhưng đắt", "Không đi được", "Rất rẻ"], 0),
        listen("도서관 앞에서 내려요.", ["도서관 앞에서 내려요.", "도서관 앞에서 타요.", "정류장 앞에서 내려요."], 0),
        mc(["Mình qua đường ở đâu?", "Where do you cross the street?"], ["Chỗ đèn giao thông", "Trong thư viện", "Ở nhà ga"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: hỏi đường", "Talk to the AI teacher: asking the way"),
    body: {
      goal: L("Hỏi cách đến một nơi, nói đi bằng phương tiện nào và nói mình có thể hoặc không thể làm gì.", "Ask how to get somewhere, say how you travel and what you can or cannot do."),
      mustUse: ["버스", "(으)로", "수 있어요", "내려요"],
      opener: { t: "안녕하세요! 어디에 가요? 버스로 가요?", vi: "Xin chào! Bạn đi đâu vậy? Bạn đi bằng xe buýt à?" },
      persona: "ask-way",
      sit: "walk",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~(으)ㄹ 수 있어요 và ~(으)로 đúng", "Uses ~(으)ㄹ 수 있어요 and ~(으)로 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: đường đến trường", "Task: your way to school"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: em đi học bằng gì, xuống ở đâu và em có thể đi bằng cách nào khác.", "Say 3 to 4 sentences: how you go to school, where you get off and another way you can go."),
      model: { t: "저는 버스로 학교에 가요. 학교 앞에서 내려요. 택시로도 갈 수 있어요. 자전거도 탈 수 있어요.", vi: "Mình đi học bằng xe buýt. Mình xuống trước trường. Mình cũng có thể đi bằng taxi. Mình cũng biết đi xe đạp." },
      rubric: R(["Nói được phương tiện và nơi xuống", "Says the transport and where you get off"], ["Dùng ~(으)로 và ~(으)ㄹ 수 있어요 đúng", "Uses ~(으)로 and ~(으)ㄹ 수 있어요 correctly"]),
    },
  },
  test: [
    mc(["\"정류장\" nghĩa là gì?", "What does 정류장 mean?"], ["Bến xe buýt", "Nhà ga", "Trường học"], 0),
    mc(["\"신호등\" nghĩa là gì?", "What does 신호등 mean?"], ["Đèn giao thông", "Vạch qua đường", "Xe đạp"], 0),
    mc(["\"똑바로\" nghĩa là gì?", "What does 똑바로 mean?"], ["Thẳng", "Bên trái", "Bên phải"], 0),
    mc(["\"내려요\" nghĩa là gì?", "What does 내려요 mean?"], ["Xuống (xe)", "Lên xe", "Đổi tuyến"], 0),
    fill("버스___ 학교에 가요.", "로", ["로", "를", "이"]),
    fill("자전거를 탈 ___ 없어요.", "수", ["수", "것", "고"]),
    fill("한국어를 읽___ 수 있어요.", "을", ["을", "를", "는"], ["읽 có phụ âm cuối nên dùng 을 수 있어요.", "읽 ends in a consonant, so use 을 수 있어요."]),
    fill("다음 역에서 ___.", "갈아타요", ["갈아타요", "건너요", "똑바로"]),
    order(["택시로", "갈", "수", "있어요."]),
    order(["신호등에서", "길을", "건너요."]),
    listen("버스를 탈 수 있어요.", ["버스를 탈 수 있어요.", "버스를 탈 수 없어요.", "택시를 탈 수 있어요."], 0),
    listen("똑바로 가세요.", ["똑바로 가세요.", "오른쪽으로 가세요.", "다음 정류장에서 내리세요."], 0),
  ],
});
