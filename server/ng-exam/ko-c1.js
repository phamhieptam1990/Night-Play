"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Hàn C1 (≈ TOPIK II cấp 5). CHỜ NGƯỜI BẢN NGỮ DUYỆT. Đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   Hình dạng giống ko-b2.js: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2); viết/nói chấm bằng LLM theo thang C1.
   Văn bản tiếng Hàn khớp từ vựng và ngữ pháp 10 chương scripts/ngoaingu/course/src/ko/c1 (công việc, tin tức, luận văn, thuyết phục, sắc thái, môi trường, văn hoá, truyền thông, công văn, tóm tắt).
   Đúng/sai dùng O (đúng) và X (sai). Vị trí đáp án đúng trải đều (nghe: 8/8/8; đọc nhiều lựa chọn: 4/4/4; O/X: 6/6). */
const L = (vi, en) => ({ vi, en });
const mc = (id, q, choices, a, extra) => ({ id, q, choices, a, ...extra });
const TF = ["O", "X"];
const TFQ = (vi, en) => L("Đúng (O) hay sai (X): " + vi, "True (O) or false (X): " + en);

const listening = [
  mc("l01", L("Cuộc họp bàn về điều gì?", "What is the meeting about?"), ["Báo cáo tiến độ dự án", "Kế hoạch nghỉ phép", "Tuyển nhân viên mới"], 0, { tts: "오늘 회의에서는 프로젝트의 진행 상황을 보고드리겠습니다." }),
  mc("l02", L("Trưởng phòng yêu cầu gì?", "What does the manager request?"), ["Nộp báo cáo muộn", "Nộp báo cáo trước thứ sáu", "Huỷ cuộc họp"], 1, { tts: "부장님께서는 보고서를 금요일까지 제출하라고 지시하셨습니다." }),
  mc("l03", L("Công ty đã quyết định gì?", "What did the company decide?"), ["Tăng lương", "Cắt giảm nhân sự", "Giảm giờ làm việc"], 2, { tts: "회사는 근무 시간을 단축하기로 결정했다고 발표했습니다." }),
  mc("l04", L("Phát thanh viên nói gì?", "What does the announcer say?"), ["Chính phủ công bố chính sách mới", "Có động đất", "Giá nhà giảm"], 0, { tts: "정부는 오늘 새로운 주택 정책을 발표했다고 밝혔습니다." }),
  mc("l05", L("Thông tin lấy từ đâu?", "Where does the information come from?"), ["Tin đồn", "Cơ quan thống kê", "Mạng xã hội"], 1, { tts: "통계청에 따르면 실업률이 지난달보다 낮아졌습니다." }),
  mc("l06", L("Người dẫn chương trình bình luận gì?", "What does the host comment?"), ["Kinh tế suy thoái", "Giá cả giảm", "Kinh tế hồi phục dần"], 2, { tts: "전문가들은 경기가 서서히 회복될 것으로 전망하고 있습니다." }),
  mc("l07", L("Người nói đồng ý với ý gì?", "What does the speaker agree with?"), ["Hạn chế dùng điện thoại", "Tăng bài tập", "Rút ngắn kỳ nghỉ"], 0, { tts: "저는 학교에서 휴대폰 사용을 제한해야 한다는 의견에 찬성합니다." }),
  mc("l08", L("Lý do của người nói?", "What is the reason?"), ["Điện thoại đắt", "Khó tập trung vào bài học", "Giáo viên không thích"], 1, { tts: "수업 중에 휴대폰을 보면 집중하기 어렵기 때문입니다." }),
  mc("l09", L("Người nói kết luận thế nào?", "What does the speaker conclude?"), ["Cấm hoàn toàn", "Để học sinh tự do", "Chỉ cho dùng sau giờ học"], 2, { tts: "따라서 휴대폰은 수업이 끝난 후에만 사용하도록 해야 합니다." }),
  mc("l10", L("Vì sao họ phải nhượng bộ?", "Why must they compromise?"), ["Không còn cách nào khác", "Vì họ thích", "Vì luật quy định"], 0, { tts: "시간이 부족하니 일정을 조정할 수밖에 없습니다." }),
  mc("l11", L("Theo người nói, điều gì thường xảy ra?", "According to the speaker, what usually happens?"), ["Việc luôn suôn sẻ", "Sai sót khó tránh", "Không ai mắc lỗi"], 1, { tts: "처음에는 누구나 실수하기 마련입니다." }),
  mc("l12", L("Đề nghị của người nói là gì?", "What is the speaker's proposal?"), ["Hoãn họp", "Nhận thêm việc", "Giảm giá 10%"], 2, { tts: "가격을 십 퍼센트 낮추는 조건으로 계약하는 것은 어떨까요?" }),
  mc("l13", L("Người nói nhận xét về điều gì?", "What does the speaker comment on?"), ["Cô ấy chắc đã mệt", "Cô ấy rất vui", "Cô ấy đã đi nghỉ"], 0, { tts: "어제 밤늦게까지 일했으니 지은 씨가 피곤할 법도 하지요." }),
  mc("l14", L("Người nói tự thấy gì?", "What did the speaker notice?"), ["Quán đã đóng cửa", "Quán đông hơn trước", "Giá đã giảm"], 1, { tts: "오랜만에 가 보니 그 식당이 많이 변했더라고요." }),
  mc("l15", L("Cảm xúc của người nói?", "How does the speaker feel?"), ["Giận dữ", "Chán nản", "Tiếc nuối"], 2, { tts: "그때 좀 더 노력할 걸 하는 아쉬움이 남아요." }),
  mc("l16", L("Điều gì tăng khi khí hậu nóng lên?", "What rises as the climate warms?"), ["Mực nước biển", "Số cây xanh", "Lượng mưa tuyết"], 0, { tts: "기온이 높아짐에 따라 해수면도 상승하고 있습니다." }),
  mc("l17", L("Chính phủ khuyến khích gì?", "What does the government encourage?"), ["Dùng xe xăng", "Phổ cập xe điện", "Nhập khẩu than"], 1, { tts: "정부는 전기차 보급을 확대하는 정책을 추진하고 있습니다." }),
  mc("l18", L("Điều quan trọng nhất theo người nói?", "What is most important according to the speaker?"), ["Giá rẻ", "Tốc độ", "Phát triển bền vững"], 2, { tts: "무엇보다 지속 가능한 발전이 중요합니다." }),
  mc("l19", L("Hangul được sáng tạo bởi ai?", "Who created Hangul?"), ["Vua Sejong", "Vua Taejo", "Một nhà sư"], 0, { tts: "한글은 세종대왕이 창제한 문자입니다." }),
  mc("l20", L("Triều đại Joseon kéo dài bao lâu?", "How long did Joseon last?"), ["Một trăm năm", "Hơn năm trăm năm", "Ba trăm năm"], 1, { tts: "조선 왕조는 오백 년 넘게 이어졌습니다." }),
  mc("l21", L("Hallyu đã làm gì?", "What did Hallyu do?"), ["Làm mất truyền thống", "Chỉ bán sản phẩm", "Đưa văn hoá Hàn ra thế giới"], 2, { tts: "한류는 한국 문화를 세계에 알리는 계기가 되었습니다." }),
  mc("l22", L("SNS có hai mặt nào?", "What are the two sides of SNS?"), ["Giao tiếp dễ và nguy cơ gây nghiện", "Rẻ và chậm", "Đẹp và nặng"], 0, { tts: "SNS는 소통을 쉽게 해 주는 한편 중독의 위험도 있습니다." }),
  mc("l23", L("Việc đầu tiên cần làm với tin tức là gì?", "What should you do first with news?"), ["Chia sẻ ngay", "Kiểm tra nguồn", "Bình luận"], 1, { tts: "뉴스를 접하면 먼저 출처를 확인해야 합니다." }),
  mc("l24", L("Quầy tiếp nhận yêu cầu gì?", "What does the counter ask?"), ["Xin nộp trực tiếp", "Xin đến sau", "Nộp đơn kèm giấy tờ theo quy định"], 2, { tts: "관련 규정에 의거하여 신청서와 증빙 서류를 제출하시기 바랍니다." }),
];

const T_WORK = "김 대리는 이번 분기 영업 실적을 보고하면서 매출이 지난해보다 십오 퍼센트 늘었다고 밝혔다. 다만 신규 고객 확보가 부진한 것으로 나타났다. 부장님은 대책을 마련해서 다음 주까지 보고하라고 지시하셨다.";
const T_NEWS = "정부는 올해부터 육아휴직 제도를 확대한다고 발표했다. 통계청에 따르면 맞벌이 가구의 비율이 이미 오십 퍼센트를 넘은 것으로 조사되었다. 전문가들은 이번 정책이 출산율 회복에 도움이 될 것으로 전망하고 있다.";
const T_COL = "요즘 많은 사람들이 책보다 영상으로 정보를 얻는다. 영상은 이해하기 쉬운 반면에 깊이 생각할 기회를 줄이는 면이 있다. 따라서 독서를 통해 비판적 사고력을 기르는 일이 더욱 중요해졌다고 할 수 있다.";
const T_NEGO = "협상에서 한쪽만 이익을 얻으려 하면 관계가 깨지기 마련이다. 양측이 모두 만족하는 방안을 찾지 못한다면 어느 정도 양보할 수밖에 없다. 우리는 납기를 늦추는 대신 가격을 낮추는 방안을 제안했다.";
const T_NUA = "오랜만에 고향에 가 보니 동네가 많이 변했더라. 어릴 때 놀던 놀이터는 사라졌지만 그때의 추억은 아직 생생하다. 부모님은 내가 도착하면 눈물을 흘릴 법도 한데 오히려 환하게 웃으셨다.";
const T_ENV = "기술이 발전함에 따라 재생 에너지의 비용은 크게 낮아졌다. 그러나 전기차의 배터리를 재활용하는 문제는 아직 해결되지 않았다. 지속 가능한 사회를 위해서는 기업과 정부, 개인이 함께 노력해야 한다.";
const T_HIS = "한글은 세종대왕이 백성을 위해 만든 문자로, 한국 문화의 뿌리인 셈이다. 조선 시대에는 한자를 아는 사람만 글을 읽고 쓸 수 있었지만 한글이 보급됨에 따라 일반 백성도 쉽게 글을 익히게 되었다. 이처럼 한글은 사회 변화에 큰 영향을 주었다.";
const T_SNS = "인터넷은 정보를 빠르게 전달하는 한편 허위 정보도 쉽게 퍼뜨린다. 한 조사에 따르면 청소년의 절반이 기사의 출처를 확인하지 않고 공유한 적이 있는 것으로 나타났다. 전문가들은 비판적으로 읽는 교육이 필요하다고 주장한다.";
const T_LAW = "「주차장법」에 의거하여 허가 없이 주차장을 사용한 경우 과태료가 부과된다. 신청서는 해당 구청에 제출해야 하며 기한을 넘기면 신청이 취소될 수 있다. 자세한 내용은 구청 홈페이지의 공고문을 확인하시기 바란다.";
const T_SUM = "이 글의 필자는 도시 집중 현상이 지방의 인구 감소를 부른다고 주장한다. 근거로는 지난 십 년간 지방 대학의 입학 정원이 줄어든 사실을 든다. 필자는 일자리와 교육 기반을 지방에도 마련해야 한다고 결론짓는다.";
const T_ESS = "우리는 기술 발전의 혜택을 누리는 한편 그에 따르는 책임도 함께 생각해야 한다. 인공지능이 사람의 일을 대신하게 되면 일자리 구조도 달라질 수밖에 없다. 그러므로 사회 전체가 새로운 교육과 안전망을 준비해야 한다.";
const T_MIX = "회사는 신제품 광고에 유명 인플루언서를 활용했다. 영향력이 큰 인물이 제품을 소개함에 따라 판매량이 두 배로 늘었다. 하지만 광고임을 밝히지 않아서 소비자의 항의를 받는 바람에 결국 사과문을 게시했다.";

const reading = [
  mc("r01", L("Doanh thu thay đổi thế nào so với năm ngoái?", "How did sales change from last year?"), ["Tăng 15%", "Giảm 15%", "Không đổi"], 0, { text: T_WORK }),
  mc("r02", TFQ("Việc thu hút khách hàng mới diễn ra tốt.", "Winning new customers is going well."), TF, 1, { text: T_WORK }),
  mc("r03", L("Chính phủ mở rộng chế độ nào?", "Which system does the government expand?"), ["Nghỉ chăm con", "Hưu trí", "Bảo hiểm y tế"], 0, { text: T_NEWS }),
  mc("r04", TFQ("Tỉ lệ hộ hai người đi làm vượt 50%.", "Dual-income households exceed 50%."), TF, 0, { text: T_NEWS }),
  mc("r05", L("Người viết cho rằng việc nào ngày càng quan trọng?", "What does the writer see as increasingly important?"), ["Xem nhiều video", "Rèn tư duy phản biện qua đọc sách", "Học thuộc lòng"], 1, { text: T_COL }),
  mc("r06", TFQ("Video giúp tạo nhiều cơ hội suy nghĩ sâu.", "Videos give more chances for deep thought."), TF, 1, { text: T_COL }),
  mc("r07", L("Bên đề nghị gì trong đàm phán?", "What did the speaker's side propose?"), ["Tăng giá", "Hoãn kiện", "Lùi hạn giao hàng, giảm giá"], 2, { text: T_NEGO }),
  mc("r08", TFQ("Nếu chỉ một bên muốn có lợi thì quan hệ dễ rạn nứt.", "If only one side seeks profit, the relationship tends to break."), TF, 0, { text: T_NEGO }),
  mc("r09", L("Điều gì đã biến mất ở quê?", "What has disappeared in the hometown?"), ["Sân chơi thuở nhỏ", "Ngôi trường", "Chợ"], 0, { text: T_NUA }),
  mc("r10", TFQ("Bố mẹ khóc khi tác giả đến.", "The parents cried when the writer arrived."), TF, 1, { text: T_NUA }),
  mc("r11", L("Vấn đề nào chưa giải quyết?", "Which problem is still unsolved?"), ["Giá năng lượng", "Ô nhiễm không khí", "Tái chế pin xe điện"], 2, { text: T_ENV }),
  mc("r12", TFQ("Chi phí năng lượng tái tạo đã giảm mạnh.", "The cost of renewable energy has dropped sharply."), TF, 0, { text: T_ENV }),
  mc("r13", L("Khi nào dân thường cũng dễ học chữ?", "When could commoners learn to read easily?"), ["Khi Hangul được phổ cập", "Khi có trường học", "Khi có máy in"], 0, { text: T_HIS }),
  mc("r14", TFQ("Thời Joseon, ai cũng biết chữ Hán.", "In Joseon everyone knew Chinese characters."), TF, 1, { text: T_HIS }),
  mc("r15", L("Chuyên gia cho rằng cần gì?", "What do experts say is needed?"), ["Cấm internet", "Giáo dục đọc có phê phán", "Tăng quảng cáo"], 1, { text: T_SNS }),
  mc("r16", TFQ("Một nửa thanh thiếu niên từng chia sẻ khi chưa kiểm tra nguồn.", "Half of teens have shared without checking the source."), TF, 0, { text: T_SNS }),
  mc("r17", L("Nếu quá hạn thì điều gì có thể xảy ra?", "What may happen if the deadline is missed?"), ["Bị phạt ngay", "Gia hạn", "Đơn có thể bị huỷ"], 2, { text: T_LAW }),
  mc("r18", TFQ("Đơn phải nộp cho quận (구청).", "The application must be submitted to the district office."), TF, 0, { text: T_LAW }),
  mc("r19", L("Luận cứ của tác giả là gì?", "What evidence does the author give?"), ["Số trường đại học địa phương giảm chỉ tiêu", "Giá nhà tăng", "Số xe tăng"], 0, { text: T_SUM }),
  mc("r20", TFQ("Tác giả cho rằng nên dồn thêm việc làm về thủ đô.", "The author says jobs should concentrate more in the capital."), TF, 1, { text: T_SUM }),
  mc("r21", L("Cần chuẩn bị gì khi AI thay một phần việc?", "What must be prepared when AI replaces some jobs?"), ["Giáo dục mới và an sinh", "Thêm nhà máy", "Cấm công nghệ"], 0, { text: T_ESS }),
  mc("r22", TFQ("Tác giả cho rằng cơ cấu việc làm sẽ không đổi.", "The author thinks job structures will not change."), TF, 1, { text: T_ESS }),
  mc("r23", L("Vì sao công ty phải xin lỗi?", "Why did the company apologise?"), ["Sản phẩm lỗi", "Giao muộn", "Không nói rõ đó là quảng cáo"], 2, { text: T_MIX }),
  mc("r24", TFQ("Doanh số tăng gấp đôi nhờ người có ảnh hưởng.", "Sales doubled thanks to an influencer."), TF, 0, { text: T_MIX }),
];

/* Đề viết/nói (chấm LLM). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số ký tự tối thiểu mong đợi (đếm bỏ dấu cách). */
const writing = [
  { id: "w1", min: 160, kw: ["수밖에 없다", "기 마련", "한편", "반면에", "주장", "따라서", "그러므로", "결론", "의견"], prompt: L("Viết bài luận 8–10 câu bằng thể 한다체 về một vấn đề xã hội (công nghệ, môi trường hoặc truyền thông): nêu luận điểm, căn cứ, một ví dụ và kết luận; dùng ít nhất ba mẫu trong ~(으)ㄹ 수밖에 없다, ~기 마련이다, ~는 한편, ~(으)ㅁ에 따라, ~는 것으로 나타났다.", "Write an 8–10 sentence essay in 한다체 on a social issue (technology, environment or media): thesis, evidence, an example and a conclusion; use at least three of ~(으)ㄹ 수밖에 없다, ~기 마련이다, ~는 한편, ~(으)ㅁ에 따라, ~는 것으로 나타났다.") },
  { id: "w2", min: 130, kw: ["의거하여", "바랍니다", "합니다", "신청서", "제출", "기한", "첨부", "공고"], prompt: L("Viết một thông báo hoặc công văn 6–8 câu theo văn phong hành chính (~합니다, ~하시기 바랍니다) về một thủ tục (nộp hồ sơ, xin phép, nộp phạt): dùng ~에 의거하여 và nêu thời hạn, giấy tờ cần nộp.", "Write a 6–8 sentence notice or official letter in administrative style (~합니다, ~하시기 바랍니다) about a procedure (submitting files, a permit, paying a fine): use ~에 의거하여 and state the deadline and required documents.") },
  { id: "w3", min: 130, kw: ["셈이다", "더라", "법도", "것으로 보인다", "것으로 나타났다", "전통", "추억", "그립", "요약"], prompt: L("Viết 7–9 câu bằng tiếng Hàn: tóm tắt một bài đọc hoặc kết quả khảo sát (dùng ~는 것으로 나타났다 / 보인다) rồi nêu nhận xét cá nhân với ~(으)ㄴ/는 셈이다, ~더라 hoặc ~(으)ㄹ 법하다.", "Write 7–9 sentences in Korean: summarise a text or survey (using ~는 것으로 나타났다 / 보인다) then give a personal comment with ~(으)ㄴ/는 셈이다, ~더라 or ~(으)ㄹ 법하다.") },
];
const speaking = [
  { id: "s1", min: 60, kw: ["보고", "말씀", "지시", "라고 하", "에 따르면", "밝혔", "회의", "결과"], prompt: L("Nói 6–8 câu bằng 합쇼체: báo cáo ngắn trong cuộc họp (kết quả, vấn đề, đề xuất) và thuật lại lời cấp trên hoặc nguồn tin bằng cách dẫn trang trọng.", "Say 6–8 sentences in 합쇼체: a short meeting report (results, problem, proposal), quoting a superior or a source in a formal way.") },
  { id: "s2", min: 60, kw: ["수밖에", "마련", "한편", "반면", "양보", "찬성", "반대", "근거", "제안"], prompt: L("Nói 6–8 câu: thuyết phục hoặc thương lượng (ví dụ về giá cả, lịch làm việc), nêu lập trường, nhượng bộ có điều kiện, dùng ~(으)ㄹ 수밖에 없다, ~기 마련이다 hoặc ~는 한편.", "Say 6–8 sentences: persuade or negotiate (e.g. over price or schedule): state your position, make a conditional concession, using ~(으)ㄹ 수밖에 없다, ~기 마련이다 or ~는 한편.") },
  { id: "s3", min: 60, kw: ["셈이다", "문화", "전통", "역사", "SNS", "미디어", "것으로", "따라", "결론"], prompt: L("Nói 6–8 câu: giới thiệu một nét văn hoá, di sản hoặc hiện tượng truyền thông, nêu ý nghĩa của nó và kết luận, dùng ~(으)ㄴ/는 셈이다 hoặc ~(으)ㅁ에 따라.", "Say 6–8 sentences: introduce a cultural feature, heritage site or media phenomenon, state its significance and conclude, using ~(으)ㄴ/는 셈이다 or ~(으)ㅁ에 따라.") },
];

module.exports = { lang: "ko", level: "C1", minutes: 65, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening, reading }, writing, speaking };
