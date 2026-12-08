/* Chương 1: Tìm việc và phỏng vấn xin việc (〜わけではない / 〜わけがない) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(1, {
  title: L("Tìm việc và phỏng vấn xin việc", "Job hunting and job interviews"),
  cando: {
    vi: ["Nói \"không hẳn là…\" bằng 〜わけではない", "Nói \"làm gì có chuyện…\" bằng 〜わけがない", "Trả lời câu hỏi về động cơ ứng tuyển, điểm mạnh và điểm yếu"],
    en: ["I can say \"it is not necessarily that…\" with 〜わけではない", "I can say \"there is no way that…\" with 〜わけがない", "I can answer questions about motivation, strengths and weaknesses"],
  },
  vocab: {
    title: L("Từ vựng: tìm việc", "Vocabulary: job hunting"),
    words: [
      W("就職活動", "shūshoku katsudō · しゅうしょくかつどう", "hoạt động tìm việc", "来年から就職活動を始めます。", "Từ năm sau mình bắt đầu đi tìm việc."),
      W("志望動機", "shibō dōki · しぼうどうき", "động cơ ứng tuyển", "面接で志望動機を聞かれました。", "Trong buổi phỏng vấn mình được hỏi về động cơ ứng tuyển."),
      W("長所", "chōsho · ちょうしょ", "điểm mạnh", "私の長所は、最後までやり遂げることです。", "Điểm mạnh của mình là làm đến cùng."),
      W("短所", "tansho · たんしょ", "điểm yếu", "短所は、心配しすぎることです。", "Điểm yếu của mình là lo lắng quá nhiều."),
      W("内定", "naitei · ないてい", "được báo trúng tuyển (chưa chính thức)", "第一志望の会社から内定をもらいました。", "Mình đã nhận được thông báo trúng tuyển từ công ty nguyện vọng một."),
      W("企業", "kigyō · きぎょう", "doanh nghiệp", "大きな企業ばかりが良いわけではありません。", "Không hẳn chỉ có doanh nghiệp lớn mới là tốt."),
      W("説明会", "setsumeikai · せつめいかい", "buổi giới thiệu của công ty", "会社説明会は来週の月曜日です。", "Buổi giới thiệu của công ty là thứ Hai tuần sau."),
      W("選考", "senkō · せんこう", "vòng xét tuyển", "一次選考に合格しました。", "Mình đã đỗ vòng xét tuyển đầu tiên."),
      W("業界", "gyōkai · ぎょうかい", "ngành, lĩnh vực", "私はIT業界で働きたいです。", "Mình muốn làm việc trong ngành công nghệ thông tin."),
      W("新卒", "shinsotsu · しんそつ", "sinh viên mới tốt nghiệp", "この会社は新卒を毎年募集しています。", "Công ty này năm nào cũng tuyển sinh viên mới tốt nghiệp."),
      W("面接官", "mensetsukan · めんせつかん", "người phỏng vấn", "面接官は笑顔で質問しました。", "Người phỏng vấn đã hỏi với nụ cười."),
      W("提出します", "teishutsu shimasu · ていしゅつします", "nộp", "履歴書を金曜日までに提出します。", "Mình sẽ nộp sơ yếu lý lịch trước thứ Sáu."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜わけではない / 〜わけがない", "Grammar: 〜わけではない / 〜わけがない"),
    body: {
      point: L("Phủ định một phần với 〜わけではない, phủ định mạnh với 〜わけがない", "Partial denial with 〜わけではない, strong denial with 〜わけがない"),
      rule: L(
        "〜わけではない = \"không hẳn là…, không có nghĩa là…\" (nói nhẹ, tránh bị hiểu lầm): 嫌いなわけではない. Đứng trước わけ là thể thường; danh từ và tính từ な thêm な/の: 暇なわけではない. " +
        "〜わけがない = \"làm gì có chuyện…, không thể nào…\" (tin chắc là không): そんなことがあるわけがない. Khác với 〜つもりはない (không có ý định): わけ nói về lý do/suy luận, không nói về ý chí.",
        "〜わけではない = \"it does not necessarily mean…\" (a soft way to avoid being misunderstood): 嫌いなわけではない. Before わけ use the plain form; nouns and な-adjectives take な/の: 暇なわけではない. " +
        "〜わけがない = \"there is no way that…\" (strong conviction): そんなことがあるわけがない. Unlike 〜つもりはない (no intention), わけ is about reasons and inference, not will."
      ),
      examples: [
        E("日本語が嫌いなわけではありませんが、漢字は苦手です。", "Không phải mình ghét tiếng Nhật, nhưng mình kém chữ Hán."),
        E("有名な会社なら、誰でも入れるわけではありません。", "Dù là công ty nổi tiếng thì cũng không phải ai cũng vào được."),
        E("毎日残業するわけではありません。", "Không phải ngày nào cũng làm thêm giờ."),
        E("あの人が約束を忘れるわけがない。", "Làm gì có chuyện người đó quên lời hứa."),
        E("練習しないで上手になるわけがありません。", "Không luyện tập mà giỏi lên thì làm gì có chuyện đó."),
        E("一度失敗したからといって、内定がもらえないわけではない。", "Dù có thất bại một lần cũng không có nghĩa là không nhận được thông báo trúng tuyển."),
      ],
      quiz: [
        fill("あの人が嘘をつく___がない。", "わけ", ["わけ", "もの", "ところ"], ["Chỗ trống cần \"わけ\": 〜わけがない = làm gì có chuyện….", "The blank needs わけ: 〜わけがない = there is no way…."]),
        mc(["\"高いわけではない\" nghĩa là gì?", "What does 高いわけではない mean?"], ["Không hẳn là đắt", "Chắc chắn là đắt", "Không thể rẻ được"], 0),
        order(["そんなことが", "あるわけが", "ない。"]),
        mc(["Câu nào nói \"làm gì có chuyện đó\"?", "Which sentence means \"there is no way that happens\"?"], ["行かないわけではない。", "行くわけがない。", "行くつもりはない。"], 1),
      ],
    },
  },
  listen: {
    title: L("Nghe: buổi phỏng vấn xin việc", "Listening: a job interview"),
    body: {
      dialog: [
        D("A", "それでは、志望動機を教えてください。", "Vậy, em hãy cho biết động cơ ứng tuyển."),
        D("B", "御社の海外事業に興味があるからです。", "Vì em quan tâm đến mảng kinh doanh nước ngoài của quý công ty ạ."),
        D("A", "英語が得意だと書いてありますが、留学の経験があるのですか。", "Em ghi là giỏi tiếng Anh, vậy em có kinh nghiệm du học không?"),
        D("B", "いいえ、留学したわけではありません。独学で勉強しました。", "Dạ không, không phải em đã đi du học. Em tự học ạ."),
        D("A", "なるほど。あなたの短所は何ですか。", "Ra vậy. Điểm yếu của em là gì?"),
        D("B", "心配しすぎることです。ただ、いつも不安なわけではありません。", "Là hay lo lắng quá. Có điều không phải lúc nào em cũng bất an ạ."),
        D("A", "他の会社の面接も受けていますか。", "Em có đang phỏng vấn ở công ty khác không?"),
        D("B", "はい。でも、御社が第一志望です。他の会社に行くわけがありません。", "Có ạ. Nhưng quý công ty là nguyện vọng một của em. Em không đời nào đi công ty khác ạ."),
      ],
      quiz: [
        mc(["Vì sao bạn B ứng tuyển?", "Why is B applying?"], ["Quan tâm đến mảng kinh doanh nước ngoài", "Công ty gần nhà", "Lương cao"], 0),
        mc(["B đã học tiếng Anh bằng cách nào?", "How did B study English?"], ["Đi du học", "Tự học", "Học ở trung tâm"], 1),
        listen("留学したわけではありません。", ["留学したわけではありません。", "留学したわけがありません。", "留学するつもりです。"], 0),
        mc(["B nói gì về điểm yếu?", "What does B say about the weakness?"], ["Không có điểm yếu", "Hay lo lắng quá", "Hay đến trễ"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: phỏng vấn xin việc", "Talk to the AI teacher: a job interview"),
    body: {
      goal: L("Trả lời buổi phỏng vấn: nói động cơ, điểm mạnh, điểm yếu và dùng 〜わけではありません, 〜わけがありません.", "Answer an interview: give your motive, strengths and weaknesses using 〜わけではありません and 〜わけがありません."),
      mustUse: ["わけではありません", "わけがありません", "しぼうどうき", "ちょうしょ"],
      opener: { t: "本日はありがとうございます。まず、志望動機を教えてください。", vi: "Cảm ơn em đã đến hôm nay. Trước hết, em hãy cho biết động cơ ứng tuyển." },
      persona: "buddy",
      sit: "interview",
      rubric: R(["Dùng đúng 〜わけではありません / 〜わけがありません", "Uses 〜わけではありません / 〜わけがありません correctly"], ["Nói rõ động cơ, điểm mạnh, điểm yếu", "States the motive, strengths and weaknesses clearly"], ["Lịch sự, rõ ràng, ít ngắt quãng", "Polite, clear, few pauses"]),
    },
  },
  task: {
    title: L("Bài tập: trả lời câu hỏi phỏng vấn", "Task: answering interview questions"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu: nói động cơ ứng tuyển, một điểm mạnh, một điểm yếu, và dùng 〜わけではありません để tránh bị hiểu lầm.", "Say 4 to 5 sentences: give your motive, one strength, one weakness, and use 〜わけではありません to avoid a misunderstanding."),
      model: { t: "志望動機は、海外の仕事に興味があるからです。長所は最後までやり遂げることです。短所は心配しすぎることですが、いつも不安なわけではありません。", vi: "Động cơ ứng tuyển là vì em quan tâm đến công việc ở nước ngoài. Điểm mạnh của em là làm đến cùng. Điểm yếu là lo lắng quá nhiều, nhưng không phải lúc nào em cũng bất an." },
      rubric: R(["Có động cơ, điểm mạnh và điểm yếu", "Includes a motive, a strength and a weakness"], ["Dùng 〜わけではありません đúng", "Uses 〜わけではありません correctly"], ["Nói rõ, tự tin", "Clear and confident speech"]),
    },
  },
  test: [
    mc(["\"内定\" nghĩa là gì?", "What does 内定 mean?"], ["Được báo trúng tuyển", "Sơ yếu lý lịch", "Lương giờ"], 0),
    mc(["\"短所\" nghĩa là gì?", "What does 短所 mean?"], ["Điểm mạnh", "Điểm yếu", "Ngành"], 1),
    mc(["\"面接官\" nghĩa là gì?", "What does 面接官 mean?"], ["Người phỏng vấn", "Sinh viên mới tốt nghiệp", "Cửa hàng trưởng"], 0),
    mc(["\"好きなわけではない\" nghĩa là gì?", "What does 好きなわけではない mean?"], ["Chắc chắn thích", "Không hẳn là thích", "Không muốn thích"], 1),
    fill("彼が負ける___がない。", "わけ", ["わけ", "ところ", "つもり"], ["わけ ghép với がない tạo thành 〜わけがない.", "わけ pairs with がない to form 〜わけがない."]),
    fill("嫌いなわけ___ありません。", "では", ["では", "が", "を"]),
    fill("履歴書を金曜日までに___します。", "提出", ["提出", "内定", "志望"]),
    fill("暇なわけ___ありませんが、手伝います。", "では", ["では", "に", "を"]),
    order(["毎日", "残業する", "わけでは", "ありません。"]),
    order(["あの人が", "来る", "わけが", "ない。"]),
    listen("一次選考に合格しました。", ["一次選考に合格しました。", "一次選考に不合格でした。", "二次選考に合格しました。"], 0),
    listen("面接官は笑顔で質問しました。", ["面接官は笑顔で質問しました。", "面接官は怒って質問しました。", "店長は笑顔で質問しました。"], 0),
  ],
});
