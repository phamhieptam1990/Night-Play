/* Chương 6: Văn học và ẩn dụ (~듯이 / ~(으)ㄴ/는 듯하다 / ~(이)나 다름없다: như thể, dường như, chẳng khác gì) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(6, {
  title: L("Văn học và ẩn dụ", "Literature and figurative language"),
  cando: {
    vi: ["So sánh và ẩn dụ tinh tế bằng ~듯이, ~(으)ㄴ/는 듯하다, ~(이)나 다름없다", "Phân tích ý nghĩa ẩn sau câu thơ, đoạn văn", "Nói và viết nhận xét về một tác phẩm văn học"],
    en: ["I can make subtle comparisons with ~듯이, ~(으)ㄴ/는 듯하다 and ~(이)나 다름없다", "I can analyse the hidden meaning in a poem or passage", "I can speak and write a short critique of a literary work"],
  },
  vocab: {
    title: L("Từ vựng: văn học và tu từ", "Vocabulary: literature and rhetoric"),
    words: [
      { t: "은유", vi: "ẩn dụ", ipa: "eunyu", ex: "이 시에서 달은 그리움의 은유로 쓰였다.", exVi: "Trong bài thơ này, mặt trăng được dùng làm ẩn dụ cho nỗi nhớ." },
      { t: "직유", vi: "phép so sánh", ipa: "jigyu", ex: "'꽃처럼 곱다'는 직유의 대표적인 예이다.", exVi: "'Đẹp như hoa' là ví dụ tiêu biểu của phép so sánh." },
      { t: "상징", vi: "biểu tượng", ipa: "sangjing", ex: "비둘기는 평화를 상징한다.", exVi: "Chim bồ câu tượng trưng cho hoà bình." },
      { t: "묘사", vi: "miêu tả", ipa: "myosa", ex: "작가는 겨울 풍경을 섬세하게 묘사했다.", exVi: "Tác giả miêu tả cảnh mùa đông thật tinh tế." },
      { t: "화자", vi: "người kể, chủ thể trữ tình", ipa: "hwaja", ex: "이 시의 화자는 이별을 슬퍼한다.", exVi: "Chủ thể trữ tình của bài thơ buồn vì sự chia ly." },
      { t: "운율", vi: "vần điệu, nhịp", ipa: "unyul", ex: "시는 운율이 있어서 소리 내어 읽기 좋다.", exVi: "Thơ có vần điệu nên đọc thành tiếng rất hay." },
      { t: "여운", vi: "dư âm, dư vị", ipa: "yeou", ex: "영화가 끝난 뒤에도 여운이 오래 남았다.", exVi: "Phim hết rồi mà dư âm vẫn còn lâu." },
      { t: "서정적", vi: "trữ tình", ipa: "seojeongjeok", ex: "서정적인 문체가 독자의 마음을 적신다.", exVi: "Văn phong trữ tình thấm vào lòng người đọc." },
      { t: "복선", vi: "điềm báo, tuyến báo trước", ipa: "bokseon", ex: "첫 장면에 결말의 복선이 숨어 있었다.", exVi: "Cảnh đầu tiên đã ẩn một điềm báo cho kết cục." },
      { t: "행간", vi: "ý ngầm giữa các dòng", ipa: "haenggan", ex: "좋은 독자는 행간의 의미까지 읽어 낸다.", exVi: "Người đọc giỏi đọc được cả ý ngầm giữa các dòng." },
      { t: "독백", vi: "độc thoại", ipa: "dokbaek", ex: "주인공의 긴 독백이 이 장면의 핵심이다.", exVi: "Đoạn độc thoại dài của nhân vật chính là trọng tâm của cảnh này." },
      { t: "함축", vi: "hàm súc, hàm ý", ipa: "hamchuk", ex: "짧은 시구에 깊은 뜻이 함축되어 있다.", exVi: "Câu thơ ngắn hàm chứa ý nghĩa sâu xa." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~듯이, ~(으)ㄴ/는 듯하다, ~(이)나 다름없다", "Grammar: ~듯이, ~(으)ㄴ/는 듯하다, ~(이)나 다름없다"),
    body: {
      point: L("Như thể, dường như, chẳng khác gì", "As if, it seems, no different from"),
      rule: L(
        "~듯(이): 'như, y như' (so sánh sinh động, văn viết): 물 흐르듯이 (như nước chảy). Hay dùng dạng ~다는 듯이 'làm ra vẻ như thể ...': 아무 일도 없었다는 듯이 웃었다. " +
        "~(으)ㄴ/는 듯하다 (= ~(으)ㄴ/는 것 같다, trang trọng hơn): 'dường như'; định ngữ ~(으)ㄴ/는 듯한 + danh từ. " +
        "N + (이)나 다름없다: 'chẳng khác gì N', nhấn mạnh hai thứ thực chất giống nhau: 거짓말이나 다름없다.",
        "~듯(이): 'as, just like' (vivid comparison, written): 물 흐르듯이 (like flowing water). Common form ~다는 듯이 'as if (acting as though) ...'. " +
        "~(으)ㄴ/는 듯하다 (= ~(으)ㄴ/는 것 같다, more formal): 'it seems'; modifier ~(으)ㄴ/는 듯한 + noun. " +
        "N + (이)나 다름없다: 'no different from N', stressing they are essentially the same: 거짓말이나 다름없다."
      ),
      examples: [
        { t: "시간이 물 흐르듯이 지나갔다.", vi: "Thời gian trôi qua như nước chảy." },
        { t: "그녀는 아무 일도 없었다는 듯이 웃었다.", vi: "Cô ấy cười như thể chưa có chuyện gì xảy ra." },
        { t: "그 약속은 거짓말이나 다름없었다.", vi: "Lời hứa ấy chẳng khác gì lời nói dối." },
        { t: "창밖에는 눈이 오는 듯하다.", vi: "Ngoài cửa sổ dường như đang có tuyết." },
        { t: "이 소설은 한 폭의 그림을 보는 듯한 느낌을 준다.", vi: "Cuốn tiểu thuyết này cho cảm giác như đang ngắm một bức tranh." },
      ],
      quiz: [
        fill("꽃잎이 바람에 흩날리___ 슬픔이 번져 갔다.", "듯이", ["듯이", "듯하", "든지"]),
        fill("그 약속은 거짓말___ 다름없다.", "이나", ["이나", "나", "을"]),
        mc(["\"그의 눈빛은 얼음이나 다름없었다\" nghĩa là gì?", "What does \"그의 눈빛은 얼음이나 다름없었다\" mean?"], ["Ánh mắt anh ấy lạnh chẳng khác gì băng", "Ánh mắt anh ấy tan như băng", "Anh ấy không nhìn vào băng"], 0),
        order(["그의", "눈빛은", "얼음이나", "다름없었다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: đọc một bài thơ", "Listening: reading a poem"),
    body: {
      dialog: [
        { who: "A", t: "이 시에서 '달'이 무엇을 상징하는지 알겠어요?", vi: "Bạn có hiểu 'mặt trăng' trong bài thơ này tượng trưng cho điều gì không?" },
        { who: "B", t: "제 생각에는 그리움의 은유인 것 같아요.", vi: "Mình nghĩ nó là ẩn dụ cho nỗi nhớ." },
        { who: "A", t: "저도요. 화자가 달을 보며 친구를 만난 듯이 말하잖아요.", vi: "Mình cũng nghĩ vậy. Người nói ngắm trăng mà nói như thể đang gặp bạn." },
        { who: "B", t: "맞아요. 마지막 시구는 짧지만 여운이 오래 남아요.", vi: "Đúng. Câu thơ cuối tuy ngắn nhưng dư âm còn rất lâu." },
        { who: "A", t: "행간에 숨은 뜻이 참 많은 것 같아요.", vi: "Giữa các dòng dường như ẩn rất nhiều ý." },
        { who: "B", t: "서정적인 묘사 덕분에 읽는 사람도 슬픔에 잠기는 듯해요.", vi: "Nhờ lối miêu tả trữ tình, người đọc dường như cũng chìm trong nỗi buồn." },
        { who: "A", t: "그럼 이 시는 이별을 노래한 시나 다름없네요.", vi: "Vậy bài thơ này chẳng khác gì một bài thơ ca ngợi nỗi chia ly." },
        { who: "B", t: "네, 저는 그렇게 읽었어요.", vi: "Vâng, mình đã đọc theo cách đó." },
      ],
      quiz: [
        mc(["Hai người cho rằng 'mặt trăng' là ẩn dụ cho điều gì?", "What do they think the moon is a metaphor for?"], ["Nỗi nhớ", "Hoà bình", "Mùa đông"], 0),
        mc(["Câu thơ cuối có đặc điểm gì?", "What is special about the last line?"], ["Ngắn nhưng dư âm lâu", "Rất dài", "Không có ý nghĩa"], 0),
        listen("마지막 시구는 짧지만 여운이 오래 남아요.", ["마지막 시구는 짧지만 여운이 오래 남아요.", "마지막 시구는 길지만 여운이 없어요.", "첫 시구는 짧지만 운율이 좋아요."], 0),
        mc(["Họ kết luận bài thơ nói về điều gì?", "What do they conclude the poem is about?"], ["Sự chia ly", "Tình bạn mới", "Cảnh mùa xuân"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: nhận xét một tác phẩm", "Talk to the AI teacher: critique a work"),
    body: {
      goal: L("Nói về một bài thơ hay tiểu thuyết em biết, giải thích một ẩn dụ bằng ~듯이 và ~(이)나 다름없다.", "Talk about a poem or novel you know and explain one metaphor using ~듯이 and ~(이)나 다름없다."),
      mustUse: ["듯이", "다름없", "여운", "상징"],
      opener: { t: "안녕하세요. 최근에 읽은 시나 소설이 있나요? 어떤 비유가 가장 기억에 남았어요?", vi: "Xin chào. Gần đây bạn có đọc bài thơ hay tiểu thuyết nào không? Phép ẩn dụ nào để lại ấn tượng nhất?" },
      persona: "new-friend",
      sit: "culture",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Giải thích ẩn dụ rõ ràng, tinh tế", "Explains the metaphor clearly and subtly"]),
    },
  },
  task: {
    title: L("Bài tập: viết nhận xét ngắn về một tác phẩm", "Task: write a short critique of a work"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu bằng thể 한다체: nhận xét một tác phẩm văn học, dùng ~듯이, ~(으)ㄴ/는 듯하다 và ~(이)나 다름없다.", "Write 4 to 5 sentences in 한다체: a short critique of a literary work, using ~듯이, ~(으)ㄴ/는 듯하다 and ~(이)나 다름없다."),
      model: { t: "이 시의 화자는 마치 친구를 만난 듯이 달에게 말을 건다. 달은 그리움의 은유이고, 짧은 마지막 시구는 긴 여운을 남긴다. 서정적인 묘사 때문에 이 시는 한 편의 그림이나 다름없다.", vi: "Chủ thể trữ tình của bài thơ nói với mặt trăng như thể gặp một người bạn. Mặt trăng là ẩn dụ cho nỗi nhớ, và câu thơ cuối ngắn để lại dư âm dài. Nhờ miêu tả trữ tình, bài thơ chẳng khác gì một bức tranh." },
      rubric: R(["Nhận xét có chiều sâu, dùng ẩn dụ", "Has depth and uses figurative language"], ["Dùng ~듯이, ~듯하다, ~(이)나 다름없다 đúng", "Uses ~듯이, ~듯하다, ~(이)나 다름없다 correctly"]),
    },
  },
  test: [
    mc(["\"은유\" nghĩa là gì?", "What does 은유 mean?"], ["Ẩn dụ", "Vần điệu", "Độc thoại"], 0),
    mc(["\"여운\" nghĩa là gì?", "What does 여운 mean?"], ["Dư âm", "Biểu tượng", "Điềm báo"], 0),
    mc(["\"행간\" nghĩa là gì?", "What does 행간 mean?"], ["Ý ngầm giữa các dòng", "Người kể", "Miêu tả"], 0),
    mc(["\"복선\" nghĩa là gì?", "What does 복선 mean?"], ["Điềm báo, tuyến báo trước", "Hàm súc", "Trữ tình"], 0),
    fill("시간이 물 흐르___ 지나갔다.", "듯이", ["듯이", "듯하", "듯한"]),
    fill("밖에는 비가 오는 ___.", "듯하다", ["듯하다", "듯이다", "듯해라"]),
    fill("그 말은 약속___ 다름없다.", "이나", ["이나", "나", "을"]),
    fill("그는 아무 일도 없었다는 ___ 웃었다.", "듯이", ["듯이", "듯하", "듯한"]),
    order(["그녀는", "슬픈", "듯이", "웃었다."]),
    order(["그", "소설은", "시나", "다름없다."]),
    listen("짧은 시구에 깊은 뜻이 함축되어 있다.", ["짧은 시구에 깊은 뜻이 함축되어 있다.", "긴 시구에 깊은 뜻이 숨어 있다.", "짧은 시구에 운율이 없다."], 0),
    listen("영화가 끝난 뒤에도 여운이 오래 남았다.", ["영화가 시작되기 전에 여운이 남았다.", "영화가 끝난 뒤에도 여운이 오래 남았다.", "영화가 끝나자 여운이 사라졌다."], 1),
  ],
});
