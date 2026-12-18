/* Bài 9. An toàn trên không gian mạng (Tin học 10, Chủ đề 2). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b09", {
  head: ["An toàn mạng:", "nhận diện mã độc và lừa đảo"],
  hero: "/tinhoc/lop-10/img/hero/b09.webp",
  title: "An toàn trên không gian mạng",
  fox: "Phân loại mã độc rồi chọn cách xử lí an toàn nào!",
  tabs: [
    {
      name: "sortmatch",
      label: "Mã độc",
      info: [
        { t: "Ba loại", x: "Virus, worm và trojan khác nhau ở cách lây và độ hoàn chỉnh.", sel: ".sm-bins" },
        { t: "Thẻ đặc điểm", x: "Chạm một thẻ rồi chạm loại mã độc phù hợp.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "vi", label: "Virus" },
          { id: "wo", label: "Worm" },
          { id: "tr", label: "Trojan" },
        ],
        items: [
          { id: "a", label: "Gắn vào phần mềm khác", bin: "vi" },
          { id: "b", label: "Chỉ là đoạn mã", bin: "vi" },
          { id: "c", label: "Tự lây qua lỗ hổng", bin: "wo" },
          { id: "d", label: "Phần mềm hoàn chỉnh", bin: "wo" },
          { id: "e", label: "Giả dạng phần mềm lành", bin: "tr" },
          { id: "f", label: "Ghi lại phím gõ", bin: "tr" },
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
      text: "Xếp 3 thẻ vào đúng loại mã độc",
      hint: "Chạm một thẻ, rồi chạm Virus, Worm hoặc Trojan.",
      when: { type: "value", v: 3 },
      say: "Mã độc có nhiều kiểu khác nhau!",
      card: { title: "Virus chỉ là đoạn mã", text: "Virus phải gắn vào phần mềm khác mới lây được. Worm là phần mềm hoàn chỉnh, tự lây." },
    },
    {
      tab: 0,
      text: "Xếp nốt các thẻ còn lại",
      hint: "Sai thì thẻ quay về, em thử nhóm khác.",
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
