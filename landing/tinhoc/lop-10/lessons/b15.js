/* Bài 15. Hoàn thiện hình ảnh đồ họa (Tin học 10, Chủ đề 4, Inkscape). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var PG = [{ k: "rect", x: 52, y: 4, w: 56, h: 82, r: 3, f: "p", s: "i" }];
TH.defineLesson("b15", {
  head: ["Tờ rơi:", "ghép hình và xuất PNG"],
  hero: "/tinhoc/lop-10/img/hero/b15.webp",
  title: "Hoàn thiện hình ảnh đồ họa",
  fox: "Dựng tờ rơi từng bước rồi xuất ảnh nào!",
  tabs: [
    {
      name: "stepguide",
      label: "Tờ rơi",
      info: [
        { t: "Sáu bước", x: "Dựng tờ rơi từ nền đến xuất ảnh.", sel: ".sg-pips" },
        { t: "Hình mẫu", x: "Vòng nhấp nháy chỉ phần đang làm.", sel: ".sg-art" },
      ],
      params: {
        doneLabel: "Em làm xong",
        steps: [
          { t: "Nền và dây cờ", x: "Union tam giác thành dây, Difference cắt răng.", tip: "Thêm dải vàng dưới.",
            art: PG.concat([{ k: "rect", x: 54, y: 6, w: 52, h: 52, f: "a" }, { k: "rect", x: 54, y: 66, w: 52, h: 18, f: "o" },
              { k: "path", d: "M56 8 L68 8 L62 20 Z M72 8 L84 8 L78 20 Z M88 8 L100 8 L94 20 Z", f: "p" }, { k: "hot", x: 80, y: 32, r: 14 }]) },
          { t: "Sách và giá sách", x: "Gáy sách là chữ nhật có dải chuyển sắc.", tip: "Sao chép, đổi cỡ và màu.",
            art: PG.concat([{ k: "rect", x: 62, y: 34, w: 10, h: 28, f: "m" }, { k: "rect", x: 74, y: 40, w: 10, h: 22, f: "a" }, { k: "rect", x: 58, y: 62, w: 44, h: 4, f: "i" },
              { k: "hot", x: 80, y: 48, r: 12 }]) },
          { t: "Văn bản", x: "Mỗi đoạn chữ là một đối tượng riêng.", tip: "Tên hội chợ to nhất.",
            art: PG.concat([{ k: "text", x: 80, y: 30, t: "HỘI SÁCH", size: 7, f: "i" }, { k: "text", x: 80, y: 42, t: "8H – 21H", size: 6, f: "m" }, { k: "hot", x: 80, y: 28, r: 14 }]) },
          { t: "Bong bóng", x: "Elip và tam giác chồng nhau, rồi Union.", tip: "Đặt chữ vào, chỉnh lớp.",
            art: PG.concat([{ k: "circle", x: 80, y: 40, r: 14, f: "o" }, { k: "path", d: "M74 50 L72 62 L84 52 Z", f: "o" }, { k: "hot", x: 80, y: 42, r: 16 }]) },
          { t: "Nét đứt", x: "Đường Pen, Width = 1, chọn kiểu Dashes.", tip: "Ngăn thời gian và địa điểm.",
            art: PG.concat([{ k: "line", x1: 58, y1: 46, x2: 66, y2: 46, s: "i" }, { k: "line", x1: 72, y1: 46, x2: 80, y2: 46, s: "i" }, { k: "line", x1: 86, y1: 46, x2: 94, y2: 46, s: "i" },
              { k: "hot", x: 80, y: 46, r: 16 }]) },
          { t: "Xuất PNG", x: "File, Export PNG Image, chọn vùng xuất.", tip: "Phím tắt Shift + Ctrl + E.",
            art: PG.concat([{ k: "text", x: 80, y: 50, t: "PNG", size: 14, f: "a" }, { k: "hot", x: 80, y: 46, r: 16 }]) },
        ],
      },
    },
    {
      name: "vecedit",
      label: "Xuất PNG",
      info: [
        { t: "Kích thước", x: "Chọn hoặc gõ chiều rộng, chiều cao tự theo tỉ lệ 3 : 2.", sel: ".ve-xrow" },
        { t: "Điểm ảnh", x: "Rộng × cao là số điểm ảnh; càng nhiều tệp càng nặng.", sel: ".ve-xbox" },
      ],
      params: { tools: ["export"], export: { w: 600, ratio: [3, 2], sizes: [100, 300, 800, 1600], svgKB: 2 } },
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
            q: "Union dùng để làm gì?",
            options: [{ label: "Gộp thành một hình", ok: true }, { label: "Cắt bỏ phần chung" }, { label: "Đổi màu hình" }],
            explain: "Union hợp nhiều hình thành một hình liền.",
          },
          {
            q: "Difference cho kết quả nào?",
            options: [{ label: "Hình dưới trừ phần chồng của hình trên", ok: true }, { label: "Chỉ phần chung" }, { label: "Hai hình tách rời" }],
            explain: "Difference lấy hình ở dưới rồi cắt đi phần bị hình trên chồng vào.",
          },
          {
            q: "Muốn co giãn nhiều hình cùng lúc nên dùng lệnh gì?",
            options: [{ label: "Group", ok: true }, { label: "Duplicate" }, { label: "Dashes" }],
            explain: "Group gom nhiều đối tượng thành một; Ungroup để tách lại.",
          },
          {
            q: "Vùng xuất Selection xuất những gì?",
            options: [{ label: "Cả trang in" }, { label: "Đối tượng đang chọn", ok: true }, { label: "Mọi tệp trong máy" }],
            explain: "Selection chỉ xuất phần em đang chọn.",
          },
          {
            q: "Xuất PNG từ Inkscape thì tệp là loại ảnh nào?",
            options: [{ label: "Vectơ" }, { label: "Bitmap", ok: true }, { label: "Âm thanh" }],
            explain: "PNG là ảnh điểm ảnh (bitmap), nên phóng to sẽ vỡ hạt.",
          },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Làm xong 3 bước đầu của tờ rơi",
      hint: "Chạm Em làm xong ở mỗi bước.",
      when: { type: "step", done: 3 },
      say: "Nền, sách và chữ đã xong!",
      card: { title: "Chia nhóm đối tượng", text: "Tờ rơi chia thành các nhóm nhỏ: nền, dây cờ, sách, chữ, bong bóng, nét đứt. Làm từng nhóm cho dễ." },
    },
    {
      tab: 0,
      text: "Hoàn thành cả 6 bước",
      hint: "Chạm Em làm xong ở các bước còn lại.",
      when: { type: "all" },
      say: "Tờ rơi hoàn thành!",
      card: { title: "Union và Difference", text: "Union gộp hình; Difference cắt hình dưới theo hình trên. Dùng để tạo răng cưa và bong bóng." },
    },
    {
      tab: 1,
      text: "Chọn chiều rộng 300 px",
      hint: "Chạm nút 300 ở hàng kích thước.",
      when: { type: "export", w: 300 },
      say: "Ảnh 300 × 200 px!",
    },
    {
      tab: 1,
      text: "Xuất to nhất: chọn 1600 px",
      hint: "Chạm nút 1600; xem dung lượng.",
      when: { type: "export", w: 1600 },
      say: "To hơn thì tệp nặng hơn nhiều!",
      card: { title: "Vectơ và PNG", text: "Tệp vectơ nhỏ và không đổi khi phóng. Ảnh PNG càng nhiều điểm ảnh thì càng nặng." },
    },
    {
      tab: 1,
      text: "Ảnh 300 × 200 px có bao nhiêu điểm ảnh?",
      hint: "Rộng nhân cao.",
      ask: { type: "num", label: "Số điểm ảnh", answer: "60000" },
      say: "300 × 200 = 60 000 điểm ảnh!",
    },
    {
      tab: 2,
      text: "Trả lời đúng cả 5 câu",
      hint: "Sai thì thử lại đáp án khác.",
      when: { type: "done" },
      say: "Em hoàn thiện được hình đồ họa rồi!",
    },
  ],
  cards: [
    { when: { type: "step", done: 1 }, title: "Bắt đầu từ nền", text: "Nền vẽ trước nằm lớp dưới; các chi tiết vẽ sau sẽ nằm lên trên." },
  ],
});
})();
