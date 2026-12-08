/* TOPIK 4: TOPIK II 듣기 (đề tự soạn): hội thoại dài hơn, phỏng vấn, bắt ý chính và thái độ người nói */
const { L, mc, fill, order, listen, unit, R_ASK } = require("./k");
module.exports = unit(4, {
  title: L("TOPIK II 듣기: ý chính và thái độ người nói (chờ người bản ngữ duyệt)", "TOPIK II listening: main idea and speaker's attitude (awaiting native-speaker review)"),
  cando: {
    vi: ["Nghe hội thoại và phỏng vấn dài, nắm ý chính", "Nhận ra đồng tình, phản đối, đề nghị trong lời thoại", "Hiểu và dùng lời gián tiếp ~(ㄴ/는)다고 하다"],
    en: ["I can follow longer dialogues and interviews and grasp the main idea", "I can recognise agreement, objection and suggestions", "I can understand and use reported speech ~(ㄴ/는)다고 하다"],
  },
  vocab: {
    title: L("Từ vựng: nghe phỏng vấn, khảo sát", "Vocabulary: interviews and surveys"),
    words: [
      { t: "설문", vi: "khảo sát (bảng hỏi)", ipa: "seolmun", ex: "학생들에게 설문을 했습니다.", exVi: "Đã khảo sát các học sinh." },
      { t: "조사", vi: "điều tra, khảo sát", ipa: "josa", ex: "이번 조사에서 놀라운 결과가 나왔습니다.", exVi: "Cuộc khảo sát lần này cho kết quả đáng ngạc nhiên." },
      { t: "결과", vi: "kết quả", ipa: "gyeolgwa", ex: "시험 결과가 발표되었습니다.", exVi: "Kết quả thi đã được công bố." },
      { t: "발표", vi: "công bố, thuyết trình", ipa: "balpyo", ex: "내일 수업에서 발표를 합니다.", exVi: "Ngày mai tôi thuyết trình trong lớp." },
      { t: "의견", vi: "ý kiến", ipa: "uigyeon", ex: "다른 의견이 있으면 말해 주세요.", exVi: "Nếu có ý kiến khác xin hãy nói." },
      { t: "제안", vi: "đề xuất", ipa: "jean", ex: "좋은 제안을 해 주셔서 감사합니다.", exVi: "Cảm ơn bạn đã đề xuất hay." },
      { t: "찬성", vi: "tán thành", ipa: "chanseong", ex: "저는 그 계획에 찬성합니다.", exVi: "Tôi tán thành kế hoạch đó." },
      { t: "반대", vi: "phản đối", ipa: "bandae", ex: "많은 사람이 이 방법에 반대했습니다.", exVi: "Nhiều người đã phản đối cách này." },
      { t: "강조", vi: "nhấn mạnh", ipa: "gangjo", ex: "선생님은 복습의 중요성을 강조했습니다.", exVi: "Thầy nhấn mạnh tầm quan trọng của việc ôn tập." },
      { t: "지적", vi: "chỉ ra (lỗi, vấn đề)", ipa: "jijeok", ex: "전문가는 문제점을 지적했습니다.", exVi: "Chuyên gia đã chỉ ra vấn đề." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: lời gián tiếp ~(ㄴ/는)다고 하다", "Grammar: reported speech ~(ㄴ/는)다고 하다"),
    body: {
      point: L("Thuật lại lời người khác: ~(ㄴ/는)다고 하다, ~(이)라고 하다, ~(으)라고 하다", "Reporting what someone said: ~(ㄴ/는)다고 하다, ~(이)라고 하다, ~(으)라고 하다"),
      rule: L(
        "Đề nghe TOPIK II hay có người thuật lại ý người khác. Câu kể: động từ ~ㄴ/는다고 (간다고, 먹는다고), tính từ ~다고 (좋다고), danh từ ~(이)라고 (학생이라고), quá khứ ~았/었다고. " +
        "Câu hỏi ~(느)냐고, rủ ~자고, mệnh lệnh ~(으)라고. Dạng rút gọn nói chuyện: ~대요 (kể), ~냬요 (hỏi), ~재요 (rủ), ~래요 (lệnh). Cần đổi \"tôi/bạn\" cho đúng người.",
        "TOPIK II listening often has someone relaying another person's words. Statements: verbs ~ㄴ/는다고 (간다고, 먹는다고), adjectives ~다고 (좋다고), nouns ~(이)라고 (학생이라고), past ~았/었다고. " +
        "Questions ~(느)냐고, suggestions ~자고, commands ~(으)라고. Spoken short forms: ~대요 (statement), ~냬요 (question), ~재요 (suggestion), ~래요 (command). Change \"I/you\" to fit the speaker."
      ),
      examples: [
        { t: "친구가 내일 발표를 한다고 했어요.", vi: "Bạn nói ngày mai bạn ấy thuyết trình." },
        { t: "선생님이 이번 결과가 좋다고 하셨어요.", vi: "Cô giáo nói kết quả lần này tốt." },
        { t: "동생이 같이 가자고 했어요.", vi: "Em mình rủ đi cùng." },
        { t: "그 사람은 이 계획에 반대한다고 말했어요.", vi: "Người đó nói là phản đối kế hoạch này." },
        { t: "부장님이 의견을 말해 보라고 하셨어요.", vi: "Trưởng phòng bảo hãy thử nói ý kiến." },
      ],
      quiz: [
        fill("민수 씨가 내일 ___ 했어요. (가다)", "간다고", ["간다고", "가자고", "가냐고"], ["Động từ kể: ㄴ/는다고.", "Statement with a verb: ㄴ/는다고."]),
        fill("선생님이 날씨가 ___ 하셨어요. (좋다)", "좋다고", ["좋다고", "좋자고", "좋으라고"]),
        mc(["\"같이 먹자고 했어요\" nghĩa là gì?", "What does \"같이 먹자고 했어요\" mean?"], ["Đã rủ cùng ăn", "Đã bảo hãy ăn", "Đã hỏi có ăn không"], 0),
        order(["친구가", "찬성한다고", "말했어요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: phỏng vấn về kết quả khảo sát", "Listening: an interview about survey results"),
    body: {
      dialog: [
        { who: "A", t: "이번 설문 조사 결과를 말씀해 주시겠어요?", vi: "Anh có thể cho biết kết quả khảo sát lần này không?" },
        { who: "B", t: "네, 대학생 천 명에게 물어봤는데 절반 이상이 아침을 안 먹는다고 했습니다.", vi: "Vâng, chúng tôi hỏi một nghìn sinh viên và hơn một nửa nói không ăn sáng." },
        { who: "A", t: "이유가 무엇이라고 하던가요?", vi: "Họ nói lý do là gì?" },
        { who: "B", t: "대부분 시간이 없어서라고 대답했습니다.", vi: "Phần lớn trả lời là vì không có thời gian." },
        { who: "A", t: "그럼 어떤 방법을 제안하시겠습니까?", vi: "Vậy anh đề xuất cách nào?" },
        { who: "B", t: "학교에서 간단한 아침 식사를 싸게 팔면 좋겠습니다.", vi: "Tôi mong trường bán bữa sáng đơn giản với giá rẻ." },
        { who: "A", t: "하지만 비용이 많이 든다고 반대하는 의견도 있지 않습니까?", vi: "Nhưng chẳng phải cũng có ý kiến phản đối vì tốn nhiều chi phí sao?" },
        { who: "B", t: "맞습니다. 그래도 학생 건강을 위해 꼭 필요하다고 생각합니다.", vi: "Đúng vậy. Dù thế tôi nghĩ nó rất cần cho sức khoẻ sinh viên." },
      ],
      quiz: [
        mc(["Kết quả khảo sát chủ yếu nói gì?", "What was the main finding?"], ["Hơn một nửa sinh viên không ăn sáng", "Sinh viên ăn sáng rất kỹ", "Sinh viên thích ăn tối"], 0),
        mc(["Lý do phần lớn sinh viên đưa ra?", "What reason did most students give?"], ["Không có thời gian", "Không đói", "Không có tiền"], 0),
        mc(["Thái độ của người nam với đề xuất bán bữa sáng?", "What is the man's attitude to selling breakfast?"], ["Ủng hộ, cho là cần thiết", "Phản đối", "Không quan tâm"], 0),
        listen("대부분 시간이 없어서라고 대답했습니다.", ["대부분 시간이 없어서라고 대답했습니다.", "대부분 시간이 없다고 질문했습니다.", "절반이 시간이 없어서 반대했습니다."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: thuật lại một cuộc khảo sát", "Talk to the AI teacher: report a survey"),
    body: {
      goal: L("Thuật lại kết quả khảo sát và ý kiến của người khác bằng ~(ㄴ/는)다고 하다; nêu thêm ý kiến đồng tình hoặc phản đối của em.", "Report survey results and other people's opinions with ~(ㄴ/는)다고 하다; add whether you agree or disagree."),
      mustUse: ["다고", "조사", "의견", "찬성"],
      opener: { t: "이번 설문 조사 결과를 들었어요? 학생들이 뭐라고 했는지 말해 주세요.", vi: "Bạn đã nghe kết quả khảo sát lần này chưa? Hãy kể các bạn học sinh đã nói gì." },
      persona: "new-friend",
      sit: "meeting",
      rubric: R_ASK(["Dùng ~다고 하다 đúng người và đúng dạng", "Uses ~다고 하다 with the right person and form"]),
    },
  },
  task: {
    title: L("Bài tập: tóm tắt ý chính cuộc phỏng vấn", "Task: summarise the interview"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: kết quả khảo sát là gì, vì sao, người trả lời đề xuất gì (dùng ~다고 하다 ít nhất hai lần).", "Say 3 to 4 sentences: what the survey found, why, and what the speaker proposed (use ~다고 하다 at least twice)."),
      model: { t: "설문 조사에서 절반 이상의 대학생이 아침을 안 먹는다고 했어요. 대부분 시간이 없어서라고 대답했어요. 조사한 사람은 학교에서 싼 아침 식사를 팔면 좋겠다고 제안했어요.", vi: "Trong khảo sát, hơn một nửa sinh viên nói không ăn sáng. Phần lớn trả lời là vì không có thời gian. Người khảo sát đề xuất trường nên bán bữa sáng giá rẻ." },
      rubric: R_ASK(["Tóm tắt đúng kết quả, lý do, đề xuất", "Summarises result, reason and proposal accurately"]),
    },
  },
  test: [
    mc(["\"찬성\" trái nghĩa với từ nào?", "Which word is the opposite of 찬성?"], ["반대", "제안", "발표"], 0),
    mc(["\"강조\" nghĩa là gì?", "What does 강조 mean?"], ["Nhấn mạnh", "Phản đối", "Điều tra"], 0),
    mc(["\"지적하다\" nghĩa là gì?", "What does 지적하다 mean?"], ["Chỉ ra vấn đề", "Công bố", "Đề xuất"], 0),
    mc(["Nghe: \"그 계획은 비용이 많이 들어서 반대합니다.\" Thái độ của người nói?", "Listen: \"그 계획은 비용이 많이 들어서 반대합니다.\" Attitude?"], ["Phản đối", "Tán thành", "Không biết"], 0),
    mc(["\"내일 간다고 했어요\" là lời của ai?", "In \"내일 간다고 했어요\", whose plan is it?"], ["Người khác nói họ sẽ đi", "Người nói hỏi bạn", "Người nói rủ đi"], 0),
    mc(["Dạng rút gọn của \"학생이라고 해요\" là?", "The short form of \"학생이라고 해요\" is?"], ["학생이래요", "학생이재요", "학생이냬요"], 0),
    fill("친구가 시험이 어렵___ 했어요.", "다고", ["다고", "자고", "냐고"]),
    fill("동생이 같이 ___ 했어요. (놀다)", "놀자고", ["놀자고", "논다고", "놀라고"]),
    fill("선생님이 숙제를 ___ 하셨어요. (내다)", "내라고", ["내라고", "낸다고", "내자고"]),
    order(["의견을", "말해", "보라고", "했어요."]),
    listen("이번 조사에서 놀라운 결과가 나왔습니다.", ["이번 조사에서 놀라운 결과가 나왔습니다.", "이번 발표에서 놀라운 결과를 말했습니다.", "이번 조사에서 좋은 제안이 나왔습니다."], 0),
    listen("저는 그 계획에 찬성합니다.", ["저는 그 계획에 찬성합니다.", "저는 그 계획에 반대합니다.", "저는 그 계획을 제안합니다."], 0),
  ],
});
