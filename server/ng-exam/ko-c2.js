"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Hàn C2 (≈ TOPIK II cấp 6). CHỜ NGƯỜI BẢN NGỮ DUYỆT. Đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   Hình dạng giống ko-c1.js: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2); viết/nói chấm bằng LLM theo thang C2.
   Văn bản tiếng Hàn khớp 10 chương scripts/ngoaingu/course/src/ko/c2 (quán dụng ngữ, Hán tự ngữ, xã luận, văn phong học thuật, tranh luận, văn học, phương ngữ và ngôn ngữ thế hệ, từ chuyên ngành, diễn thuyết, dịch và viết lại).
   Đúng/sai dùng O (đúng) và X (sai). Hàm C đặt đáp án đúng vào vị trí cho trước để trải đều (nghe: 8/8/8; đọc nhiều lựa chọn: 4/4/4; O/X: 6/6). */
const L = (vi, en) => ({ vi, en });
/* C(id, hỏi, đáp án đúng, [hai đáp án sai], vị trí đúng 0-2, thêm): chèn đáp án đúng vào vị trí pos */
const C = (id, q, right, wrong, pos, extra) => {
  const choices = wrong.slice(); choices.splice(pos, 0, right);
  return { id, q, choices, a: pos, ...extra };
};
const TF = ["O", "X"];
const tf = (id, vi, en, truth, text) => ({ id, q: L("Đúng (O) hay sai (X): " + vi, "True (O) or false (X): " + en), choices: TF, a: truth ? 0 : 1, text });

const listening = [
  C("l01", L("Câu tục ngữ khuyên điều gì?", "What does the proverb advise?"), "Thận trọng lời nói", ["Tiết kiệm tiền", "Học chăm chỉ"], 0, { tts: "발 없는 말이 천 리 간다고 했으니 말조심해야 합니다." }),
  C("l02", L("Việc bị phát hiện sau khi sự cố xảy ra gọi là gì?", "What does the speaker call fixing things only after the accident?"), "Mất bò mới lo làm chuồng", ["Tích tiểu thành đại", "Ếch ngồi đáy giếng"], 1, { tts: "사고가 난 뒤에야 점검하다니 소 잃고 외양간 고치는 격이군요." }),
  C("l03", L("Người nói nhận xét gì về anh ấy?", "What does the speaker say about him?"), "Anh ấy quen biết rộng", ["Anh ấy kín miệng", "Anh ấy cả tin"], 2, { tts: "그분은 발이 넓어서 어디를 가도 아는 사람이 있다고 합니다." }),
  C("l04", L("Thành ngữ bốn chữ này nghĩa là gì?", "What does this four-character idiom mean?"), "Lợi một công đôi việc", ["Họa vô đơn chí", "Hỏi đông đáp tây"], 0, { tts: "운동 삼아 걸어서 출근하니 일석이조가 따로 없습니다." }),
  C("l05", L("Vì sao người nói bất an?", "Why is the speaker uneasy?"), "Nhiều chuyện xấu dồn dập", ["Thiếu chuẩn bị", "Quá nhàn rỗi"], 1, { tts: "비까지 쏟아지니 설상가상으로 일이 꼬이기만 했습니다." }),
  C("l06", L("Người nói nhấn mạnh điều gì?", "What does the speaker stress?"), "Phải chuẩn bị trước", ["Nên bỏ cuộc", "Cứ chờ vận may"], 2, { tts: "유비무환이라고 하니 미리 대비하는 것이 중요합니다." }),
  C("l07", L("Xã luận chủ trương điều gì?", "What does the editorial argue?"), "Cần cải cách chế độ", ["Giữ nguyên hiện trạng", "Bỏ hết quy định"], 0, { tts: "이번 사태를 계기로 제도 개선이 시급하다는 목소리가 높습니다." }),
  C("l08", L("Người viết xã luận phê phán điều gì?", "What does the editorial criticise?"), "Chính phủ chậm ứng phó", ["Doanh nghiệp tăng giá", "Truyền thông đưa tin sai"], 1, { tts: "정부의 늑장 대응은 비판받아 마땅하다고 본다." }),
  C("l09", L("Nghiên cứu cho kết quả gì?", "What did the study find?"), "Hai biến số có liên quan", ["Không có liên quan", "Chưa thể kết luận"], 2, { tts: "연구 결과 두 변수 사이에는 유의미한 상관관계가 있는 것으로 나타났다." }),
  C("l10", L("Tác giả thừa nhận hạn chế nào?", "Which limitation does the author admit?"), "Mẫu nghiên cứu nhỏ", ["Dữ liệu quá nhiều", "Thiếu thời gian trình bày"], 0, { tts: "다만 표본의 규모가 작다는 한계가 있음을 밝혀 둔다." }),
  C("l11", L("Người nói phản bác thế nào?", "How does the speaker rebut?"), "Căn cứ chưa đủ thuyết phục", ["Hoàn toàn đồng ý", "Muốn kết thúc tranh luận"], 1, { tts: "말씀은 알겠지만 그 근거만으로는 설득력이 부족하다고 생각합니다." }),
  C("l12", L("Người nói nhượng bộ ở điểm nào?", "Where does the speaker concede?"), "Công nhận một phần lập luận", ["Rút lại toàn bộ", "Từ chối thảo luận"], 2, { tts: "그 점은 인정하지만 결론에는 동의하기 어렵습니다." }),
  C("l13", L("Hình ảnh trong thơ gợi cảm giác gì?", "What feeling does the poem's image evoke?"), "Nỗi cô đơn", ["Niềm hân hoan", "Cơn giận"], 0, { tts: "텅 빈 골목에 홀로 선 가로등은 마치 그의 외로움을 보여 주는 듯하다." }),
  C("l14", L("Nhân vật chính như thế nào?", "What is the protagonist like?"), "Chẳng khác gì kẻ lưu lạc", ["Giàu sang", "Hay cười"], 1, { tts: "고향을 떠난 그는 떠돌이나 다름없는 삶을 살았다." }),
  C("l15", L("Câu văn so sánh điều gì?", "What does the sentence compare?"), "Thời gian như dòng nước", ["Núi như biển", "Người như cây"], 2, { tts: "세월은 흐르는 물처럼 멈추지 않고 지나갔다." }),
  C("l16", L("Người nói dùng phương ngữ nào?", "Which dialect is being spoken?"), "Phương ngữ Gyeongsang (Busan)", ["Phương ngữ Jeju", "Phương ngữ Jeolla"], 0, { tts: "아이고, 뭐 하노? 밥은 묵었나?" }),
  C("l17", L("Cách nói mới của giới trẻ nghĩa là gì?", "What does this new slang mean?"), "Chuyện không thể chấp nhận", ["Rất ngon", "Ngày nghỉ"], 1, { tts: "요즘 젊은 사람들은 말도 안 되는 일을 보고 헐이라고 말하곤 합니다." }),
  C("l18", L("Vì sao có khoảng cách giữa các thế hệ?", "Why is there a generational gap?"), "Cách dùng từ khác nhau", ["Khác nơi ở", "Khác nghề nghiệp"], 2, { tts: "세대마다 쓰는 어휘가 달라서 소통에 어려움이 생기기도 합니다." }),
  C("l19", L("Bị cáo bị xử như thế nào?", "How was the defendant treated?"), "Bị phạt tù có hoãn thi hành", ["Được tha bổng", "Bị phạt tiền"], 0, { tts: "법원은 피고인에게 집행유예를 선고했습니다." }),
  C("l20", L("Bác sĩ khuyên điều gì?", "What does the doctor advise?"), "Tái khám định kỳ", ["Ngừng uống thuốc", "Nhập viện ngay"], 1, { tts: "증상이 호전되더라도 정기적으로 진료를 받으시기 바랍니다." }),
  C("l21", L("Diễn giả chào mừng ai?", "Whom does the speaker welcome?"), "Các vị khách đến dự", ["Nhân viên mới", "Các thí sinh"], 2, { tts: "바쁘신 가운데 이 자리를 빛내 주신 내빈 여러분께 진심으로 감사드립니다." }),
  C("l22", L("Lời chúc nào được nói?", "What wish is expressed?"), "Chúc mọi người sức khỏe", ["Chúc giá cả giảm", "Chúc đội thắng"], 0, { tts: "여러분의 건승과 가정의 평안을 기원합니다." }),
  C("l23", L("Người dịch chọn cách nào?", "Which method does the translator choose?"), "Dịch thoát ý", ["Dịch sát chữ", "Bỏ qua câu đó"], 1, { tts: "직역하면 어색하니까 문맥에 맞게 의역하기로 했습니다." }),
  C("l24", L("Nói là ... cũng không ngoa. Ý chính là gì?", "What is the main claim?"), "Dịch giả là người nối văn hóa", ["Dịch thuật dễ dàng", "Chỉ cần từ điển"], 2, { tts: "번역가는 두 문화를 잇는 다리라고 해도 과언이 아닙니다." }),
];

const T_ID = "우리 부장님은 발이 넓기로 소문난 분이다. 그런데 귀가 얇은 게 흠이라서 남의 말을 쉽게 믿고 한다. 얼마 전에는 입이 무겁다던 동료가 비밀을 퍼뜨리는 바람에 곤욕을 치렀다. 발 없는 말이 천 리 간다더니 하루 만에 소문이 사무실 전체에 퍼졌다.";
const T_SC = "그는 학문과 실무를 모두 갖춘 인재로, 한 가지 일로 두 가지 성과를 거두는 일석이조의 결과를 이끌어 냈다. 다만 우유부단한 성격 탓에 중요한 결정을 미루곤 했다. 결국 설상가상으로 일정까지 늦어지자 유비무환의 중요성을 뼈저리게 깨달았다고 한다.";
const T_ED = "최근 발생한 사고는 안전 관리가 얼마나 허술했는지를 여실히 보여 준다. 사후약방문식 대책으로는 같은 일이 되풀이될 수밖에 없다. 정부는 책임 소재를 분명히 하고 근본적인 제도 개선에 나서야 마땅하다.";
const T_AC = "본 연구는 청소년의 수면 시간과 학업 성취도의 관계를 분석하였다. 연구 결과 수면 시간이 길수록 성취도가 높아지는 경향이 있는 것으로 나타났다. 다만 표본이 일부 지역에 한정되어 있어 결과를 일반화하기에는 한계가 있다.";
const T_DB = "토론에서 갑은 재택근무가 생산성을 높인다고 주장했다. 이에 을은 소통이 줄어 협업이 약해진다고 반박했다. 갑은 그 점을 일부 인정하면서도 화상회의로 보완할 수 있다고 맞섰다.";
const T_LT = "시인은 가을 저녁의 노을을 타오르는 불꽃에 빗대었다. 화자는 이별한 사람을 기다리는 동안 마치 시간이 멈춘 듯하다고 말한다. 그리움은 이미 일상이나 다름없는 것이 되어 버렸다.";
const T_DL = "제주 방언은 표준어와 크게 달라서 외지인이 알아듣기 어렵다. 한편 젊은 세대는 줄임말과 신조어를 즐겨 쓰는데, 윗세대는 이를 낯설게 여긴다. 이러한 차이는 세대 간 소통의 걸림돌이 되기도 한다.";
const T_PR = "법원은 피고인이 반성하고 있고 초범이라는 점을 참작하여 징역 일 년에 집행유예 이 년을 선고했다. 피해자와 합의한 점도 유리하게 작용했다. 다만 재범할 경우 집행유예는 취소될 수 있다.";
const T_SP = "바쁘신 중에도 이 자리를 찾아 주신 내빈 여러분께 깊이 감사드립니다. 올해로 창립 삼십 주년을 맞이한 우리 학교는 여러분의 성원 덕분에 오늘에 이를 수 있었습니다. 앞으로도 변함없는 관심과 격려를 부탁드립니다.";
const T_TR = "속담을 직역하면 뜻이 제대로 전달되지 않는 경우가 많다. 그래서 번역가는 문맥을 고려하여 의역하기도 한다. 원문의 뉘앙스를 살리는 일이야말로 번역의 핵심이라고 해도 과언이 아니다.";
const T_SM = "이 글은 도시 재개발의 득실을 다룬다. 필자는 주거 환경이 개선되는 장점을 인정하지만 원주민이 쫓겨나는 문제를 지적한다. 결국 개발의 속도보다 공동체의 유지가 우선되어야 한다고 결론짓는다.";
const T_PF = "의사는 환자에게 진단 결과를 설명하면서 조기 발견이 완치율을 높인다고 강조했다. 보호자에게는 퇴원 후에도 정기 검진을 받을 것을 당부했다. 또한 수술 후 한 달 동안은 무리한 운동을 삼가야 한다고 말했다.";

const reading = [
  C("r01", L("Điểm yếu của trưởng phòng là gì?", "What is the manager's weakness?"), "Cả tin", ["Kín miệng", "Keo kiệt"], 0, { text: T_ID }),
  tf("r02", "Tin đồn lan khắp văn phòng chỉ trong một ngày.", "The rumour spread through the whole office in a day.", true, T_ID),
  C("r03", L("Nhân vật gặp rắc rối vì lý do nào?", "Why did the character run into trouble?"), "Do dự không quyết", ["Quá vội vàng", "Bất cẩn khi lái xe"], 1, { text: T_SC }),
  tf("r04", "Nhân vật nhận ra tầm quan trọng của việc chuẩn bị trước.", "The character realised the importance of preparing ahead.", true, T_SC),
  C("r05", L("Xã luận yêu cầu chính phủ làm gì?", "What does the editorial demand of the government?"), "Cải cách tận gốc", ["Che giấu sự việc", "Chờ dư luận lắng"], 2, { text: T_ED }),
  tf("r06", "Xã luận cho rằng đối sách sau khi sự việc xảy ra là đủ.", "The editorial says after-the-fact measures suffice.", false, T_ED),
  C("r07", L("Hạn chế của nghiên cứu là gì?", "What is the study's limitation?"), "Mẫu giới hạn ở vài vùng", ["Thiếu kết quả", "Không có người tham gia"], 0, { text: T_AC }),
  tf("r08", "Ngủ càng lâu thì thành tích có xu hướng càng cao.", "The longer the sleep, the higher the achievement tends to be.", true, T_AC),
  C("r09", L("Bên phản bác cho rằng làm việc từ xa gây ra điều gì?", "What does the rebutting side say remote work causes?"), "Giảm giao tiếp, hợp tác yếu đi", ["Tăng chi phí điện", "Giảm tiền lương"], 1, { text: T_DB }),
  tf("r10", "Bên đầu tiên hoàn toàn rút lại lập luận của mình.", "The first speaker completely withdrew the argument.", false, T_DB),
  C("r11", L("Nhà thơ so sánh ánh hoàng hôn với gì?", "What does the poet compare the sunset to?"), "Ngọn lửa cháy rực", ["Dòng sông", "Tuyết trắng"], 2, { text: T_LT }),
  tf("r12", "Nỗi nhớ đã hoàn toàn biến mất.", "Longing has completely vanished.", false, T_LT),
  C("r13", L("Giới trẻ thích dùng gì?", "What do young people like to use?"), "Từ viết tắt và từ mới", ["Từ cổ", "Chữ Hán"], 0, { text: T_DL }),
  tf("r14", "Người ngoài dễ dàng hiểu phương ngữ Jeju.", "Outsiders easily understand the Jeju dialect.", false, T_DL),
  C("r15", L("Bị cáo nhận mức án nào?", "What sentence did the defendant receive?"), "Một năm tù treo hai năm", ["Ba năm tù giam", "Phạt tiền"], 1, { text: T_PR }),
  tf("r16", "Việc thỏa thuận với nạn nhân có lợi cho bị cáo.", "Settling with the victim worked in the defendant's favour.", true, T_PR),
  C("r17", L("Diễn giả đang mừng dịp nào?", "What occasion is the speaker marking?"), "Kỷ niệm 30 năm thành lập", ["Khai giảng", "Tốt nghiệp"], 2, { text: T_SP }),
  tf("r18", "Diễn giả không cần sự quan tâm của khách trong tương lai.", "The speaker does not need guests' future interest.", false, T_SP),
  C("r19", L("Vì sao phải dịch thoát ý?", "Why translate freely?"), "Dịch sát thì ý không rõ", ["Để viết nhanh hơn", "Vì không có từ điển"], 0, { text: T_TR }),
  tf("r20", "Giữ sắc thái của nguyên văn là cốt lõi của dịch thuật.", "Preserving the nuance of the original is the core of translation.", true, T_TR),
  C("r21", L("Kết luận của tác giả là gì?", "What does the author conclude?"), "Giữ cộng đồng quan trọng hơn tốc độ", ["Tốc độ là trên hết", "Nên dừng mọi dự án"], 1, { text: T_SM }),
  tf("r22", "Tác giả phủ nhận mọi ưu điểm của tái phát triển.", "The author denies all benefits of redevelopment.", false, T_SM),
  C("r23", L("Bác sĩ nhắc điều gì sau xuất viện?", "What does the doctor stress after discharge?"), "Kiểm tra định kỳ", ["Nghỉ làm", "Ăn kiêng"], 2, { text: T_PF }),
  tf("r24", "Sau phẫu thuật một tháng nên tránh vận động quá sức.", "For a month after surgery, avoid strenuous exercise.", true, T_PF),
];

/* Đề viết/nói (chấm LLM). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số ký tự tối thiểu mong đợi (đếm bỏ dấu cách). */
const writing = [
  { id: "w1", min: 200, kw: ["과언이 아니다", "듯이", "듯하다", "다름없", "일맥상통", "다더니", "주장", "따라서", "결론"], prompt: L("Viết bài luận 10–12 câu bằng thể 한다체, văn phong học thuật hoặc xã luận, về một vấn đề xã hội: nêu luận điểm, căn cứ, phản bác một ý kiến trái chiều và kết luận; dùng khéo quán dụng ngữ hoặc thành ngữ bốn chữ và ít nhất hai mẫu trong ~다고 해도 과언이 아니다, ~듯이, ~(으)ㄴ/는 듯하다, ~(이)나 다름없다.", "Write a 10–12 sentence essay in 한다체, academic or editorial style, on a social issue: state a thesis, evidence, rebut an opposing view and conclude; use an idiom or four-character idiom skilfully and at least two of ~다고 해도 과언이 아니다, ~듯이, ~(으)ㄴ/는 듯하다, ~(이)나 다름없다.") },
  { id: "w2", min: 160, kw: ["의역", "직역", "뉘앙스", "문맥", "원문", "요약", "바꿔", "과언이 아니다", "간결"], prompt: L("Chọn một câu tục ngữ hoặc câu văn khó, viết 7–9 câu: dịch sát chữ, dịch thoát ý, giải thích sắc thái khác nhau, rồi viết lại bằng một cách diễn đạt khác và kết luận bằng ~다고 해도 과언이 아니다.", "Choose a proverb or difficult sentence and write 7–9 sentences: a literal rendering, a free rendering, the difference in nuance, a rewrite in another way, and a conclusion with ~다고 해도 과언이 아니다.") },
  { id: "w3", min: 160, kw: ["감사드립니다", "기원합니다", "내빈", "말씀", "합니다", "바랍니다", "여러분", "격려", "성원"], prompt: L("Viết bài phát biểu hoặc thư trang trọng 8–10 câu (~합니다, ~드립니다, ~시기 바랍니다) nhân một dịp (kỷ niệm, lễ tốt nghiệp, buổi lễ tri ân): lời chào, cảm ơn, nhìn lại, hướng tới và lời chúc; dùng kính ngữ chuẩn xác.", "Write a formal speech or letter of 8–10 sentences (~합니다, ~드립니다, ~시기 바랍니다) for an occasion (anniversary, graduation, thanks ceremony): greeting, thanks, review, outlook and wishes, with accurate honorifics.") },
];
const speaking = [
  { id: "s1", min: 80, kw: ["속담", "관용", "다더니", "발이 넓", "귀가 얇", "입이 무겁", "일석이조", "설상가상", "유비무환"], prompt: L("Nói 7–9 câu: kể một chuyện thật rồi kết luận bằng một tục ngữ, quán dụng ngữ hoặc thành ngữ bốn chữ, giải thích vì sao nó hợp với câu chuyện; dùng ~다더니.", "Say 7–9 sentences: tell a true story and conclude with a proverb, idiom or four-character idiom, explaining why it fits; use ~다더니.") },
  { id: "s2", min: 80, kw: ["주장", "반박", "근거", "인정", "그러나", "다만", "맞서", "설득력", "따라서"], prompt: L("Nói 7–9 câu theo kiểu tranh luận: nêu quan điểm về một vấn đề, phản bác ý kiến đối lập bằng căn cứ, nhượng bộ một phần và kết luận; dùng giọng trang trọng.", "Say 7–9 sentences as a debate: state a position, rebut the opposing view with evidence, concede in part and conclude, in a formal register.") },
  { id: "s3", min: 80, kw: ["의역", "직역", "뉘앙스", "문맥", "원문", "과언이 아니다", "번역", "요약", "바꿔"], prompt: L("Nói 7–9 câu: giải thích một cách diễn đạt khó dịch, so sánh dịch sát chữ và thoát ý, nói cách viết lại và kết luận bằng ~다고 해도 과언이 아니다.", "Say 7–9 sentences: explain an expression that is hard to translate, compare literal and free renderings, say how you would rewrite it and conclude with ~다고 해도 과언이 아니다.") },
];

module.exports = { lang: "ko", level: "C2", minutes: 70, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening, reading }, writing, speaking };
