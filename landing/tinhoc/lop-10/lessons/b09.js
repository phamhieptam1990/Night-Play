/* Bài 9. An toàn trên không gian mạng (Tin học 10, Chủ đề 2). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b09", {
  head: ["An toàn mạng:", "nhận diện mã độc và lừa đảo"],
  hero: "/tinhoc/lop-10/img/hero/b09.webp",
  title: "An toàn trên không gian mạng",
  fox: "Phân loại mã độc rồi chọn cách xử lí an toàn nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b09-1.svg", alt: "Con bọ nằm trên khối dữ liệu, bên cạnh dấu cảnh báo", t: "**Mã độc** là gì?", x: "Mã độc là phần mềm do kẻ xấu viết để phá hoại, ăn cắp thông tin hoặc chiếm quyền điều khiển máy của em.", ex: "Máy bỗng chậm, hiện quảng cáo lạ hoặc mất tệp." },
    { img: "/tinhoc/lop-10/img/learn/b09-2.svg", alt: "Ba khối khác màu mang dấu con bọ, sóng mạng và phong thư", t: "**Virus**, **worm**, **trojan**", x: "Virus phải **gắn vào** phần mềm khác mới lây. Worm tự **lây lan** qua mạng. Trojan **giả dạng** phần mềm lành để lừa em.", ex: "Trình ghi phím (keylogger) là một kiểu trojan." },
    { img: "/tinhoc/lop-10/img/learn/b09-3.svg", alt: "Phong thư lạ có dấu tam giác cảnh báo", t: "Nhận ra **lừa đảo**", x: "Thư lạ, liên kết \"nhận quà\", tài khoản mới xin kết bạn đều có thể là bẫy. Đừng bấm khi chưa **kiểm tra** người gửi.", ex: "Tin nhắn báo trúng thưởng đòi em nhập mật khẩu." },
    { img: "/tinhoc/lop-10/img/learn/b09-4.svg", alt: "Khiên sáng có dấu tích che khối dữ liệu", t: "**Phòng chống** mã độc", x: "Không tải phần mềm bẻ khoá, không mở liên kết lạ, quét ổ đĩa rời, giữ kín **mật khẩu** và dùng phần mềm diệt mã độc.", ex: "Quét toàn bộ (Full scan) có thể mất hơn 1 giờ." },
  ],
  tabs: [
    {
      name: "catch",
      label: "Mã độc",
      info: [
        { t: "Cổng khiên", x: "Đặc điểm tiến về cổng. Em chạm khiên đúng loại mã độc, hoặc bấm **Tạm dừng**.", sel: ".ct-stage" },
        { t: "Ba khiên", x: "**Virus**, **worm** và **trojan** khác nhau ở cách lây và độ hoàn chỉnh.", sel: ".ct-lanes" },
      ],
      params: {
        prompt: "Đặc điểm này là của **loại mã độc** nào?",
        mode: "gate",
        lanes: [
          { id: "vi", label: "Virus", icon: "bug" },
          { id: "wo", label: "Worm", icon: "wifi" },
          { id: "tr", label: "Trojan", icon: "key" },
        ],
        items: [
          { id: "a", label: "Gắn vào **phần mềm khác**", icon: "file", lane: "vi", why: "Virus phải **gắn vào** phần mềm khác mới lây được." },
          { id: "b", label: "Chỉ là **đoạn mã**", icon: "code", lane: "vi", why: "Virus chỉ là một **đoạn mã**, không tự chạy riêng." },
          { id: "c", label: "Tự lây qua **lỗ hổng**", icon: "link", lane: "wo", why: "Worm tự **lây lan** qua lỗ hổng mạng." },
          { id: "d", label: "Phần mềm **hoàn chỉnh**", icon: "cube", lane: "wo", why: "Worm là phần mềm **hoàn chỉnh**, tự chạy được." },
          { id: "e", label: "Giả dạng phần mềm **lành**", icon: "user", lane: "tr", why: "Trojan **giả dạng** phần mềm bình thường để lừa em." },
          { id: "f", label: "Ghi lại **phím gõ**", icon: "key", lane: "tr", why: "Keylogger (một kiểu trojan) **ghi phím** để lấy mật khẩu." },
        ],
      },
    },
    {
      name: "quiz-pick",
      label: "Xử lí",
      info: [
        { t: "Tình huống", x: "Đọc kĩ rồi chọn cách xử lí an toàn nhất.", sel: ".qp-q" },
        { t: "Lời giải", x: "Sai thì thử lại, đúng thì có lời giải ngắn.", sel: ".qp-grid" },
      ],
      params: {
        questions: [
          {
            q: "Tài khoản lạ mới lập xin kết bạn. Em làm gì?",
            options: [{ label: "Nhận ngay" }, { label: "Kiểm tra kĩ trước", ok: true }, { label: "Cho số điện thoại" }],
            explain: "Kẻ xấu hay giả mạo hoặc lập tài khoản mới để lừa. Đừng kết bạn dễ dãi.",
          },
          {
            q: "Bị bắt nạt trên mạng, việc KHÔNG nên làm?",
            options: [{ label: "Lưu bằng chứng" }, { label: "Nói với người lớn" }, { label: "Cãi lại kẻ bắt nạt", ok: true }],
            explain: "Đừng đáp trả. Hãy lưu bằng chứng, kể với người lớn; nặng thì báo công an.",
          },
          {
            q: "Email lạ có liên kết \"nhận quà\". Em làm gì?",
            options: [{ label: "Bấm xem thử" }, { label: "Không bấm, xóa đi", ok: true }, { label: "Chuyển cho bạn" }],
            explain: "Liên kết lạ có thể cài mã độc. Cả khi từ bạn bè, hãy hỏi lại bằng cách khác.",
          },
          {
            q: "Đang dùng wifi công cộng, nên làm gì?",
            options: [{ label: "Tránh nhập mật khẩu quan trọng", ok: true }, { label: "Đăng nhập ngân hàng" }, { label: "Chia sẻ mật khẩu" }],
            explain: "Wifi công cộng thường không mã hóa, thông tin dễ bị đọc trộm.",
          },
          {
            q: "Quét toàn bộ mọi ổ đĩa là chế độ nào?",
            options: [{ label: "Quick scan" }, { label: "Full scan", ok: true }, { label: "Custom scan" }],
            explain: "Quick quét nơi nguy cơ cao, Custom quét thư mục em chọn, Full quét mọi ổ, có thể hơn 1 giờ.",
          },
        ],
      },
    },
    {
      name: "timeline",
      label: "Mốc sâu",
      info: [
        { t: "Dòng thời gian", x: "Ba con sâu máy tính gây thiệt hại lớn trên thế giới.", sel: ".tl-track" },
        { t: "Đoán năm", x: "Chọn năm đoán trước, đúng thì mốc mở ra.", sel: ".tl-det" },
      ],
      params: {
        guess: true,
        events: [
          { y: "1999", t: "Melissa", x: "Sâu máy tính gây thiệt hại hơn 1 tỉ USD." },
          { y: "2001", t: "Code Red", x: "Khoảng 2 tỉ USD thiệt hại chỉ trong 10 ngày." },
          { y: "2017", t: "WannaCry", x: "Mã hóa ổ đĩa của nạn nhân để đòi tiền chuộc." },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Chặn đúng **3 đặc điểm** mã độc",
      hint: "Chạm khiên Virus, Worm hoặc Trojan; có nút Tạm dừng.",
      when: { type: "value", gte: 3 },
      say: "Mã độc có nhiều kiểu khác nhau!",
      card: { title: "Virus chỉ là đoạn mã", text: "Virus phải gắn vào phần mềm khác mới lây được. Worm là phần mềm hoàn chỉnh, tự lây." },
    },
    {
      tab: 0,
      text: "Chặn hết **6 đặc điểm**",
      hint: "Sai thì mất tim, hết tim thì chạy lại vòng.",
      when: { type: "done" },
      say: "Em phân biệt được ba loại rồi!",
      card: { title: "Trojan giả dạng", text: "Trojan giả như phần mềm bình thường để ăn cắp thông tin hoặc chiếm quyền máy, như keylogger, spyware." },
    },
    {
      tab: 0,
      text: "Loại nào phải gắn vào phần mềm khác?",
      hint: "Nhớ lại thẻ Chỉ là đoạn mã.",
      ask: { type: "choice", options: ["Virus", "Worm", "Trojan", "Tường lửa"], answer: 0 },
      say: "Đúng, virus!",
    },
    {
      tab: 1,
      text: "Xử lí đúng khi bị bắt nạt trên mạng",
      hint: "Chọn việc KHÔNG nên làm ở câu 2.",
      when: { type: "answer", q: 1, ok: true },
      say: "Bình tĩnh, lưu bằng chứng và nhờ người lớn!",
    },
    {
      tab: 1,
      text: "Trả lời hết 5 câu tình huống",
      hint: "Bấm Câu tiếp sau mỗi câu đúng.",
      when: { type: "done" },
      say: "Em đã biết giữ an toàn trên mạng!",
      card: { title: "Phòng chống mã độc", text: "Không tải phần mềm bẻ khóa, không mở liên kết lạ, quét ổ rời, giữ kín mật khẩu và dùng phần mềm diệt mã độc." },
    },
    {
      tab: 2,
      text: "Đoán đúng năm của 2 mốc",
      hint: "Chạm một mốc rồi chọn năm trong ba nút.",
      when: { type: "view", seen: 2 },
      say: "Đoán trúng rồi!",
    },
    {
      tab: 2,
      text: "Mở đủ 3 mốc sâu máy tính",
      hint: "Còn mốc dấu ? thì chạm và đoán năm.",
      when: { type: "all" },
      say: "Sâu máy tính có thể gây thiệt hại hàng tỉ USD!",
    },
    {
      tab: 2,
      text: "Code Red hại trung bình mỗi ngày?",
      hint: "2 tỉ USD chia cho 10 ngày.",
      ask: { type: "choice", options: ["20 triệu USD", "200 triệu USD", "2 tỉ USD", "1 tỉ USD"], answer: 1 },
      say: "Đúng, 200 triệu USD mỗi ngày!",
    },
    {
      tab: 2,
      text: "WannaCry mã hóa ổ đĩa để đòi tiền?",
      hint: "Nhìn mốc 2017.",
      ask: { type: "tf", answer: true },
      say: "Đúng, đó là mã hóa tống tiền!",
    },
  ],
  cards: [],
});
