/* Chương 1: Phỏng vấn làm thêm (dạng khả năng 〜られる/〜える) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(1, {
  title: L("Phỏng vấn làm thêm", "A part-time job interview"),
  cando: {
    vi: ["Nói mình làm được và không làm được việc gì bằng dạng khả năng", "Trả lời các câu hỏi quen thuộc trong buổi phỏng vấn làm thêm", "Chia dạng khả năng của động từ nhóm 1, nhóm 2 và động từ bất quy tắc"],
    en: ["I can say what I can and cannot do with the potential form", "I can answer common questions in a part-time job interview", "I can form the potential of group 1, group 2 and irregular verbs"],
  },
  vocab: {
    title: L("Từ vựng: xin việc làm thêm", "Vocabulary: applying for a part-time job"),
    words: [
      W("面接", "mensetsu · めんせつ", "phỏng vấn", "あしたはアルバイトの面接があります。", "Ngày mai mình có buổi phỏng vấn làm thêm."),
      W("履歴書", "rirekisho · りれきしょ", "sơ yếu lý lịch", "履歴書に写真をはります。", "Mình dán ảnh vào sơ yếu lý lịch."),
      W("経験", "keiken · けいけん", "kinh nghiệm", "店で働いた経験があります。", "Mình có kinh nghiệm làm việc ở cửa hàng."),
      W("応募します", "ōbo shimasu · おうぼします", "ứng tuyển", "このアルバイトに応募しました。", "Mình đã ứng tuyển vào công việc làm thêm này."),
      W("時給", "jikyū · じきゅう", "lương theo giờ", "この店の時給は千円です。", "Lương theo giờ của cửa hàng này là 1.000 yên."),
      W("制服", "seifuku · せいふく", "đồng phục", "制服を着て働きます。", "Mình mặc đồng phục để làm việc."),
      W("店長", "tenchō · てんちょう", "cửa hàng trưởng", "店長が面接をします。", "Cửa hàng trưởng sẽ phỏng vấn."),
      W("笑顔", "egao · えがお", "nụ cười", "笑顔でお客さんに話します。", "Mình nói chuyện với khách bằng nụ cười."),
      W("接客", "sekkyaku · せっきゃく", "phục vụ khách hàng", "接客の仕事が好きです。", "Mình thích công việc phục vụ khách."),
      W("緊張します", "kinchō shimasu · きんちょうします", "hồi hộp, căng thẳng", "面接の前は緊張します。", "Trước buổi phỏng vấn mình rất hồi hộp."),
      W("募集", "boshū · ぼしゅう", "tuyển (người)", "この店はアルバイトを募集しています。", "Cửa hàng này đang tuyển nhân viên làm thêm."),
      W("採用", "saiyō · さいよう", "nhận vào làm, tuyển dụng", "来週、採用の連絡があります。", "Tuần sau sẽ có liên lạc về việc có được nhận hay không."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: dạng khả năng", "Grammar: the potential form"),
    body: {
      point: L("Nói \"có thể làm\" bằng dạng khả năng của động từ", "Saying \"can do\" with the potential form of verbs"),
      rule: L(
        "Nhóm 1 (đuôi う→え + る): 書く→書ける, 話す→話せる, 読む→読める. Nhóm 2 (bỏ る thêm られる): 食べる→食べられる, 見る→見られる. " +
        "Bất quy tắc: する→できる, 来る→来られる. Tân ngữ thường đổi を thành が: 日本語が話せます. Phủ định: 働けません.",
        "Group 1 (final う-row sound → え-row + る): 書く→書ける, 話す→話せる, 読む→読める. Group 2 (drop る, add られる): 食べる→食べられる, 見る→見られる. " +
        "Irregular: する→できる, 来る→来られる. The object particle を usually becomes が: 日本語が話せます. Negative: 働けません."
      ),
      examples: [
        E("土曜日も日曜日も働けます。", "Thứ Bảy và Chủ Nhật mình đều làm được."),
        E("日本語で電話に出られます。", "Mình nghe điện thoại được bằng tiếng Nhật."),
        E("夜十時まで働けません。", "Mình không làm đến 10 giờ tối được."),
        E("英語が話せますか。", "Bạn nói được tiếng Anh không?"),
        E("一人でレジができます。", "Mình tự làm quầy thu ngân được."),
        E("重い荷物が持てますか。", "Bạn xách được hành lý nặng không?"),
      ],
      quiz: [
        fill("日本語が話___ますか。", "せ", ["せ", "し", "さ"], ["話す thuộc nhóm 1: す→せ, nên 話せます.", "話す is group 1: す→せ, so 話せます."]),
        mc(["Dạng khả năng của 食べる là gì?", "What is the potential form of 食べる?"], ["食べられる", "食べえる", "食べせる"], 0, ["Nhóm 2: bỏ る thêm られる.", "Group 2: drop る, add られる."]),
        order(["日本語が", "少し", "話せます。"]),
        mc(["Dạng khả năng của 書く là gì?", "What is the potential form of 書く?"], ["書かれる", "書ける", "書きる"], 1),
      ],
    },
  },
  listen: {
    title: L("Nghe: buổi phỏng vấn", "Listening: the interview"),
    body: {
      dialog: [
        D("A", "面接を始めます。お名前を教えてください。", "Bắt đầu phỏng vấn. Em cho cô biết tên nhé."),
        D("B", "ミンです。よろしくお願いします。", "Em là Minh. Mong cô giúp đỡ ạ."),
        D("A", "週末も働けますか。", "Cuối tuần em làm được không?"),
        D("B", "はい、土曜日も日曜日も働けます。", "Vâng, thứ Bảy và Chủ Nhật em đều làm được ạ."),
        D("A", "接客の経験はありますか。", "Em có kinh nghiệm phục vụ khách không?"),
        D("B", "はい、去年、レストランで働きました。", "Có ạ, năm ngoái em đã làm ở một nhà hàng."),
        D("A", "夜は何時まで働けますか。", "Buổi tối em làm được đến mấy giờ?"),
        D("B", "九時まで働けます。日本語で電話にも出られます。", "Em làm được đến 9 giờ. Em cũng nghe điện thoại được bằng tiếng Nhật."),
      ],
      quiz: [
        mc(["Cuối tuần bạn Minh làm được không?", "Can Minh work on weekends?"], ["Được cả thứ Bảy và Chủ Nhật", "Chỉ thứ Bảy", "Không được"], 0),
        mc(["Buổi tối Minh làm được đến mấy giờ?", "Until what time can Minh work in the evening?"], ["7 giờ", "9 giờ", "10 giờ"], 1),
        listen("日本語で電話に出られます。", ["日本語で電話に出られます。", "日本語で電話をかけます。", "日本語は話せません。"], 0),
        mc(["Năm ngoái Minh đã làm ở đâu?", "Where did Minh work last year?"], ["Ở trường", "Ở nhà hàng", "Ở công viên"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: phỏng vấn", "Talk to the AI teacher: the interview"),
    body: {
      goal: L("Trả lời buổi phỏng vấn làm thêm: nói mình làm được những việc gì bằng dạng khả năng.", "Answer a part-time job interview: say what you can do with the potential form."),
      mustUse: ["はたらけます", "られます", "けいけん", "おねがいします"],
      opener: { t: "こんにちは。アルバイトの面接を始めます。まず、働ける曜日を教えてください。", vi: "Xin chào. Chúng ta bắt đầu phỏng vấn làm thêm. Trước hết hãy cho biết em làm được những ngày nào." },
      persona: "buddy",
      sit: "interview",
      rubric: R(["Dùng đúng dạng khả năng (〜けます, 〜られます)", "Uses the potential form correctly (〜けます, 〜られます)"], ["Nói rõ làm được và không làm được việc gì", "Says clearly what you can and cannot do"], ["Nói rõ, lịch sự, không ngắt quãng nhiều", "Clear, polite speech with few pauses"]),
    },
  },
  task: {
    title: L("Bài tập: tự giới thiệu khi phỏng vấn", "Task: introducing yourself at an interview"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: chào hỏi, nói em làm được những ngày nào, có kinh nghiệm gì và làm được việc gì bằng tiếng Nhật.", "Say 3 to 4 sentences: greet, say which days you can work, what experience you have and what you can do in Japanese."),
      model: { t: "よろしくお願いします。土曜日と日曜日に働けます。レストランで働いた経験があります。日本語で電話に出られます。", vi: "Mong anh chị giúp đỡ. Em làm được vào thứ Bảy và Chủ Nhật. Em có kinh nghiệm làm ở nhà hàng. Em nghe điện thoại được bằng tiếng Nhật." },
      rubric: R(["Có lời chào và nói ngày làm được", "Includes a greeting and the days you can work"], ["Dùng dạng khả năng đúng ít nhất hai lần", "Uses the potential form correctly at least twice"], ["Nói rõ, tự tin", "Clear and confident speech"]),
    },
  },
  test: [
    mc(["\"経験\" nghĩa là gì?", "What does 経験 mean?"], ["Kinh nghiệm", "Đồng phục", "Lương giờ"], 0),
    mc(["\"履歴書\" nghĩa là gì?", "What does 履歴書 mean?"], ["Vé tàu", "Sơ yếu lý lịch", "Đơn xin nghỉ"], 1),
    mc(["\"採用\" nghĩa là gì?", "What does 採用 mean?"], ["Nhận vào làm", "Hồi hộp", "Nụ cười"], 0),
    mc(["Dạng khả năng của 読む là gì?", "What is the potential form of 読む?"], ["読まれる", "読める", "読みる"], 1),
    mc(["Dạng khả năng của する là gì?", "What is the potential form of する?"], ["できる", "される", "しえる"], 0),
    fill("私は泳げ___。(không bơi được)", "ません", ["ません", "ます", "ました"]),
    fill("日本語___話せます。", "が", ["が", "を", "に"], ["Với dạng khả năng, tân ngữ thường dùng が.", "With the potential form the object usually takes が."]),
    fill("朝は早く起き___。", "られます", ["られます", "えます", "ります"]),
    order(["土曜日も", "働けます。"]),
    order(["一人で", "レジが", "できます。"]),
    listen("夜は九時まで働けます。", ["夜は九時まで働けます。", "夜は九時まで働けません。", "朝は九時まで働けます。"], 0),
    listen("経験はありますか。", ["経験はありますか。", "面接はありますか。", "時給はいくらですか。"], 0),
  ],
});
