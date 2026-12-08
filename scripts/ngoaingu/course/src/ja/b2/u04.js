/* Chương 4: Chính sách môi trường (〜べきだ, 〜はずだ) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(4, {
  title: L("Chính sách môi trường", "Environmental policy"),
  cando: {
    vi: ["Nói điều \"nên làm\" bằng 〜べきだ và \"chắc là\" bằng 〜はずだ", "Nêu ý kiến về chính sách và trách nhiệm của doanh nghiệp, người dân", "Đọc và nghe các tin ngắn về môi trường"],
    en: ["I can say what \"ought to\" be done with 〜べきだ and what is \"expected\" with 〜はずだ", "I can state opinions about policy and the responsibility of companies and citizens", "I can read and hear short news items about the environment"],
  },
  vocab: {
    title: L("Từ vựng: môi trường và chính sách", "Vocabulary: environment and policy"),
    words: [
      W("政策", "seisaku · せいさく", "chính sách", "政府は新しい環境政策を発表しました。", "Chính phủ đã công bố chính sách môi trường mới."),
      W("規制", "kisei · きせい", "quy định hạn chế", "プラスチックの使用に規制ができました。", "Đã có quy định hạn chế việc dùng nhựa."),
      W("二酸化炭素", "nisanka tanso · にさんかたんそ", "khí CO2", "二酸化炭素が増えると、地球が暑くなります。", "Khí CO2 tăng thì Trái Đất nóng lên."),
      W("排出します", "haishutsu shimasu · はいしゅつします", "thải ra", "工場は多くの煙を排出しています。", "Nhà máy thải ra nhiều khói."),
      W("削減します", "sakugen shimasu · さくげんします", "cắt giảm", "電気の使用量を削減します。", "Chúng ta cắt giảm lượng điện sử dụng."),
      W("持続可能", "jizoku kanō · じぞくかのう", "bền vững", "持続可能な社会をつくりたいです。", "Mình muốn xây dựng một xã hội bền vững."),
      W("補助金", "hojokin · ほじょきん", "tiền hỗ trợ", "政府は太陽光パネルに補助金を出します。", "Chính phủ hỗ trợ tiền cho tấm pin mặt trời."),
      W("義務", "gimu · ぎむ", "nghĩa vụ", "ごみを分別するのは市民の義務です。", "Phân loại rác là nghĩa vụ của người dân."),
      W("太陽光", "taiyōkō · たいようこう", "ánh sáng mặt trời (năng lượng)", "屋根に太陽光パネルを付けました。", "Nhà mình đã gắn tấm pin mặt trời lên mái."),
      W("電気自動車", "denki jidōsha · でんきじどうしゃ", "xe điện", "電気自動車は排気ガスを出しません。", "Xe điện không thải khí thải."),
      W("森林", "shinrin · しんりん", "rừng", "森林を守るために、木を植えます。", "Để bảo vệ rừng, người ta trồng cây."),
      W("廃棄物", "haikibutsu · はいきぶつ", "chất thải", "工場は廃棄物を正しく処理するべきです。", "Nhà máy nên xử lý chất thải đúng cách."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜べきだ, 〜はずだ", "Grammar: 〜べきだ, 〜はずだ"),
    body: {
      point: L("べきだ = nên (đạo lý, lẽ phải); はずだ = chắc chắn là (suy luận có căn cứ)", "べきだ = ought to (moral/right thing); はずだ = should be (reasoned expectation)"),
      rule: L(
        "V thể từ điển + べきだ = \"nên, phải làm\" (cho rằng đó là điều đúng, mang tính ý kiến): 政府は規制を強くするべきだ. する có thể là すべき. Phủ định: Vるべきではない = không nên. " +
        "V/A thể thường + はずだ = \"chắc là, theo lẽ thường thì\" (suy luận từ căn cứ, KHÔNG nói về ý chí): 電車は五分前に出たから、もう駅にいないはずだ. Danh từ: N+の+はず. Phủ định: はずがない / はずはない (không thể nào). Quá khứ はずだった = lẽ ra đã… (nhưng thực tế khác).",
        "Dictionary form + べきだ = \"ought to\" (an opinion about what is right): 政府は規制を強くするべきだ. する may become すべき. Negative: Vるべきではない = ought not. " +
        "Plain form + はずだ = \"should be, is expected to\" (inference from grounds, NOT will): 電車は五分前に出たから、もう駅にいないはずだ. Nouns: N+の+はず. Negative: はずがない / はずはない (cannot be). Past はずだった = was supposed to (but it was not so)."
      ),
      examples: [
        E("政府はもっと環境問題に取り組むべきだ。", "Chính phủ nên giải quyết vấn đề môi trường nhiều hơn."),
        E("二酸化炭素を減らすために、私たちも努力すべきです。", "Để giảm CO2, chúng ta cũng nên nỗ lực."),
        E("ごみを自然に捨てるべきではありません。", "Không nên vứt rác ra thiên nhiên."),
        E("この車は電気で走るから、ガソリンは要らないはずだ。", "Chiếc xe này chạy bằng điện nên chắc là không cần xăng."),
        E("天気予報では、明日は晴れるはずです。", "Theo dự báo thời tiết thì ngày mai chắc là trời nắng."),
        E("会議は三時に始まるはずだったが、遅れた。", "Lẽ ra cuộc họp bắt đầu lúc 3 giờ nhưng đã bị trễ."),
      ],
      quiz: [
        fill("人の悪口を言う___ではない。", "べき", ["べき", "ところ", "よう"], ["Nói \"không nên\": Vるべきではない.", "\"Ought not\": Vるべきではない."]),
        mc(["Câu nào là suy luận (chắc là)?", "Which sentence is an inference (should be)?"], ["早く寝るべきだ。", "もう着いているはずだ。", "行くことにする。"], 1),
        order(["政府は", "規制を", "強くするべきだ。"]),
        mc(["\"来るはずがない\" nghĩa là gì?", "What does 来るはずがない mean?"], ["Chắc chắn sẽ đến", "Không thể nào đến", "Nên đến"], 1),
      ],
    },
  },
  listen: {
    title: L("Nghe: tranh luận về túi nilon", "Listening: debating plastic bags"),
    body: {
      dialog: [
        D("A", "来月から、レジ袋が有料になるそうですね。", "Nghe nói từ tháng sau túi ở quầy thu ngân sẽ phải trả tiền nhỉ."),
        D("B", "はい。政府は環境のために、プラスチックを減らすべきだと考えているんです。", "Vâng. Chính phủ cho rằng vì môi trường nên giảm nhựa."),
        D("A", "でも、お金を払えば使い続ける人もいるのではないでしょうか。", "Nhưng nếu trả tiền thì cũng có người vẫn tiếp tục dùng đúng không?"),
        D("B", "そうかもしれません。ただ、値段が付けば、みんなマイバッグを持つはずです。", "Có thể vậy. Có điều, hễ có giá thì mọi người chắc sẽ mang túi riêng."),
        D("A", "なるほど。私は、お店も紙袋に変えるべきだと思います。", "Ra vậy. Mình thì nghĩ các cửa hàng cũng nên chuyển sang túi giấy."),
        D("B", "確かに。企業にも責任があるはずです。", "Đúng thế. Doanh nghiệp chắc chắn cũng có trách nhiệm."),
        D("A", "二酸化炭素の削減のためには、個人だけでなく、国も努力しなければなりませんね。", "Để cắt giảm CO2, không chỉ cá nhân mà cả nhà nước cũng phải nỗ lực nhỉ."),
        D("B", "ええ。私たちにできることから、始めるべきですね。", "Vâng. Chúng ta nên bắt đầu từ những việc mình làm được."),
      ],
      quiz: [
        mc(["Từ tháng sau có thay đổi gì?", "What changes next month?"], ["Túi ở quầy thu ngân phải trả tiền", "Cấm dùng xe hơi", "Giá điện tăng"], 0),
        mc(["B nghĩ khi có giá thì mọi người sẽ làm gì?", "What does B expect people to do once there is a price?"], ["Vẫn dùng như cũ", "Mang túi riêng", "Không đi mua sắm"], 1),
        listen("お店も紙袋に変えるべきだと思います。", ["お店も紙袋に変えるべきだと思います。", "お店は紙袋に変えたはずだと思います。", "お店も紙袋に変えたくないと思います。"], 0),
        mc(["A nghĩ ai cũng cần nỗ lực?", "Who does A think must make an effort?"], ["Chỉ cá nhân", "Cá nhân và cả nhà nước", "Chỉ doanh nghiệp"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: chính sách môi trường", "Talk to the AI teacher: environmental policy"),
    body: {
      goal: L("Nêu ý kiến về một chính sách môi trường: dùng 〜べきです để nói điều nên làm và 〜はずです để nói điều bạn dự đoán.", "Give your opinion on an environmental policy: use 〜べきです for what ought to be done and 〜はずです for what you expect."),
      mustUse: ["べきです", "はずです", "せいさく", "かんきょう"],
      opener: { t: "環境を守るために、政府や企業は何をするべきだと思いますか。", vi: "Em nghĩ chính phủ và doanh nghiệp nên làm gì để bảo vệ môi trường?" },
      persona: "buddy",
      sit: "teacher",
      rubric: R(["Dùng đúng 〜べきです và 〜はずです", "Uses 〜べきです and 〜はずです correctly"], ["Nêu ý kiến có lý do và ví dụ", "States an opinion with reasons and an example"], ["Nói rõ ràng, tự tin", "Clear and confident delivery"]),
    },
  },
  task: {
    title: L("Bài tập: viết ý kiến về môi trường", "Task: writing an opinion about the environment"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu: nêu một việc chính phủ nên làm và một việc người dân nên làm (〜べきだ), và dự đoán kết quả (〜はずだ).", "Write 4 to 5 sentences: one thing the government should do and one thing citizens should do (〜べきだ), and predict the result (〜はずだ)."),
      model: { t: "政府は太陽光や電気自動車に補助金を出すべきだと思います。私たちも、ごみを正しく分けるべきです。そうすれば、二酸化炭素が減るはずです。", vi: "Em nghĩ chính phủ nên hỗ trợ tiền cho năng lượng mặt trời và xe điện. Chúng ta cũng nên phân loại rác đúng cách. Làm vậy thì chắc chắn khí CO2 sẽ giảm." },
      rubric: R(["Có 〜べきだ và 〜はずだ đúng", "Has 〜べきだ and 〜はずだ used correctly"], ["Ý kiến rõ ràng, có lý do", "Clear opinion with a reason"], ["Câu gọn, tự nhiên", "Concise, natural sentences"]),
    },
  },
  test: [
    mc(["\"規制\" nghĩa là gì?", "What does 規制 mean?"], ["Quy định hạn chế", "Tiền hỗ trợ", "Chất thải"], 0),
    mc(["\"持続可能\" nghĩa là gì?", "What does 持続可能 mean?"], ["Rất đắt", "Bền vững", "Nguy hiểm"], 1),
    mc(["\"削減します\" nghĩa là gì?", "What does 削減します mean?"], ["Cắt giảm", "Tăng thêm", "Thải ra"], 0),
    mc(["\"行くべきではない\" nghĩa là gì?", "What does 行くべきではない mean?"], ["Chắc là đi", "Không nên đi", "Sắp đi"], 1),
    fill("彼は昨日から病気だから、今日は来ない___だ。", "はず", ["はず", "べき", "ところ"], ["Suy luận từ căn cứ: はず.", "Inference from grounds: はず."]),
    fill("環境のために、電気を節約す___だ。", "べき", ["べき", "はず", "ばかり"]),
    fill("ごみを分別するのは市民の___です。", "義務", ["義務", "森林", "政策"]),
    fill("この電車は三時に着く___だった。", "はず", ["はず", "わけ", "ばかり"], ["はずだった = lẽ ra đã… (nhưng thực tế khác).", "はずだった = was supposed to (but it was not so)."]),
    order(["企業も", "責任を", "取るべきだ。"]),
    order(["もう", "着いている", "はずです。"]),
    listen("政府は新しい環境政策を発表しました。", ["政府は新しい環境政策を発表しました。", "政府は新しい環境政策を取り消しました。", "会社は新しい環境政策を発表しました。"], 0),
    listen("森林を守るために、木を植えます。", ["森林を守るために、木を植えます。", "森林を守るために、木を切ります。", "海を守るために、木を植えます。"], 0),
  ],
});
