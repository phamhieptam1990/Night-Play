/* Chương 8: Quy tắc ở nơi công cộng (아/어도 돼요: được phép, (으)면 안 돼요: không được, (으)니까: vì) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(8, {
  title: L("Quy tắc ở nơi công cộng", "Rules in public places"),
  cando: {
    vi: ["Hỏi và nói được phép làm gì bằng ~아/어도 돼요", "Nói điều không được làm bằng ~(으)면 안 돼요", "Đưa lý do bằng ~(으)니까"],
    en: ["I can ask and say what is allowed with ~아/어도 돼요", "I can say what is not allowed with ~(으)면 안 돼요", "I can give a reason with ~(으)니까"],
  },
  vocab: {
    title: L("Từ vựng: nơi công cộng", "Vocabulary: public places"),
    words: [
      { t: "규칙", vi: "quy tắc, luật lệ", ipa: "gyuchik", ex: "공공장소에는 규칙이 있어요.", exVi: "Ở nơi công cộng có quy tắc." },
      { t: "극장", vi: "rạp chiếu phim", ipa: "geukjang", ex: "극장에서 영화를 봐요.", exVi: "Mình xem phim ở rạp." },
      { t: "수영장", vi: "bể bơi", ipa: "suyeongjang", ex: "수영장에서 수영해요.", exVi: "Mình bơi ở bể bơi." },
      { t: "휴대폰", vi: "điện thoại di động", ipa: "hyudaepon", ex: "휴대폰을 꺼 주세요.", exVi: "Bạn làm ơn tắt điện thoại." },
      { t: "음식", vi: "đồ ăn", ipa: "eumsik", ex: "여기에서는 음식을 먹어도 돼요.", exVi: "Ở đây được ăn đồ ăn." },
      { t: "조용히", vi: "một cách yên lặng", ipa: "joyonghi", ex: "도서관에서는 조용히 해요.", exVi: "Ở thư viện mình giữ yên lặng." },
      { t: "뛰어요", vi: "chạy, nhảy", ipa: "ttwieoyo", ex: "교실에서 뛰어요.", exVi: "Mình chạy trong lớp." },
      { t: "떠들어요", vi: "nói ồn ào", ipa: "tteodeureoyo", ex: "극장에서 떠들어요.", exVi: "Mình nói chuyện ồn ào trong rạp." },
      { t: "줄", vi: "hàng (xếp hàng)", ipa: "jul", ex: "줄을 서요.", exVi: "Mình xếp hàng." },
      { t: "서요", vi: "đứng", ipa: "seoyo", ex: "정류장에서 줄을 서요.", exVi: "Mình xếp hàng ở bến xe buýt." },
      { t: "만져요", vi: "sờ, chạm vào", ipa: "manjyeoyo", ex: "박물관에서 그림을 만져요.", exVi: "Mình sờ vào bức tranh trong bảo tàng." },
      { t: "앉아요", vi: "ngồi", ipa: "anjayo", ex: "여기에 앉아요.", exVi: "Mình ngồi ở đây." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~아/어도 돼요, ~(으)면 안 돼요, ~(으)니까", "Grammar: ~a/eodo dwaeyo, ~(eu)myeon an dwaeyo, ~(eu)nikka"),
    body: {
      point: L("Nói được phép, không được phép và nêu lý do", "Saying what is allowed, not allowed and giving a reason"),
      rule: L(
        "~아/어도 돼요 = được phép (cách thêm 아/어 giống ~아/어요: 앉아도 돼요, 먹어도 돼요, 해도 돼요). Hỏi xin phép: 찍어도 돼요? " +
        "~(으)면 안 돼요 = không được (뛰면 안 돼요, 먹으면 안 돼요; 면 sau nguyên âm, 으면 sau phụ âm cuối). " +
        "~(으)니까 = vì... nên: (으)니까 hay dùng trước câu mệnh lệnh hoặc rủ rê (비가 오니까 우산을 가져가요). Với danh từ dùng (이)니까 (도서관이니까).",
        "~아/어도 돼요 = it is OK to (add 아/어 as in ~아/어요: 앉아도 돼요, 먹어도 돼요, 해도 돼요). To ask permission: 찍어도 돼요? " +
        "~(으)면 안 돼요 = must not (뛰면 안 돼요, 먹으면 안 돼요; 면 after a vowel, 으면 after a final consonant). " +
        "~(으)니까 = because/so: often used before a command or suggestion (비가 오니까 우산을 가져가요). With a noun use (이)니까 (도서관이니까)."
      ),
      examples: [
        { t: "여기에서 사진을 찍어도 돼요?", vi: "Ở đây mình chụp ảnh được không?" },
        { t: "네, 찍어도 돼요.", vi: "Vâng, được chụp." },
        { t: "극장에서 떠들면 안 돼요.", vi: "Trong rạp chiếu phim không được nói ồn ào." },
        { t: "도서관에서 뛰면 안 돼요.", vi: "Ở thư viện không được chạy nhảy." },
        { t: "도서관이니까 조용히 하세요.", vi: "Đây là thư viện nên hãy giữ yên lặng." },
        { t: "비가 오니까 우산을 가져가요.", vi: "Vì trời mưa nên mình mang ô theo." },
      ],
      quiz: [
        fill("여기에 앉아___ 돼요?", "도", ["도", "면", "서"]),
        fill("극장에서 떠들___ 안 돼요.", "면", ["면", "도", "지만"], ["~(으)면 안 돼요 = không được.", "~(으)면 안 돼요 = must not."]),
        mc(["Câu nào nghĩa là \"Không được chạy\"?", "Which means \"You must not run\"?"], ["뛰면 안 돼요", "뛰어도 돼요", "뛰어야 해요"], 0),
        order(["도서관이니까", "조용히", "하세요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: ở bảo tàng", "Listening: at the museum"),
    body: {
      dialog: [
        { who: "A", t: "여기에서 사진을 찍어도 돼요?", vi: "Ở đây mình chụp ảnh được không ạ?" },
        { who: "B", t: "네, 찍어도 돼요. 그런데 만지면 안 돼요.", vi: "Được, bạn chụp được. Nhưng không được sờ vào đâu nhé." },
        { who: "A", t: "아, 알겠어요. 음식을 먹어도 돼요?", vi: "À, mình hiểu rồi. Ăn đồ ăn được không ạ?" },
        { who: "B", t: "아니요, 먹으면 안 돼요. 음식은 밖에서 먹어요.", vi: "Không, không được ăn. Đồ ăn thì ăn ở bên ngoài nhé." },
        { who: "A", t: "휴대폰은 써도 돼요?", vi: "Còn điện thoại thì dùng được không ạ?" },
        { who: "B", t: "네, 쓸 수 있어요. 그런데 조용히 하세요.", vi: "Được, dùng được. Nhưng hãy giữ yên lặng nhé." },
        { who: "A", t: "네, 알겠어요. 감사합니다.", vi: "Vâng, mình hiểu rồi. Cảm ơn bạn." },
        { who: "B", t: "즐겁게 구경하세요!", vi: "Chúc bạn tham quan vui vẻ!" },
      ],
      quiz: [
        mc(["Ở bảo tàng chụp ảnh được không?", "May you take photos in the museum?"], ["Được", "Không được"], 0),
        mc(["Điều gì không được làm?", "What is not allowed?"], ["Ăn đồ ăn", "Dùng điện thoại", "Chụp ảnh"], 0),
        listen("만지면 안 돼요.", ["만지면 안 돼요.", "만져도 돼요.", "먹으면 안 돼요."], 0),
        mc(["Dùng điện thoại thì sao?", "What about using a phone?"], ["Được nhưng phải yên lặng", "Không được", "Chỉ được ở ngoài"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: hỏi xin phép", "Talk to the AI teacher: asking permission"),
    body: {
      goal: L("Hỏi xin phép làm gì ở nơi công cộng và nói điều không được làm cùng lý do.", "Ask permission to do something in a public place and say what is not allowed, with a reason."),
      mustUse: ["아/어도 돼요", "안 돼요", "조용히", "(으)니까"],
      opener: { t: "안녕하세요! 여기는 도서관이에요. 무엇을 하고 싶어요?", vi: "Xin chào! Đây là thư viện. Bạn muốn làm gì?" },
      persona: "ask-way",
      sit: "event",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~아/어도 돼요 và ~(으)면 안 돼요 đúng", "Uses ~아/어도 돼요 and ~(으)면 안 돼요 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: quy tắc ở thư viện", "Task: library rules"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: hỏi xin phép một việc, nói một điều được làm và một điều không được làm ở thư viện hoặc rạp phim.", "Say 3 to 4 sentences: ask permission for something, say one thing you may do and one you may not in a library or cinema."),
      model: { t: "여기에 앉아도 돼요? 책을 읽어도 돼요. 그런데 떠들면 안 돼요. 도서관이니까 조용히 해요.", vi: "Mình ngồi ở đây được không? Đọc sách thì được. Nhưng không được nói ồn ào. Đây là thư viện nên giữ yên lặng." },
      rubric: R(["Có xin phép, điều được làm và điều không được", "Includes permission, something allowed and something not allowed"], ["Dùng ~아/어도 돼요 và ~(으)면 안 돼요 đúng", "Uses ~아/어도 돼요 and ~(으)면 안 돼요 correctly"]),
    },
  },
  test: [
    mc(["\"규칙\" nghĩa là gì?", "What does 규칙 mean?"], ["Quy tắc", "Rạp phim", "Hàng"], 0),
    mc(["\"극장\" nghĩa là gì?", "What does 극장 mean?"], ["Rạp chiếu phim", "Bể bơi", "Bảo tàng"], 0),
    mc(["\"조용히\" nghĩa là gì?", "What does 조용히 mean?"], ["Yên lặng", "Nhanh", "Ồn ào"], 0),
    mc(["\"줄을 서요\" nghĩa là gì?", "What does 줄을 서요 mean?"], ["Xếp hàng", "Ngồi xuống", "Chạy"], 0),
    fill("여기에서 사진을 찍어___ 돼요?", "도", ["도", "면", "고"]),
    fill("도서관에서 뛰___ 안 돼요.", "면", ["면", "도", "서"], ["뛰 không có phụ âm cuối nên dùng 면.", "뛰 has no final consonant, so use 면."]),
    fill("비가 오___ 우산을 가져가요.", "니까", ["니까", "지만", "고"]),
    fill("음식을 먹으면 ___ 돼요.", "안", ["안", "못", "잘"]),
    order(["극장에서", "떠들면", "안", "돼요."]),
    order(["여기에", "앉아도", "돼요?"]),
    listen("휴대폰을 써도 돼요?", ["휴대폰을 써도 돼요?", "휴대폰을 쓰면 안 돼요.", "음식을 먹어도 돼요?"], 0),
    listen("정류장에서 줄을 서요.", ["정류장에서 줄을 서요.", "정류장에서 버스를 타요.", "극장에서 줄을 서요."], 0),
  ],
});
