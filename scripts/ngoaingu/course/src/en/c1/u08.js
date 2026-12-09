/* Chương 8: Tâm lý và sức khoẻ (câu điều kiện đảo, điều kiện hỗn hợp nâng cao) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(8, {
  title: L("Tâm lý và sức khoẻ", "Psychology and wellbeing"),
  cando: {
    vi: ["Dùng câu điều kiện đảo (Had I known, Should you need, Were it not for) cho văn phong trang trọng", "Nói về nguyên nhân quá khứ ảnh hưởng đến hiện tại bằng điều kiện hỗn hợp", "Thảo luận về căng thẳng, thói quen và sức khoẻ tinh thần một cách tinh tế"],
    en: ["I can use inverted conditionals (Had I known, Should you need, Were it not for) in formal style", "I can link past causes to present results with mixed conditionals", "I can discuss stress, habits and mental health with nuance"],
  },
  vocab: {
    title: L("Từ vựng: tâm lý và sức khoẻ", "Vocabulary: psychology and wellbeing"),
    words: [
      { t: "psychological", vi: "thuộc về tâm lý", ipa: "ˌsaɪkəˈlɑdʒɪkəl", ex: "Chronic pain has a psychological side too.", exVi: "Cơn đau mãn tính cũng có khía cạnh tâm lý." },
      { t: "burnout", vi: "kiệt sức vì công việc", ipa: "ˈbɜrnˌaʊt", ex: "Many nurses suffer from burnout after long shifts.", exVi: "Nhiều y tá bị kiệt sức sau những ca trực dài." },
      { t: "coping mechanism", vi: "cách đối phó với căng thẳng", ipa: "ˈkoʊpɪŋ ˈmɛkəˌnɪzəm", ex: "Humour can be a healthy coping mechanism.", exVi: "Sự hài hước có thể là một cách đối phó lành mạnh với căng thẳng." },
      { t: "mindfulness", vi: "chánh niệm, sự tỉnh thức", ipa: "ˈmaɪn(d)fəlnəs", ex: "Mindfulness helps me focus on the present moment.", exVi: "Chánh niệm giúp mình tập trung vào khoảnh khắc hiện tại." },
      { t: "take a toll on", vi: "gây tổn hại cho", ipa: "teɪk ə toʊl ɑn", ex: "Constant worry can take a toll on your health.", exVi: "Lo lắng liên tục có thể gây tổn hại cho sức khoẻ của bạn." },
      { t: "wind down", vi: "thư giãn sau một ngày căng thẳng", ipa: "waɪnd daʊn", ex: "I read a book to wind down before bed.", exVi: "Mình đọc sách để thư giãn trước khi đi ngủ." },
      { t: "sedentary", vi: "ít vận động, ngồi nhiều", ipa: "ˈsɛdnˌtɛri", ex: "A sedentary lifestyle increases many health risks.", exVi: "Lối sống ít vận động làm tăng nhiều nguy cơ sức khoẻ." },
      { t: "emotional baggage", vi: "gánh nặng cảm xúc từ quá khứ", ipa: "ɪˈmoʊʃənəl ˈbægɪdʒ", ex: "He carried a lot of emotional baggage into the new job.", exVi: "Anh ấy mang nhiều gánh nặng cảm xúc từ quá khứ vào công việc mới." },
      { t: "rumination", vi: "sự nghĩ đi nghĩ lại một điều tiêu cực", ipa: "ˌrumɪˈneɪʃən", ex: "Rumination about past mistakes keeps many people awake.", exVi: "Việc nghĩ mãi về lỗi cũ khiến nhiều người mất ngủ." },
      { t: "bounce back", vi: "hồi phục nhanh sau khó khăn", ipa: "baʊns bæk", ex: "Children often bounce back faster than adults.", exVi: "Trẻ em thường hồi phục nhanh hơn người lớn." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: điều kiện đảo và điều kiện hỗn hợp", "Grammar: inverted and mixed conditionals"),
    body: {
      point: L("Bỏ if bằng cách đảo trợ động từ lên đầu câu để nghe trang trọng hơn", "Dropping if by inverting the auxiliary for a more formal tone"),
      rule: L(
        "Ba dạng đảo: Had + chủ ngữ + V3 (loại 3): Had I known, I would have helped. Should + chủ ngữ + V (khả năng nhỏ, hay dùng trong thư từ): Should you need help, call me. Were + chủ ngữ + to V / Were + chủ ngữ (loại 2): Were I you, I would rest. " +
        "Were it not for / But for + danh từ nghĩa là nếu không nhờ/không có: Were it not for her support, I would have quit. Provided (that) và as long as nghĩa là với điều kiện; unless nghĩa là nếu không. " +
        "Điều kiện hỗn hợp nối quá khứ với hiện tại: If I had slept well, I would be calmer now. Hoặc hiện tại với quá khứ: If she were more confident, she would have spoken up.",
        "Three inverted forms: Had + subject + past participle (third conditional): Had I known, I would have helped. Should + subject + verb (small chance, common in letters): Should you need help, call me. Were + subject (second conditional): Were I you, I would rest. " +
        "Were it not for / But for + noun means if it were not for: Were it not for her support, I would have quit. Provided (that) and as long as mean on condition that; unless means if not. " +
        "Mixed conditionals link past and present: If I had slept well, I would be calmer now. Or present and past: If she were more confident, she would have spoken up."
      ),
      examples: [
        { t: "Had I known about the risks, I would have taken a break.", vi: "Nếu mình biết về những rủi ro thì mình đã nghỉ ngơi rồi." },
        { t: "Should you feel overwhelmed, please speak to a counsellor.", vi: "Nếu bạn cảm thấy quá tải, xin hãy nói chuyện với một chuyên viên tư vấn." },
        { t: "Were it not for my routine, I would be completely lost.", vi: "Nếu không nhờ thói quen hằng ngày thì mình đã hoàn toàn mất phương hướng." },
        { t: "But for her therapist, she would never have recovered.", vi: "Nếu không có nhà trị liệu của mình, cô ấy đã không bao giờ hồi phục." },
        { t: "If I had not worked so hard then, I would not be so exhausted now.", vi: "Nếu hồi đó mình không làm việc quá sức thì bây giờ mình đã không kiệt sức thế này." },
        { t: "You will feel better provided that you sleep eight hours.", vi: "Bạn sẽ thấy khỏe hơn với điều kiện là bạn ngủ đủ tám tiếng." },
      ],
      quiz: [
        fill("___ I known, I would have called earlier. (have)", "Had", ["Đảo had lên đầu thay cho if.", "Invert had to the front instead of using if."]),
        fill("___ you need further advice, please contact us. (should)", "Should", ["Should + chủ ngữ + V thay cho If you need.", "Should + subject + verb replaces If you need."]),
        mc(["Chọn câu đúng (điều kiện hỗn hợp).", "Choose the correct mixed conditional."], ["If I had taken a break, I would be less tired now.", "If I took a break, I would have been less tired now.", "If I had taken a break, I would have be less tired now."], 0, ["Quá khứ (had V3) dẫn đến kết quả hiện tại (would + V).", "A past cause (had + V3) gives a present result (would + verb)."]),
        order(["Were", "it", "not", "for", "sleep,", "I", "would", "collapse."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: một buổi tư vấn về căng thẳng", "Listening: a stress counselling session"),
    body: {
      dialog: [
        { who: "A", t: "Thank you for coming in. How have you been sleeping lately?", vi: "Cảm ơn bạn đã đến. Gần đây bạn ngủ thế nào?" },
        { who: "B", t: "Badly, I'm afraid. Rumination keeps me awake until three in the morning.", vi: "Tệ, tôi e là vậy. Cứ nghĩ đi nghĩ lại khiến tôi thức đến ba giờ sáng." },
        { who: "A", t: "Had you come sooner, we might have caught the burnout before it took a toll on your health.", vi: "Nếu bạn đến sớm hơn, có lẽ chúng ta đã phát hiện kiệt sức trước khi nó gây hại cho sức khoẻ bạn." },
        { who: "B", t: "I know. If I had listened to my wife, I would not be in this state now.", vi: "Tôi biết. Nếu tôi nghe lời vợ thì giờ tôi đã không ở trong tình trạng này." },
        { who: "A", t: "Let's not dwell on that. Do you have any coping mechanism that works?", vi: "Đừng nghĩ mãi chuyện đó. Bạn có cách đối phó nào hiệu quả không?" },
        { who: "B", t: "Walking helps. Were it not for my evening walks, I would be far worse.", vi: "Đi bộ có ích. Nếu không có những buổi đi bộ buổi tối thì tôi còn tệ hơn nhiều." },
        { who: "A", t: "Good. Provided that you keep a sleep diary, we can track your progress.", vi: "Tốt. Với điều kiện bạn ghi nhật ký giấc ngủ, chúng ta có thể theo dõi tiến triển." },
        { who: "B", t: "Should I miss a day, will that ruin everything?", vi: "Nếu tôi bỏ lỡ một ngày thì có hỏng hết không?" },
        { who: "A", t: "Not at all. Most people bounce back quickly, so be kind to yourself.", vi: "Không hề. Hầu hết mọi người hồi phục nhanh, nên hãy tử tế với chính mình." },
      ],
      quiz: [
        mc(["Người B gặp vấn đề gì?", "What is Speaker B's main problem?"], ["Trouble sleeping", "A broken leg", "Losing a job"], 0),
        mc(["Điều gì giúp ích cho người B?", "What helps Speaker B?"], ["Evening walks", "Strong coffee", "Watching television"], 0),
        mc(["Người A yêu cầu người B làm gì?", "What does Speaker A ask B to do?"], ["Keep a sleep diary", "Take a month off", "Stop walking"], 0),
        listen("Were it not for my evening walks, I would be far worse.", ["Were it not for my evening walks, I would be far worse.", "If it were for my evening walks, I would be far worse.", "It was not for my evening walks, I would be worse."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: lời khuyên về sức khoẻ tinh thần", "Talk to the AI teacher: advice on mental health"),
    body: {
      goal: L("Tư vấn cho một người bạn đang bị quá tải, dùng ít nhất một câu điều kiện đảo và một câu điều kiện hỗn hợp.", "Advise a friend who feels overwhelmed, using at least one inverted conditional and one mixed conditional."),
      mustUse: ["Had I", "Should you", "Were it not for", "provided that", "take a toll on"],
      opener: { t: "I've been working twelve hours a day and I feel exhausted. What would you advise?", vi: "Mình đã làm việc mười hai tiếng mỗi ngày và thấy kiệt sức. Bạn khuyên mình thế nào?" },
      persona: "new-friend",
      sit: "support",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết thư khuyên bạn nghỉ ngơi", "Task: write a letter advising a friend to rest"),
    body: {
      kind: "write",
      prompt: L("Viết 6 đến 8 câu khuyên một người bạn đang kiệt sức. Dùng ít nhất một câu bắt đầu bằng Had, Should hoặc Were, và một điều kiện hỗn hợp.", "Write 6 to 8 sentences advising a friend with burnout. Use at least one sentence beginning with Had, Should or Were, and one mixed conditional."),
      model: { t: "Dear Linh, I was sorry to hear that stress is taking a toll on you. Had I realised how much you were working, I would have called sooner. If you had taken a proper holiday last year, you would not be so exhausted now. Should you feel overwhelmed again, please talk to me. Were I in your position, I would cut back my hours. Provided that you rest properly, you will bounce back quickly. Take care, Mai.", vi: "Linh thân mến, mình rất tiếc khi nghe căng thẳng đang gây hại cho bạn. Nếu mình biết bạn làm việc nhiều đến vậy thì mình đã gọi sớm hơn. Nếu năm ngoái bạn nghỉ phép đàng hoàng thì bây giờ bạn đã không kiệt sức thế này. Nếu bạn lại thấy quá tải, hãy nói với mình. Nếu mình ở vị trí của bạn, mình sẽ giảm giờ làm. Với điều kiện bạn nghỉ ngơi đúng cách, bạn sẽ hồi phục nhanh thôi. Giữ gìn nhé, Mai." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Kiệt sức vì công việc\" tiếng Anh là gì?", "Which word means \"kiệt sức vì công việc\"?"], ["Burnout", "Mindfulness", "Resilience"], 0),
    mc(["\"Ít vận động\" tiếng Anh là gì?", "Which word means \"ít vận động\"?"], ["Sedentary", "Resilient", "Mindful"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Had she known, she would have helped.", "Had she knew, she would have helped.", "Had she known, she would helped."], 0, ["Had + chủ ngữ + V3.", "Had + subject + past participle."]),
    mc(["Chọn câu có nghĩa \"nếu không nhờ\".", "Choose the phrase meaning \"if it were not for\"."], ["But for", "Because of if", "Unless for"], 0),
    fill("___ it not for his friends, he would be lonely.", "Were"),
    fill("___ you require assistance, please let us know.", "Should"),
    fill("If I had eaten breakfast, I would not ___ hungry now. (be)", "be"),
    fill("You may leave early ___ that you finish the report.", "provided"),
    order(["Had", "I", "known,", "I", "would", "have", "rested."]),
    order(["But", "for", "her", "advice,", "I", "would", "have", "failed."]),
    listen("Should you feel stressed, take a short walk.", ["Should you feel stressed, take a short walk.", "If you should feeling stressed, take a walk.", "You should feel stressed, took a walk."], 0),
    listen("Children often bounce back quickly.", ["Children often bounce back quickly.", "Children often bounced backs quickly.", "Children often back bounce quick."], 0),
  ],
}, "c1");
