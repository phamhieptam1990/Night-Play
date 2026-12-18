/* Bài 14. Đối tượng đường và văn bản (Tin học 10, Chủ đề 4, Inkscape). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b14", {
  head: ["Đường và chữ:", "điểm neo, chữ cong"],
  hero: "/tinhoc/lop-10/img/hero/b14.webp",
  title: "Làm việc với đối tượng đường và văn bản",
  fox: "Uốn đường cong rồi cho chữ chạy theo nào!",
  tabs: [
    {
      name: "vecedit",
      label: "Điểm neo",
      info: [
        { t: "Điểm neo", x: "Vòng tròn là điểm trơn, hình thoi là điểm góc.", sel: ".ve-nsvg" },
        { t: "Điều khiển", x: "Nút mũi tên dời điểm; ‹ › đổi điểm.", sel: ".ve-ctl" },
      ],
      params: { tools: ["nodes"] },
    },
    {
      name: "vecedit",
      label: "Chữ cong",
      info: [
        { t: "Đường dẫn", x: "Chữ chạy theo đường em chọn.", sel: ".ve-tsvg" },
        { t: "Dịch chữ", x: "Thanh trượt đẩy chữ dọc theo đường.", sel: ".ve-off" },
      ],
      params: { tools: ["textpath"], textpath: { text: "CHÚC MỪNG", path: "arc" } },
    },
    {
      name: "quiz-pick",
      label: "Hỏi nhanh",
      info: [
        { t: "Câu hỏi", x: "Chọn đáp án đúng, sai thì thử lại.", sel: ".qp-q" },
        { t: "Lời giải", x: "Đúng thì có lời giải ngắn.", sel: ".qp-grid" },
      ],
      params: {
        questions: [
          {
            q: "Lệnh nào đổi hình khối thành đối tượng đường?",
            options: [{ label: "Object to Path", ok: true }, { label: "Put on Path" }, { label: "Duplicate" }],
            explain: "Sau Object to Path, em chỉnh được từng điểm neo của hình.",
          },
          {
            q: "Lệnh nào đặt chữ chạy theo một đường?",
            options: [{ label: "Put on Path", ok: true }, { label: "Object to Path" }, { label: "Group" }],
            explain: "Text, Put on Path. Muốn bỏ thì chọn Remove from Path.",
          },
          {
            q: "Điểm neo GÓC có hình gì?",
            options: [{ label: "Hình thoi", ok: true }, { label: "Hình tròn" }, { label: "Hình sao" }],
            explain: "Điểm góc có hai tay cầm lệch hướng nên đường gập được; điểm trơn thì cong liền.",
          },
          {
            q: "Hình nào chỉnh được từng đoạn độc lập?",
            options: [{ label: "Hình khối" }, { label: "Đối tượng đường", ok: true }],
            explain: "Đối tượng đường là chuỗi đoạn nối nhau, mỗi đoạn chỉnh riêng được.",
          },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Dời một điểm neo bằng nút mũi tên",
      hint: "Chạm một trong bốn nút mũi tên cạnh hình.",
      when: { type: "node", act: "move" },
      say: "Đường cong đổi theo điểm neo!",
      card: { title: "Điểm neo", text: "Điểm neo là chỗ nối các đoạn của đường. Dời điểm neo thì đường đổi hình." },
    },
    {
      tab: 0,
      text: "Chuyển điểm neo đang chọn sang Góc",
      hint: "Bấm nút Trơn để thành Góc.",
      when: { type: "node", act: "type", ntype: "corner" },
      say: "Đường gập ngay tại điểm góc!",
      card: { title: "Trơn và góc", text: "Điểm trơn có hai tay cầm thẳng hàng. Điểm góc có hai tay cầm độc lập nên đường gấp được." },
    },
    {
      tab: 0,
      text: "Thêm một điểm neo mới",
      hint: "Bấm + Thêm.",
      when: { type: "node", act: "add" },
      say: "Hình giữ nguyên, có thêm điểm để chỉnh!",
    },
    {
      tab: 0,
      text: "Một đoạn cong Bézier có mấy điểm xác định?",
      hint: "Hai điểm mút và hai điểm điều khiển.",
      ask: { type: "choice", options: ["2", "3", "4", "5"], answer: 2 },
      say: "Đúng, 4 điểm!",
    },
    {
      tab: 1,
      text: "Cho chữ chạy theo đường Tròn",
      hint: "Chạm Tròn ở hàng đường dẫn.",
      when: { type: "textpath", path: "circle" },
      say: "Chữ uốn theo vòng tròn!",
    },
    {
      tab: 1,
      text: "Dịch chữ từ 50% trở lên",
      hint: "Kéo thanh Dịch sang phải.",
      when: { type: "textpath", act: "offset", offset: { gte: 50 } },
      say: "Chữ trượt dọc theo đường!",
      card: { title: "Put on Path", text: "Chữ đặt lên đường vẫn là chữ: em đổi nội dung, cỡ chữ và màu như thường." },
    },
    {
      tab: 2,
      text: "Trả lời đúng cả 4 câu",
      hint: "Sai thì thử lại đáp án khác.",
      when: { type: "done" },
      say: "Em làm chủ đường và chữ rồi!",
    },
  ],
  cards: [
    { when: { type: "node", act: "select" }, title: "Tay cầm", text: "Kéo tay cầm của điểm neo để đổi độ cong của đoạn ở cạnh nó." },
  ],
});
