"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Hàn A1 (≈ TOPIK I đầu). CHỜ NGƯỜI BẢN NGỮ DUYỆT. Đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   Hình dạng giống ja-a1.js: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2); viết/nói chấm bằng LLM theo thang A1.
   Văn bản tiếng Hàn dùng Hangul có dấu cách, khớp từ vựng 10 chương scripts/ngoaingu/course/src/ko/a1. Đáp án đọc/nghe dùng số, giờ hoặc tiếng Việt cho dễ hiểu.
   Đúng/sai dùng O (đúng) và X (sai). */
const L = (vi, en) => ({ vi, en });
const mc = (id, q, choices, a, extra) => ({ id, q, choices, a, ...extra });
const TF = ["O", "X"];
const QL = L("Nghe rồi chọn đáp án đúng.", "Listen and choose the correct answer.");
const TFQ = (vi, en) => L("Đúng (O) hay sai (X): " + vi, "True (O) or false (X): " + en);

const listening = [
  mc("l01", L("Người nói tên là gì?", "What is the speaker's name?"), ["란", "지은", "민수"], 0, { tts: "안녕하세요. 저는 란이에요. 학생이에요." }),
  mc("l02", L("Người nói mấy tuổi?", "How old is the speaker?"), ["7", "9", "6"], 1, { tts: "저는 아홉 살이에요. 친구는 일곱 살이에요." }),
  mc("l03", L("Người nói mấy tuổi?", "How old is the speaker?"), ["7", "5", "6"], 2, { tts: "저는 여섯 살이에요. 친구는 일곱 살이에요." }),
  mc("l04", L("Người nói là ai?", "Who is the speaker?"), ["Giáo viên", "Học sinh", "Bạn của giáo viên"], 0, { tts: "저는 선생님이에요. 학생이 아니에요." }),
  mc("l05", L("Gia đình có mấy người?", "How many people are in the family?"), ["3", "5", "4"], 1, { tts: "우리 가족은 다섯 명이에요. 아빠, 엄마, 오빠, 동생, 그리고 저예요." }),
  mc("l06", L("Bố làm nghề gì?", "What is the father?"), ["Học sinh", "Bác sĩ", "Giáo viên"], 2, { tts: "제 아빠는 선생님이에요. 엄마도 선생님이에요." }),
  mc("l07", L("Bây giờ là mấy giờ?", "What time is it now?"), ["3:00", "6:00", "5:00"], 0, { tts: "지금 세 시예요." }),
  mc("l08", L("Bây giờ là mấy giờ?", "What time is it now?"), ["7:00", "8:30", "8:00"], 1, { tts: "지금 오전 여덟 시 반이에요." }),
  mc("l09", L("Hôm nay là thứ mấy?", "What day is it today?"), ["Chủ nhật", "Thứ Bảy", "Thứ Hai"], 2, { tts: "오늘은 월요일이에요." }),
  mc("l10", L("Ngày mai là thứ mấy?", "What day is it tomorrow?"), ["Chủ nhật", "Thứ Bảy", "Thứ Hai"], 0, { tts: "내일은 일요일이에요." }),
  mc("l11", L("Người nói thức dậy lúc mấy giờ?", "What time does the speaker get up?"), ["5:00", "6:00", "7:00"], 1, { tts: "저는 매일 여섯 시에 일어나요." }),
  mc("l12", L("Người nói đi học lúc mấy giờ?", "What time does the speaker go to school?"), ["7:00", "9:00", "8:00"], 2, { tts: "여덟 시에 학교에 가요." }),
  mc("l13", L("Người nói đi ngủ lúc mấy giờ?", "What time does the speaker go to bed?"), ["9:00", "10:00", "8:00"], 0, { tts: "저녁 아홉 시에 자요." }),
  mc("l14", L("Hôm qua người nói đã làm gì?", "What did the speaker do yesterday?"), ["Đi học", "Xem tivi", "Học bài"], 1, { tts: "어제는 텔레비전을 봤어요." }),
  mc("l15", L("Người nói gọi món gì?", "What does the speaker order?"), ["Cá và trà", "Bánh mì và nước", "Cơm và mì"], 2, { tts: "밥하고 라면 주세요." }),
  mc("l16", L("Người nói muốn uống gì?", "What does the speaker want to drink?"), ["Sữa", "Nước", "Không uống gì"], 0, { tts: "우유 하나 주세요." }),
  mc("l17", L("Món ăn thế nào?", "How is the food?"), ["Đắt", "Ngon", "Rẻ"], 1, { tts: "이 비빔밥이 정말 맛있어요." }),
  mc("l18", L("Nhà ga ở đâu?", "Where is the station?"), ["Bên trái", "Bên phải", "Đằng kia"], 2, { tts: "역은 저기예요." }),
  mc("l19", L("Thư viện ở đâu?", "Where is the library?"), ["Bên trái", "Bên phải", "Đằng kia"], 0, { tts: "도서관은 왼쪽에 있어요." }),
  mc("l20", L("Người nói chơi ở đâu?", "Where does the speaker play?"), ["Thư viện", "Công viên", "Nhà ga"], 1, { tts: "저는 공원에서 놀아요." }),
  mc("l21", L("Quyển vở giá bao nhiêu?", "How much is the notebook?"), ["500 won", "200 won", "1.000 won"], 2, { tts: "이 공책은 천 원이에요." }),
  mc("l22", L("Cái cặp thế nào?", "How is the bag?"), ["Đắt", "Rẻ", "Ngon"], 0, { tts: "이 가방은 비싸요." }),
  mc("l23", L("Người nói thích gì?", "What does the speaker like?"), ["Chó", "Mèo", "Bóng đá"], 1, { tts: "저는 고양이를 좋아해요." }),
  mc("l24", L("Cuối tuần người nói muốn làm gì?", "What does the speaker want to do this weekend?"), ["Xem phim", "Đi mua sắm", "Đi biển"], 2, { tts: "주말에 바다에 가고 싶어요." }),
];

const T_LAN = "안녕하세요. 저는 란이에요. 아홉 살이에요. 학생이에요. 우리 가족은 네 명이에요.";
const T_FAM = "제 아빠는 선생님이에요. 엄마도 선생님이에요. 동생은 여섯 살이에요.";
const T_DAY = "저는 아침 여섯 시에 일어나요. 여덟 시에 학교에 가요. 세 시에 집에 와요. 저녁 아홉 시에 자요.";
const T_PLAN = "오늘은 토요일이에요. 내일은 일요일이에요. 일요일에 친구하고 바다에 가요. 지하철로 가요.";
const T_SHOP = "공책은 백 원이에요. 연필은 이백 원이에요. 가방은 오천 원이에요.";
const T_FOOD = "저는 밥하고 김밥을 좋아해요. 라면은 싫어해요. 매일 물을 마셔요.";
const T_PLACE = "역은 저기예요. 역 오른쪽에 도서관이 있어요. 왼쪽에 공원이 있어요.";
const T_TIME = "지금은 오후 세 시 반이에요. 오늘은 월요일이에요. 오후 네 시에 친구를 만나요.";
const T_LIKE = "지은 씨는 개를 정말 좋아해요. 그런데 고양이는 싫어해요. 축구도 좋아해요.";
const T_WEEK = "주말에 영화를 보고 싶어요. 같이 갈까요? 오전 열 시에 역에서 만나요.";
const T_REST = "이 가게의 밥은 맛있어요. 김밥도 맛있어요. 그런데 주스는 비싸요.";
const T_SELF = "저는 김민수예요. 선생님이에요. 매일 학교에 가요. 일요일은 학교에 안 가요.";

const reading = [
  mc("r01", L("Lan mấy tuổi?", "How old is Lan?"), ["7", "9", "6"], 1, { text: T_LAN }),
  mc("r02", TFQ("Lan là giáo viên.", "Lan is a teacher."), TF, 1, { text: T_LAN }),
  mc("r03", L("Em mấy tuổi?", "How old is the younger sibling?"), ["5", "6", "7"], 1, { text: T_FAM }),
  mc("r04", TFQ("Mẹ là học sinh.", "The mother is a student."), TF, 1, { text: T_FAM }),
  mc("r05", L("Người này về nhà lúc mấy giờ?", "What time does this person come home?"), ["3:00", "5:00", "8:00"], 0, { text: T_DAY }),
  mc("r06", TFQ("Người này đi ngủ lúc 9 giờ.", "This person goes to bed at 9."), TF, 0, { text: T_DAY }),
  mc("r07", L("Họ đi biển bằng gì?", "How do they go to the sea?"), ["Tàu điện", "Xe buýt", "Đi bộ"], 0, { text: T_PLAN }),
  mc("r08", TFQ("Họ đi biển vào thứ Bảy.", "They go to the sea on Saturday."), TF, 1, { text: T_PLAN }),
  mc("r09", L("Món nào đắt nhất?", "Which item is the most expensive?"), ["Vở", "Bút chì", "Cặp"], 2, { text: T_SHOP }),
  mc("r10", TFQ("Bút chì giá 100 won.", "The pencil costs 100 won."), TF, 1, { text: T_SHOP }),
  mc("r11", L("Người này không thích gì?", "What does this person dislike?"), ["Cơm", "Mì", "Gimbap"], 1, { text: T_FOOD }),
  mc("r12", TFQ("Người này uống nước mỗi ngày.", "This person drinks water every day."), TF, 0, { text: T_FOOD }),
  mc("r13", L("Công viên ở đâu?", "Where is the park?"), ["Bên phải nhà ga", "Bên trái nhà ga", "Trước thư viện"], 1, { text: T_PLACE }),
  mc("r14", TFQ("Thư viện ở bên trái nhà ga.", "The library is to the left of the station."), TF, 1, { text: T_PLACE }),
  mc("r15", L("Họ gặp bạn lúc mấy giờ?", "What time do they meet the friend?"), ["3:30", "4:00", "5:00"], 1, { text: T_TIME }),
  mc("r16", TFQ("Hôm nay là thứ Hai.", "Today is Monday."), TF, 0, { text: T_TIME }),
  mc("r17", L("Ji-eun không thích gì?", "What does Ji-eun dislike?"), ["Chó", "Mèo", "Bóng đá"], 1, { text: T_LIKE }),
  mc("r18", TFQ("Ji-eun thích bóng đá.", "Ji-eun likes soccer."), TF, 0, { text: T_LIKE }),
  mc("r19", L("Họ gặp nhau lúc mấy giờ?", "What time do they meet?"), ["9:00 sáng", "10:00 sáng", "10:00 tối"], 1, { text: T_WEEK }),
  mc("r20", TFQ("Người viết muốn đi biển.", "The writer wants to go to the sea."), TF, 1, { text: T_WEEK }),
  mc("r21", L("Món nào đắt?", "Which one is expensive?"), ["Cơm", "Gimbap", "Nước ép"], 2, { text: T_REST }),
  mc("r22", TFQ("Gimbap ngon.", "The gimbap is delicious."), TF, 0, { text: T_REST }),
  mc("r23", L("Người này là ai?", "Who is this person?"), ["Học sinh", "Giáo viên", "Bố của học sinh"], 1, { text: T_SELF }),
  mc("r24", TFQ("Chủ nhật người này đi học.", "This person goes to school on Sunday."), TF, 1, { text: T_SELF }),
];

/* Đề viết/nói (chấm LLM). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số ký tự tối thiểu mong đợi (đếm bỏ dấu cách). */
const writing = [
  { id: "w1", min: 30, kw: ["저는", "이에요", "예요", "살", "이름", "좋아해요"], prompt: L("Viết 3–5 câu bằng tiếng Hàn giới thiệu bản thân: tên, tuổi, điều em thích.", "Write 3–5 sentences in Korean about yourself: your name, age and something you like.") },
  { id: "w2", min: 30, kw: ["가족", "아빠", "엄마", "친구", "이에요"], prompt: L("Viết 3–5 câu bằng tiếng Hàn về gia đình hoặc một người bạn của em.", "Write 3–5 sentences in Korean about your family or a friend.") },
  { id: "w3", min: 30, kw: ["매일", "일어나요", "가요", "자요", "에"], prompt: L("Viết 3–5 câu bằng tiếng Hàn về một ngày của em (giờ dậy, đi học, đi ngủ).", "Write 3–5 sentences in Korean about your day (waking up, school, bedtime).") },
];
const speaking = [
  { id: "s1", min: 15, kw: ["저는", "이에요", "예요", "살", "좋아해요"], prompt: L("Nói 3–4 câu bằng tiếng Hàn để tự giới thiệu: tên, tuổi, em thích gì.", "Say 3–4 sentences in Korean to introduce yourself: name, age and what you like.") },
  { id: "s2", min: 15, kw: ["주세요", "먹어요", "마셔요", "맛있어요", "좋아해요"], prompt: L("Nói bằng tiếng Hàn: gọi một món ăn và một đồ uống ở quán, hoặc nói món em thích.", "Say in Korean: order a dish and a drink at a restaurant, or say what food you like.") },
  { id: "s3", min: 15, kw: ["주말", "가고 싶어요", "갈까요", "좋아요"], prompt: L("Nói bằng tiếng Hàn về kế hoạch cuối tuần và rủ bạn đi cùng.", "Say in Korean about your weekend plan and invite a friend.") },
];

module.exports = { lang: "ko", level: "A1", minutes: 45, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening, reading }, writing, speaking };
