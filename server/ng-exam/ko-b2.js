"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Hàn B2 (≈ TOPIK II cấp 4). CHỜ NGƯỜI BẢN NGỮ DUYỆT. Đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   Hình dạng giống ko-b1.js: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2); viết/nói chấm bằng LLM theo thang B2.
   Văn bản tiếng Hàn khớp từ vựng và ngữ pháp 10 chương scripts/ngoaingu/course/src/ko/b2. Đáp án đọc/nghe dùng tiếng Việt cho dễ hiểu.
   Đúng/sai dùng O (đúng) và X (sai). Vị trí đáp án đúng trải đều (nghe: 8/8/8; đọc nhiều lựa chọn: 4/4/4; O/X: 6/6). */
const L = (vi, en) => ({ vi, en });
const mc = (id, q, choices, a, extra) => ({ id, q, choices, a, ...extra });
const TF = ["O", "X"];
const TFQ = (vi, en) => L("Đúng (O) hay sai (X): " + vi, "True (O) or false (X): " + en);

const listening = [
  mc("l01", L("Người phỏng vấn nói gì?", "What did the interviewer say?"), ["Sơ yếu lý lịch tốt", "Lương rất cao", "Điểm yếu nhiều"], 0, { tts: "면접관이 제 이력서가 좋다고 했어요." }),
  mc("l02", L("Khi nào công ty sẽ liên lạc?", "When will the company be in touch?"), ["Ngày mai", "Tuần sau", "Tháng sau"], 1, { tts: "회사에서 다음 주에 연락할 거라고 했어요." }),
  mc("l03", L("Thực tập có điểm tốt gì?", "What is good about the internship?"), ["Lương cao", "Có chứng chỉ", "Học được nhiều kinh nghiệm"], 2, { tts: "인턴 기간에는 연봉이 없지만 경험을 많이 쌓을 수 있어요." }),
  mc("l04", L("Người phụ trách hỏi gì?", "What did the person in charge ask?"), ["Đã xem email chưa", "Khi nào gọi điện", "Có đỗ không"], 0, { tts: "담당자가 이메일을 확인했냐고 물었어요." }),
  mc("l05", L("Trưởng phòng bảo làm gì?", "What did the manager tell the speaker to do?"), ["Gửi email", "Gọi điện cho đối tác", "Dự họp"], 1, { tts: "부장님이 내일 거래처에 전화하라고 하셨어요." }),
  mc("l06", L("Ji-eun đề nghị điều gì?", "What did Ji-eun suggest?"), ["Đi ăn trưa", "Gửi tệp đính kèm", "Gọi điện vào giờ nghỉ trưa"], 2, { tts: "지은 씨가 점심시간에 통화하자고 했어요." }),
  mc("l07", L("Già hoá dân số là vấn đề ở đâu?", "Where is population ageing a problem?"), ["Ở nhiều nước", "Chỉ ở Hàn Quốc", "Chỉ ở thành phố"], 0, { tts: "고령화는 한국뿐만 아니라 다른 나라에서도 문제예요." }),
  mc("l08", L("Dân số sẽ thế nào?", "What will happen to the population?"), ["Tăng", "Giảm", "Không đổi"], 1, { tts: "저출산이 계속되는 한 인구는 줄어들 거예요." }),
  mc("l09", L("Trung tâm phúc lợi còn làm gì?", "What else does the welfare center do?"), ["Bán thuốc", "Cho vay tiền", "Dạy tập thể dục"], 2, { tts: "복지센터는 노인을 돌볼 뿐만 아니라 운동도 가르쳐 줘요." }),
  mc("l10", L("Vì sao trường đóng cửa?", "Why did the school close?"), ["Vì có lũ", "Vì nắng nóng", "Vì nghỉ lễ"], 0, { tts: "홍수가 나는 바람에 학교가 문을 닫았어요." }),
  mc("l11", L("Chính phủ yêu cầu doanh nghiệp làm gì?", "What did the government ask companies to do?"), ["Tăng giá", "Giảm khí nhà kính", "Xây thêm nhà máy"], 1, { tts: "정부는 기업이 온실가스를 줄이도록 했어요." }),
  mc("l12", L("Người nói đã làm gì?", "What did the speaker do?"), ["Đi biển", "Mở cửa sổ", "Bật điều hoà cả ngày"], 2, { tts: "폭염이 계속되는 바람에 에어컨을 하루 종일 켰어요." }),
  mc("l13", L("Nhược điểm của mạng xã hội là gì?", "What is the downside of social media?"), ["Tốn nhiều thời gian", "Rất đắt", "Không có bạn"], 0, { tts: "SNS는 편리한 반면에 시간을 많이 써요." }),
  mc("l14", L("Tin giả thế nào?", "What are fake news like?"), ["Lan chậm", "Lan nhanh nhưng khó sửa", "Ít người tin"], 1, { tts: "가짜 뉴스는 빨리 퍼지는 반면에 고치기는 어려워요." }),
  mc("l15", L("Ứng dụng có vấn đề gì?", "What is wrong with the app?"), ["Phải trả tiền", "Chạy chậm", "Quá nhiều quảng cáo"], 2, { tts: "이 앱은 무료이기는 하지만 광고가 너무 많아요." }),
  mc("l16", L("Ký túc xá thế nào?", "What was the dormitory like?"), ["Nhỏ hơn mình nghĩ", "Lớn hơn mình nghĩ", "Rất sạch"], 0, { tts: "기숙사 방이 생각보다 작더라고요." }),
  mc("l17", L("Người nói nhớ điều gì?", "What does the speaker miss?"), ["Trường cũ", "Ngôi nhà từng sống", "Bạn cũ"], 1, { tts: "어릴 때 살던 집이 가끔 그리워요." }),
  mc("l18", L("Vì sao bớt lo học phí?", "Why is the speaker less worried about tuition?"), ["Làm thêm", "Gia đình giúp", "Nhận học bổng"], 2, { tts: "장학금을 받은 덕분에 학비 걱정이 줄었어요." }),
  mc("l19", L("Điều gì đã thay đổi?", "What has changed?"), ["Biết ý, tinh ý hơn", "Nói nhanh hơn", "Ngại giao tiếp hơn"], 0, { tts: "한국 사람들과 이야기하다 보니 눈치가 생겼어요." }),
  mc("l20", L("Càng hiểu văn hoá thì sao?", "What happens the more you know the culture?"), ["Càng bất đồng", "Càng hiểu nhau", "Càng xa cách"], 1, { tts: "문화를 알수록 서로를 더 이해하게 돼요." }),
  mc("l21", L("Khác biệt càng lớn thì sao?", "What happens when the difference is bigger?"), ["Bạn bè nhiều hơn", "Ít việc hơn", "Hiểu lầm nhiều hơn"], 2, { tts: "문화 차이가 클수록 오해도 많아져요." }),
  mc("l22", L("Người nói đã lỡ làm gì?", "What did the speaker do by mistake?"), ["Xoá mất dữ liệu", "Nộp muộn bài", "Quên sao lưu"], 0, { tts: "실험 자료를 지워 버렸어요." }),
  mc("l23", L("Họ định làm gì?", "What do they plan to do?"), ["Mua rô-bốt", "Kiểm tra rô-bốt đã đến chưa", "Sửa rô-bốt"], 1, { tts: "지금쯤 로봇이 도착했을 텐데 확인해 볼까요?" }),
  mc("l24", L("Người nói đang làm gì?", "What is the speaker doing?"), ["Bắt đầu thuyết trình", "Hỏi giáo viên", "Kết thúc thuyết trình"], 2, { tts: "이상으로 발표를 마치겠습니다. 감사합니다." }),
];

const T_JOB = "저는 지은입니다. 어제 서점 인턴 면접을 봤습니다. 면접관이 제 장점은 성실한 것이라고 했습니다. 하지만 경험이 적다고 해서 조금 걱정이 됩니다. 결과는 다음 주에 연락한다고 합니다.";
const T_MAIL = "거래처 담당자가 전화로 이메일을 확인했냐고 물었어요. 저는 아직 못 봤다고 했고 오늘 오후에 답장하겠다고 했어요. 담당자는 내일 세 시에 다시 통화하자고 했어요. 첨부 파일도 꼭 확인해 달라고 했어요.";
const T_AGE = "한국은 고령화가 빠르게 진행되고 있다. 평균 수명이 길어질 뿐만 아니라 아이도 줄고 있기 때문이다. 연금이 충분하지 않은 한 노인들은 노후에도 일해야 한다. 그래서 정부는 복지를 늘려야 한다고 한다.";
const T_ENV = "올여름에는 폭염이 계속되는 바람에 에어컨을 많이 썼다. 그래서 전기 요금이 많이 나왔다. 정부는 사람들이 에너지를 아끼도록 새 정책을 발표했다. 나는 앞으로 대중교통을 더 많이 이용하려고 한다.";
const T_SNS = "SNS는 친구와 쉽게 소식을 나눌 수 있는 반면에 시간을 너무 많이 쓰게 된다. 나는 댓글을 보기는 하지만 악플을 보면 기분이 나빠진다. 그래서 요즘에는 개인 정보가 들어간 게시물을 올리지 않는다.";
const T_ABR = "저는 작년에 교환 학생으로 한국에 갔어요. 기숙사 방이 생각보다 작더라고요. 처음에는 외롭고 향수병도 생겼지만 장학금을 받은 덕분에 학비 걱정이 줄었어요. 지금은 한국 생활에 많이 적응했어요.";
const T_CUL = "한국에 와서 문화 차이 때문에 오해한 적이 많다. 하지만 한국 친구들과 이야기하다 보니 눈치가 생겼다. 문화를 알수록 서로를 이해하게 된다. 나는 편견 없이 존중하는 태도가 중요하다고 생각한다.";
const T_ESS = "나는 학교에서 휴대폰 사용을 제한하는 것에 찬성한다. 수업 시간에 휴대폰을 보면 집중하기 어렵기 때문이다. 예를 들어 게임을 하는 학생은 선생님의 설명을 듣지 않는다. 그러므로 휴대폰은 수업 후에만 사용해야 한다.";
const T_SCI = "어제 과학 실험을 하다가 실수로 자료를 지워 버렸다. 다행히 친구가 데이터를 가지고 있을 텐데 오늘 연락해 보려고 한다. 로봇도 배터리가 다 닳아 버려서 충전해야 한다.";
const T_PRE = "안녕하십니까? 저는 지우입니다. 지금부터 발표를 시작하겠습니다. 오늘의 주제는 전기차입니다. 먼저 그래프를 설명하겠습니다. 이 그래프를 보십시오. 지난 오 년 동안 전기차 판매가 늘었습니다.";
const T_NEWS = "친구한테 들었는데 지은 씨가 면접에서 합격했다고 해요. 회사에서는 지은 씨한테 다음 주 월요일부터 출근하라고 했대요. 란 씨는 같이 축하하자고 했어요.";
const T_DIA = "지난 방학에 시골에 갔다. 어릴 때 살던 마을은 많이 변했다. 하지만 내가 다니던 학교는 그대로였다. 그곳에서 친구들과 놀던 때가 그리워서 오래 서 있었다.";

const reading = [
  mc("r01", L("Người phỏng vấn nói Ji-eun còn thiếu điều gì?", "What does the interviewer say Ji-eun lacks?"), ["Kinh nghiệm", "Chứng chỉ", "Sự chăm chỉ"], 0, { text: T_JOB }),
  mc("r02", TFQ("Công ty nói tuần sau sẽ liên lạc.", "The company says it will contact her next week."), TF, 0, { text: T_JOB }),
  mc("r03", L("Người phụ trách đề nghị làm gì vào ngày mai?", "What did the person in charge suggest for tomorrow?"), ["Gửi tệp đính kèm", "Gọi điện lại lúc ba giờ", "Đến công ty"], 1, { text: T_MAIL }),
  mc("r04", TFQ("Người viết đã xem email rồi.", "The writer has already read the email."), TF, 1, { text: T_MAIL }),
  mc("r05", L("Nếu lương hưu không đủ, người già phải làm gì?", "What must old people do if the pension is not enough?"), ["Ra nước ngoài sống", "Sống cùng con cái", "Tiếp tục đi làm"], 2, { text: T_AGE }),
  mc("r06", TFQ("Số trẻ em đang tăng.", "The number of children is increasing."), TF, 1, { text: T_AGE }),
  mc("r07", L("Vì sao tiền điện cao?", "Why was the electricity bill high?"), ["Dùng điều hoà nhiều vì nắng nóng", "Giá điện tăng", "Nhà máy bị hỏng"], 0, { text: T_ENV }),
  mc("r08", TFQ("Chính phủ công bố chính sách mới để tiết kiệm năng lượng.", "The government announced a new policy to save energy."), TF, 0, { text: T_ENV }),
  mc("r09", L("Người viết không đăng loại bài nào?", "What kind of post does the writer not upload?"), ["Ảnh du lịch", "Bài có thông tin cá nhân", "Video ca nhạc"], 1, { text: T_SNS }),
  mc("r10", TFQ("Người viết thấy khó chịu khi đọc bình luận ác ý.", "The writer feels bad reading hateful comments."), TF, 0, { text: T_SNS }),
  mc("r11", L("Điều gì làm giảm lo lắng về học phí?", "What reduced the worry about tuition?"), ["Làm thêm", "Bố mẹ gửi tiền", "Học bổng"], 2, { text: T_ABR }),
  mc("r12", TFQ("Phòng ký túc xá lớn hơn dự đoán.", "The dormitory room was bigger than expected."), TF, 1, { text: T_ABR }),
  mc("r13", L("Nhờ đâu người viết biết ý hơn?", "How did the writer become more tactful?"), ["Nói chuyện với bạn Hàn", "Đọc sách", "Xem phim"], 0, { text: T_CUL }),
  mc("r14", TFQ("Người viết cho rằng văn hoá nước nào cũng giống nhau.", "The writer thinks all cultures are the same."), TF, 1, { text: T_CUL }),
  mc("r15", L("Người viết đưa ví dụ nào?", "What example does the writer give?"), ["Học sinh quên sách", "Học sinh chơi game không nghe giảng", "Học sinh đi học muộn"], 1, { text: T_ESS }),
  mc("r16", TFQ("Người viết tán thành việc hạn chế điện thoại ở trường.", "The writer supports limiting phones at school."), TF, 0, { text: T_ESS }),
  mc("r17", L("Người viết cần làm gì với rô-bốt?", "What must the writer do with the robot?"), ["Sửa", "Bán", "Sạc pin"], 2, { text: T_SCI }),
  mc("r18", TFQ("Người viết sẽ liên lạc với bạn để lấy dữ liệu.", "The writer will contact a friend to get the data."), TF, 0, { text: T_SCI }),
  mc("r19", L("Chủ đề thuyết trình của Ji-u là gì?", "What is Ji-u's topic?"), ["Xe điện", "Trí tuệ nhân tạo", "Môi trường"], 0, { text: T_PRE }),
  mc("r20", TFQ("Doanh số xe điện đã giảm trong năm năm qua.", "Electric car sales fell over the last five years."), TF, 1, { text: T_PRE }),
  mc("r21", L("Công ty bảo Ji-eun làm gì?", "What did the company tell Ji-eun to do?"), ["Nộp thêm hồ sơ", "Đi làm từ thứ hai tuần sau", "Chờ liên lạc"], 1, { text: T_NEWS }),
  mc("r22", TFQ("Lan đề nghị đừng ăn mừng.", "Lan suggested not celebrating."), TF, 1, { text: T_NEWS }),
  mc("r23", L("Người viết thấy gì khi trở về?", "What did the writer see on returning?"), ["Ngôi trường đã bị phá", "Mọi người rất đông", "Ngôi trường vẫn như cũ"], 2, { text: T_DIA }),
  mc("r24", TFQ("Người viết nhớ thời chơi với bạn.", "The writer misses playing with friends."), TF, 0, { text: T_DIA }),
];

/* Đề viết/nói (chấm LLM). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số ký tự tối thiểu mong đợi (đếm bỏ dấu cách). */
const writing = [
  { id: "w1", min: 100, kw: ["다고", "냐고", "라고", "자고", "면접", "이메일", "연락", "담당자"], prompt: L("Viết 6–8 câu bằng tiếng Hàn: kể lại một buổi phỏng vấn hoặc một cuộc gọi công việc, thuật lại lời người khác bằng ~다고 하다, ~냐고 하다, ~(으)라고 하다 hoặc ~자고 하다.", "Write 6–8 sentences in Korean: retell a job interview or a work phone call, reporting what others said with ~다고 하다, ~냐고 하다, ~(으)라고 하다 or ~자고 하다.") },
  { id: "w2", min: 100, kw: ["한다", "는다", "이다", "뿐만 아니라", "반면에", "바람에", "는 한", "도록", "기는 하지만"], prompt: L("Viết bài luận 6–8 câu bằng thể 한다체 (kết thúc ~다, tự xưng 나) về già hoá dân số, môi trường hoặc mạng xã hội: dùng ít nhất hai mẫu trong ~(으)ㄹ 뿐만 아니라, ~는 한, ~는 바람에, ~도록 하다, ~(으)ㄴ/는 반면에, ~기는 하지만.", "Write a 6–8 sentence essay in 한다체 (ending in ~다, using 나) about population ageing, the environment or social media: use at least two of ~(으)ㄹ 뿐만 아니라, ~는 한, ~는 바람에, ~도록 하다, ~(으)ㄴ/는 반면에, ~기는 하지만.") },
  { id: "w3", min: 100, kw: ["더라고요", "던", "다 보니", "수록", "적응", "문화", "유학", "텐데", "버렸"], prompt: L("Viết 6–8 câu bằng tiếng Hàn về trải nghiệm ở một nơi mới (du học hoặc khác biệt văn hoá): kể điều em tự thấy (~더라고요), kỷ niệm (~던), kết quả sau một thời gian (~다 보니) và cảm nhận (~(으)ㄹ수록).", "Write 6–8 sentences in Korean about an experience in a new place (studying abroad or cultural differences): what you saw (~더라고요), a memory (~던), a result over time (~다 보니) and a feeling (~(으)ㄹ수록).") },
];
const speaking = [
  { id: "s1", min: 40, kw: ["다고", "냐고", "라고", "자고", "면접", "이력서", "연락", "이메일"], prompt: L("Nói 5–6 câu bằng tiếng Hàn: kể lại điều người phỏng vấn hoặc đối tác đã nói với em (~다고 했어요, ~냐고 물었어요, ~(으)라고/~자고 했어요).", "Say 5–6 sentences in Korean: tell what an interviewer or a business partner said to you (~다고 했어요, ~냐고 물었어요, ~(으)라고/~자고 했어요).") },
  { id: "s2", min: 40, kw: ["텐데", "버렸", "반면에", "바람에", "뿐만 아니라", "찬성", "반대", "근거", "예를 들어"], prompt: L("Nói 5–6 câu bằng tiếng Hàn: nêu quan điểm (찬성/반대) về một vấn đề xã hội, đưa căn cứ và ví dụ, dùng ~(으)ㄹ 텐데, ~는 반면에 hoặc ~아/어 버리다.", "Say 5–6 sentences in Korean: give your position (찬성/반대) on a social issue with a reason and an example, using ~(으)ㄹ 텐데, ~는 반면에 or ~아/어 버리다.") },
  { id: "s3", min: 40, kw: ["겠습니다", "입니다", "합니다", "했습니다", "주제", "감사합니다", "그래프", "십시오"], prompt: L("Nói 5–6 câu bằng 합쇼체: chào khán giả, giới thiệu chủ đề, nói việc em sắp làm (~겠습니다), nêu một số liệu hoặc biểu đồ, kết thúc và cảm ơn.", "Say 5–6 sentences in 합쇼체: greet the audience, introduce the topic, say what you will do (~겠습니다), mention a figure or graph, close and thank.") },
];

module.exports = { lang: "ko", level: "B2", minutes: 55, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening, reading }, writing, speaking };
