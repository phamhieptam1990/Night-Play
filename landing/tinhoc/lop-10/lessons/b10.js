/* Bài 10. Thực hành khai thác tài nguyên trên Internet (Tin học 10, Chủ đề 2). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var BOX = [{ k: "rect", x: 10, y: 14, w: 64, h: 60, r: 5, f: "p", s: "i" }, { k: "rect", x: 86, y: 14, w: 64, h: 60, r: 5, f: "p", s: "i" }];
TH.defineLesson("b10", {
  head: ["Khai thác mạng:", "dịch thuật và học liệu mở"],
  hero: "/tinhoc/lop-10/img/hero/b10.webp",
  title: "Thực hành khai thác tài nguyên trên Internet",
  fox: "Dịch một câu rồi tìm học liệu mở nào!",
  tabs: [
    {
      name: "stepguide",
      label: "Dịch",
      info: [
        { t: "Các bước", x: "Bốn việc theo thứ tự, từ mở trang đến sao chép kết quả.", sel: ".sg-pips" },
        { t: "Hình minh họa", x: "Vòng nhấp nháy chỉ chỗ cần chạm.", sel: ".sg-art" },
      ],
      params: {
        doneLabel: "Em làm xong",
        steps: [
          {
            t: "Mở Google Dịch",
            x: "Vào translate.google.com, thấy hai khung.",
            tip: "Trái là ngôn ngữ nguồn, phải là ngôn ngữ đích.",
            art: BOX.concat([{ k: "text", x: 42, y: 48, t: "Nguồn", size: 9 }, { k: "text", x: 118, y: 48, t: "Đích", size: 9 }, { k: "hot", x: 42, y: 30, r: 10 }]),
          },
          {
            t: "Chọn hai ngôn ngữ",
            x: "Chọn ngôn ngữ nguồn và đích; có nút đảo chiều.",
            tip: "Có ô tìm kiếm để tìm ngôn ngữ.",
            art: BOX.concat([{ k: "icon", n: "plus", x: 72, y: 36, size: 16 }, { k: "hot", x: 80, y: 44, r: 11 }]),
          },
          {
            t: "Nhập nội dung",
            x: "Gõ chữ, nói vào micro hoặc nhập từ tệp.",
            tip: "Tệp được nhận: Word, Excel, PowerPoint, PDF.",
            art: BOX.concat([{ k: "line", x1: 18, y1: 40, x2: 64, y2: 40, s: "m" }, { k: "line", x1: 18, y1: 52, x2: 56, y2: 52, s: "m" }, { k: "hot", x: 42, y: 42, r: 14 }]),
          },
          {
            t: "Nghe và sao chép",
            x: "Bấm loa để nghe, rồi chọn kết quả và sao chép.",
            tip: "Bấm loa hai lần thì đọc chậm hơn. Cần đọc lại bản dịch.",
            art: BOX.concat([{ k: "line", x1: 94, y1: 40, x2: 142, y2: 40, s: "m" }, { k: "hot", x: 118, y: 62, r: 10 }]),
          },
        ],
      },
    },
    {
      name: "calc",
      label: "Đếm chữ",
      info: [
        { t: "Ô số", x: "Kéo thanh hoặc gõ số ký tự của đoạn văn em muốn dịch.", sel: ".cc-in" },
        { t: "Còn lại", x: "Mỗi lần nhập tối đa 5 000 ký tự; ô này cho biết còn lại.", sel: ".cc-o" },
      ],
      params: {
        inputs: [{ id: "n", label: "Đã gõ", unit: "ký tự", min: 0, max: 5000, step: 1, value: 43 }],
        outputs: [
          { label: "Đã dùng", expr: "n*100/5000", unit: "%", dec: 1 },
          { label: "Ký tự còn lại", expr: "5000-n", dec: 0 },
        ],
        steps: ["{n}/5000 ký tự", "5000 − {n} = {5000-n:0} ký tự còn lại"],
      },
    },
    {
      name: "reveal",
      label: "Học liệu",
      info: [
        { t: "Các thẻ", x: "Mỗi thẻ là một bước tìm học liệu trên kho của Bộ.", sel: ".rv-list" },
        { t: "Chi tiết", x: "Chạm thẻ để đọc nội dung.", sel: ".rv-det" },
      ],
      params: {
        need: 4,
        items: [
          { t: "Học liệu mở", x: "Tài liệu học tập đưa lên Internet cho dùng miễn phí. Bắt đầu từ năm 2002, khi MIT mở nội dung giảng dạy.", tag: "Khái niệm" },
          { t: "igiaoduc.vn", x: "Kho học liệu của Bộ Giáo dục và Đào tạo Việt Nam.", tag: "Kho" },
          { t: "Cây thư mục", x: "Mở từng cấp: bắt đầu từ ba mục lớn, đi tới cấp ba là môn học, rồi xem các học liệu.", tag: "Tìm" },
          { t: "Học trực tuyến", x: "Chạm ảnh học liệu để xem mô tả, rồi bấm Học trực tuyến để xem bài giảng.", tag: "Xem" },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Làm xong 2 bước đầu",
      hint: "Chạm Em làm xong ở mỗi bước.",
      when: { type: "step", done: 2 },
      say: "Tốt lắm, còn hai bước nữa!",
      card: { title: "Ngôn ngữ nguồn và đích", text: "Nguồn là ngôn ngữ em cần dịch (khung trái), đích là ngôn ngữ nhận kết quả (khung phải)." },
    },
    {
      tab: 0,
      text: "Hoàn thành cả 4 bước",
      hint: "Chạm Em làm xong ở hai bước cuối.",
      when: { type: "all" },
      say: "Em đã biết dịch một đoạn văn!",
      card: { title: "Đọc lại bản dịch", text: "Máy dịch chưa trau chuốt hết; em nên đọc lại và sửa chỗ chưa tự nhiên." },
    },
    {
      tab: 0,
      text: "Muốn nghe bản dịch thì bấm biểu tượng nào?",
      hint: "Nhớ bước Nghe và sao chép.",
      ask: { type: "choice", options: ["Loa", "Micro", "Mũi tên đổi chiều", "Dấu cộng"], answer: 0 },
      say: "Đúng, nút loa!",
    },
    {
      tab: 1,
      text: "Nhập đoạn văn gần tới giới hạn, trên 4 900",
      hint: "Kéo thanh Đã gõ gần hết cỡ hoặc gõ số vào ô.",
      when: function (e) { return !!(e.v && e.v.n >= 4900); },
      say: "Sắp chạm giới hạn 5 000 ký tự rồi!",
    },
    {
      tab: 1,
      text: "Câu dài 108 ký tự còn nhập thêm được mấy?",
      hint: "Đặt Đã gõ là 108 rồi đọc ô Còn lại.",
      ask: { type: "num", label: "Số ký tự còn lại", answer: "4892" },
      say: "Đúng, 5 000 trừ 108 là 4 892!",
    },
    {
      tab: 1,
      text: "Mỗi lần nhập tối đa bao nhiêu ký tự?",
      hint: "Nhìn mẫu số trong khung hiện.",
      ask: { type: "choice", options: ["500", "1 000", "5 000", "50 000"], answer: 2 },
      say: "Giới hạn là 5 000 ký tự!",
    },
    {
      tab: 2,
      text: "Xem 2 thẻ học liệu",
      hint: "Chạm vào các thẻ trong danh sách.",
      when: { type: "view", seen: 2 },
      say: "Tài liệu mở ai cũng dùng được!",
    },
    {
      tab: 2,
      text: "Xem đủ 4 thẻ",
      hint: "Thử hai thẻ còn lại.",
      when: { type: "all" },
      say: "Em biết đường vào kho học liệu rồi!",
      card: { title: "Học liệu mở", text: "Học liệu mở là tài liệu học tập đưa lên Internet dùng miễn phí, giúp học mọi lúc, mọi nơi." },
    },
    {
      tab: 2,
      text: "Kho học liệu của Bộ Giáo dục ở địa chỉ nào?",
      hint: "Xem thẻ thứ hai.",
      ask: { type: "choice", options: ["igiaoduc.vn", "translate.google.com", "mit.edu", "youtube.com"], answer: 0 },
      say: "Đúng, igiaoduc.vn!",
    },
  ],
  cards: [],
});
})();
