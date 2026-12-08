"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Hàn A2 (≈ TOPIK I cấp 2). CHỜ NGƯỜI BẢN NGỮ DUYỆT. Đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   Hình dạng giống ko-a1.js: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2); viết/nói chấm bằng LLM theo thang A2.
   Văn bản tiếng Hàn dùng Hangul có dấu cách, khớp từ vựng và ngữ pháp 10 chương scripts/ngoaingu/course/src/ko/a2. Đáp án đọc/nghe dùng tiếng Việt cho dễ hiểu.
   Đúng/sai dùng O (đúng) và X (sai). Vị trí đáp án đúng trải đều (nghe: 8/8/8; đọc nhiều lựa chọn: 4/4/4; O/X: 6/6). */
const L = (vi, en) => ({ vi, en });
const mc = (id, q, choices, a, extra) => ({ id, q, choices, a, ...extra });
const TF = ["O", "X"];
const TFQ = (vi, en) => L("Đúng (O) hay sai (X): " + vi, "True (O) or false (X): " + en);

const listening = [
  mc("l01", L("Ai đang đọc sách?", "Who is reading a book?"), ["Min-su", "Ji-eun", "Lan"], 0, { tts: "민수 씨는 책을 읽고 있어요. 지은 씨는 숙제를 하고 있어요." }),
  mc("l02", L("Lan đang làm gì?", "What is Lan doing?"), ["Đọc sách", "Làm bài tập", "Hỏi cô giáo"], 1, { tts: "란 씨는 교실에서 숙제를 하고 있어요." }),
  mc("l03", L("Ngày mai có gì?", "What is there tomorrow?"), ["Đi dã ngoại", "Giờ ra chơi", "Bài kiểm tra"], 2, { tts: "내일 시험이 있어요. 오늘은 공부해야 해요." }),
  mc("l04", L("Hôm nay thời tiết thế nào?", "What is the weather like today?"), ["Mưa nhưng ấm", "Nắng và nóng", "Tuyết và lạnh"], 0, { tts: "오늘은 비가 오지만 따뜻해요." }),
  mc("l05", L("Vì sao người nói thích mùa thu?", "Why does the speaker like autumn?"), ["Trời ấm", "Gió mát", "Có tuyết"], 1, { tts: "저는 가을을 좋아해요. 바람이 시원해요." }),
  mc("l06", L("Khi tuyết rơi, họ làm gì?", "What do they do when it snows?"), ["Đi biển", "Ở nhà ngủ", "Làm người tuyết cùng bạn"], 2, { tts: "눈이 오면 친구하고 눈사람을 만들어요." }),
  mc("l07", L("Vì sao đi bệnh viện?", "Why did the speaker go to the hospital?"), ["Đau đầu", "Đau bụng", "Bị ho"], 0, { tts: "머리가 아파서 병원에 갔어요." }),
  mc("l08", L("Người nói phải làm gì?", "What must the speaker do?"), ["Đi tiêm", "Uống thuốc", "Đi học"], 1, { tts: "기침이 나요. 약을 먹어야 해요." }),
  mc("l09", L("Hôm nay người nói làm gì?", "What does the speaker do today?"), ["Đi bệnh viện", "Đi thư viện", "Nghỉ ở nhà"], 2, { tts: "감기에 걸려서 오늘은 학교에 안 가요. 집에서 쉬어요." }),
  mc("l10", L("Người nói đi học bằng gì?", "How does the speaker go to school?"), ["Xe buýt", "Taxi", "Xe đạp"], 0, { tts: "저는 버스로 학교에 가요. 학교 앞에서 내려요." }),
  mc("l11", L("Đi taxi thì thế nào?", "What about going by taxi?"), ["Không đi được", "Đi được nhưng đắt", "Đi được và rẻ"], 1, { tts: "택시를 탈 수 있어요. 그런데 비싸요." }),
  mc("l12", L("Lúc này người nói có thể làm gì?", "What can the speaker do now?"), ["Qua đường được", "Phải xuống xe", "Chưa được qua đường"], 2, { tts: "신호등이 빨간색이에요. 길을 건널 수 없어요." }),
  mc("l13", L("Người nói đã làm gì?", "What has the speaker done?"), ["Đã từng đi Jeju", "Chưa từng đi Jeju", "Muốn đi Jeju"], 0, { tts: "저는 제주도에 가 봤어요. 비행기를 탔어요." }),
  mc("l14", L("Người nói đã làm gì ở đó?", "What did the speaker do there?"), ["Nấu ăn", "Mặc hanbok và chụp ảnh", "Mua quà"], 1, { tts: "한복을 입어 봤어요. 사진도 찍었어요." }),
  mc("l15", L("Người nói đã đi bảo tàng chưa?", "Has the speaker been to the museum?"), ["Đã đi rồi", "Mai sẽ đi", "Chưa từng đi"], 2, { tts: "아직 박물관에 안 가 봤어요." }),
  mc("l16", L("Ngày Tết người ta ăn món gì?", "What do people eat at Seollal?"), ["Canh bánh gạo", "Bánh songpyeon", "Mì"], 0, { tts: "설날에는 떡국을 먹어요. 추석에는 송편을 먹어요." }),
  mc("l17", L("Người nói nhận được gì?", "What did the speaker receive?"), ["Một món quà", "Tiền lì xì", "Một tấm thiệp"], 1, { tts: "할머니께 세배를 했어요. 세뱃돈을 받았어요." }),
  mc("l18", L("Dịp Chuseok người ta ngắm gì?", "What do people look at on Chuseok?"), ["Pháo hoa", "Các vì sao", "Trăng tròn"], 2, { tts: "추석에는 보름달을 봐요." }),
  mc("l19", L("Người nói nhờ làm gì?", "What does the speaker ask for?"), ["Mở cửa", "Đóng cửa", "Rửa bát"], 0, { tts: "문을 열어 주세요." }),
  mc("l20", L("Người nói đang làm gì?", "What is the speaker doing?"), ["Nhờ người khác rửa bát", "Đề nghị giúp rửa bát", "Nói mình đã rửa bát"], 1, { tts: "제가 설거지를 도와줄까요?" }),
  mc("l21", L("Ở thư viện phải làm gì?", "What must you do in the library?"), ["Được chạy nhảy", "Được ăn đồ ăn", "Phải giữ yên lặng"], 2, { tts: "도서관에서는 떠들면 안 돼요. 조용히 하세요." }),
  mc("l22", L("Ở đây có được chụp ảnh không?", "May you take photos here?"), ["Được chụp ảnh", "Không được chụp", "Chụp thì phải trả tiền"], 0, { tts: "여기에서 사진을 찍어도 돼요." }),
  mc("l23", L("Min-su thế nào so với người nói?", "How is Min-su compared with the speaker?"), ["Thấp hơn", "Cao hơn", "Cao bằng nhau"], 1, { tts: "민수 씨는 저보다 키가 더 커요. 안경을 써요." }),
  mc("l24", L("Trước khi đi biển, người nói làm gì?", "What will the speaker do before going to the sea?"), ["Học bài", "Dọn phòng", "Mua đồ bơi"], 2, { tts: "방학에 바다에 갈 거예요. 가기 전에 수영복을 살 거예요." }),
];

const T_SCH = "저는 란이에요. 지금 교실에서 숙제를 하고 있어요. 민수 씨는 책을 읽고 있어요. 지은 씨는 선생님한테 질문하고 있어요.";
const T_WEA = "오늘은 비가 오지만 따뜻해요. 비가 오면 집에서 책을 읽어요. 날씨가 좋으면 공원에 가요.";
const T_SEA = "저는 겨울을 좋아해요. 춥지만 눈이 와요. 여름은 더워서 수영을 해요. 봄은 따뜻해요.";
const T_DOC = "어제 머리가 아파서 병원에 갔어요. 감기였어요. 약을 먹어야 해요. 집에서 푹 쉬어야 해요.";
const T_PHA = "약국에서 약을 샀어요. 하루에 세 번 먹어야 해요. 주사는 무서워요. 약을 먹으면 나아요.";
const T_BUS = "저는 버스로 학교에 가요. 정류장은 집 앞에 있어요. 학교 앞에서 내려요. 택시도 탈 수 있지만 비싸요.";
const T_WAY = "도서관에 가요. 똑바로 가세요. 신호등에서 길을 건너세요. 도서관은 오른쪽에 있어요.";
const T_TRIP = "작년에 제주도에 가 봤어요. 비행기를 탔어요. 한복을 입어 봤어요. 기념품도 샀어요. 아직 부산에는 안 가 봤어요.";
const T_HOL = "설날에는 한복을 입고 세배를 해요. 세뱃돈을 받아요. 떡국을 먹어요. 추석에는 송편을 만들어요.";
const T_HOME = "주말에는 엄마를 도와줘요. 저는 설거지를 하고 쓰레기를 버려요. 동생은 방을 청소해요. 엄마가 말해요. 고마워요!";
const T_RULE = "도서관에서는 조용히 해야 해요. 뛰면 안 돼요. 휴대폰은 써도 돼요. 그런데 음식을 먹으면 안 돼요.";
const T_PLAN = "방학에 저는 할머니 집에 갈 거예요. 가기 전에 선물을 살 거예요. 할머니는 키가 작지만 정말 친절해요. 제 꿈은 요리사예요.";

const reading = [
  mc("r01", L("Ji-eun đang làm gì?", "What is Ji-eun doing?"), ["Đọc sách", "Làm bài tập", "Hỏi cô giáo"], 2, { text: T_SCH }),
  mc("r02", TFQ("Min-su đang làm bài tập.", "Min-su is doing homework."), TF, 1, { text: T_SCH }),
  mc("r03", L("Nếu thời tiết đẹp thì người viết làm gì?", "What does the writer do if the weather is nice?"), ["Đọc sách ở nhà", "Đi công viên", "Đi ngủ"], 1, { text: T_WEA }),
  mc("r04", TFQ("Hôm nay trời mưa.", "It is raining today."), TF, 0, { text: T_WEA }),
  mc("r05", L("Người viết thích mùa nào?", "Which season does the writer like?"), ["Mùa đông", "Mùa hè", "Mùa xuân"], 0, { text: T_SEA }),
  mc("r06", TFQ("Mùa hè trời lạnh.", "It is cold in summer."), TF, 1, { text: T_SEA }),
  mc("r07", L("Vì sao người viết đến bệnh viện?", "Why did the writer go to the hospital?"), ["Đau bụng", "Bị ho", "Đau đầu"], 2, { text: T_DOC }),
  mc("r08", TFQ("Người viết phải nghỉ ngơi ở nhà.", "The writer must rest at home."), TF, 0, { text: T_DOC }),
  mc("r09", L("Một ngày phải uống thuốc mấy lần?", "How many times a day must the writer take the medicine?"), ["Hai lần", "Ba lần", "Một lần"], 1, { text: T_PHA }),
  mc("r10", TFQ("Người viết sợ tiêm.", "The writer is afraid of injections."), TF, 0, { text: T_PHA }),
  mc("r11", L("Người viết xuống xe ở đâu?", "Where does the writer get off?"), ["Trước trường", "Trước nhà", "Ở thư viện"], 0, { text: T_BUS }),
  mc("r12", TFQ("Đi taxi thì rẻ.", "Going by taxi is cheap."), TF, 1, { text: T_BUS }),
  mc("r13", L("Qua đường ở đâu?", "Where do you cross the street?"), ["Chỗ đèn giao thông", "Trước nhà ga", "Trong thư viện"], 0, { text: T_WAY }),
  mc("r14", TFQ("Thư viện ở bên phải.", "The library is on the right."), TF, 0, { text: T_WAY }),
  mc("r15", L("Người viết chưa từng đi đâu?", "Where has the writer not been?"), ["Jeju", "Busan", "Bảo tàng"], 1, { text: T_TRIP }),
  mc("r16", TFQ("Người viết đã mặc thử hanbok.", "The writer tried on hanbok."), TF, 0, { text: T_TRIP }),
  mc("r17", L("Dịp Chuseok người viết làm gì?", "What does the writer do on Chuseok?"), ["Làm bánh songpyeon", "Ăn canh bánh gạo", "Lạy chúc Tết"], 0, { text: T_HOL }),
  mc("r18", TFQ("Ngày Tết người viết mặc quần áo thường ngày.", "At Seollal the writer wears everyday clothes."), TF, 1, { text: T_HOL }),
  mc("r19", L("Ai dọn phòng?", "Who cleans the room?"), ["Mẹ", "Người viết", "Em"], 2, { text: T_HOME }),
  mc("r20", TFQ("Người viết đổ rác.", "The writer takes out the rubbish."), TF, 0, { text: T_HOME }),
  mc("r21", L("Ở thư viện được làm gì?", "What is allowed in the library?"), ["Chạy nhảy", "Ăn đồ ăn", "Dùng điện thoại"], 2, { text: T_RULE }),
  mc("r22", TFQ("Ở thư viện được ăn đồ ăn.", "You may eat in the library."), TF, 1, { text: T_RULE }),
  mc("r23", L("Trước khi đi, người viết sẽ làm gì?", "What will the writer do before going?"), ["Học bài", "Mua quà", "Dọn phòng"], 1, { text: T_PLAN }),
  mc("r24", TFQ("Bà của người viết rất cao.", "The writer's grandmother is very tall."), TF, 1, { text: T_PLAN }),
];

/* Đề viết/nói (chấm LLM). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số ký tự tối thiểu mong đợi (đếm bỏ dấu cách). */
const writing = [
  { id: "w1", min: 45, kw: ["고 있어요", "지만", "면", "아서", "어서", "어야 해요", "숙제"], prompt: L("Viết 4–6 câu bằng tiếng Hàn về một ngày ở trường: em đang làm gì, thời tiết hôm nay (dùng ~지만 hoặc ~(으)면).", "Write 4–6 sentences in Korean about a day at school: what you are doing and today's weather (use ~지만 or ~(으)면).") },
  { id: "w2", min: 45, kw: ["가 봤어요", "수 있어요", "으로", "버스", "여행", "사진", "아/어 보세요"], prompt: L("Viết 4–6 câu bằng tiếng Hàn về một chuyến đi em đã từng đi: đi bằng gì, đã làm gì, em có thể làm gì ở đó.", "Write 4–6 sentences in Korean about a trip you have taken: how you went, what you did and what you can do there.") },
  { id: "w3", min: 45, kw: ["거예요", "전에", "후에", "꿈", "도와", "주세요", "돼요", "안 돼요"], prompt: L("Viết 4–6 câu bằng tiếng Hàn về kế hoạch của em (kỳ nghỉ hoặc ước mơ): em sẽ làm gì, làm gì trước và sau đó.", "Write 4–6 sentences in Korean about your plans (the holidays or a dream): what you will do, and what you do before and after.") },
];
const speaking = [
  { id: "s1", min: 20, kw: ["고 있어요", "지만", "면", "아파서", "어야 해요", "약"], prompt: L("Nói 3–4 câu bằng tiếng Hàn: em bị ốm, đau ở đâu, vì sao phải nghỉ học và phải làm gì.", "Say 3–4 sentences in Korean: you are sick, where it hurts, why you must stay home and what you must do.") },
  { id: "s2", min: 20, kw: ["주세요", "줄까요", "도와", "돼요", "안 돼요", "조용히"], prompt: L("Nói bằng tiếng Hàn: nhờ mẹ hoặc bạn làm giúp một việc, đề nghị giúp một việc khác và hỏi xin phép làm một việc.", "Say in Korean: ask your mum or a friend to help, offer to help with something else and ask permission to do something.") },
  { id: "s3", min: 20, kw: ["거예요", "보다 더", "제일", "친절", "키", "가 봤어요"], prompt: L("Nói bằng tiếng Hàn: tả một người bạn (ngoại hình, tính cách, so sánh với em) và nói em sẽ làm gì với bạn ấy dịp nghỉ.", "Say in Korean: describe a friend (looks, personality, a comparison with yourself) and what you will do with them during the holidays.") },
];

module.exports = { lang: "ko", level: "A2", minutes: 45, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening, reading }, writing, speaking };
