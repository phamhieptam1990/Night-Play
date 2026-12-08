/* Chương 5: Truyền thông và mạng xã hội (〜に違いない, 〜にもかかわらず) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(5, {
  title: L("Truyền thông và mạng xã hội", "Media and social networks"),
  cando: {
    vi: ["Nói suy đoán chắc chắn bằng 〜に違いない", "Nói \"mặc dù…\" bằng 〜にもかかわらず", "Bàn về tin giả và cách dùng mạng xã hội có trách nhiệm"],
    en: ["I can voice a firm conclusion with 〜に違いない", "I can say \"in spite of…\" with 〜にもかかわらず", "I can discuss fake news and responsible use of social media"],
  },
  vocab: {
    title: L("Từ vựng: truyền thông và mạng xã hội", "Vocabulary: media and social networks"),
    words: [
      W("拡散します", "kakusan shimasu · かくさんします", "lan truyền, lan rộng", "この噂はすぐに拡散しました。", "Tin đồn này đã lan rộng rất nhanh."),
      W("投稿", "tōkō · とうこう", "bài đăng", "友達の投稿にコメントしました。", "Mình đã bình luận bài đăng của bạn."),
      W("炎上", "enjō · えんじょう", "bị cộng đồng mạng chỉ trích dữ dội", "不適切な発言で、炎上してしまいました。", "Vì phát ngôn không phù hợp, người đó đã bị cộng đồng mạng chỉ trích dữ dội."),
      W("偽情報", "nise jōhō · にせじょうほう", "thông tin giả", "偽情報を信じないように気をつけましょう。", "Hãy cẩn thận để không tin thông tin giả."),
      W("発信します", "hasshin shimasu · はっしんします", "phát đi, đăng tải thông tin", "自分の意見をネットで発信します。", "Mình đăng ý kiến của mình lên mạng."),
      W("匿名", "tokumei · とくめい", "ẩn danh", "匿名で書き込むのは無責任です。", "Viết bài ẩn danh là vô trách nhiệm."),
      W("閲覧", "etsuran · えつらん", "xem (trang web, tài liệu)", "このページは誰でも閲覧できます。", "Ai cũng xem được trang này."),
      W("影響", "eikyō · えいきょう", "ảnh hưởng", "SNSは若者に大きな影響を与えます。", "Mạng xã hội gây ảnh hưởng lớn đến giới trẻ."),
      W("信頼", "shinrai · しんらい", "sự tin cậy", "信頼できる情報源を選びましょう。", "Hãy chọn nguồn thông tin đáng tin cậy."),
      W("見出し", "midashi · みだし", "tiêu đề (bài báo)", "見出しだけ読んで判断してはいけません。", "Không được chỉ đọc tiêu đề rồi phán đoán."),
      W("報道", "hōdō · ほうどう", "đưa tin", "テレビの報道によると、事故があったそうです。", "Theo tin trên truyền hình, hình như đã có tai nạn."),
      W("利用者", "riyōsha · りようしゃ", "người dùng", "このアプリの利用者は一億人を超えました。", "Số người dùng của ứng dụng này đã vượt một trăm triệu."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜に違いない, 〜にもかかわらず", "Grammar: 〜に違いない, 〜にもかかわらず"),
    body: {
      point: L("Chắc chắn là… với に違いない; mặc dù… với にもかかわらず", "Surely… with に違いない; in spite of… with にもかかわらず"),
      rule: L(
        "V/A thể thường + に違いない = \"chắc chắn là, không còn nghi ngờ gì\" (suy đoán rất mạnh dựa trên cảm nhận/căn cứ của người nói). Danh từ và tính từ な bỏ だ: 偽物に違いない, 本当に違いない. Lịch sự: に違いありません. Mạnh và mang cảm giác chủ quan hơn はずだ. " +
        "N/V/A thể thường + にもかかわらず = \"mặc dù… nhưng\" (kết quả trái với dự đoán, văn viết và nói trang trọng): 雨にもかかわらず, 禁止されているにもかかわらず. Tính từ な/danh từ: 有名であるにもかかわらず. Sau đó là sự việc trái với mong đợi, không dùng cho ý chí kiểu \"〜たい\".",
        "Plain form + に違いない = \"must be, surely\" (very strong inference from the speaker's grounds). Nouns and な-adjectives drop だ: 偽物に違いない, 本当に違いない. Polite: に違いありません. Stronger and more subjective than はずだ. " +
        "N/V/A plain form + にもかかわらず = \"in spite of\" (the result runs against expectation; written or formal): 雨にもかかわらず, 禁止されているにもかかわらず. な-adjective/noun: 有名であるにもかかわらず. The result is something unexpected, not the speaker's wish."
      ),
      examples: [
        E("この写真は加工されたものに違いない。", "Bức ảnh này chắc chắn đã bị chỉnh sửa."),
        E("あの人は何か知っているに違いありません。", "Người đó chắc chắn biết điều gì đó."),
        E("この情報は偽物に違いない。", "Thông tin này chắc chắn là giả."),
        E("禁止されているにもかかわらず、動画を投稿する人がいる。", "Dù bị cấm nhưng vẫn có người đăng video."),
        E("悪い評判にもかかわらず、その店は人気がある。", "Dù tiếng xấu nhưng quán đó vẫn đông khách."),
        E("雨にもかかわらず、大勢の人が集まりました。", "Dù trời mưa, rất đông người đã tụ tập."),
      ],
      quiz: [
        fill("禁止されている___もかかわらず、投稿した。", "に", ["に", "と", "で"], ["Mẫu: 〜にもかかわらず.", "Pattern: 〜にもかかわらず."]),
        mc(["\"偽物に違いない\" nghĩa là gì?", "What does 偽物に違いない mean?"], ["Chắc chắn là hàng giả", "Có thể là hàng thật", "Không phải hàng giả"], 0),
        order(["雨にも", "かかわらず、", "試合は行われた。"]),
        mc(["Câu nào có nghĩa \"mặc dù\"?", "Which sentence means \"in spite of\"?"], ["忙しいにもかかわらず、来てくれた。", "忙しいに違いない。", "忙しいからこそ、来てくれた。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: bài đăng lan truyền", "Listening: a viral post"),
    body: {
      dialog: [
        D("A", "この投稿、すごい勢いで拡散されているね。", "Bài đăng này đang lan truyền ghê gớm nhỉ."),
        D("B", "うん。でも、この写真は加工されたものに違いないよ。", "Ừ. Nhưng bức ảnh này chắc chắn đã bị chỉnh sửa."),
        D("A", "どうしてそう思うの。", "Sao cậu nghĩ vậy?"),
        D("B", "影が不自然だし、元の写真は見つからないから。", "Vì cái bóng không tự nhiên, mà cũng không tìm được ảnh gốc."),
        D("A", "確かに。投稿した人は匿名だし、信頼できないね。", "Đúng thật. Người đăng lại ẩn danh nên không đáng tin."),
        D("B", "偽情報だと分かっているにもかかわらず、シェアする人もいるんだよ。", "Có người biết là thông tin giả mà vẫn chia sẻ đấy."),
        D("A", "見出しだけ読んで、信じてしまうのかな。", "Chắc họ chỉ đọc tiêu đề rồi tin luôn nhỉ."),
        D("B", "そうだと思う。私たちも、発信する前に確認しなきゃ。", "Mình cũng nghĩ vậy. Chúng ta cũng phải kiểm tra trước khi đăng."),
      ],
      quiz: [
        mc(["B nghĩ bức ảnh thế nào?", "What does B think about the photo?"], ["Chắc chắn đã bị chỉnh sửa", "Là ảnh thật", "Chụp rất đẹp"], 0),
        mc(["Vì sao không tin người đăng?", "Why is the poster not trusted?"], ["Là người nổi tiếng", "Ẩn danh", "Mới tạo tài khoản hôm qua"], 1),
        listen("偽情報だと分かっているにもかかわらず、シェアする人もいる。", ["偽情報だと分かっているにもかかわらず、シェアする人もいる。", "偽情報だと分かっているから、シェアしない人もいる。", "本当の情報だと分かっているにもかかわらず、シェアしない人もいる。"], 0),
        mc(["B nói phải làm gì trước khi đăng?", "What must be done before posting?"], ["Kiểm tra", "Xoá bài", "Hỏi ý kiến thầy cô"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: mạng xã hội và tin giả", "Talk to the AI teacher: social media and fake news"),
    body: {
      goal: L("Bàn về một bài đăng đáng ngờ: dùng 〜に違いありません để suy đoán và 〜にもかかわらず để nói điều trái với mong đợi.", "Discuss a suspicious post: use 〜に違いありません to infer and 〜にもかかわらず for what runs against expectation."),
      mustUse: ["にちがいありません", "にもかかわらず", "じょうほう", "とうこう"],
      opener: { t: "この投稿、本当だと思いますか。それとも偽情報でしょうか。", vi: "Em nghĩ bài đăng này là thật hay là thông tin giả?" },
      persona: "buddy",
      sit: "textmeet",
      rubric: R(["Dùng đúng 〜に違いありません và 〜にもかかわらず", "Uses 〜に違いありません and 〜にもかかわらず correctly"], ["Nêu căn cứ cho suy đoán", "Gives grounds for the inference"], ["Nói rõ ràng, tự nhiên", "Clear, natural speech"]),
    },
  },
  task: {
    title: L("Bài tập: phát biểu về mạng xã hội", "Task: speaking about social media"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu: kể về một tin hoặc bài đăng em thấy trên mạng, em đoán nó đúng hay sai (〜に違いない) và nói điều trái mong đợi (〜にもかかわらず).", "Say 4 to 5 sentences: describe a news item or post you saw online, say whether you think it is true or false (〜に違いない) and mention something unexpected (〜にもかかわらず)."),
      model: { t: "昨日、有名な人の投稿を見ました。写真が不自然なので、加工されたものに違いありません。偽情報にもかかわらず、たくさんの人が拡散していました。", vi: "Hôm qua mình thấy bài đăng của một người nổi tiếng. Bức ảnh không tự nhiên nên chắc chắn đã bị chỉnh sửa. Dù là thông tin giả nhưng rất nhiều người vẫn lan truyền." },
      rubric: R(["Dùng 〜に違いない và 〜にもかかわらず đúng", "Uses 〜に違いない and 〜にもかかわらず correctly"], ["Nêu căn cứ rõ ràng", "Gives clear grounds"], ["Nói rõ, tự tin", "Clear and confident speech"]),
    },
  },
  test: [
    mc(["\"炎上\" nghĩa là gì?", "What does 炎上 mean?"], ["Bị chỉ trích dữ dội trên mạng", "Cháy nhà", "Được nhiều lượt thích"], 0),
    mc(["\"匿名\" nghĩa là gì?", "What does 匿名 mean?"], ["Nổi tiếng", "Ẩn danh", "Đúng tên"], 1),
    mc(["\"信頼\" nghĩa là gì?", "What does 信頼 mean?"], ["Sự tin cậy", "Ảnh hưởng", "Người dùng"], 0),
    mc(["\"嘘に違いない\" nghĩa là gì?", "What does 嘘に違いない mean?"], ["Có lẽ là nói thật", "Chắc chắn là nói dối", "Không nói dối"], 1),
    fill("彼は病気___もかかわらず、学校に来た。", "に", ["に", "と", "で"]),
    fill("この写真は偽物___違いない。", "に", ["に", "を", "と"]),
    fill("あの人が犯人___違いありません。", "に", ["に", "を", "が"]),
    fill("見出しだけ読んで___してはいけません。(phán đoán)", "判断", ["判断", "閲覧", "拡散"]),
    order(["練習した", "にもかかわらず、", "負けた。"]),
    order(["あの人は", "何か知って", "いるに違いない。"]),
    listen("SNSは若者に大きな影響を与えます。", ["SNSは若者に大きな影響を与えます。", "SNSは若者に大きな影響を与えません。", "新聞は若者に大きな影響を与えます。"], 0),
    listen("信頼できる情報源を選びましょう。", ["信頼できる情報源を選びましょう。", "信頼できない情報源を選びましょう。", "信頼できる店を選びましょう。"], 0),
  ],
});
