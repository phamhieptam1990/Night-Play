/* Chương 9: Pháp luật, chế độ và công văn (-에 의거하여: căn cứ theo) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(9, {
  title: L("Pháp luật, chế độ và công văn", "Law, institutions and official documents"),
  cando: {
    vi: ["Dùng ~에 의거하여 để viện dẫn căn cứ pháp lý", "Đọc và viết công văn, thông báo ngắn theo văn phong hành chính", "Hiểu các thuật ngữ về luật, thủ tục và xử phạt"],
    en: ["I can cite legal grounds with ~에 의거하여", "I can read and write short official notices in administrative style", "I can understand terms on law, procedure and penalties"],
  },
  vocab: {
    title: L("Từ vựng: luật và hành chính", "Vocabulary: law and administration"),
    words: [
      { t: "법령", vi: "pháp lệnh, văn bản pháp luật", ipa: "beopryeong", ex: "관련 법령을 확인해 주시기 바랍니다.", exVi: "Xin vui lòng kiểm tra văn bản pháp luật liên quan." },
      { t: "조항", vi: "điều khoản", ipa: "johang", ex: "계약서 제3조 조항을 참고하십시오.", exVi: "Xin tham khảo điều khoản Điều 3 của hợp đồng." },
      { t: "시행", vi: "thi hành, có hiệu lực", ipa: "sihaeng", ex: "새 법은 다음 달부터 시행된다.", exVi: "Luật mới có hiệu lực từ tháng sau." },
      { t: "신청서", vi: "đơn đăng ký", ipa: "sincheongseo", ex: "신청서를 작성하여 제출하십시오.", exVi: "Xin điền và nộp đơn đăng ký." },
      { t: "제출", vi: "nộp", ipa: "jechul", ex: "서류는 기한 내에 제출해야 한다.", exVi: "Hồ sơ phải nộp trong thời hạn." },
      { t: "승인", vi: "phê duyệt", ipa: "seungin", ex: "담당 부서의 승인을 받아야 한다.", exVi: "Phải được bộ phận phụ trách phê duyệt." },
      { t: "허가", vi: "cấp phép", ipa: "heoga", ex: "건축 허가가 취소되었다.", exVi: "Giấy phép xây dựng đã bị thu hồi." },
      { t: "위반", vi: "vi phạm", ipa: "wiban", ex: "규정을 위반하면 과태료가 부과된다.", exVi: "Vi phạm quy định sẽ bị phạt hành chính." },
      { t: "과태료", vi: "tiền phạt hành chính", ipa: "gwataeryo", ex: "주차 위반으로 과태료를 냈다.", exVi: "Tôi đã nộp tiền phạt vì đỗ xe sai quy định." },
      { t: "공고", vi: "thông báo công khai", ipa: "gonggo", ex: "채용 공고가 홈페이지에 게시되었다.", exVi: "Thông báo tuyển dụng được đăng trên trang chủ." },
      { t: "첨부", vi: "đính kèm", ipa: "cheombu", ex: "증빙 서류를 첨부하시기 바랍니다.", exVi: "Xin đính kèm giấy tờ chứng minh." },
      { t: "민원", vi: "khiếu nại, yêu cầu của dân", ipa: "minwon", ex: "민원 접수는 창구에서 가능하다.", exVi: "Có thể tiếp nhận yêu cầu của dân tại quầy." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~에 의거하여", "Grammar: ~에 의거하여"),
    body: {
      point: L("Căn cứ theo: N에 의거하여", "Pursuant to: N에 의거하여"),
      rule: L(
        "N에 의거하여 (rút gọn: 에 의거해) nghĩa là 'dựa theo, căn cứ vào N', N thường là luật, quy định, hợp đồng, kết quả. Dùng trong công văn, luật, thông báo, rất trang trọng. " +
        "Gần nghĩa: ~에 따라 (theo, chung), ~에 근거하여 (dựa trên bằng chứng), ~에 의하면 (theo như, nguồn tin). Công văn thường kết bằng ~하시기 바랍니다, ~할 수 없습니다, ~하겠습니다. Không dùng trong hội thoại thân mật.",
        "N에 의거하여 means 'in accordance with N' (a law, rule, contract). It is used in official documents and is very formal. " +
        "Near synonyms: ~에 따라, ~에 근거하여, ~에 의하면. Official notices often end with ~하시기 바랍니다, ~할 수 없습니다, ~하겠습니다."
      ),
      examples: [
        { t: "관련 법령에 의거하여 신청서를 처리하겠습니다.", vi: "Chúng tôi sẽ xử lý đơn theo văn bản pháp luật liên quan." },
        { t: "계약서 제3조에 의거하여 위약금이 부과됩니다.", vi: "Căn cứ Điều 3 hợp đồng, tiền phạt vi phạm sẽ được áp dụng." },
        { t: "규정에 의거하여 허가를 취소할 수 있다.", vi: "Có thể thu hồi giấy phép theo quy định." },
        { t: "공고문에 의거하여 서류를 접수하오니 기한 내에 제출하시기 바랍니다.", vi: "Hồ sơ được tiếp nhận theo thông báo, xin nộp trong thời hạn." },
        { t: "위 조항에 의거하여 과태료를 부과한다.", vi: "Căn cứ điều khoản trên, áp dụng phạt hành chính." },
      ],
      quiz: [
        fill("관련 법령___ 의거하여 처리하겠습니다.", "에", ["에", "을", "과"], ["N에 의거하여: trợ từ 에.", "N에 의거하여: particle 에."]),
        fill("규정에 ___ 과태료를 부과한다.", "의거하여", ["의거하여", "의거로", "의거에"]),
        mc(["Câu nào hợp văn phong công văn?", "Which fits official style?"], ["규정에 의거하여 허가를 취소합니다.", "규정에 의거하여 허가를 취소해.", "규정에 의거해서 허가 취소할래요."], 0),
        order(["관련", "규정에", "의거하여", "신청서를", "접수합니다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: ở quầy tiếp nhận dân", "Listening: at the service counter"),
    body: {
      dialog: [
        { who: "A", t: "안녕하세요. 건축 허가를 신청하려고 왔습니다.", vi: "Xin chào. Tôi đến xin giấy phép xây dựng." },
        { who: "B", t: "네, 신청서를 작성하여 제출해 주십시오.", vi: "Vâng, xin điền và nộp đơn." },
        { who: "A", t: "첨부해야 할 서류가 있습니까?", vi: "Có giấy tờ nào cần đính kèm không ạ?" },
        { who: "B", t: "관련 법령에 의거하여 증빙 서류가 필요합니다.", vi: "Theo văn bản pháp luật liên quan, cần giấy tờ chứng minh." },
        { who: "A", t: "승인까지는 얼마나 걸립니까?", vi: "Từ giờ đến khi phê duyệt mất bao lâu?" },
        { who: "B", t: "보통 이 주일 정도 걸립니다.", vi: "Thường mất khoảng hai tuần." },
        { who: "A", t: "기한을 넘기면 어떻게 됩니까?", vi: "Nếu quá thời hạn thì sao?" },
        { who: "B", t: "규정에 의거하여 신청이 취소될 수 있습니다.", vi: "Theo quy định, đơn có thể bị huỷ." },
      ],
      quiz: [
        mc(["Người A muốn xin gì?", "What does A want to apply for?"], ["Giấy phép xây dựng", "Hộ chiếu", "Thẻ cư trú"], 0),
        mc(["Thường mất bao lâu để phê duyệt?", "How long does approval usually take?"], ["Khoảng hai tuần", "Một ngày", "Hai tháng"], 0),
        listen("규정에 의거하여 신청이 취소될 수 있습니다.", ["규정에 의거하여 신청이 취소될 수 있습니다.", "규정에 의거하여 신청이 승인될 수 있습니다.", "규정을 위반하여 신청이 취소될 수 있습니다."], 0),
        mc(["Cần gì để đính kèm?", "What must be attached?"], ["Giấy tờ chứng minh", "Ảnh gia đình", "Tiền mặt"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: hỏi thủ tục hành chính", "Talk to the AI teacher: an administrative procedure"),
    body: {
      goal: L("Hỏi và giải thích một thủ tục hành chính bằng văn phong trang trọng, dùng ~에 의거하여.", "Ask about and explain an administrative procedure formally using ~에 의거하여."),
      mustUse: ["에 의거하여", "신청서", "제출", "승인"],
      opener: { t: "안녕하십니까? 민원 창구입니다. 어떤 업무로 방문하셨습니까?", vi: "Xin chào. Đây là quầy tiếp nhận dân. Quý khách đến vì việc gì ạ?" },
      persona: "new-friend",
      sit: "office",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~에 의거하여 đúng", "Uses ~에 의거하여 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: viết thông báo ngắn", "Task: write a short notice"),
    body: {
      kind: "write",
      prompt: L("Viết thông báo 4 đến 5 câu theo văn phong công văn (~합니다, ~하시기 바랍니다), dùng ~에 의거하여 ít nhất một lần.", "Write a 4 to 5 sentence notice in official style (~합니다, ~하시기 바랍니다), using ~에 의거하여 at least once."),
      model: { t: "관련 법령에 의거하여 다음과 같이 공고합니다. 신청서는 이달 말까지 제출하시기 바랍니다. 기한을 넘기면 규정에 의거하여 접수가 취소될 수 있습니다. 첨부 서류를 꼭 확인하시기 바랍니다.", vi: "Căn cứ văn bản pháp luật liên quan, xin thông báo như sau. Xin nộp đơn trước cuối tháng. Nếu quá hạn, theo quy định việc tiếp nhận có thể bị huỷ. Xin kiểm tra kỹ giấy tờ đính kèm." },
      rubric: R(["Đúng văn phong công văn", "Uses official register"], ["Dùng ~에 의거하여 đúng", "Uses ~에 의거하여 correctly"]),
    },
  },
  test: [
    mc(["\"법령\" nghĩa là gì?", "What does 법령 mean?"], ["Văn bản pháp luật", "Thẩm phán", "Hợp đồng"], 0),
    mc(["\"과태료\" nghĩa là gì?", "What does 과태료 mean?"], ["Tiền phạt hành chính", "Thuế", "Học phí"], 0),
    mc(["\"위반\" nghĩa là gì?", "What does 위반 mean?"], ["Vi phạm", "Tuân thủ", "Sửa đổi"], 0),
    mc(["\"첨부\" nghĩa là gì?", "What does 첨부 mean?"], ["Đính kèm", "Xoá", "Từ chối"], 0),
    fill("계약서 제3조___ 의거하여 처리한다.", "에", ["에", "을", "와"]),
    fill("규정에 ___ 허가를 취소한다.", "의거하여", ["의거하여", "의거로", "의거에"]),
    fill("관련 법령에 의거하여 신청서를 ___ 바랍니다.", "제출하시기", ["제출하시기", "제출하시고", "제출하세요"]),
    fill("서류는 기한 내에 ___ 합니다.", "제출해야", ["제출해야", "제출한", "제출하고"]),
    order(["법령에", "의거하여", "허가를", "취소합니다."]),
    order(["서류를", "기한", "내에", "제출하시기", "바랍니다."]),
    listen("새 법은 다음 달부터 시행된다.", ["새 법은 다음 달부터 시행된다.", "새 법은 지난달에 폐지되었다.", "새 법은 내년부터 시행된다."], 0),
    listen("증빙 서류를 첨부하시기 바랍니다.", ["증빙 서류를 첨부하시기 바랍니다.", "증빙 서류를 버리시기 바랍니다.", "신청 서류를 접수하시기 바랍니다."], 0),
  ],
});
