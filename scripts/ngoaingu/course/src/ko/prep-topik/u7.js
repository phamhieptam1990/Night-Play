/* TOPIK 7: TOPIK II 쓰기 문항 53 (đề tự soạn): tả biểu đồ/bảng số liệu 200–300 chữ bằng 한다체 */
const { L, mc, fill, order, listen, unit, R_ASK, R_WRITE } = require("./k");
module.exports = unit(7, {
  title: L("TOPIK II 쓰기 53: tả biểu đồ 200–300 chữ (chờ người bản ngữ duyệt)", "TOPIK II writing 53: describe a chart in 200-300 characters (awaiting native-speaker review)"),
  cando: {
    vi: ["Tả số liệu biểu đồ: mức cao nhất, thấp nhất, tăng, giảm", "Dùng ~(으)로 나타났다, ~에서 ~(으)로 증가했다, ~에 달했다", "Viết đoạn 200–300 chữ bằng 한다체, có câu kết rút ra xu hướng"],
    en: ["I can describe chart data: highest, lowest, rises and falls", "I can use ~(으)로 나타났다, ~에서 ~(으)로 증가했다, ~에 달했다", "I can write 200-300 characters in 한다체 with a concluding trend"],
  },
  vocab: {
    title: L("Từ vựng: tả số liệu", "Vocabulary: describing figures"),
    words: [
      { t: "증가", vi: "tăng", ipa: "jeungga", ex: "인터넷 사용자가 크게 증가했다.", exVi: "Số người dùng internet tăng mạnh." },
      { t: "감소", vi: "giảm", ipa: "gamso", ex: "독서 시간이 절반으로 감소했다.", exVi: "Thời gian đọc sách giảm một nửa." },
      { t: "응답자", vi: "người trả lời khảo sát", ipa: "eungdapja", ex: "응답자의 60%가 찬성했다.", exVi: "60% người trả lời tán thành." },
      { t: "비율", vi: "tỷ lệ", ipa: "biyul", ex: "여성의 비율이 더 높았다.", exVi: "Tỷ lệ nữ cao hơn." },
      { t: "전체", vi: "toàn bộ, tổng thể", ipa: "jeonche", ex: "전체의 30%를 차지했다.", exVi: "Chiếm 30% tổng số." },
      { t: "각각", vi: "mỗi cái, lần lượt", ipa: "gakgak", ex: "남자와 여자는 각각 40%와 60%였다.", exVi: "Nam và nữ lần lượt là 40% và 60%." },
      { t: "순위", vi: "thứ hạng", ipa: "sunwi", ex: "인기 순위에서 1위를 했다.", exVi: "Đứng thứ nhất về độ phổ biến." },
      { t: "급격히", vi: "một cách đột ngột", ipa: "geupgyeokhi", ex: "가격이 급격히 올랐다.", exVi: "Giá tăng vọt." },
      { t: "꾸준히", vi: "đều đặn, liên tục", ipa: "kkujunhi", ex: "관광객이 꾸준히 늘었다.", exVi: "Khách du lịch tăng đều." },
      { t: "추세", vi: "xu hướng", ipa: "chuse", ex: "이러한 추세가 앞으로도 계속될 것이다.", exVi: "Xu hướng này sẽ còn tiếp tục." },
    ],
  },
  grammar: {
    title: L("Cấu trúc: khung bài 53 và cách tả số liệu", "Structure: the item 53 frame and describing figures"),
    body: {
      point: L("Tả số liệu bằng 한다체: ~(으)로 나타났다, ~에서 ~(으)로 증가했다, ~에 달했다", "Describing figures in 한다체: ~(으)로 나타났다, ~에서 ~(으)로 증가했다, ~에 달했다"),
      rule: L(
        "Khung 4 phần: (1) giới thiệu cuộc khảo sát (ai, hỏi gì, khi nào) ~을/를 조사한 결과; (2) nêu số liệu nổi bật nhất: ~(으)로 가장 높게 나타났다; (3) so sánh các mốc/nhóm: ~에서 ~(으)로 증가했다 / 감소했다, ~에 달했다, ~(으)ㄴ 반면; (4) kết luận xu hướng: ~(으)ㄹ 것으로 보인다 / ~음을 알 수 있다. " +
        "Chỉ tả số liệu có trong biểu đồ; không thêm ý kiến cá nhân. Dùng 한다체: động từ ~ㄴ/는다, quá khứ ~았/었다, tính từ ~다. Số viết bằng chữ số (30%) cũng được.",
        "A four-part frame: (1) introduce the survey (who, what, when) ~을/를 조사한 결과; (2) state the standout figure: ~(으)로 가장 높게 나타났다; (3) compare points/groups: ~에서 ~(으)로 증가했다 / 감소했다, ~에 달했다, ~(으)ㄴ 반면; (4) close with the trend: ~(으)ㄹ 것으로 보인다 / ~음을 알 수 있다. " +
        "Describe only what the chart shows; no personal opinion. Use 한다체: verbs ~ㄴ/는다, past ~았/었다, adjectives ~다. Digits (30%) are fine."
      ),
      examples: [
        { t: "대학생 천 명을 대상으로 조사한 결과, 독서가 40%로 가장 높게 나타났다.", vi: "Kết quả khảo sát một nghìn sinh viên: đọc sách cao nhất với 40%." },
        { t: "영상 시청은 25%에서 45%로 증가했다.", vi: "Xem video tăng từ 25% lên 45%." },
        { t: "관광객 수는 2020년에 백만 명에 달했다.", vi: "Số khách du lịch năm 2020 lên tới một triệu." },
        { t: "남자는 줄어든 반면, 여자는 꾸준히 늘어났다.", vi: "Nam giảm trong khi nữ tăng đều." },
        { t: "이러한 추세는 앞으로도 계속될 것으로 보인다.", vi: "Xu hướng này có vẻ sẽ còn tiếp tục." },
      ],
      quiz: [
        fill("조사 ___ 독서가 가장 높았다.", "결과", ["결과", "순위", "비율"], ["Mẫu mở: ~을/를 조사한 결과.", "Opening pattern: ~을/를 조사한 결과."]),
        fill("영상 시청은 25%에서 45%___ 증가했다.", "로", ["로", "를", "에서"]),
        mc(["Văn bài 53 kết thúc câu thế nào?", "How do 53 sentences end?"], ["~ㄴ/는다, ~다 (한다체)", "~습니다", "~아/어요"], 0),
        order(["독서가", "가장", "높게", "나타났다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: thuyết trình kết quả khảo sát", "Listening: presenting survey results"),
    body: {
      dialog: [
        { who: "A", t: "이 그래프를 설명해 주시겠어요?", vi: "Bạn có thể giải thích biểu đồ này không?" },
        { who: "B", t: "네, 학생 오백 명에게 여가 활동을 물어본 결과입니다.", vi: "Vâng, đây là kết quả hỏi năm trăm học sinh về hoạt động giải trí." },
        { who: "A", t: "십 년 전에는 무엇이 가장 많았어요?", vi: "Mười năm trước hoạt động nào nhiều nhất?" },
        { who: "B", t: "독서가 사십 퍼센트로 가장 높았습니다.", vi: "Đọc sách cao nhất với bốn mươi phần trăm." },
        { who: "A", t: "지금은 어떻게 달라졌나요?", vi: "Bây giờ đã khác thế nào?" },
        { who: "B", t: "영상 시청이 이십오 퍼센트에서 사십오 퍼센트로 급격히 늘었습니다.", vi: "Xem video tăng vọt từ hai mươi lăm lên bốn mươi lăm phần trăm." },
        { who: "A", t: "그럼 독서는요?", vi: "Còn đọc sách?" },
        { who: "B", t: "이십이 퍼센트로 줄었습니다. 이런 추세는 계속될 것 같습니다.", vi: "Giảm còn hai mươi hai phần trăm. Xu hướng này có vẻ sẽ tiếp tục." },
      ],
      quiz: [
        mc(["Mười năm trước hoạt động nào cao nhất?", "Which activity was highest ten years ago?"], ["Đọc sách", "Xem video", "Chơi thể thao"], 0),
        mc(["Xem video thay đổi thế nào?", "How did video watching change?"], ["Tăng vọt", "Giảm nhẹ", "Không đổi"], 0),
        mc(["Người nói dự đoán gì?", "What does the speaker predict?"], ["Xu hướng sẽ tiếp tục", "Xu hướng sẽ đảo ngược", "Không dự đoán"], 0),
        listen("영상 시청이 급격히 늘었습니다.", ["영상 시청이 급격히 늘었습니다.", "영상 시청이 급격히 줄었습니다.", "독서가 급격히 늘었습니다."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: giải thích biểu đồ", "Talk to the AI teacher: explain a chart"),
    body: {
      goal: L("Nói thành lời nội dung một biểu đồ ba số liệu: mức cao nhất, một mục tăng, một mục giảm và xu hướng, bằng các mẫu của bài 53.", "Explain a chart with three figures aloud: the highest value, one rise, one fall and the trend, using the item 53 patterns."),
      mustUse: ["조사한 결과", "증가", "감소", "나타났다"],
      opener: { t: "이 그래프를 보세요. 2010년에는 독서가 40%, 2020년에는 영상 시청이 45%예요. 설명해 주세요.", vi: "Hãy nhìn biểu đồ này. Năm 2010 đọc sách 40%, năm 2020 xem video 45%. Hãy giải thích." },
      persona: "buddy",
      sit: "teacher",
      rubric: R_ASK(["Nêu đúng số liệu cao nhất, tăng, giảm", "States the highest, rising and falling figures correctly"]),
    },
  },
  task: {
    title: L("Bài viết: tả biểu đồ (dạng 53, 200–300 chữ)", "Writing: describe a chart (item 53 style, 200-300 characters)"),
    body: {
      kind: "write",
      prompt: L(
        "Biểu đồ giả định: một trường khảo sát 1.000 sinh viên về hoạt động lúc rảnh. Năm 2010: đọc sách 40%, xem video 25%, thể thao 20%, khác 15%. Năm 2020: đọc sách 22%, xem video 45%, thể thao 23%, khác 10%. Viết 200–300 chữ bằng 한다체: giới thiệu khảo sát, số liệu nổi bật, so sánh hai năm, xu hướng.",
        "Imagined chart: a school surveyed 1,000 students about free-time activities. 2010: reading 40%, video 25%, sports 20%, other 15%. 2020: reading 22%, video 45%, sports 23%, other 10%. Write 200-300 characters in 한다체: survey intro, standout figure, comparison of the two years, trend."),
      model: {
        t: "한 대학교에서 학생 1,000명에게 여가 시간에 가장 많이 하는 활동을 조사한 결과, 2010년에는 독서가 40%로 가장 높게 나타났고 영상 시청이 25%, 운동이 20%로 그 뒤를 이었다. 그러나 2020년에는 영상 시청이 25%에서 45%로 급격히 증가하여 1위를 차지했다. 반면에 독서는 40%에서 22%로 절반 가까이 감소했다. 운동은 20%에서 23%로 조금 늘었고 기타 활동은 15%에서 10%로 줄었다. 이를 통해 최근 10년 동안 학생들의 여가 활동이 독서에서 영상 시청으로 바뀌었음을 알 수 있다.",
        vi: "Khảo sát 1.000 sinh viên một trường đại học về hoạt động lúc rảnh: năm 2010 đọc sách cao nhất 40%, tiếp đến xem video 25%, thể thao 20%. Năm 2020 xem video tăng vọt từ 25% lên 45% và đứng đầu, đọc sách giảm gần một nửa còn 22%. Thể thao tăng nhẹ, hoạt động khác giảm. Có thể thấy 10 năm qua hoạt động giải trí chuyển từ đọc sách sang xem video." },
      rubric: R_WRITE,
    },
  },
  test: [
    mc(["\"증가\" trái nghĩa với từ nào?", "Which word is the opposite of 증가?"], ["감소", "비율", "순위"], 0),
    mc(["\"응답자\" nghĩa là gì?", "What does 응답자 mean?"], ["Người trả lời khảo sát", "Người viết", "Người mua"], 0),
    mc(["\"급격히\" nghĩa là gì?", "What does 급격히 mean?"], ["Đột ngột, vọt", "Đều đặn", "Một ít"], 0),
    mc(["Câu nào là mở bài đúng kiểu 53?", "Which is a proper 53 opening?"], ["대학생 500명을 조사한 결과, 운동이 가장 높게 나타났다.", "저는 운동이 좋다고 생각합니다.", "운동은 정말 좋아요."], 0),
    mc(["Điều không nên viết trong bài 53?", "What should NOT appear in a 53 answer?"], ["Ý kiến cá nhân không có trong biểu đồ", "Số liệu", "Câu kết xu hướng"], 0),
    mc(["~에 달했다 dùng khi nào?", "When do you use ~에 달했다?"], ["Con số lên tới mức nào đó", "Con số giảm", "Hỏi con số"], 0),
    fill("조사한 ___ 독서가 가장 많았다.", "결과", ["결과", "비율", "추세"]),
    fill("독서는 40%에서 22%로 ___ 했다.", "감소", ["감소", "증가", "순위"]),
    fill("남자는 줄어든 ___ 여자는 늘어났다.", "반면", ["반면", "결과", "각각"]),
    order(["이러한", "추세는", "계속될", "것으로", "보인다."]),
    listen("전체의 30%를 차지했다.", ["전체의 30%를 차지했다.", "전체의 13%를 차지했다.", "전체가 30%로 증가했다."], 0),
    listen("관광객이 꾸준히 늘었다.", ["관광객이 꾸준히 늘었다.", "관광객이 급격히 줄었다.", "관광객이 꾸준히 줄었다."], 0),
  ],
});
