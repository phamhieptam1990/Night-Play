/* Chương 1: Văn hoá công sở và báo cáo công việc (-고자 하다, -는 바와 같이: văn phong báo cáo trang trọng) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(1, {
  title: L("Văn hoá công sở và báo cáo công việc", "Workplace culture and business reports"),
  cando: {
    vi: ["Mở đầu và trình bày báo cáo bằng văn phong trang trọng với ~고자 합니다", "Dẫn lại nội dung đã nói bằng ~(으)ㄴ/는 바와 같이", "Bàn về văn hoá công ty, hiệu quả làm việc và phản hồi"],
    en: ["I can open and deliver a formal report with ~고자 합니다", "I can refer back to earlier points with ~(으)ㄴ/는 바와 같이", "I can discuss company culture, performance and feedback"],
  },
  vocab: {
    title: L("Từ vựng: công sở và báo cáo", "Vocabulary: the office and reporting"),
    words: [
      { t: "보고서", vi: "bản báo cáo", ipa: "bogoseo", ex: "분기 보고서를 금요일까지 제출해야 합니다.", exVi: "Phải nộp báo cáo quý trước thứ Sáu." },
      { t: "결재", vi: "phê duyệt (của cấp trên)", ipa: "gyeoljae", ex: "부장님께 결재를 받고 나서 진행하겠습니다.", exVi: "Sau khi được trưởng phòng phê duyệt thì tôi sẽ tiến hành." },
      { t: "안건", vi: "nội dung nghị sự, hạng mục thảo luận", ipa: "angeon", ex: "오늘 회의 안건은 세 가지입니다.", exVi: "Hôm nay cuộc họp có ba nội dung nghị sự." },
      { t: "실적", vi: "thành tích, doanh số thực tế", ipa: "siljeok", ex: "올해 영업 실적이 작년보다 크게 올랐습니다.", exVi: "Doanh số kinh doanh năm nay tăng mạnh so với năm ngoái." },
      { t: "인수인계", vi: "bàn giao công việc", ipa: "insuingye", ex: "퇴사하기 전에 인수인계를 꼼꼼히 해야 합니다.", exVi: "Trước khi nghỉ việc phải bàn giao thật kỹ." },
      { t: "협업", vi: "hợp tác làm việc", ipa: "hyeobeop", ex: "부서 간 협업이 원활하지 않아 일정이 늦어졌습니다.", exVi: "Hợp tác giữa các phòng ban không suôn sẻ nên tiến độ bị chậm." },
      { t: "조직 문화", vi: "văn hoá tổ chức", ipa: "jojik munhwa", ex: "수평적인 조직 문화가 창의성을 높입니다.", exVi: "Văn hoá tổ chức bình đẳng giúp tăng sự sáng tạo." },
      { t: "성과", vi: "thành quả, kết quả đạt được", ipa: "seonggwa", ex: "이번 프로젝트는 기대 이상의 성과를 거두었습니다.", exVi: "Dự án lần này đạt thành quả vượt kỳ vọng." },
      { t: "피드백", vi: "phản hồi", ipa: "pideubaek", ex: "팀원들의 피드백을 반영해 계획을 수정했습니다.", exVi: "Tôi đã sửa kế hoạch có tiếp thu phản hồi của các thành viên." },
      { t: "마감 기한", vi: "hạn chót", ipa: "magam gihan", ex: "마감 기한을 지키지 못한 점 사과드립니다.", exVi: "Tôi xin lỗi vì đã không giữ được hạn chót." },
      { t: "야근", vi: "làm thêm giờ buổi tối", ipa: "yageun", ex: "잦은 야근은 직원의 업무 효율을 떨어뜨립니다.", exVi: "Làm thêm giờ thường xuyên làm giảm hiệu quả công việc của nhân viên." },
      { t: "개선하다", vi: "cải thiện", ipa: "gaeseonhada", ex: "업무 방식을 개선하면 비용을 줄일 수 있습니다.", exVi: "Nếu cải thiện cách làm việc thì có thể giảm chi phí." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~고자 하다 / ~(으)ㄴ/는 바와 같이", "Grammar: ~고자 하다 / ~(으)ㄴ/는 바와 같이"),
    body: {
      point: L("Nêu mục đích trang trọng và dẫn lại điều đã nói", "Stating a formal purpose and referring back to what was said"),
      rule: L(
        "V + 고자 하다: \"muốn, định\" (ý định của người nói, rất trang trọng, hay dùng trong báo cáo, thư từ, phát biểu): 보고드리고자 합니다. Chủ ngữ thường là ngôi thứ nhất; không dùng với tính từ và không dùng trong mệnh lệnh hay rủ rê. " +
        "~(으)ㄴ/는 바와 같이 (= ~(으)ㄴ/는 것처럼, văn viết): \"như đã ~\": 앞서 말씀드린 바와 같이, 보고서에 나타난 바와 같이. Quá khứ dùng ~(으)ㄴ 바, hiện tại ~는 바. " +
        "Thường đi cùng ~(으)ㄹ 예정입니다 (dự kiến) và ~겠습니다 (xin phép sẽ làm) để kết thúc báo cáo.",
        "V + 고자 하다: \"to intend to\" (speaker's purpose, very formal, used in reports, letters and speeches): 보고드리고자 합니다. The subject is usually first person; not used with adjectives, commands or suggestions. " +
        "~(으)ㄴ/는 바와 같이(= ~(으)ㄴ/는 것처럼, written): \"as ...\": 앞서 말씀드린 바와 같이. Past ~(으)ㄴ 바, present ~는 바. " +
        "Often paired with ~(으)ㄹ 예정입니다 (is scheduled to) and ~겠습니다 to close a report."
      ),
      examples: [
        { t: "이번 분기 실적을 보고드리고자 합니다.", vi: "Tôi xin báo cáo kết quả kinh doanh quý này." },
        { t: "앞서 말씀드린 바와 같이 마감 기한은 변경되지 않았습니다.", vi: "Như tôi đã nói trước đó, hạn chót không thay đổi." },
        { t: "팀의 협업 방식을 개선하고자 새 회의 규칙을 도입했습니다.", vi: "Nhằm cải thiện cách hợp tác của nhóm, chúng tôi đã đưa ra quy tắc họp mới." },
        { t: "보고서에 나타난 바와 같이 올해 성과는 목표를 넘었습니다.", vi: "Như thể hiện trong báo cáo, thành quả năm nay đã vượt mục tiêu." },
        { t: "다음 주까지 인수인계를 마칠 예정입니다.", vi: "Dự kiến tuần sau sẽ hoàn tất bàn giao." },
      ],
      quiz: [
        fill("이번 안건을 보고드리___ 합니다.", "고자", ["고자", "자고", "라고"], ["~고자 하다: ý định trang trọng.", "~고자 하다: formal intention."]),
        fill("앞서 말씀드린 ___ 같이 일정은 그대로입니다.", "바와", ["바와", "바를", "바가"]),
        mc(["Câu nào mở đầu báo cáo trang trọng đúng nhất?", "Which sentence opens a formal report best?"], ["오늘은 상반기 실적을 보고드리고자 합니다.", "오늘은 상반기 실적을 보고드리고자 해라.", "오늘은 상반기 실적이 보고드리고자 합니다."], 0),
        order(["다음", "안건을", "보고드리고자", "합니다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: báo cáo với trưởng phòng", "Listening: reporting to the department head"),
    body: {
      dialog: [
        { who: "A", t: "부장님, 이번 프로젝트 진행 상황을 보고드리고자 합니다.", vi: "Thưa trưởng phòng, tôi xin báo cáo tiến độ dự án lần này." },
        { who: "B", t: "네, 말씀해 보세요.", vi: "Vâng, bạn cứ nói." },
        { who: "A", t: "앞서 말씀드린 바와 같이 설계는 이미 끝났습니다.", vi: "Như tôi đã nói trước đó, phần thiết kế đã xong." },
        { who: "B", t: "그런데 협업이 잘 안 돼서 일정이 늦어졌다고 들었어요.", vi: "Nhưng tôi nghe nói hợp tác không tốt nên tiến độ bị chậm." },
        { who: "A", t: "맞습니다. 부서 간 피드백이 늦어 이틀 정도 지연됐습니다.", vi: "Đúng vậy. Phản hồi giữa các phòng chậm nên bị trễ khoảng hai ngày." },
        { who: "B", t: "그럼 마감 기한은 지킬 수 있겠어요?", vi: "Vậy có giữ được hạn chót không?" },
        { who: "A", t: "네, 이번 주 야근 없이 다음 주 수요일까지 마칠 예정입니다.", vi: "Vâng, không cần làm thêm giờ tuần này, dự kiến xong trước thứ Tư tuần sau." },
        { who: "B", t: "알겠습니다. 결재 서류는 내일까지 올려 주세요.", vi: "Tôi hiểu rồi. Hãy trình hồ sơ phê duyệt trước ngày mai." },
      ],
      quiz: [
        mc(["Phần nào của dự án đã xong?", "Which part of the project is finished?"], ["Thiết kế", "Báo cáo tài chính", "Bàn giao"], 0),
        mc(["Vì sao tiến độ bị chậm?", "Why was the schedule delayed?"], ["Phản hồi giữa các phòng chậm", "Thiếu nhân viên mới", "Trưởng phòng đi công tác"], 0),
        listen("앞서 말씀드린 바와 같이 설계는 이미 끝났습니다.", ["앞서 말씀드린 바와 같이 설계는 이미 끝났습니다.", "앞서 말씀드린 바와 같이 설계는 아직 안 끝났습니다.", "앞서 말씀드린 바와 같이 보고서는 이미 끝났습니다."], 0),
        mc(["Dự kiến khi nào hoàn tất?", "When is it expected to be completed?"], ["Thứ Tư tuần sau", "Thứ Sáu tuần này", "Cuối tháng"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: báo cáo công việc", "Talk to the AI teacher: a work report"),
    body: {
      goal: L("Báo cáo ngắn về một dự án (thật hoặc tưởng tượng) bằng ~고자 합니다 và ~(으)ㄴ/는 바와 같이.", "Give a short report on a project (real or imagined) using ~고자 합니다 and ~(으)ㄴ/는 바와 같이."),
      mustUse: ["고자 합니다", "바와 같이", "예정", "성과"],
      opener: { t: "안녕하세요. 이번 프로젝트 진행 상황을 보고해 주시겠어요?", vi: "Xin chào. Bạn báo cáo giúp tiến độ dự án lần này được không?" },
      persona: "new-friend",
      sit: "colleague",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Giọng điệu trang trọng, đúng ~고자 하다", "Formal tone, correct ~고자 하다"]),
    },
  },
  task: {
    title: L("Bài tập: viết đoạn mở đầu báo cáo", "Task: write the opening of a report"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu mở đầu một bản báo cáo quý: nêu mục đích bằng ~고자 합니다, dẫn lại ý trước bằng ~바와 같이, kết bằng ~(으)ㄹ 예정입니다.", "Write 4 to 5 sentences opening a quarterly report: state the purpose with ~고자 합니다, refer back with ~바와 같이, close with ~(으)ㄹ 예정입니다."),
      model: { t: "이번 분기 영업 실적을 보고드리고자 합니다. 앞서 말씀드린 바와 같이 목표 대비 성과는 105퍼센트입니다. 부서 간 협업을 개선하고자 새 회의 방식을 도입했습니다. 다음 달에 그 효과를 점검할 예정입니다.", vi: "Tôi xin báo cáo doanh số quý này. Như đã nói trước đó, thành quả so với mục tiêu là 105 phần trăm. Nhằm cải thiện hợp tác giữa các phòng, chúng tôi đã đưa vào cách họp mới. Dự kiến tháng sau sẽ kiểm tra hiệu quả của nó." },
      rubric: R(["Văn phong báo cáo trang trọng, mạch lạc", "Formal, coherent report style"], ["Dùng ~고자 하다 và ~바와 같이 đúng", "Uses ~고자 하다 and ~바와 같이 correctly"]),
    },
  },
  test: [
    mc(["\"인수인계\" nghĩa là gì?", "What does 인수인계 mean?"], ["Bàn giao công việc", "Phê duyệt", "Làm thêm giờ"], 0),
    mc(["\"결재\" nghĩa là gì?", "What does 결재 mean?"], ["Phê duyệt của cấp trên", "Thành quả", "Phản hồi"], 0),
    mc(["\"협업\" nghĩa là gì?", "What does 협업 mean?"], ["Hợp tác làm việc", "Hạn chót", "Doanh số"], 0),
    mc(["\"개선하다\" nghĩa là gì?", "What does 개선하다 mean?"], ["Cải thiện", "Báo cáo", "Phê duyệt"], 0),
    fill("올해 계획을 발표하___ 합니다.", "고자", ["고자", "자고", "냐고"]),
    fill("보고서에 나타난 ___ 같이 성과가 올랐습니다.", "바와", ["바와", "바를", "바가"]),
    fill("다음 주까지 보고서를 제출할 ___입니다.", "예정", ["예정", "예상", "예의"]),
    fill("앞서 설명드린 바___ 같이 계획에는 변동이 없습니다.", "와", ["와", "를", "도"]),
    order(["협업을", "개선하고자", "새", "규칙을", "만들었습니다."]),
    order(["앞서", "말씀드린", "바와", "같이", "일정은", "그대로입니다."]),
    listen("부서 간 협업이 원활하지 않아 일정이 늦어졌습니다.", ["부서 간 협업이 원활하지 않아 일정이 늦어졌습니다.", "부서 간 협업이 원활해서 일정이 빨라졌습니다.", "부서 간 회의가 많아 일정이 늦어졌습니다."], 0),
    listen("마감 기한을 지키지 못한 점 사과드립니다.", ["마감 기한을 지키지 못한 점 사과드립니다.", "마감 기한을 지킨 점 말씀드립니다.", "마감 기한을 늦춘 점 확인드립니다."], 0),
  ],
});
