/* Bài 12. Phần mềm thiết kế đồ họa (Tin học 10, Chủ đề 4, Inkscape). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b12", {
  head: ["Đồ họa:", "bitmap, vectơ và lớp"],
  hero: "/tinhoc/lop-10/img/hero/b12.webp",
  title: "Phần mềm thiết kế đồ họa",
  fox: "Phân biệt bitmap với vectơ rồi xếp lớp nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b12-1.svg", alt: "Lưới ô vuông màu ghép thành hình trái tim", t: "Ảnh **bitmap**", x: "Ảnh bitmap là lưới các **điểm ảnh**, mỗi điểm một màu. Ảnh chụp bằng điện thoại thuộc loại này.", ex: "Phóng ảnh chụp thật to sẽ thấy các ô vuông." },
    { img: "/tinhoc/lop-10/img/learn/b12-2.svg", alt: "Hình trái tim có viền cong mượt và hai điểm neo", t: "Đồ hoạ **vectơ**", x: "Ảnh vectơ lưu bằng công thức của đường và hình, nên phóng to hay thu nhỏ vẫn nét.", ex: "Logo in được từ thẻ nhỏ đến biển lớn." },
    { img: "/tinhoc/lop-10/img/learn/b12-3.svg", alt: "Hai khung: ảnh vỡ ô vuông và hình tròn vẫn mịn", t: "Chọn **Inkscape** hay **GIMP**", x: "Inkscape vẽ vectơ, còn GIMP chỉnh ảnh bitmap. Chọn đúng phần mềm theo loại việc.", ex: "Vẽ logo dùng Inkscape, chỉnh ảnh chụp dùng GIMP." },
    { img: "/tinhoc/lop-10/img/learn/b12-4.svg", alt: "Ba tấm kính xếp chồng, mỗi tấm một hình", t: "Xếp **lớp** đồ hoạ", x: "Mỗi lớp giữ một phần của tranh. Em sửa hay đổi thứ tự một lớp mà không làm hỏng lớp khác.", ex: "Hình ngôi sao nằm trên nền xanh, dời sao mà nền vẫn yên." },
  ],
  tabs: [
    {
      name: "sortmatch",
      label: "Phần mềm",
      info: [
        { t: "Hai phần mềm", x: "Inkscape vẽ vectơ, GIMP chỉnh ảnh bitmap.", sel: ".sm-bins" },
        { t: "Thẻ việc", x: "Chạm một việc rồi chạm phần mềm hợp với nó.", sel: ".sm-pool" },
      ],
      params: {
        skin: "toolbox",
        prompt: "Mỗi việc hợp với **phần mềm** nào?",
        bins: [
          { id: "ink", label: "**Inkscape**", sub: "vẽ vectơ", icon: "palette", art: 1 },
          { id: "gimp", label: "**GIMP**", sub: "chỉnh ảnh bitmap", icon: "photo", art: 3 },
        ],
        items: [
          { id: "a", label: "Logo in **nhiều cỡ**", sub: "phóng không vỡ", icon: "flag", bin: "ink" },
          { id: "b", label: "**Biển** quảng cáo", sub: "to bằng tấm bạt", icon: "building", bin: "ink" },
          { id: "c", label: "Bản vẽ **kĩ thuật**", sub: "nét chính xác", icon: "tool", bin: "ink" },
          { id: "d", label: "Chỉnh **ảnh chụp**", sub: "từ điện thoại", icon: "camera", bin: "gimp" },
          { id: "e", label: "Xóa **mụn**, đổi nền", sub: "sửa từng điểm ảnh", icon: "photo", bin: "gimp" },
          { id: "f", label: "Làm ảnh **sáng** hơn", sub: "chỉnh độ sáng", icon: "bulb", bin: "gimp" },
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
        skin: "cards",
        questions: [
          {
            q: "Ảnh **chụp bằng điện thoại** là đồ họa gì?",
            options: [{ label: "**Bitmap**", sub: "lưới điểm ảnh", icon: "photo", ok: true }, { label: "Vectơ", sub: "công thức hình", icon: "shield" }, { label: "Đường nét", sub: "chỉ có viền", icon: "wave" }],
            explain: "Ảnh chụp gồm các **điểm ảnh** (pixel), mỗi điểm một màu.",
          },
          {
            q: "Logo cần in từ thẻ nhỏ đến biển lớn. Nên dùng gì?",
            options: [{ label: "Đồ họa bitmap", icon: "photo" }, { label: "Đồ họa **vectơ**", icon: "shield", ok: true }, { label: "Cả hai như nhau", icon: "puzzle" }],
            explain: "Vectơ lưu bằng **công thức hình** nên phóng to không vỡ.",
          },
          {
            q: "Chạm vào công cụ vẽ **hình chữ nhật**.",
            scene: "toolbar",
            sceneAlt: "Thanh công cụ vẽ có 6 công cụ",
            hot: [
              { id: "sel", label: "Công cụ Chọn", x: 3, y: 26, w: 14, h: 48 },
              { id: "node", label: "Công cụ Nút", x: 19, y: 26, w: 14, h: 48 },
              { id: "rect", label: "Công cụ Chữ nhật", x: 35, y: 26, w: 14, h: 48, ok: true },
              { id: "circ", label: "Công cụ Tròn", x: 51, y: 26, w: 14, h: 48 },
              { id: "txt", label: "Công cụ Chữ", x: 67, y: 26, w: 14, h: 48 },
              { id: "pen", label: "Công cụ Bút Bézier", x: 83, y: 26, w: 14, h: 48 },
            ],
            explain: "Công cụ **chữ nhật** vẽ khối vuông và chữ nhật; giữ Ctrl để ra hình vuông.",
          },
          {
            q: "Muốn đặt màu **VIỀN** khi chọn màu, giữ phím nào?",
            options: [{ label: "**Shift**", icon: "key", ok: true }, { label: "Ctrl", icon: "key" }, { label: "Alt", icon: "key" }],
            explain: "Chọn thường là màu tô (Fill); giữ **Shift** là màu viền (Stroke).",
          },
          {
            q: "Chạm vào công cụ **Nút** để sửa điểm neo của đường.",
            scene: "toolbar",
            sceneAlt: "Thanh công cụ vẽ có 6 công cụ",
            hot: [
              { id: "sel", label: "Công cụ Chọn", x: 3, y: 26, w: 14, h: 48 },
              { id: "node", label: "Công cụ Nút", x: 19, y: 26, w: 14, h: 48, ok: true },
              { id: "rect", label: "Công cụ Chữ nhật", x: 35, y: 26, w: 14, h: 48 },
              { id: "circ", label: "Công cụ Tròn", x: 51, y: 26, w: 14, h: 48 },
              { id: "txt", label: "Công cụ Chữ", x: 67, y: 26, w: 14, h: 48 },
              { id: "pen", label: "Công cụ Bút Bézier", x: 83, y: 26, w: 14, h: 48 },
            ],
            explain: "Công cụ **Nút** (phím N) cho em dời từng điểm neo của đường.",
          },
          {
            q: "Chữ nhật quốc kì tỉ lệ 2 : 3, rộng 200 px thì **dài**?",
            options: [{ label: "133 px", icon: "textsize" }, { label: "**300 px**", icon: "textsize", ok: true }, { label: "400 px", icon: "textsize" }],
            explain: "200 × 3 ÷ 2 = **300 px**.",
          },
          {
            q: "Inkscape lưu hình vẽ theo **định dạng** nào?",
            options: [{ label: "**SVG**", sub: "tệp vectơ", icon: "file", ok: true }, { label: "PNG", sub: "tệp ảnh bitmap", icon: "photo" }, { label: "MP3", sub: "tệp âm thanh", icon: "music" }],
            explain: "SVG là tệp vectơ, mở lại vẫn **sửa được** từng đối tượng.",
          },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Xếp 3 việc vào đúng **phần mềm**",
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
      text: "Trả lời đúng cả 7 câu, có 2 câu **chạm vào hình**",
      hint: "Câu có hình thì chạm thẳng vào công cụ. Sai thì thử lại.",
      when: { type: "done" },
      say: "Em nắm chắc phần mềm đồ họa rồi!",
    },
  ],
  cards: [
    { when: { type: "zoom", z: { gte: 7 } }, title: "Điểm ảnh", text: "Ảnh 16 × 16 chỉ có 256 điểm ảnh, nên phóng to thấy rõ từng ô." },
    { when: { type: "layer", act: "move" }, title: "Z-order", text: "Thứ tự chồng của các đối tượng gọi là lớp (z-order)." },
  ],
});
