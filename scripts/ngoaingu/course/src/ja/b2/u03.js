/* Chương 3: Xã hội già hoá (〜ばかり, 〜ところだ) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(3, {
  title: L("Xã hội già hoá", "An ageing society"),
  cando: {
    vi: ["Phân biệt 〜ばかり (toàn là / vừa mới) và 〜ところだ (đang / sắp / vừa xong)", "Nói về dân số và cách các thế hệ giúp nhau", "Kể hành động đang xảy ra đúng lúc nói bằng 〜ているところ"],
    en: ["I can tell 〜ばかり (nothing but / just did) from 〜ところだ (about to / in the middle / just finished)", "I can talk about population and how generations help one another", "I can describe what is happening right now with 〜ているところ"],
  },
  vocab: {
    title: L("Từ vựng: dân số và xã hội", "Vocabulary: population and society"),
    words: [
      W("高齢化", "kōreika · こうれいか", "già hoá (dân số)", "日本では高齢化が進んでいます。", "Ở Nhật Bản, tình trạng già hoá đang tiến triển."),
      W("少子化", "shōshika · しょうしか", "giảm sinh", "少子化は大きな問題です。", "Giảm sinh là một vấn đề lớn."),
      W("人口", "jinkō · じんこう", "dân số", "この町の人口は年々減っています。", "Dân số thị trấn này giảm dần theo từng năm."),
      W("年金", "nenkin · ねんきん", "lương hưu", "年金で生活している人が多いです。", "Nhiều người sống bằng lương hưu."),
      W("介護", "kaigo · かいご", "chăm sóc người cao tuổi, người bệnh", "母は祖母の介護をしています。", "Mẹ mình đang chăm sóc bà."),
      W("世代", "sedai · せだい", "thế hệ", "世代が違うと、考え方も違います。", "Khác thế hệ thì cách nghĩ cũng khác."),
      W("高齢者", "kōreisha · こうれいしゃ", "người cao tuổi", "高齢者に席をゆずりました。", "Mình đã nhường chỗ ngồi cho người cao tuổi."),
      W("出生率", "shusshōritsu · しゅっしょうりつ", "tỉ lệ sinh", "出生率が下がっています。", "Tỉ lệ sinh đang giảm."),
      W("医療", "iryō · いりょう", "y tế, chữa bệnh", "医療が発達して、長生きする人が増えました。", "Y tế phát triển nên số người sống lâu tăng lên."),
      W("過疎", "kaso · かそ", "dân cư thưa thớt (vùng quê)", "過疎の村では、学校が閉まっています。", "Ở những ngôi làng dân cư thưa thớt, trường học đóng cửa."),
      W("増加します", "zōka shimasu · ぞうかします", "tăng lên", "一人暮らしの高齢者が増加しています。", "Số người cao tuổi sống một mình đang tăng lên."),
      W("減少します", "genshō shimasu · げんしょうします", "giảm xuống", "子どもの数が減少しました。", "Số trẻ em đã giảm xuống."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜ばかり, 〜ところだ", "Grammar: 〜ばかり, 〜ところだ"),
    body: {
      point: L("Toàn là… / vừa mới… với ばかり; sắp / đang / vừa xong với ところだ", "Nothing but… / just… with ばかり; about to / in the middle / just finished with ところだ"),
      rule: L(
        "ばかり có ba cách dùng: (1) N+ばかり = \"toàn là, chỉ toàn\": 甘い物ばかり食べる. (2) Vて+ばかりいる = \"chỉ toàn…, cứ… hoài\" (hàm ý chê): 寝てばかりいる. (3) Vた+ばかり = \"vừa mới…\" (người nói cảm thấy mới đây): 来たばかりだ. " +
        "ところだ nói về giai đoạn của hành động: V thể từ điển+ところ = sắp làm; Vている+ところ = đang làm ngay lúc này; Vた+ところ = vừa làm xong. Vたところ chỉ khoảnh khắc ngay sau, còn たばかり có thể dài hơn tuỳ cảm nhận.",
        "ばかり has three uses: (1) N+ばかり = \"nothing but\": 甘い物ばかり食べる. (2) Vて+ばかりいる = \"does nothing but…\" (a complaint): 寝てばかりいる. (3) Vた+ばかり = \"just did\" (felt as recent): 来たばかりだ. " +
        "ところだ marks the stage of an action: dictionary form+ところ = about to do; Vている+ところ = in the middle of doing right now; Vた+ところ = has just finished. Vたところ means the very moment after; たばかり can cover a longer span depending on feeling."
      ),
      examples: [
        E("最近、若い人ばかりが都会に集まっています。", "Gần đây toàn người trẻ tụ tập về thành phố."),
        E("祖父は一日中テレビを見てばかりいます。", "Ông mình cả ngày chỉ xem ti vi hoài."),
        E("日本に来たばかりで、まだ慣れていません。", "Mình mới đến Nhật nên vẫn chưa quen."),
        E("今、資料を作っているところです。", "Bây giờ mình đang làm tài liệu."),
        E("今から出かけるところです。", "Mình sắp ra ngoài đây."),
        E("会議が終わったところです。", "Cuộc họp vừa mới kết thúc."),
      ],
      quiz: [
        fill("今、ご飯を食べている___です。", "ところ", ["ところ", "ばかり", "わけ"], ["Đang làm ngay lúc này: Vている+ところ.", "Doing it right now: Vている+ところ."]),
        mc(["\"来たばかりです\" nghĩa là gì?", "What does 来たばかりです mean?"], ["Mới đến", "Sắp đến", "Không đến"], 0),
        order(["今から", "出かける", "ところです。"]),
        mc(["Câu nào chê người chỉ ngủ suốt?", "Which sentence complains that someone only sleeps?"], ["寝るところです。", "寝たところです。", "寝てばかりいます。"], 2),
      ],
    },
  },
  listen: {
    title: L("Nghe: nói chuyện về người cao tuổi", "Listening: talking about older people"),
    body: {
      dialog: [
        D("A", "最近、ニュースで高齢化の話ばかり聞くね。", "Dạo này trên tin tức toàn nghe chuyện già hoá nhỉ."),
        D("B", "うん。日本は人口が減っているのに、高齢者は増えているんだって。", "Ừ. Nghe nói dân số Nhật đang giảm mà người cao tuổi lại tăng."),
        D("A", "うちのおばあちゃんも一人暮らしで、ちょっと心配なんだ。", "Bà mình cũng sống một mình nên mình hơi lo."),
        D("B", "今、市の介護サービスを調べているところなんだ。", "Mình đang tìm hiểu dịch vụ chăm sóc của thành phố đây."),
        D("A", "そうなんだ。私は先週、ボランティアを始めたばかりだよ。", "Vậy à. Mình mới bắt đầu làm tình nguyện từ tuần trước thôi."),
        D("B", "えらいね。何をしているの。", "Giỏi quá. Cậu làm gì vậy?"),
        D("A", "高齢者の家で、話し相手になっているんだ。みんな喜んでくれる。", "Mình đến nhà người cao tuổi để trò chuyện. Mọi người đều vui lắm."),
        D("B", "若い人ばかりじゃなくて、いろいろな世代が助け合えるといいね。", "Không chỉ toàn người trẻ, mà nhiều thế hệ giúp đỡ nhau được thì tốt nhỉ."),
      ],
      quiz: [
        mc(["Bạn B đang làm gì?", "What is B doing now?"], ["Tìm hiểu dịch vụ chăm sóc", "Làm tình nguyện", "Đi thăm bà"], 0),
        mc(["Bạn A bắt đầu tình nguyện khi nào?", "When did A start volunteering?"], ["Hôm qua", "Tuần trước", "Năm ngoái"], 1),
        listen("今、市の介護サービスを調べているところなんだ。", ["今、市の介護サービスを調べているところなんだ。", "今、市の介護サービスを調べたところなんだ。", "今から市の介護サービスを調べるところなんだ。"], 0),
        mc(["Bà của A thế nào?", "What about A's grandmother?"], ["Sống một mình", "Sống với cả nhà", "Ở bệnh viện"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: xã hội và người cao tuổi", "Talk to the AI teacher: society and older people"),
    body: {
      goal: L("Trò chuyện về xã hội già hoá, dùng 〜ばかり và 〜ところです để nói mình vừa làm / đang làm / sắp làm gì.", "Chat about an ageing society, using 〜ばかり and 〜ところです to say what you just did, are doing or are about to do."),
      mustUse: ["ばかり", "ところです", "こうれい"],
      opener: { t: "最近、高齢化がよく話題になりますね。あなたの家族や町では、どうですか。", vi: "Dạo này già hoá dân số hay được nhắc đến nhỉ. Còn ở gia đình hoặc thị trấn của em thì sao?" },
      persona: "buddy",
      sit: "neighbor",
      rubric: R(["Dùng đúng 〜ばかり và 〜ところです", "Uses 〜ばかり and 〜ところです correctly"], ["Nói ý kiến về xã hội già hoá có lý do", "Gives an opinion on ageing with a reason"], ["Nói trôi chảy, ít ngắt quãng", "Smooth speech with few pauses"]),
    },
  },
  task: {
    title: L("Bài tập: kể về một người cao tuổi quanh em", "Task: telling about an older person around you"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về một người cao tuổi quanh em (ông bà, hàng xóm): họ sống thế nào, em vừa làm gì cùng họ (〜たばかり), em đang làm gì (〜ているところ).", "Write 4 to 5 sentences about an older person around you (grandparent, neighbour): how they live, what you just did with them (〜たばかり) and what you are doing now (〜ているところ)."),
      model: { t: "祖母は一人暮らしです。先週、祖母の家に行ったばかりですが、明日もまた行きます。今、祖母に手紙を書いているところです。祖母は私の学校の話ばかり聞きたがります。", vi: "Bà mình sống một mình. Tuần trước mình vừa mới đến nhà bà, nhưng mai mình lại đến. Bây giờ mình đang viết thư cho bà. Bà chỉ toàn thích nghe chuyện ở trường của mình." },
      rubric: R(["Dùng 〜ばかり và 〜ところ đúng", "Uses 〜ばかり and 〜ところ correctly"], ["Viết 4–5 câu rõ ý", "Writes 4–5 clear sentences"], ["Câu mạch lạc, tự nhiên", "Coherent, natural sentences"]),
    },
  },
  test: [
    mc(["\"少子化\" nghĩa là gì?", "What does 少子化 mean?"], ["Giảm sinh", "Già hoá", "Tăng dân số"], 0),
    mc(["\"年金\" nghĩa là gì?", "What does 年金 mean?"], ["Tiền thuê nhà", "Lương hưu", "Học phí"], 1),
    mc(["\"増加します\" nghĩa là gì?", "What does 増加します mean?"], ["Tăng lên", "Giảm xuống", "Giữ nguyên"], 0),
    mc(["\"会議が終わったところです\" nghĩa là gì?", "What does 会議が終わったところです mean?"], ["Cuộc họp sắp bắt đầu", "Cuộc họp vừa kết thúc", "Cuộc họp đang diễn ra"], 1),
    fill("今、宿題をしている___です。", "ところ", ["ところ", "ばかり", "うち"], ["Đang làm ngay lúc này: Vている+ところ.", "Doing it right now: Vている+ところ."]),
    fill("弟はゲームをして___いる。", "ばかり", ["ばかり", "ところ", "わけ"]),
    fill("昨日買った___なのに、もう壊れた。", "ばかり", ["ばかり", "うち", "はず"], ["Vた+ばかり = vừa mới (cảm giác mới đây).", "Vた+ばかり = just did (feels recent)."]),
    fill("今から家を出る___です。", "ところ", ["ところ", "ばかり", "うち"]),
    order(["野菜", "ばかり", "食べています。"]),
    order(["今、", "調べて", "いるところです。"]),
    listen("日本では高齢化が進んでいます。", ["日本では高齢化が進んでいます。", "日本では少子化が進んでいます。", "日本では人口が増加しています。"], 0),
    listen("世代が違うと、考え方も違います。", ["世代が違うと、考え方も違います。", "世代が同じと、考え方も同じです。", "国が違うと、考え方も違います。"], 0),
  ],
});
