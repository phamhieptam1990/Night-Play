/* Bài 10. Thực hành khai thác tài nguyên trên Internet (Tin học 10, Chủ đề 2). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
TH.defineLesson("b10", {
  head: ["Khai thác mạng:", "dịch thuật và học liệu mở"],
  hero: "/tinhoc/lop-10/img/hero/b10.webp",
  title: "Thực hành khai thác tài nguyên trên Internet",
  fox: "Dịch một câu rồi tìm học liệu mở nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b10-1.svg", alt: "Hai khung chữ có mũi tên đổi chiều", t: "**Dịch** trực tuyến", x: "Chọn ngôn ngữ **nguồn** và **đích**, nhập chữ, tệp hoặc giọng nói. Máy dịch chưa trau chuốt hết.", ex: "Nên đọc lại và sửa chỗ chưa tự nhiên." },
    { img: "/tinhoc/lop-10/img/learn/b10-2.svg", alt: "Thanh địa chỉ trình duyệt có đường dẫn", t: "**URL** và tên miền", x: "Mỗi trang web có địa chỉ **URL**. Tên miền dễ nhớ hơn dãy số **IP** của máy chủ.", ex: "igiaoduc.vn là tên miền kho học liệu của Bộ." },
    { img: "/tinhoc/lop-10/img/learn/b10-3.svg", alt: "Quả cầu DNS nối trình duyệt và máy chủ", t: "**DNS** làm gì?", x: "Máy chủ **DNS** đổi tên miền thành địa chỉ IP. Có IP rồi, trình duyệt xin **trang web** từ máy chủ.", ex: "Giống tra danh bạ trước khi gọi điện." },
    { img: "/tinhoc/lop-10/img/learn/b10-4.svg", alt: "Cuốn sách mở dưới đám mây", t: "**Học liệu mở**", x: "Tài liệu học tập đưa lên Internet cho dùng **miễn phí**. Tìm ở igiaoduc.vn theo cây thư mục.", ex: "Năm 2002, MIT mở nội dung giảng dạy." },
  ],
  tabs: [
    {
      name: "netsim",
      label: "URL",
      info: [
        { t: "Đường đi", x: "Trình duyệt hỏi **DNS** địa chỉ, rồi xin trang từ máy chủ.", sel: ".ns-stage" },
        { t: "Chặng tiếp", x: "Bấm nút phát để gói tin đi một chặng.", sel: ".ns-foot" },
      ],
      params: {
        mode: "url",
        finish: "Xong! Trang web đã về **trình duyệt** sau bốn chặng.",
        nodes: [
          { id: "pc", type: "pc", label: "Trình duyệt", x: 12, y: 50 },
          { id: "rt", type: "router", label: "Router", x: 40, y: 50 },
          { id: "dns", type: "dns", label: "DNS", x: 80, y: 22 },
          { id: "sv", type: "server", label: "Máy chủ web", x: 80, y: 78 },
        ],
        links: [["pc", "rt"], ["rt", "dns"], ["rt", "sv"]],
        tasks: [
          { from: "pc", to: "dns", t: "**1.** Hỏi DNS địa chỉ của tên miền", x: "Máy chưa biết IP của igiaoduc.vn." },
          { from: "dns", to: "pc", t: "**2.** DNS trả về địa chỉ **IP**", x: "DNS như danh bạ: tên đổi thành số." },
          { from: "pc", to: "sv", t: "**3.** Xin **trang web** từ máy chủ", x: "Gửi yêu cầu tới địa chỉ IP đó." },
          { from: "sv", to: "pc", t: "**4.** Máy chủ gửi trang về", x: "Trang hiện lên màn hình." },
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
      text: "Gửi 2 chặng đầu: hỏi **DNS** rồi nhận IP",
      hint: "Bấm nút phát hai lần.",
      when: { type: "value", v: 2 },
      say: "Có địa chỉ IP rồi, đi tìm trang thôi!",
      card: { title: "DNS", text: "**DNS** đổi tên miền dễ nhớ thành địa chỉ **IP** mà máy tính hiểu, như danh bạ điện thoại." },
    },
    {
      tab: 0,
      text: "Hoàn thành cả **4 chặng** tới trang web",
      hint: "Bấm nút phát cho tới khi xong.",
      when: { type: "done" },
      say: "Trang web đã về trình duyệt!",
      card: { title: "Từ URL tới trang", text: "Trình duyệt hỏi **DNS** lấy địa chỉ IP, rồi xin trang từ **máy chủ web** và hiện lên màn hình." },
    },
    {
      tab: 0,
      text: "Tắt **DNS** rồi thử gửi lại chặng đầu",
      hint: "Chạm nút phích cắm, chạm DNS, rồi quay về nút phát.",
      when: { type: "send", from: "pc", to: "dns", ok: false },
      say: "Tắt DNS thì không tìm được địa chỉ!",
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
