/* Mục lục Tin học 10 (6 chủ đề, 34 bài). Thêm bài mới: tạo lessons/bNN.js rồi thêm số bài vào READY. Tên bài theo mục lục SGK. */
(function () {
  var T = window.TH10;
  T.TOPICS = [
    {
      n: 1,
      short: "Máy tính & tri thức",
      obj: "chip",
      t: "Máy tính và xã hội tri thức",
      lessons: [
        { n: 1, t: "Thông tin và xử lí thông tin" },
        { n: 2, t: "Vai trò của thiết bị thông minh và tin học đối với xã hội" },
        { n: 3, t: "Một số kiểu dữ liệu và dữ liệu văn bản" },
        { n: 4, t: "Hệ nhị phân và dữ liệu số nguyên" },
        { n: 5, t: "Dữ liệu lôgic" },
        { n: 6, t: "Dữ liệu âm thanh và hình ảnh" },
        { n: 7, t: "Thực hành sử dụng thiết bị số thông dụng" },
      ],
    },
    {
      n: 2,
      short: "Mạng & Internet",
      obj: "router",
      t: "Mạng máy tính và Internet",
      lessons: [
        { n: 8, t: "Mạng máy tính trong cuộc sống hiện đại" },
        { n: 9, t: "An toàn trên không gian mạng" },
        { n: 10, t: "Thực hành khai thác tài nguyên trên Internet" },
      ],
    },
    {
      n: 3,
      short: "Đạo đức số",
      obj: "shield",
      t: "Đạo đức, pháp luật, văn hóa trong môi trường số",
      lessons: [{ n: 11, t: "Ứng xử trên môi trường số. Nghĩa vụ tôn trọng bản quyền" }],
    },
    {
      n: 4,
      short: "Đồ họa",
      obj: "palette",
      t: "Ứng dụng tin học – đồ họa",
      lessons: [
        { n: 12, t: "Phần mềm thiết kế đồ họa" },
        { n: 13, t: "Bổ sung các đối tượng đồ họa" },
        { n: 14, t: "Làm việc với đối tượng đường và văn bản" },
        { n: 15, t: "Hoàn thiện hình ảnh đồ họa" },
      ],
    },
    {
      n: 5,
      short: "Python",
      obj: "terminal",
      t: "Giải quyết vấn đề với sự trợ giúp của máy tính – Python",
      lessons: [
        { n: 16, t: "Ngôn ngữ lập trình bậc cao và Python" },
        { n: 17, t: "Biến và lệnh gán" },
        { n: 18, t: "Các lệnh vào ra đơn giản" },
        { n: 19, t: "Câu lệnh rẽ nhánh if" },
        { n: 20, t: "Câu lệnh lặp for" },
        { n: 21, t: "Câu lệnh lặp while" },
        { n: 22, t: "Kiểu dữ liệu danh sách" },
        { n: 23, t: "Một số lệnh làm việc với dữ liệu danh sách" },
        { n: 24, t: "Xâu kí tự" },
        { n: 25, t: "Một số lệnh làm việc với xâu kí tự" },
        { n: 26, t: "Hàm trong Python" },
        { n: 27, t: "Tham số của hàm" },
        { n: 28, t: "Phạm vi của biến" },
        { n: 29, t: "Nhận biết lỗi chương trình" },
        { n: 30, t: "Kiểm thử và gỡ lỗi chương trình" },
        { n: 31, t: "Thực hành viết chương trình đơn giản" },
        { n: 32, t: "Ôn tập lập trình Python" },
      ],
    },
    {
      n: 6,
      short: "Hướng nghiệp",
      obj: "compass",
      t: "Hướng nghiệp với tin học",
      lessons: [
        { n: 33, t: "Nghề thiết kế đồ họa máy tính" },
        { n: 34, t: "Nghề phát triển phần mềm" },
      ],
    },
  ];
  T.READY = [1, 4, 13]; /* bài đã có nội dung (🔒 → 📖) */
  T.lid = function (n) {
    return "b" + (n < 10 ? "0" : "") + n;
  };
})();
