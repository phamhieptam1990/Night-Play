/* Bài 12. Phần mềm thiết kế đồ họa (Tin học 10, Chủ đề 4, Inkscape). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b12", {
  head: ["Đồ họa:", "bitmap, vectơ và lớp"],
  hero: "/tinhoc/lop-10/img/hero/b12.webp",
  title: "Phần mềm thiết kế đồ họa",
  fox: "Phân biệt bitmap với vectơ rồi xếp lớp nào!",
  tabs: [
    {
      name: "sortmatch",
      label: "Phần mềm",
      info: [
        { t: "Hai phần mềm", x: "Inkscape vẽ vectơ, GIMP chỉnh ảnh bitmap.", sel: ".sm-bins" },
        { t: "Thẻ việc", x: "Chạm một việc rồi chạm phần mềm hợp với nó.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "ink", label: "Inkscape" },
          { id: "gimp", label: "GIMP" },
        ],
        items: [
          { id: "a", label: "Logo in nhiều cỡ", bin: "ink" },
          { id: "b", label: "Biển quảng cáo", bin: "ink" },
          { id: "c", label: "Bản vẽ kĩ thuật", bin: "ink" },
          { id: "d", label: "Chỉnh ảnh chụp", bin: "gimp" },
          { id: "e", label: "Xóa mụn, đổi nền", bin: "gimp" },
          { id: "f", label: "Làm ảnh sáng hơn", bin: "gimp" },
        ],
      },
    },
    {
      name: "vecedit",
      label: "Phóng, lớp",
      info: [
        { t: "Hai ảnh", x: "Ảnh bitmap vỡ hạt, ảnh vectơ vẫn nét khi phóng.", sel: ".ve-body" },
        { t: "Chọn công cụ", x: "Chuyển giữa Phóng và Lớp ở thanh trên.", sel: ".thw-seg" },
      ],
      params: { tools: ["zoom", "layers"], zoom: { max: 8, px: 16 } },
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
            q: "Ảnh chụp bằng điện thoại là đồ họa gì?",
            options: [{ label: "Bitmap", ok: true }, { label: "Vectơ" }, { label: "Đường nét" }],
            explain: "Ảnh chụp gồm các điểm ảnh (pixel), mỗi điểm một màu.",
          },
          {
            q: "Logo cần in từ thẻ nhỏ đến biển lớn. Nên dùng gì?",
            options: [{ label: "Đồ họa bitmap" }, { label: "Đồ họa vectơ", ok: true }, { label: "Cả hai như nhau" }],
            explain: "Vectơ lưu bằng công thức hình nên phóng to không vỡ.",
          },
          {
            q: "Muốn đặt màu VIỀN khi chọn màu, giữ phím nào?",
            options: [{ label: "Shift", ok: true }, { label: "Ctrl" }, { label: "Alt" }],
            explain: "Chọn thường là màu tô (Fill); giữ Shift là màu viền (Stroke).",
          },
          {
            q: "Chữ nhật quốc kì tỉ lệ 2 : 3, rộng 200 px thì dài?",
            options: [{ label: "133 px" }, { label: "300 px", ok: true }, { label: "400 px" }],
            explain: "200 × 3 ÷ 2 = 300 px.",
          },
          {
            q: "Inkscape lưu hình vẽ theo định dạng nào?",
            options: [{ label: "SVG", ok: true }, { label: "PNG" }, { label: "MP3" }],
            explain: "SVG là tệp vectơ, mở lại vẫn sửa được từng đối tượng.",
          },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Xếp 3 việc vào đúng phần mềm",
      hint: "Chạm thẻ việc, rồi chạm Inkscape hoặc GIMP.",
      when: { type: "value", v: 3 },
      say: "Mỗi việc có phần mềm hợp riêng!",
      card: { title: "Inkscape và GIMP", text: "Inkscape vẽ đồ họa vectơ, GIMP xử lí ảnh bitmap. Cả hai đều miễn phí." },
    },
    {
      tab: 0,
      text: "Xếp nốt các thẻ còn lại",
      hint: "Sai thì thẻ quay về, em thử phần mềm kia.",
      when: { type: "done" },
      say: "Em chọn đúng công cụ rồi!",
    },
    {
      tab: 1,
      text: "Phóng to hình lên từ 4 lần",
      hint: "Kéo thanh Phóng sang phải, so hai ảnh.",
      when: { type: "zoom", z: { gte: 4 } },
      say: "Bitmap vỡ hạt, vectơ vẫn nét!",
      card: { title: "Bitmap vỡ hạt", text: "Ảnh bitmap là lưới điểm ảnh; phóng to thì các điểm to ra thành khối vuông." },
    },
    {
      tab: 1,
      text: "Đồ họa nào phóng to bị vỡ hạt?",
      hint: "Nhìn lại hai ảnh khi phóng.",
      ask: { type: "choice", options: ["Bitmap", "Vectơ", "Cả hai"], answer: 0 },
      say: "Đúng, bitmap!",
    },
    {
      tab: 1,
      text: "Chọn Lớp, đưa Dưa hấu lên trên cùng",
      hint: "Chạm Dưa hấu rồi bấm ▲ Lên.",
      when: { type: "layer", top: "melon" },
      say: "Dưa hấu che các quả khác rồi!",
      card: { title: "Lớp đối tượng", text: "Hình vẽ sau nằm lớp trên và che hình vẽ trước. Có thể đổi thứ tự bằng nút Lên, Xuống." },
    },
    {
      tab: 1,
      text: "Ẩn lớp trên cùng để thấy lớp dưới",
      hint: "Bấm nút Ẩn.",
      when: { type: "layer", act: "hide" },
      say: "Lớp dưới hiện ra!",
    },
    {
      tab: 1,
      text: "Bông hoa 8 cánh đều: mỗi cánh xoay thêm bao nhiêu độ?",
      hint: "Một vòng đầy là 360 độ.",
      ask: { type: "num", label: "Số độ", answer: "45" },
      say: "360 ÷ 8 = 45 độ!",
    },
    {
      tab: 2,
      text: "Trả lời đúng cả 5 câu",
      hint: "Sai thì thử lại đáp án khác.",
      when: { type: "done" },
      say: "Em nắm chắc phần mềm đồ họa rồi!",
    },
  ],
  cards: [
    { when: { type: "zoom", z: { gte: 7 } }, title: "Điểm ảnh", text: "Ảnh 16 × 16 chỉ có 256 điểm ảnh, nên phóng to thấy rõ từng ô." },
    { when: { type: "layer", act: "move" }, title: "Z-order", text: "Thứ tự chồng của các đối tượng gọi là lớp (z-order)." },
  ],
});
