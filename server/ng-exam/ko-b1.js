"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Hàn B1 (≈ TOPIK II cấp 3). CHỜ NGƯỜI BẢN NGỮ DUYỆT. Đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   Hình dạng giống ko-a2.js: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2); viết/nói chấm bằng LLM theo thang B1.
   Văn bản tiếng Hàn dùng Hangul có dấu cách, khớp từ vựng và ngữ pháp 10 chương scripts/ngoaingu/course/src/ko/b1. Đáp án đọc/nghe dùng tiếng Việt cho dễ hiểu.
   Đúng/sai dùng O (đúng) và X (sai). Vị trí đáp án đúng trải đều (nghe: 8/8/8; đọc nhiều lựa chọn: 4/4/4; O/X: 6/6). */
const L = (vi, en) => ({ vi, en });
const mc = (id, q, choices, a, extra) => ({ id, q, choices, a, ...extra });
const TF = ["O", "X"];
const TFQ = (vi, en) => L("Đúng (O) hay sai (X): " + vi, "True (O) or false (X): " + en);

const listening = [
  mc("l01", L("Tiền công thế nào?", "How is the pay?"), ["Cao", "Thấp", "Không có"], 0, { tts: "저는 서점에서 아르바이트를 하는데 시급이 높아요." }),
  mc("l02", L("Phỏng vấn lúc nào?", "When is the interview?"), ["Sáng nay", "Chiều mai", "Tối nay"], 1, { tts: "면접은 내일 오후 세 시인데 조금 긴장돼요." }),
  mc("l03", L("Công việc thế nào?", "What is the job like?"), ["Rất nhàn", "Nhàm chán", "Vất vả nhưng vui"], 2, { tts: "카페에서 일하는데 손님이 많아서 힘들어요. 그래도 재미있어요." }),
  mc("l04", L("Khi đến sân bay, thời tiết thế nào?", "What was the weather when arriving at the airport?"), ["Mưa nhiều", "Nắng", "Có tuyết"], 0, { tts: "공항에 도착했을 때 비가 많이 왔어요." }),
  mc("l05", L("Vì sao lỡ tàu?", "Why was the train missed?"), ["Ngủ quên", "Đường bị kẹt", "Quên vé"], 1, { tts: "기차를 놓쳤어요. 길이 막혔거든요." }),
  mc("l06", L("Người nói đã làm gì?", "What did the speaker do?"), ["Tự sửa", "Đổi sang chỗ khác", "Báo cho nhân viên"], 2, { tts: "숙소에서 에어컨이 고장 나서 직원한테 말했어요." }),
  mc("l07", L("Người nói không dùng gì?", "What does the speaker not use?"), ["Đồ dùng một lần", "Điện thoại", "Giấy"], 0, { tts: "쓰레기를 줄이는 것이 중요해요. 그래서 일회용품을 안 써요." }),
  mc("l08", L("Hôm nay là ngày gì?", "What day is it today?"), ["Ngày thi", "Ngày phân loại rác", "Ngày nghỉ"], 1, { tts: "오늘은 분리수거 날이잖아요. 플라스틱 병을 가져오세요." }),
  mc("l09", L("Họ định làm gì?", "What do they plan to do?"), ["Dọn rác", "Mua hoa", "Trồng cây"], 2, { tts: "학교 앞에 나무를 심으려고 해요. 같이 하고 싶은 사람은 오세요." }),
  mc("l10", L("Người nói vừa làm bài vừa làm gì?", "What does the speaker do while doing homework?"), ["Nghe nhạc", "Xem TV", "Ăn vặt"], 0, { tts: "나는 음악을 듣는 동안 숙제를 해." }),
  mc("l11", L("Người nói cần gì?", "What does the speaker need?"), ["Mật khẩu", "Cục sạc", "Điện thoại mới"], 1, { tts: "야, 내 배터리가 없어. 충전기 좀 빌려줘." }),
  mc("l12", L("Vấn đề là gì?", "What is the problem?"), ["Màn hình bị vỡ", "Hết pin", "Không có mạng"], 2, { tts: "와이파이 비밀번호 알려 줘. 인터넷이 안 돼." }),
  mc("l13", L("Người nói định làm gì?", "What does the speaker intend to do?"), ["Nhảy dây mỗi sáng", "Đi bơi", "Ngủ nhiều"], 0, { tts: "내일부터 매일 아침 줄넘기를 하려고 해요." }),
  mc("l14", L("Người nói đã quyết định gì?", "What did the speaker decide?"), ["Ăn kiêng", "Tập cùng bạn", "Nghỉ tập"], 1, { tts: "저는 친구하고 같이 운동하기로 했어요." }),
  mc("l15", L("Người nói muốn ăn nhiều gì?", "What does the speaker want to eat more of?"), ["Kẹo", "Bánh", "Rau"], 2, { tts: "간식을 줄이고 채소를 많이 먹으려고 해요." }),
  mc("l16", L("Người nói bán gì?", "What does the speaker sell?"), ["Tteokbokki", "Kimbap", "Nước"], 0, { tts: "저는 동아리 부스에서 떡볶이를 팔게 됐어요." }),
  mc("l17", L("Điều gì đã tốt hơn?", "What got better?"), ["Điệu nhảy", "Giọng hát", "Bức tranh"], 1, { tts: "연습을 많이 해서 노래가 좋아졌어요." }),
  mc("l18", L("Khán giả làm gì?", "What does the audience do?"), ["Hét to", "Ra về sớm", "Vỗ tay"], 2, { tts: "무대에서 노래하면 관객이 박수를 쳐요." }),
  mc("l19", L("Người Hàn làm gì khi vào nhà?", "What do Koreans do when entering a home?"), ["Cởi giày", "Đi dép", "Cúi chào"], 0, { tts: "한국 사람들은 집에 들어갈 때 신발을 벗는 것 같아요." }),
  mc("l20", L("Ngày mai người nói sẽ làm gì?", "What will the speaker do tomorrow?"), ["Nghỉ làm", "Đi làm sớm", "Tan làm sớm"], 1, { tts: "부장님, 저는 내일 일찍 출근하겠습니다." }),
  mc("l21", L("Sinh nhật người ta ăn gì?", "What do people eat on a birthday?"), ["Mì", "Bánh", "Canh rong biển"], 2, { tts: "생일에는 미역국을 먹어요. 맛있을 것 같아요." }),
  mc("l22", L("Người nói mong muốn gì?", "What does the speaker hope to become?"), ["Ca sĩ", "Nhà văn", "Cảnh sát"], 0, { tts: "저는 가수가 됐으면 좋겠어요. 노래를 좋아해요." }),
  mc("l23", L("Tin đồn thế nào?", "How is the rumor?"), ["Đúng", "Không đúng", "Không ai biết"], 1, { tts: "그 소문은 사실이 아니래요. 믿으면 안 돼요." }),
  mc("l24", L("Bà đang làm gì?", "What is grandmother doing?"), ["Ăn cơm", "Đọc báo", "Ngủ"], 2, { tts: "할머니께서 지금 주무세요. 조용히 해 주세요." }),
];

const T_JOB = "저는 지은이에요. 주말에 서점에서 아르바이트를 하는데 시급이 높지 않아요. 그래도 사장님이 친절해서 좋아요. 다음 달에 시험이 있어서 일을 그만둬야 해요.";
const T_TRIP = "지난주에 가족하고 제주도에 갔어요. 공항에 도착했을 때 짐이 없어서 많이 놀랐어요. 비행기가 늦게 출발했거든요. 다행히 직원이 짐을 찾아 줬어요.";
const T_ENV = "저는 환경 동아리 회원이에요. 쓰레기를 줄이는 것이 중요하잖아요. 그래서 매일 텀블러를 가지고 다니고 플라스틱 병은 분리수거를 해요. 다음 주에는 학교 앞에 나무를 심을 거예요.";
const T_TECH = "나는 스마트폰으로 메시지를 보내고 게임도 해. 그런데 버스를 타는 동안 게임을 하면 배터리가 빨리 없어져. 그래서 항상 충전기를 가지고 다녀.";
const T_HEAL = "저는 요즘 건강을 위해서 습관을 바꾸려고 해요. 간식을 줄이고 채소를 많이 먹기로 했어요. 그리고 친구하고 매일 아침 줄넘기를 하기로 했어요.";
const T_FEST = "다음 주에 학교 축제가 있어요. 저는 장기자랑에서 춤을 추게 됐어요. 처음에는 무서웠는데 연습을 많이 해서 춤이 좋아졌어요. 이제는 축제가 기대돼요.";
const T_CUST = "한국에서는 집에 들어갈 때 신발을 벗어요. 어른하고 식사할 때는 어른이 숟가락을 든 후에 먹는 것 같아요. 저는 이 예절이 조금 어려운 것 같지만 재미있어요.";
const T_NEWS = "친구한테 들었는데 내일 태풍이 온대요. 그래서 학교 축제가 취소된다고 해요. 저는 이 소문이 사실인지 선생님께 물어봤어요. 선생님께서는 아직 모른다고 하셨어요.";
const T_HON = "저는 방학 때 회사에서 일을 체험해요. 부장님께서 회의를 시작하시면 저는 자료를 준비해요. 퇴근 후에는 할머니 댁에 가서 진지를 같이 먹어요.";
const T_DREAM = "제 꿈은 우주비행사예요. 그래서 과학을 열심히 공부하고 매일 운동을 하면서 노력해요. 동생은 가수가 됐으면 좋겠다고 해요. 우리 둘 다 꿈을 이루었으면 좋겠어요.";
const T_INT = "어제 카페에서 아르바이트 면접을 봤는데 사장님이 친절했어요. 시급이 높은데 일이 힘들대요. 지원한 사람이 많은데 오늘 저녁에 결과를 발표한대요.";
const T_VAC = "저는 겨울 방학이 더 길었으면 좋겠어요. 방학 동안 여행도 가고 책도 읽고 싶어요. 지난 방학에는 눈이 와서 가족과 눈사람을 만들었어요.";

const reading = [
  mc("r01", L("Vì sao người viết sẽ nghỉ làm?", "Why will the writer quit?"), ["Vì lương thấp", "Vì bà chủ không tốt", "Vì tháng sau có kỳ thi"], 2, { text: T_JOB }),
  mc("r02", TFQ("Ji-eun làm thêm ở quán cà phê.", "Ji-eun works part-time in a cafe."), TF, 1, { text: T_JOB }),
  mc("r03", L("Khi đến sân bay, chuyện gì xảy ra?", "What happened when the writer arrived at the airport?"), ["Mất hộ chiếu", "Không thấy hành lý", "Lỡ chuyến bay"], 1, { text: T_TRIP }),
  mc("r04", TFQ("Nhân viên đã tìm giúp hành lý.", "A staff member helped find the luggage."), TF, 0, { text: T_TRIP }),
  mc("r05", L("Người viết mang theo gì mỗi ngày?", "What does the writer carry every day?"), ["Bình giữ nhiệt", "Túi giấy", "Cục sạc"], 0, { text: T_ENV }),
  mc("r06", TFQ("Người viết sẽ trồng cây ở nhà.", "The writer will plant a tree at home."), TF, 1, { text: T_ENV }),
  mc("r07", L("Vì sao người viết luôn mang cục sạc?", "Why does the writer always carry a charger?"), ["Vì điện thoại hỏng", "Vì mạng chậm", "Vì pin nhanh hết"], 2, { text: T_TECH }),
  mc("r08", TFQ("Người viết chơi game khi đi xe buýt.", "The writer plays games on the bus."), TF, 0, { text: T_TECH }),
  mc("r09", L("Người viết đã hẹn nhảy dây với ai?", "Who did the writer agree to jump rope with?"), ["Với anh trai", "Với bạn", "Với cô giáo"], 1, { text: T_HEAL }),
  mc("r10", TFQ("Người viết quyết định ăn nhiều rau.", "The writer decided to eat more vegetables."), TF, 0, { text: T_HEAL }),
  mc("r11", L("Người viết sẽ làm gì ở lễ hội?", "What will the writer do at the festival?"), ["Nhảy", "Hát", "Bán hàng"], 0, { text: T_FEST }),
  mc("r12", TFQ("Người viết vẫn còn rất sợ.", "The writer is still very scared."), TF, 1, { text: T_FEST }),
  mc("r13", L("Khi nào mình bắt đầu ăn cùng người lớn?", "When do you start eating with an elder?"), ["Trước người lớn", "Sau khi người lớn cầm thìa", "Khi người lớn ăn xong"], 1, { text: T_CUST }),
  mc("r14", TFQ("Người viết thấy phép lịch sự này rất dễ.", "The writer finds this etiquette very easy."), TF, 1, { text: T_CUST }),
  mc("r15", L("Người viết đã hỏi ai xem tin có thật không?", "Who did the writer ask about the rumor?"), ["Hỏi bạn", "Hỏi mẹ", "Hỏi cô giáo"], 2, { text: T_NEWS }),
  mc("r16", TFQ("Nghe nói ngày mai sẽ có bão.", "They say a typhoon is coming tomorrow."), TF, 0, { text: T_NEWS }),
  mc("r17", L("Sau khi tan làm, người viết làm gì?", "What does the writer do after work?"), ["Đến nhà bà ăn cơm", "Đi xem phim", "Học bài"], 0, { text: T_HON }),
  mc("r18", TFQ("Trưởng phòng bắt đầu cuộc họp.", "The manager starts the meeting."), TF, 0, { text: T_HON }),
  mc("r19", L("Em gái muốn làm gì?", "What does the younger sibling want to be?"), ["Phi hành gia", "Nhà văn", "Ca sĩ"], 2, { text: T_DREAM }),
  mc("r20", TFQ("Người viết muốn làm ca sĩ.", "The writer wants to be a singer."), TF, 1, { text: T_DREAM }),
  mc("r21", L("Khi nào công bố kết quả?", "When will the results be announced?"), ["Ngày mai", "Tối nay", "Tuần sau"], 1, { text: T_INT }),
  mc("r22", TFQ("Có nhiều người nộp đơn.", "Many people applied."), TF, 0, { text: T_INT }),
  mc("r23", L("Người viết mong điều gì?", "What does the writer wish for?"), ["Kỳ nghỉ dài hơn", "Trời có tuyết", "Có xe mới"], 0, { text: T_VAC }),
  mc("r24", TFQ("Kỳ nghỉ trước, trời không có tuyết.", "Last holiday there was no snow."), TF, 1, { text: T_VAC }),
];

/* Đề viết/nói (chấm LLM). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số ký tự tối thiểu mong đợi (đếm bỏ dấu cách). */
const writing = [
  { id: "w1", min: 60, kw: ["는데", "ㄴ데", "때", "거든요", "는 것", "잖아요", "아르바이트"], prompt: L("Viết 5–7 câu bằng tiếng Hàn về một việc làm thêm hoặc một chuyến đi có sự cố: dùng ~(으)ㄴ/는데, ~(으)ㄹ 때 và ~거든요 để nói chuyện gì xảy ra và vì sao.", "Write 5–7 sentences in Korean about a part-time job or a trip with a mishap: use ~(으)ㄴ/는데, ~(으)ㄹ 때 and ~거든요 to say what happened and why.") },
  { id: "w2", min: 60, kw: ["려고", "기로", "게 됐", "어졌", "아졌", "것 같아요", "동안"], prompt: L("Viết 5–7 câu bằng tiếng Hàn về thói quen khoẻ mạnh hoặc lễ hội trường của em: nói em định làm gì, đã quyết định gì và điều gì đã thay đổi (~(으)려고, ~기로, ~게 되다 hoặc ~아/어지다).", "Write 5–7 sentences in Korean about healthy habits or your school festival: what you intend, what you decided and what changed (~(으)려고, ~기로, ~게 되다 or ~아/어지다).") },
  { id: "w3", min: 60, kw: ["으면 좋겠", "았으면", "었으면", "꿈", "대요", "래요", "께서", "습니다"], prompt: L("Viết 5–7 câu bằng tiếng Hàn về ước mơ của em và một lời chúc cho bạn (~았/었으면 좋겠어요); thêm một tin em nghe được (~대요/래요) và một câu lịch sự với người lớn (~께서, ~(으)세요 hoặc 합쇼체).", "Write 5–7 sentences in Korean about your dream and a wish for a friend (~았/었으면 좋겠어요); add one thing you heard (~대요/래요) and one polite sentence to an elder (~께서, ~(으)세요 or 합쇼체).") },
];
const speaking = [
  { id: "s1", min: 25, kw: ["는데", "때", "거든요", "아르바이트", "면접", "힘들어요", "경험"], prompt: L("Nói 4–5 câu bằng tiếng Hàn: em xin một việc làm thêm, kể về buổi phỏng vấn hoặc một việc đã xảy ra, dùng ~(으)ㄴ/는데 và ~거든요.", "Say 4–5 sentences in Korean: you apply for a part-time job and tell about the interview or something that happened, using ~(으)ㄴ/는데 and ~거든요.") },
  { id: "s2", min: 25, kw: ["는 것", "잖아요", "것 같아요", "려고", "기로", "환경", "건강"], prompt: L("Nói 4–5 câu bằng tiếng Hàn: nói ý kiến về môi trường hoặc sức khoẻ, dùng ~는 것, ~잖아요 hoặc ~것 같아요, và nói điều em định làm hoặc đã quyết định.", "Say 4–5 sentences in Korean: give your opinion on the environment or health using ~는 것, ~잖아요 or ~것 같아요, and say what you intend or decided to do.") },
  { id: "s3", min: 25, kw: ["대요", "래요", "으면 좋겠", "았으면", "었으면", "께서", "습니다", "세요"], prompt: L("Nói 4–5 câu bằng tiếng Hàn: kể lại một tin em nghe được (~대요/래요), nói ước mơ của em (~았/었으면 좋겠어요) và chào một người lớn thật lịch sự.", "Say 4–5 sentences in Korean: pass on something you heard (~대요/래요), tell your dream (~았/었으면 좋겠어요) and greet an elder politely.") },
];

module.exports = { lang: "ko", level: "B1", minutes: 45, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening, reading }, writing, speaking };
