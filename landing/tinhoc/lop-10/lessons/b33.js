/* Bài 33. Nghề thiết kế đồ họa máy tính (Tin học 10, Chủ đề 6). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b33", {
  head: ["Đồ họa:", "sáng tạo bằng hình và màu"],
  hero: "/tinhoc/lop-10/img/hero/b33.webp",
  title: "Nghề thiết kế đồ họa máy tính",
  fox: "Phân loại sản phẩm và ghép phần mềm nào!",
  tabs: [
    {
      name: "sortmatch",
      label: "Sản phẩm",
      info: [
        { t: "Hai nhóm", x: "Sản phẩm thiết kế đồ họa và những thứ không phải.", sel: ".sm-bins" },
        { t: "Thẻ", x: "Chạm một thẻ rồi chạm nhóm em chọn.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "dh", label: "Đồ họa" },
          { id: "kh", label: "Không phải" },
        ],
        items: [
          { id: "a", label: "Logo", bin: "dh" },
          { id: "b", label: "Áp phích", bin: "dh" },
          { id: "c", label: "Tờ rơi", bin: "dh" },
          { id: "d", label: "Bìa sách", bin: "dh" },
          { id: "e", label: "Bản nhạc", bin: "kh" },
          { id: "f", label: "Mã nguồn", bin: "kh" },
        ],
      },
    },
    {
      name: "sortmatch",
      label: "Phần mềm",
      info: [
        { t: "Ghép cặp", x: "Mỗi phần mềm nhận đúng một công dụng.", sel: ".sm-bins" },
        { t: "Công dụng", x: "Chạm công dụng rồi chạm phần mềm phù hợp.", sel: ".sm-pool" },
      ],
      params: {
        pairs: [
          { a: "Illustrator", b: "Vẽ vector" },
          { a: "Photoshop", b: "Sửa ảnh" },
          { a: "InDesign", b: "Dàn trang" },
          { a: "AutoCAD", b: "Bản vẽ kĩ thuật" },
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
            q: "Thiết kế đồ họa gồm những thao tác nào?",
            options: [{ label: "Chỉ vẽ tay" }, { label: "Tạo, chọn, sắp xếp thành phần", ok: true }, { label: "Chỉ chọn màu" }],
            explain: "Người thiết kế chọn, vẽ, cắt, ghép và sắp xếp các thành phần thành sản phẩm hoàn chỉnh.",
          },
          {
            q: "Điều không thể thiếu với người thiết kế?",
            options: [{ label: "Biết nhiều nhạc cụ" }, { label: "Sáng tạo, cảm nhận cái đẹp", ok: true }, { label: "Chỉ giỏi toán" }],
            explain: "Phần mềm và kiến thức rộng rất cần, nhưng sáng tạo và cảm nhận cái đẹp là cốt lõi của nghề.",
          },
          {
            q: "Phần mềm nào dùng để dàn trang sách, tạp chí?",
            options: [{ label: "InDesign", ok: true }, { label: "AutoCAD" }, { label: "Bảng tính" }],
            explain: "InDesign chuyên dàn trang. AutoCAD dùng cho bản vẽ kĩ thuật.",
          },
          {
            q: "Nghề nào gắn nhất với bản vẽ thiết kế công trình?",
            options: [{ label: "Thợ may" }, { label: "Phát thanh viên" }, { label: "Kiến trúc sư", ok: true }, { label: "Thư kí" }],
            explain: "Kiến trúc sư làm bản vẽ thiết kế, nên rất gần với tư duy thiết kế đồ họa.",
          },
          {
            q: "Kênh nào giúp em tìm tin tuyển dụng?",
            options: [{ label: "Trang việc làm", ok: true }, { label: "Máy in" }, { label: "Bàn phím" }],
            explain: "Em có thể tìm trên công cụ tìm kiếm hoặc trang việc làm. Thông tin đổi theo thời gian nên cần kiểm tra lại.",
          },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Xếp 3 thẻ vào đúng nhóm",
      hint: "Chạm một thẻ, rồi chạm Đồ họa hoặc Không phải.",
      when: { type: "value", v: 3 },
      say: "Logo, áp phích, tờ rơi là đồ họa!",
    },
    {
      tab: 0,
      text: "Xếp nốt các thẻ còn lại",
      hint: "Bản nhạc và mã nguồn không phải sản phẩm đồ họa.",
      when: { type: "done" },
      say: "Em nhận ra sản phẩm đồ họa rồi!",
      card: { title: "Thiết kế đồ họa", text: "Là sắp xếp hình ảnh, chữ và màu sắc để truyền thông điệp hấp dẫn. Sản phẩm: logo, áp phích, tờ rơi, bìa sách, trang web." },
    },
    {
      tab: 1,
      text: "Ghép 2 công dụng vào đúng phần mềm",
      hint: "Chạm một công dụng, rồi chạm tên phần mềm.",
      when: { type: "value", v: 2 },
      say: "Mỗi phần mềm có thế mạnh riêng!",
    },
    {
      tab: 1,
      text: "Ghép nốt các cặp còn lại",
      hint: "InDesign dàn trang, AutoCAD vẽ bản vẽ kĩ thuật.",
      when: { type: "done" },
      say: "Đủ bốn phần mềm!",
      card: { title: "Chọn đúng công cụ", text: "Vector hợp với logo, bitmap hợp với ảnh chụp. Người thiết kế thường dùng phối hợp vài phần mềm." },
    },
    {
      tab: 1,
      text: "Cần chỉnh màu một bức ảnh chụp, chọn phần mềm?",
      hint: "Ảnh chụp là ảnh bitmap.",
      ask: { type: "choice", options: ["Photoshop", "AutoCAD", "InDesign"], answer: 0 },
      say: "Đúng, Photoshop sửa ảnh!",
    },
    {
      tab: 2,
      text: "Trả lời đúng câu đầu tiên",
      hint: "Chọn mục nêu đủ các thao tác.",
      when: { type: "answer", q: 0, ok: true },
      say: "Tạo, chọn và sắp xếp!",
    },
    {
      tab: 2,
      text: "Trả lời hết 5 câu ôn nhanh",
      hint: "Bấm Câu tiếp sau mỗi câu đúng.",
      when: { type: "done" },
      say: "Em hiểu nghề thiết kế đồ họa rồi!",
      card: { title: "Học và việc làm", text: "Có thể học ở trung tâm, trường nghề hoặc đại học, cao đẳng về mĩ thuật, kiến trúc, thiết kế, công nghệ thông tin. Thông tin tuyển sinh đổi theo năm." },
    },
  ],
  cards: [],
});
