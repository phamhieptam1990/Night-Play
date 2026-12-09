/* Chương 5: Lập luận và phản biện */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(5, {
  title: L("Lập luận và phản biện", "Argument and rebuttal"),
  cando: {
    vi: ["Xây dựng lập luận chặt, nhìn trước phản biện và bác bỏ lịch sự", "Nhận ra ngụy biện phổ biến", "Nhượng bộ có chiến lược rồi giữ vững lập trường"],
    en: ["I can build a tight argument, anticipate objections and rebut politely", "I can recognise common fallacies", "I can concede strategically and still hold my position"],
  },
  vocab: {
    title: L("Từ vựng: lập luận và phản biện", "Vocabulary: argument and rebuttal"),
    words: [
      { t: "premise", vi: "tiền đề (của lập luận)", ipa: "ˈprɛmɪs", ex: "The argument rests on a false premise.", exVi: "Lập luận dựa trên một tiền đề sai." },
      { t: "fallacy", vi: "ngụy biện", ipa: "ˈfæləsi", ex: "Appealing to popularity is a common fallacy.", exVi: "Viện dẫn số đông là một ngụy biện thường gặp." },
      { t: "concede", vi: "thừa nhận, nhượng bộ", ipa: "kənˈsid", ex: "I concede that the cost is high.", exVi: "Tôi thừa nhận rằng chi phí cao." },
      { t: "refute", vi: "bác bỏ (bằng chứng)", ipa: "rɪˈfjut", ex: "The data refute the claim that prices fell.", exVi: "Dữ liệu bác bỏ nhận định rằng giá đã giảm." },
      { t: "counterclaim", vi: "lời phản đề", ipa: "ˈkaʊntərˌkleɪm", ex: "Her counterclaim was calm and precise.", exVi: "Lời phản đề của cô ấy bình tĩnh và chính xác." },
      { t: "tenable", vi: "đứng vững được (quan điểm)", ipa: "ˈtɛnəbəl", ex: "That position is no longer tenable.", exVi: "Quan điểm đó không còn đứng vững." },
      { t: "cogent", vi: "thuyết phục, chặt chẽ", ipa: "ˈkoʊdʒənt", ex: "She made a cogent case for reform.", exVi: "Cô ấy đưa ra lập luận chặt chẽ cho cải cách." },
      { t: "specious", vi: "bề ngoài hợp lý nhưng sai", ipa: "ˈspiʃəs", ex: "It is a specious argument that falls apart under scrutiny.", exVi: "Đó là lập luận nghe có lý nhưng sụp đổ khi xét kỹ." },
      { t: "corollary", vi: "hệ quả đương nhiên", ipa: "ˈkɔrəˌlɛri", ex: "Higher taxes are a corollary of larger budgets.", exVi: "Thuế cao hơn là hệ quả đương nhiên của ngân sách lớn hơn." },
      { t: "play devil's advocate", vi: "đóng vai phản biện (cố ý)", ipa: "pleɪ ˈdɛvəlz ˈædvəkət", ex: "Let me play devil's advocate for a moment.", exVi: "Để tôi đóng vai phản biện một lúc." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: nhượng bộ rồi phản bác", "Grammar: concede, then rebut"),
    body: {
      point: L("Cấu trúc nhượng bộ và phản bác: thừa nhận một ý rồi chuyển sang điểm mạnh hơn", "Concession-and-rebuttal patterns: grant a point, then move to a stronger one"),
      rule: L(
        "Mẫu nhượng bộ: Granted, …, yet…; While it is true that…, it does not follow that…; Admittedly…, but…; It may well be the case that…, nevertheless… " +
        "Mẫu phản bác lịch sự: I take your point, but…; That may be so, but it overlooks…; The difficulty with this view is that…; It does not follow that… " +
        "Với ngụy biện, gọi tên nhẹ nhàng: That is a straw man; You are drawing a false analogy; This begs the question. Tránh công kích cá nhân (ad hominem). Sau nhượng bộ luôn đưa ra lý do hoặc bằng chứng cho lập trường của mình.",
        "Concession patterns: Granted, …, yet…; While it is true that…, it does not follow that…; Admittedly…, but…; It may well be the case that…, nevertheless… " +
        "Polite rebuttal patterns: I take your point, but…; That may be so, but it overlooks…; The difficulty with this view is that…; It does not follow that… " +
        "For fallacies, name them lightly: That is a straw man; You are drawing a false analogy; This begs the question. Avoid personal attacks (ad hominem). After a concession, always give a reason or evidence for your position."
      ),
      examples: [
        { t: "Granted, the scheme is costly, yet its benefits outweigh the expense.", vi: "Đành thừa nhận chương trình tốn kém, nhưng lợi ích vượt chi phí." },
        { t: "While it is true that exports fell, it does not follow that the policy failed.", vi: "Tuy đúng là xuất khẩu giảm, không có nghĩa chính sách thất bại." },
        { t: "I take your point, but it overlooks the long-term picture.", vi: "Tôi hiểu ý bạn, nhưng nó bỏ qua bức tranh dài hạn." },
        { t: "The difficulty with this view is that it ignores the evidence.", vi: "Khó khăn của quan điểm này là nó bỏ qua bằng chứng." },
        { t: "That is a straw man; I never made that claim.", vi: "Đó là ngụy biện người rơm; tôi chưa từng nói vậy." },
      ],
      quiz: [
        mc(["Chọn cách phản bác lịch sự nhất.", "Choose the most polite rebuttal."], ["You are wrong.", "I take your point, but it overlooks the cost.", "That is stupid."], 1),
        fill("While it is true that prices rose, it does not ___ that wages fell. (follow)", "follow"),
        mc(["'Straw man' nghĩa là?", "What is a 'straw man'?"], ["Misrepresenting an argument", "A weak opponent", "A quotation"], 0),
        order(["Granted,", "the", "plan", "is", "risky,", "yet", "it", "is", "necessary."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: một cuộc tranh luận lịch sự", "Listening: a courteous debate"),
    body: {
      dialog: [
        { who: "A", t: "My premise is simple: free public transport would cut pollution.", vi: "Tiền đề của tôi đơn giản: giao thông công cộng miễn phí sẽ giảm ô nhiễm." },
        { who: "B", t: "Let me play devil's advocate. Who pays for it?", vi: "Để tôi đóng vai phản biện. Ai trả tiền?" },
        { who: "A", t: "I concede the cost is high, yet cleaner air saves health spending.", vi: "Tôi thừa nhận chi phí cao, nhưng không khí sạch tiết kiệm chi cho y tế." },
        { who: "B", t: "That sounds cogent, but is it a specious claim? The savings are uncertain.", vi: "Nghe chặt chẽ, nhưng đó có phải lập luận nghe có lý mà sai không? Các khoản tiết kiệm không chắc." },
        { who: "A", t: "I take your point. Still, the data from two cities refute the pessimistic view.", vi: "Tôi hiểu ý anh. Tuy vậy dữ liệu từ hai thành phố bác bỏ quan điểm bi quan." },
        { who: "B", t: "Two cities hardly make a rule, but it is a tenable case.", vi: "Hai thành phố khó thành quy luật, nhưng đó là một lập luận đứng vững." },
        { who: "A", t: "Then a pilot is the logical corollary.", vi: "Vậy thử nghiệm là hệ quả hợp lý." },
      ],
      quiz: [
        mc(["Tiền đề của A là gì?", "What is A's premise?"], ["Free transport cuts pollution", "Cars are cheap", "Cities are growing"], 0),
        mc(["B nghi ngờ điều gì?", "What does B doubt?"], ["The savings", "The pollution", "The data"], 0),
        mc(["Họ kết luận làm gì?", "What do they conclude?"], ["Run a pilot", "Scrap the idea", "Raise taxes"], 0),
        listen("I concede the cost is high, yet cleaner air saves money.", ["I concede the cost is high, yet cleaner air saves money.", "The cost is low and air is dirty.", "I refuse to pay for air."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tranh luận hai chiều", "Talk to the AI teacher: arguing both sides"),
    body: {
      goal: L("Bảo vệ một quan điểm có tranh cãi, nhượng bộ một điểm, phản bác lại bằng bằng chứng và nêu tên một ngụy biện nếu thấy.", "Defend a controversial view, concede one point, rebut with evidence and name a fallacy if you spot one."),
      mustUse: ["Granted", "I take your point", "does not follow", "premise"],
      opener: { t: "I think homework should be abolished entirely. Convince me otherwise, and please be rigorous.", vi: "Tôi nghĩ nên bỏ hẳn bài tập về nhà. Hãy thuyết phục tôi ngược lại, và hãy chặt chẽ." },
      persona: "new-friend",
      sit: "course",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết đoạn phản biện", "Task: write a rebuttal paragraph"),
    body: {
      kind: "write",
      prompt: L("Viết 6 đến 8 câu phản biện quan điểm 'mạng xã hội chỉ có hại'. Nhượng bộ một điểm, nêu tiền đề và dùng ít nhất hai từ trong bài.", "Write 6 to 8 sentences rebutting the view that 'social media is only harmful'. Concede one point, state your premise and use at least two words from the lesson."),
      model: { t: "The claim that social media is purely harmful rests on a questionable premise. Granted, excessive use can damage sleep, yet it does not follow that the platforms themselves are the cause. I take the critics' point about misinformation, but the data refute the idea that all users are affected equally. A cogent policy would educate rather than ban. The simplest corollary is that we should teach people to use these tools wisely.", vi: "Nhận định rằng mạng xã hội chỉ có hại dựa trên một tiền đề đáng ngờ. Đành thừa nhận dùng quá mức có thể hại giấc ngủ, nhưng không có nghĩa bản thân nền tảng là nguyên nhân. Tôi hiểu ý của người phê phán về thông tin sai lệch, nhưng dữ liệu bác bỏ ý cho rằng mọi người dùng bị ảnh hưởng như nhau. Một chính sách chặt chẽ sẽ giáo dục thay vì cấm. Hệ quả đơn giản nhất là ta nên dạy mọi người dùng công cụ này khôn ngoan." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Ngụy biện\" là gì?", "Which word means \"ngụy biện\"?"], ["Corollary", "Fallacy", "Premise"], 1),
    mc(["\"Tiền đề\" là gì?", "Which word means \"tiền đề\"?"], ["Premise", "Rebuttal", "Tenable"], 0),
    mc(["'Specious' nghĩa là?", "'Specious' means?"], ["Seemingly sound but false", "Very special", "Clear and true"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["It does not follow that the plan failed.", "It does not follows that the plan failed.", "It not follow that the plan failed."], 0),
    fill("The data ___ the claim that prices fell. (refute)", "refute"),
    fill("I ___ that the cost is high. (concede)", "concede"),
    fill("That position is no longer ___. (tenable)", "tenable"),
    fill("She made a ___ case for reform. (cogent)", "cogent"),
    order(["I", "take", "your", "point,", "but", "it", "overlooks", "the", "cost."]),
    order(["Let", "me", "play", "devil's", "advocate", "for", "a", "moment."]),
    listen("While it is true that exports fell, it does not follow that the policy failed.", ["Exports fell because the policy failed.", "While it is true that exports fell, it does not follow that the policy failed.", "The policy failed while exports rose."], 1),
    listen("The difficulty with this view is that it ignores the evidence.", ["The difficulty with this view is that it ignores the evidence.", "This view is easy to prove.", "The evidence ignores this view."], 0),
  ],
}, "c2");
