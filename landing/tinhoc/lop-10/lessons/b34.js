/* Bài 34. Nghề phát triển phần mềm (Tin học 10, Chủ đề 6). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b34", {
  head: ["Làm phần mềm:", "nhiều bước, nhiều vai"],
  hero: "/tinhoc/lop-10/img/hero/b34.webp",
  title: "Nghề phát triển phần mềm",
  fox: "Chạm từng công đoạn và xếp tố chất nào!",
  tabs: [
    {
      name: "timeline",
      label: "Quy trình",
      info: [
        { t: "Công đoạn", x: "Chạm một công đoạn để xem việc cần làm.", sel: ".tl-track" },
        { t: "Thứ tự", x: "Từ khảo sát đến bảo trì, bảo trì có thể mở vòng mới.", sel: ".tl-det" },
      ],
      params: {
        prompt: "Bảy công đoạn",
        events: [
          { y: "1", t: "Khảo sát", x: "Gặp khách hàng, tìm hiểu nghiệp vụ, lập hồ sơ yêu cầu." },
          { y: "2", t: "Phân tích", x: "Viết tài liệu mô tả đầy đủ yêu cầu của phần mềm." },
          { y: "3", t: "Thiết kế", x: "Thiết kế tổng thể, dữ liệu, chức năng và giao diện." },
          { y: "4", t: "Lập trình", x: "Viết mã lệnh thực hiện từng chức năng đã thiết kế." },
          { y: "5", t: "Kiểm thử", x: "Phát hiện và loại bỏ lỗi, kiểm tra kết quả theo thiết kế." },
          { y: "6", t: "Chuyển giao", x: "Cài đặt, khởi tạo dữ liệu, hướng dẫn người dùng." },
          { y: "7", t: "Bảo trì", x: "Sửa sai sót, nâng cấp tính năng; có thể mở vòng phát triển mới." },
        ],
      },
    },
    {
      name: "sortmatch",
      label: "Vai trò",
      info: [
        { t: "Ba vai trò", x: "Người viết mã và người quản trị dự án.", sel: ".sm-bins" },
        { t: "Tố chất", x: "Chạm một tố chất rồi chạm vai trò phù hợp.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "lt", label: "Lập trình viên" },
          { id: "qt", label: "Quản trị dự án" },
        ],
        items: [
          { id: "a", label: "Cẩn thận, tỉ mỉ", bin: "lt" },
          { id: "b", label: "Làm chủ ngôn ngữ", bin: "lt" },
          { id: "c", label: "Viết mã lệnh", bin: "lt" },
          { id: "d", label: "Có tầm nhìn", bin: "qt" },
          { id: "e", label: "Điều phối nguồn lực", bin: "qt" },
          { id: "f", label: "Lập kế hoạch", bin: "qt" },
        ],
      },
    },
    {
      name: "quiz-pick",
      label: "Ôn nhanh",
      info: [
        { t: "Câu hỏi", x: "Đọc kĩ rồi chọn đáp án đúng.", sel: ".qp-q" },
        { t: "Lời giải", x: "Sai thì thử lại, đúng thì có lời giải ngắn.", sel: ".qp-grid" },
      ],
      params: {
        questions: [
          {
            q: "Phát triển phần mềm là gì?",
            options: [{ label: "Chỉ là lập trình" }, { label: "Chỉ là quản trị dự án" }, { label: "Nhiều việc, có thể lặp lại", ok: true }],
            explain: "Lập trình chỉ là một hoạt động. Cả quy trình gồm nhiều công việc và có thể lặp lại qua bảo trì.",
          },
          {
            q: "Mọi người làm phần mềm có vai trò như nhau?",
            options: [{ label: "Đúng" }, { label: "Sai", ok: true }],
            explain: "Mỗi vị trí như lập trình viên, kĩ sư phần mềm, quản trị dự án có việc riêng.",
          },
          {
            q: "Công đoạn nào đứng sau Phân tích hệ thống?",
            options: [{ label: "Kiểm thử" }, { label: "Thiết kế hệ thống", ok: true }, { label: "Bảo trì" }],
            explain: "Thứ tự là khảo sát, phân tích, thiết kế rồi mới lập trình.",
          },
          {
            q: "Công đoạn nào tìm và loại bỏ lỗi?",
            options: [{ label: "Kiểm thử", ok: true }, { label: "Chuyển giao" }, { label: "Khảo sát" }],
            explain: "Kiểm thử phát hiện lỗi trước khi bàn giao cho khách hàng.",
          },
          {
            q: "Kĩ sư phần mềm có nhất thiết phải lập trình?",
            options: [{ label: "Không nhất thiết", ok: true }, { label: "Bắt buộc mọi lúc" }],
            explain: "Không nhất thiết, nhưng hiểu lập trình rất quan trọng, giống kiến trúc sư cần hiểu việc của thợ xây.",
          },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Chạm công đoạn Kiểm thử",
      hint: "Công đoạn thứ 5 trong hàng.",
      when: { type: "view", i: 4 },
      say: "Kiểm thử tìm lỗi trước khi giao!",
    },
    {
      tab: 0,
      text: "Chạm xem hết 7 công đoạn",
      hint: "Chạm lần lượt từng công đoạn trong hàng.",
      when: { type: "all" },
      say: "Em đã đi hết quy trình!",
      card: { title: "Quy trình phần mềm", text: "Khảo sát, phân tích, thiết kế, lập trình, kiểm thử, chuyển giao, bảo trì. Quản trị dự án bao trùm cả quá trình." },
    },
    {
      tab: 0,
      text: "Công đoạn cuối của quy trình là gì?",
      hint: "Công đoạn thứ 7 trong hàng.",
      ask: { type: "choice", options: ["Bảo trì", "Kiểm thử", "Chuyển giao"], answer: 0 },
      say: "Đúng, bảo trì có thể mở vòng mới!",
    },
    {
      tab: 1,
      text: "Xếp 3 tố chất vào đúng vai trò",
      hint: "Chạm một thẻ, rồi chạm Lập trình viên hoặc Quản trị dự án.",
      when: { type: "value", v: 3 },
      say: "Mỗi vai trò cần tố chất riêng!",
    },
    {
      tab: 1,
      text: "Xếp nốt các tố chất còn lại",
      hint: "Tầm nhìn, kế hoạch, điều phối thuộc người quản trị.",
      when: { type: "done" },
      say: "Mỗi vai một việc riêng!",
      card: { title: "Các vai trò", text: "Lập trình viên viết mã. Kĩ sư phần mềm phân tích, thiết kế. Người quản trị dự án lập kế hoạch và điều phối nguồn lực." },
    },
    {
      tab: 2,
      text: "Trả lời đúng câu đầu tiên",
      hint: "Chọn mục nói phát triển phần mềm gồm nhiều việc.",
      when: { type: "answer", q: 0, ok: true },
      say: "Lập trình chỉ là một phần!",
    },
    {
      tab: 2,
      text: "Trả lời hết 5 câu ôn nhanh",
      hint: "Bấm Câu tiếp sau mỗi câu đúng.",
      when: { type: "done" },
      say: "Em hiểu nghề phát triển phần mềm rồi!",
      card: { title: "Cơ hội nghề nghiệp", text: "Lập trình ứng dụng, web, di động, game, trí tuệ nhân tạo, quản trị hệ thống. Nhu cầu nhân lực thay đổi theo thời gian, nên cần cập nhật." },
    },
  ],
  cards: [],
});
