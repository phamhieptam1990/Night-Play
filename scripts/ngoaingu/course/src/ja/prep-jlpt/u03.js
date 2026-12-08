/* JLPT N5 3: 聴解 (nghe hiểu: làm gì trước, bài nghe ngắn) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("../prep/j");
module.exports = unit(3, {
  title: L("N5 聴解: nghe xem làm gì trước", "N5 Listening: what to do first"),
  cando: {
    vi: ["Nghe hội thoại ngắn và biết việc nào làm trước, việc nào làm sau", "Nhận ra 〜てから・〜まえに・〜あとで trong câu nghe", "Trả lời câu hỏi kiểu 課題理解 bằng cách bắt từ khoá"],
    en: ["I can follow a short dialogue and tell which step comes first", "I can recognise 〜てから, 〜まえに and 〜あとで when listening", "I can answer task-comprehension questions by catching key words"],
  },
  vocab: {
    title: L("Từ vựng: từ hay xuất hiện trong bài nghe", "Vocabulary: words common in listening tasks"),
    words: [
      W("先に", "saki ni · さきに", "trước (làm trước)", "先にコピーをしてください。", "Hãy photo trước đi."),
      W("後で", "ato de · あとで", "sau đó, lát nữa", "後で電話します。", "Lát nữa mình sẽ gọi điện."),
      W("全部", "zenbu · ぜんぶ", "tất cả", "宿題は全部終わりました。", "Bài tập đã xong hết rồi."),
      W("半分", "hanbun · はんぶん", "một nửa", "ケーキを半分食べました。", "Mình đã ăn một nửa cái bánh."),
      W("忘れ物", "wasuremono · わすれもの", "đồ để quên", "電車に忘れ物をしました。", "Mình để quên đồ trên tàu."),
      W("駅前", "ekimae · えきまえ", "trước nhà ga", "駅前の店で会いましょう。", "Hãy gặp nhau ở quán trước ga."),
      W("入口", "iriguchi · いりぐち", "cửa vào", "入口で待っています。", "Mình đợi ở cửa vào."),
      W("受付", "uketsuke · うけつけ", "quầy tiếp tân", "受付で名前を書いてください。", "Hãy viết tên ở quầy tiếp tân."),
      W("机", "tsukue · つくえ", "cái bàn học", "机の上に本があります。", "Trên bàn có quyển sách."),
      W("隣", "tonari · となり", "bên cạnh", "銀行の隣に花屋があります。", "Cạnh ngân hàng có một tiệm hoa."),
    ],
  },
  grammar: {
    title: L("Cấu trúc: thứ tự việc làm", "Structure: the order of actions"),
    body: {
      point: L("Thứ tự: 〜てから / 〜まえに / 〜たあとで", "Order: 〜てから / 〜まえに / 〜たあとで"),
      rule: L(
        "Bài nghe 課題理解 hỏi \"trước hết phải làm gì\". Dấu hiệu: V-てから (làm xong A rồi mới B): 手を洗ってから食べます. V辞書形+まえに (trước khi làm A thì B): 食べるまえに手を洗います. V-たあとで (sau khi A thì B): 食べたあとで歯をみがきます. Danh từ: 食事のまえに / 食事のあとで. Hãy nghe việc nào đứng trước から, まえに, あとで để xác định thứ tự thật.",
        "Task-comprehension listening asks what to do first. Clues: V-てから (after A, then B): 手を洗ってから食べます. V-dictionary + まえに (before A, do B): 食べるまえに手を洗います. V-たあとで (after A, B): 食べたあとで歯をみがきます. With nouns: 食事のまえに / 食事のあとで. Listen for which action sits before から, まえに or あとで to work out the real order."),
      examples: [
        E("宿題をしてから、あそびます。", "Làm bài tập xong rồi mới chơi."),
        E("寝るまえに、はをみがきます。", "Trước khi ngủ mình đánh răng."),
        E("ごはんを食べたあとで、薬をのみます。", "Sau khi ăn cơm mình uống thuốc."),
        E("授業のまえに、教室をそうじします。", "Trước giờ học, mình dọn lớp."),
        E("手を洗ってから、料理をします。", "Rửa tay xong rồi mới nấu ăn."),
      ],
      quiz: [
        mc(["「手を洗ってから食べます」。Làm gì trước?", "In 「手を洗ってから食べます」, what comes first?"], ["Rửa tay", "Ăn", "Nấu ăn"], 0),
        mc(["「寝るまえに、本を読みます」。Làm gì trước?", "In 「寝るまえに、本を読みます」, what comes first?"], ["Ngủ", "Đọc sách", "Tắt đèn"], 1),
        fill("ごはんを食べた___、はをみがきます。", "あとで", ["あとで", "まえに", "てから"]),
        order(["出かける", "まえに、", "電気を", "消します。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: nhờ làm việc ở văn phòng", "Listening: a request in the office"),
    body: {
      dialog: [
        D("A", "田中さん、会議の準備をおねがいします。", "Anh Tanaka, nhờ anh chuẩn bị cho cuộc họp."),
        D("B", "はい。何をしますか。", "Vâng. Tôi làm gì ạ?"),
        D("A", "まず、資料を二十枚コピーしてください。", "Trước hết hãy photo tài liệu 20 bản."),
        D("B", "はい。そのあと、机にならべますか。", "Vâng. Sau đó tôi xếp lên bàn ạ?"),
        D("A", "いいえ、先にお茶を買ってきてください。", "Không, hãy đi mua trà trước."),
        D("B", "わかりました。お茶を買ってから、コピーしますね。", "Tôi hiểu rồi. Mua trà xong rồi mới photo nhỉ."),
        D("A", "ええ。机にならべるのは後でいいです。", "Ừ. Xếp lên bàn thì lát nữa cũng được."),
        D("B", "はい、すぐ行ってきます。", "Vâng, tôi đi ngay."),
      ],
      quiz: [
        mc(["Người B phải làm gì trước?", "What must B do first?"], ["Photo tài liệu", "Mua trà", "Xếp tài liệu lên bàn"], 1),
        mc(["Photo bao nhiêu bản?", "How many copies?"], ["10 bản", "20 bản", "30 bản"], 1),
        mc(["Việc nào được làm sau cùng?", "Which task comes last?"], ["Xếp lên bàn", "Mua trà", "Photo"], 0),
        listen("お茶を買ってから、コピーします。", ["お茶を買ってから、コピーします。", "コピーしてから、お茶を買います。", "お茶を買うまえに、コピーします。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: giao việc", "Talk to the AI teacher: receiving instructions"),
    body: {
      goal: L("Nghe cô giáo AI giao ba việc, nhắc lại thứ tự bằng 〜てから hoặc 〜まえに.", "Listen to the AI teacher assign three jobs and repeat the order with 〜てから or 〜まえに."),
      mustUse: ["てから", "まえに", "あとで", "わかりました"],
      opener: { t: "すみません、おねがいがあります。今日の授業の準備を手伝ってください。", vi: "Xin lỗi, cô nhờ em một việc. Em giúp cô chuẩn bị cho tiết học hôm nay nhé." },
      persona: "buddy",
      sit: "askhelp",
      rubric: R(["Nhắc lại thứ tự bằng 〜てから・〜まえに", "Repeats the order with 〜てから or 〜まえに"], ["Xác nhận rõ việc làm trước, việc làm sau", "Confirms clearly what is done first and what later"], ["Nói rõ, lịch sự", "Clear, polite speech"]),
    },
  },
  task: {
    title: L("Bài tập: buổi sáng của bạn", "Task: your morning routine"),
    body: {
      kind: "speak",
      prompt: L("Nói 3–4 câu về buổi sáng: dùng 〜てから và 〜まえに để nói thứ tự các việc.", "Say 3-4 sentences about your morning, using 〜てから and 〜まえに to give the order."),
      model: { t: "朝、おきてから、顔をあらいます。ごはんを食べるまえに、新聞を読みます。家を出るまえに、かぎをかけます。", vi: "Buổi sáng, thức dậy rồi rửa mặt. Trước khi ăn cơm thì đọc báo. Trước khi ra khỏi nhà thì khoá cửa." },
      rubric: R(["Dùng đúng 〜てから và 〜まえに", "Uses 〜てから and 〜まえに correctly"], ["Thứ tự các việc rõ ràng, hợp lý", "A clear, logical order of actions"], ["Nói trôi chảy", "Fluent speech"]),
    },
  },
  test: [
    mc(["「後で」の意味は？ (nghĩa)", "What does 「後で」 mean?"], ["Lát nữa, sau đó", "Trước đó", "Mỗi ngày"], 0),
    mc(["「忘れ物」の読み方は？ (cách đọc)", "How do you read 「忘れ物」?"], ["わすれもの", "わすれぶつ", "ぼうれもの"], 0),
    mc(["「入口」の読み方は？ (cách đọc)", "How do you read 「入口」?"], ["いりぐち", "いれぐち", "にゅうこう"], 0),
    mc(["「受付」の読み方は？ (cách đọc)", "How do you read 「受付」?"], ["うけつけ", "じゅふ", "うけづけ"], 0),
    mc(["「ごはんの前に手を洗います」。Làm gì trước?", "In 「ごはんの前に手を洗います」, what comes first?"], ["Rửa tay", "Ăn cơm", "Nấu cơm"], 0),
    fill("お風呂に入った___、寝ます。", "あとで", ["あとで", "まえに", "ところ"]),
    fill("日本語を勉強する___に、単語を調べます。", "まえ", ["まえ", "あと", "つぎ"]),
    fill("部屋のそうじを___から、買い物に行きます。", "して", ["して", "する", "した"]),
    order(["寝る", "まえに、", "メールを", "見ます。"]),
    order(["銀行の", "となりに", "花屋が", "あります。"]),
    listen("受付で名前を書いてから、入ってください。", ["受付で名前を書いてから、入ってください。", "入ってから、受付で名前を書いてください。", "受付で名前を書くまえに、帰ってください。"], 0),
    listen("宿題は全部終わりました。", ["宿題は全部終わりました。", "宿題は半分終わりました。", "宿題はまだ終わりません。"], 0),
  ],
});
