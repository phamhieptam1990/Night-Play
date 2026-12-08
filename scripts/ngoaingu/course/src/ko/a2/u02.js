/* Chương 2: Thời tiết và bốn mùa (지만: nhưng, (으)면: nếu/khi) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(2, {
  title: L("Thời tiết và bốn mùa", "Weather and seasons"),
  cando: {
    vi: ["Nói về thời tiết và bốn mùa", "Nối hai ý trái nhau bằng ~지만", "Nói \"nếu... thì...\" bằng ~(으)면"],
    en: ["I can talk about the weather and the four seasons", "I can join two contrasting ideas with ~지만", "I can say \"if... then...\" with ~(으)면"],
  },
  vocab: {
    title: L("Từ vựng: thời tiết", "Vocabulary: weather"),
    words: [
      { t: "날씨", vi: "thời tiết", ipa: "nalssi", ex: "오늘 날씨가 좋아요.", exVi: "Hôm nay thời tiết đẹp." },
      { t: "봄", vi: "mùa xuân", ipa: "bom", ex: "봄에는 꽃이 많이 피어요.", exVi: "Mùa xuân có nhiều hoa nở." },
      { t: "여름", vi: "mùa hè", ipa: "yeoreum", ex: "여름에 수영을 해요.", exVi: "Mùa hè mình đi bơi." },
      { t: "가을", vi: "mùa thu", ipa: "gaeul", ex: "가을에 단풍을 봐요.", exVi: "Mùa thu mình ngắm lá đỏ." },
      { t: "겨울", vi: "mùa đông", ipa: "gyeoul", ex: "겨울에 스키를 타요.", exVi: "Mùa đông mình đi trượt tuyết." },
      { t: "비", vi: "mưa", ipa: "bi", ex: "오늘은 비가 와요.", exVi: "Hôm nay trời mưa." },
      { t: "눈", vi: "tuyết", ipa: "nun", ex: "겨울에는 눈이 많이 와요.", exVi: "Mùa đông tuyết rơi nhiều." },
      { t: "바람", vi: "gió", ipa: "baram", ex: "오늘은 바람이 많이 불어요.", exVi: "Hôm nay gió thổi mạnh." },
      { t: "더워요", vi: "nóng", ipa: "deowoyo", ex: "여름에는 정말 더워요.", exVi: "Mùa hè nóng thật đấy." },
      { t: "추워요", vi: "lạnh (thời tiết)", ipa: "chuwoyo", ex: "겨울에는 추워요.", exVi: "Mùa đông thì lạnh." },
      { t: "시원해요", vi: "mát mẻ", ipa: "siwonhaeyo", ex: "가을 바람이 시원해요.", exVi: "Gió mùa thu mát mẻ." },
      { t: "따뜻해요", vi: "ấm áp", ipa: "ttatteuthaeyo", ex: "봄 날씨는 따뜻해요.", exVi: "Thời tiết mùa xuân ấm áp." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~지만, ~(으)면", "Grammar: ~jiman, ~(eu)myeon"),
    body: {
      point: L("Nói \"nhưng\" bằng ~지만 và \"nếu/khi\" bằng ~(으)면", "Saying \"but\" with ~지만 and \"if/when\" with ~(으)면"),
      rule: L(
        "~지만 = nhưng: gắn thẳng vào gốc động từ/tính từ, không đổi theo phụ âm cuối (덥지만, 좋지만). " +
        "~(으)면 = nếu/khi: gốc có phụ âm cuối thì thêm 으면 (좋으면, 먹으면), không có hoặc có ㄹ thì thêm 면 (오면, 가면, 살면). " +
        "Vế sau thường là việc sẽ làm hoặc việc thường xảy ra (비가 오면 집에 있어요).",
        "~지만 = but: attach it straight to the verb/adjective stem; it does not change with a final consonant (덥지만, 좋지만). " +
        "~(으)면 = if/when: add 으면 after a final consonant (좋으면, 먹으면), and 면 after a vowel or ㄹ (오면, 가면, 살면). " +
        "The second part is usually what you will do or what usually happens (비가 오면 집에 있어요)."
      ),
      examples: [
        { t: "여름은 덥지만 재미있어요.", vi: "Mùa hè nóng nhưng vui." },
        { t: "겨울은 춥지만 눈이 예뻐요.", vi: "Mùa đông lạnh nhưng tuyết đẹp." },
        { t: "이 가방은 싸지만 예뻐요.", vi: "Cái cặp này rẻ nhưng đẹp." },
        { t: "비가 오면 집에 있어요.", vi: "Nếu trời mưa thì mình ở nhà." },
        { t: "날씨가 좋으면 공원에 가요.", vi: "Nếu thời tiết đẹp thì mình đi công viên." },
        { t: "추우면 옷을 많이 입어요.", vi: "Nếu lạnh thì mình mặc nhiều áo." },
      ],
      quiz: [
        fill("여름은 덥___ 재미있어요.", "지만", ["지만", "으면", "고"], ["Hai ý trái nhau: ~지만 (nhưng).", "Two contrasting ideas: ~지만 (but)."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["날씨가 좋으면 공원에 가요.", "날씨가 좋면 공원에 가요.", "날씨가 좋지만 공원에 가요."], 0, ["좋 có phụ âm cuối nên dùng 으면.", "좋 ends in a consonant, so use 으면."]),
        order(["비가", "오면", "집에", "있어요."]),
        mc(["\"지만\" nghĩa là gì?", "What does 지만 mean?"], ["Nhưng", "Nếu", "Vì"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: nói về mùa yêu thích", "Listening: favourite seasons"),
    body: {
      dialog: [
        { who: "A", t: "오늘 날씨가 어때요?", vi: "Hôm nay thời tiết thế nào?" },
        { who: "B", t: "비가 오지만 따뜻해요.", vi: "Trời mưa nhưng ấm." },
        { who: "A", t: "비가 오면 공원에 안 가요. 집에서 놀아요.", vi: "Trời mưa thì mình không đi công viên. Mình chơi ở nhà." },
        { who: "B", t: "좋아요. 지은 씨는 어느 계절을 좋아해요?", vi: "Được. Ji-eun thích mùa nào?" },
        { who: "A", t: "저는 가을을 좋아해요. 바람이 시원해요.", vi: "Mình thích mùa thu. Gió mát mẻ." },
        { who: "B", t: "저는 겨울을 좋아해요. 춥지만 눈이 와요.", vi: "Mình thích mùa đông. Lạnh nhưng có tuyết." },
        { who: "A", t: "눈이 오면 같이 놀아요!", vi: "Khi tuyết rơi mình cùng chơi nhé!" },
        { who: "B", t: "네, 좋아요!", vi: "Ừ, được!" },
      ],
      quiz: [
        mc(["Hôm nay thời tiết thế nào?", "What is the weather like today?"], ["Mưa nhưng ấm", "Nắng và nóng", "Gió và lạnh"], 0),
        mc(["Ji-eun thích mùa nào?", "Which season does Ji-eun like?"], ["Mùa thu", "Mùa đông", "Mùa xuân"], 0),
        listen("춥지만 눈이 와요.", ["춥지만 눈이 와요.", "덥지만 비가 와요.", "시원하지만 바람이 불어요."], 0),
        mc(["Khi tuyết rơi, họ làm gì?", "What will they do when it snows?"], ["Cùng chơi", "Ở nhà một mình", "Đi biển"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: mùa yêu thích", "Talk to the AI teacher: your favourite season"),
    body: {
      goal: L("Nói về thời tiết hôm nay và mùa em thích, dùng ~지만 và ~(으)면.", "Talk about today's weather and your favourite season, using ~지만 and ~(으)면."),
      mustUse: ["날씨", "지만", "으면", "좋아해요"],
      opener: { t: "안녕하세요! 오늘 날씨가 어때요?", vi: "Xin chào! Hôm nay thời tiết thế nào?" },
      persona: "rainy-day",
      sit: "walk",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~지만 và ~(으)면 đúng", "Uses ~지만 and ~(으)면 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: mùa em thích", "Task: the season you like"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: em thích mùa nào, mùa đó thế nào (dùng ~지만) và em làm gì khi trời đẹp hoặc mưa (dùng ~(으)면).", "Say 3 to 4 sentences: which season you like, what it is like (use ~지만) and what you do when the weather is nice or rainy (use ~(으)면)."),
      model: { t: "저는 여름을 좋아해요. 덥지만 수영을 할 수 있어요. 비가 오면 집에서 책을 읽어요.", vi: "Mình thích mùa hè. Nóng nhưng mình bơi được. Nếu trời mưa thì mình đọc sách ở nhà." },
      rubric: R(["Nói được mùa em thích và việc em làm", "Says the season you like and what you do"], ["Dùng ~지만 hoặc ~(으)면 đúng", "Uses ~지만 or ~(으)면 correctly"]),
    },
  },
  test: [
    mc(["\"날씨\" nghĩa là gì?", "What does 날씨 mean?"], ["Thời tiết", "Mùa", "Gió"], 0),
    mc(["\"겨울\" nghĩa là gì?", "What does 겨울 mean?"], ["Mùa đông", "Mùa thu", "Mùa hè"], 0),
    mc(["\"시원해요\" nghĩa là gì?", "What does 시원해요 mean?"], ["Mát mẻ", "Ấm áp", "Nóng"], 0),
    mc(["\"눈\" trong câu \"눈이 와요\" nghĩa là gì?", "What does 눈 mean in 눈이 와요?"], ["Tuyết", "Mưa", "Gió"], 0),
    fill("여름은 덥___ 바다에 가요.", "지만", ["지만", "으면", "고"]),
    fill("비가 오___ 집에 있어요.", "면", ["면", "으면", "지만"], ["오 không có phụ âm cuối nên dùng 면.", "오 has no final consonant, so use 면."]),
    fill("날씨가 좋___ 공원에 가요.", "으면", ["으면", "면", "지만"], ["좋 có phụ âm cuối nên dùng 으면.", "좋 ends in a consonant, so use 으면."]),
    fill("봄 날씨는 ___.", "따뜻해요", ["따뜻해요", "추워요", "더워요"]),
    order(["겨울은", "춥지만", "눈이", "예뻐요."]),
    order(["추우면", "옷을", "많이", "입어요."]),
    listen("오늘은 바람이 많이 불어요.", ["오늘은 바람이 많이 불어요.", "오늘은 비가 많이 와요.", "오늘은 눈이 많이 와요."], 0),
    listen("비가 오면 집에 있어요.", ["날씨가 좋으면 집에 있어요.", "비가 오면 집에 있어요.", "비가 오지만 공원에 가요."], 1),
  ],
});
