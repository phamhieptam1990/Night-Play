/* Bài 2. Vai trò của thiết bị thông minh và tin học đối với xã hội (Tin học 10, Chủ đề 1). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b02", {
  head: ["Tin học:", "thiết bị thông minh và xã hội"],
  hero: "/tinhoc/lop-10/img/hero/b02.webp",
  title: "Vai trò của thiết bị thông minh và tin học đối với xã hội",
  fox: "Xếp ví dụ vào đúng lĩnh vực và đoán mốc năm nào!",
  tabs: [
    {
      name: "sortmatch",
      label: "Lĩnh vực",
      info: [
        { t: "Bốn nhóm", x: "Tin học giúp quản lí, tự động hóa, khoa học kĩ thuật và đổi cách làm việc.", sel: ".sm-bins" },
        { t: "Thẻ ví dụ", x: "Chạm một thẻ, rồi chạm nhóm em chọn.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "ql", label: "Quản lí" },
          { id: "td", label: "Tự động hóa" },
          { id: "kt", label: "Khoa học, kĩ thuật" },
          { id: "cl", label: "Cách làm việc" },
        ],
        items: [
          { id: "nh", label: "Sổ ngân hàng", bin: "ql" },
          { id: "rb", label: "Robot", bin: "td" },
          { id: "tt", label: "Dự báo bão", bin: "kt" },
          { id: "ol", label: "Học online", bin: "cl" },
          { id: "mh", label: "Mua online", bin: "cl" },
        ],
      },
    },
    {
      name: "timeline",
      label: "Mốc năm",
      info: [
        { t: "Dòng thời gian", x: "Bốn thành tựu lớn xếp theo năm.", sel: ".tl-track" },
        { t: "Đoán năm", x: "Chọn năm đoán trước, đúng thì mốc mở ra.", sel: ".tl-det" },
      ],
      params: {
        guess: true,
        events: [
          { y: "1957", t: "FORTRAN", x: "Ngôn ngữ lập trình bậc cao đầu tiên được công bố." },
          { y: "1964", t: "OS/360", x: "Hệ điều hành đưa ra hầu hết nguyên lí của hệ điều hành hiện đại." },
          { y: "1983", t: "TCP/IP", x: "Giao thức quy định cách các máy trao đổi dữ liệu trên Internet." },
          { y: "1992", t: "World Wide Web", x: "Giúp việc truy cập và dùng Internet trở nên dễ dàng." },
        ],
      },
    },
    {
      name: "quiz-pick",
      label: "Thiết bị",
      info: [
        { t: "Câu hỏi", x: "Đọc kĩ câu rồi chạm một đáp án.", sel: ".qp-q" },
        { t: "Đáp án", x: "Chọn sai thì thử lại, đúng thì có lời giải.", sel: ".qp-grid" },
      ],
      params: {
        questions: [
          {
            q: "Đâu là thiết bị thông minh?",
            options: [
              { label: "Lịch vạn niên" },
              { label: "Máy ảnh số" },
              { label: "Camera nối mạng", ok: true },
              { label: "Cân điện tử" },
            ],
            explain: "Thiết bị thông minh tự chủ ở mức nhất định và kết nối được để trao đổi dữ liệu.",
          },
          {
            q: "CMCN 4.0: điều gì ngày càng chiếm nhiều giá trị?",
            options: [{ label: "Nhân công" }, { label: "Vật liệu" }, { label: "Tri thức", ok: true }, { label: "Nhà xưởng" }],
            explain: "Với điện thoại thông minh, nguyên vật liệu và nhân công chưa tới một nửa giá thành.",
          },
          {
            q: "IoT (Internet vạn vật) là gì?",
            options: [
              { label: "Nối thiết bị để thu thập dữ liệu", ok: true },
              { label: "Ngôn ngữ lập trình" },
              { label: "Thẻ nhớ" },
              { label: "Phần mềm soạn thảo" },
            ],
            explain: "Thiết bị thông minh là thành phần chủ chốt của IoT.",
          },
          {
            q: "Động cơ hơi nước thuộc CMCN lần mấy?",
            options: [{ label: "Lần 1", ok: true }, { label: "Lần 2" }, { label: "Lần 3" }, { label: "Lần 4" }],
            explain: "Lần 1 chuyển từ lao động thủ công sang cơ giới; lần 2 là điện năng, lần 3 là máy tính.",
          },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Xếp 2 thẻ vào đúng nhóm",
      hint: "Chạm một thẻ, rồi chạm nhóm em chọn.",
      when: { type: "value", v: 2 },
      say: "Tin học có mặt ở khắp nơi!",
      card: { title: "Bốn lĩnh vực", text: "Tin học giúp quản lí, tự động hóa, giải bài toán khoa học kĩ thuật và đổi cách làm việc, giao tiếp." },
    },
    {
      tab: 0,
      text: "Xếp nốt các thẻ còn lại",
      hint: "Sai thì thẻ quay về, em chọn lại nhóm khác.",
      when: { type: "done" },
      say: "Xếp đủ cả năm thẻ rồi!",
    },
    {
      tab: 1,
      text: "Đoán đúng năm của 2 mốc",
      hint: "Chạm một mốc rồi chọn năm trong ba nút.",
      when: { type: "view", seen: 2 },
      say: "Đoán trúng rồi!",
      card: { title: "FORTRAN, 1957", text: "Đây là ngôn ngữ lập trình bậc cao đầu tiên, về sau có thêm COBOL, C, Pascal, Python." },
    },
    {
      tab: 1,
      text: "Mở đủ 4 mốc thành tựu",
      hint: "Còn mốc dấu ? thì chạm và đoán năm.",
      when: { type: "all" },
      say: "Từ hệ điều hành đến Web, mỗi mốc đổi cả thế giới.",
    },
    {
      tab: 1,
      text: "Ngôn ngữ bậc cao đầu tiên?",
      hint: "Nhìn mốc năm 1957.",
      ask: { type: "choice", options: ["FORTRAN", "Python", "Pascal", "Windows"], answer: 0 },
      say: "Đúng, FORTRAN!",
    },
    {
      tab: 2,
      text: "Chọn thiết bị thông minh",
      hint: "Thiết bị đó phải kết nối được và truyền dữ liệu.",
      when: { type: "answer", q: 0, ok: true },
      say: "Kết nối và tự chủ là hai dấu hiệu chính.",
    },
    {
      tab: 2,
      text: "Trả lời hết 4 câu",
      hint: "Bấm Câu tiếp sau mỗi câu đúng.",
      when: { type: "done" },
      say: "Em hiểu thiết bị thông minh rồi!",
    },
  ],
  cards: [
    {
      when: { type: "answer", q: 1, ok: true },
      title: "Tri thức tăng giá trị",
      text: "Thiết kế, phần mềm và bản quyền làm nên phần lớn giá trị của điện thoại thông minh.",
    },
    {
      when: { type: "view", i: 2 },
      title: "TCP/IP, 1983",
      text: "Nhờ TCP/IP, các máy khác loại vẫn trao đổi được dữ liệu trên Internet.",
    },
  ],
});
