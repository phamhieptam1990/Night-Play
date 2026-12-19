/* Bài 33. Nghề thiết kế đồ họa máy tính (Tin học 10, Chủ đề 6). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b33", {
  head: ["Đồ họa:", "sáng tạo bằng hình và màu"],
  hero: "/tinhoc/lop-10/img/hero/b33.webp",
  title: "Nghề thiết kế đồ họa máy tính",
  fox: "Phân loại sản phẩm và ghép phần mềm nào!",
  learn: [
    {
      img: "/tinhoc/lop-10/img/learn/b33-1.svg",
      alt: "Logo, áp phích và tờ rơi",
      t: "Sản phẩm **đồ họa**",
      x: "Thiết kế đồ họa sắp xếp hình, chữ và màu để truyền thông điệp. Logo, áp phích, tờ rơi, bìa sách đều là sản phẩm.",
      ex: "Áp phích hội chợ",
    },
    {
      img: "/tinhoc/lop-10/img/learn/b33-2.svg",
      alt: "Ảnh vector mịn và ảnh bitmap vỡ hạt",
      t: "**Vector** và **bitmap**",
      x: "Ảnh vector lưu bằng đường nét, phóng to vẫn mịn. Ảnh bitmap là lưới điểm ảnh nên phóng to sẽ vỡ hạt.",
      ex: "Logo hợp vector",
    },
    {
      img: "/tinhoc/lop-10/img/learn/b33-3.svg",
      alt: "Bố cục áp phích gồm hình, tiêu đề, chữ, logo",
      t: "**Bố cục** cân đối",
      x: "Hình lớn thu hút mắt, tiêu đề nổi bật, chữ ngắn gọn và logo nhỏ ở góc. Mỗi thành phần có chỗ riêng.",
      ex: "Hình trên, chữ dưới",
    },
    {
      img: "/tinhoc/lop-10/img/learn/b33-4.svg",
      alt: "Bảng màu và cây bút",
      t: "**Sáng tạo** cùng phần mềm",
      x: "Mỗi phần mềm có thế mạnh riêng: vẽ vector, sửa ảnh, dàn trang. Người thiết kế phối hợp chúng theo ý tưởng.",
      ex: "Vẽ, sửa, dàn trang",
    },
  ],
  tabs: [
    {
      name: "sortmatch",
      label: "Sản phẩm",
      icon: "photo",
      info: [
        { t: "Hai nhóm", x: "Sản phẩm thiết kế đồ họa và những thứ không phải.", sel: ".sm-bins" },
        { t: "Thẻ", x: "Chạm một thẻ rồi chạm nhóm em chọn.", sel: ".sm-pool" },
      ],
      params: {
        skin: "desk",
        bins: [
          { id: "dh", label: "Đồ họa", art: 1 },
          { id: "kh", label: "Không phải", art: 2 },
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
      name: "assemble",
      label: "Dựng poster",
      icon: "puzzle",
      info: [
        { t: "Khung áp phích", x: "Bốn ô nét đứt là chỗ của **hình**, **tiêu đề**, **chữ** và **logo**.", sel: ".as-stage" },
        { t: "Khối nội dung", x: "Chạm một khối rồi chạm ô. Có một khối **không** nên đặt vào.", sel: ".as-dock" },
      ],
      params: {
        scene: "poster",
        mode: "layout",
        prompt: "Dựng **áp phích** từ 4 khối.",
        done: "Áp phích đã dựng xong!",
        slots: [
          { id: "pic", x: 4, y: 6, w: 50, h: 88, label: "Hình chính", icon: "photo" },
          { id: "head", x: 58, y: 6, w: 38, h: 29, label: "Tiêu đề", icon: "textsize" },
          { id: "txt", x: 58, y: 38, w: 38, h: 29, label: "Chữ", icon: "file" },
          { id: "logo", x: 58, y: 70, w: 38, h: 24, label: "Logo", icon: "flag" },
        ],
        parts: [
          { id: "pic", label: "Hình", slot: "pic", why: "**Hình lớn** chiếm nửa áp phích, thu hút mắt người xem.", hint: "Khối to nhất cần ô to nhất." },
          { id: "head", label: "Tiêu đề", slot: "head", why: "**Tiêu đề** to, rõ, đặt trên cùng cột chữ.", hint: "Dòng chữ lớn nằm đầu cột bên phải." },
          { id: "txt", label: "Chữ", slot: "txt", why: "Đoạn **chữ** ngắn nằm giữa cột, dưới tiêu đề.", hint: "Chữ ngắn đặt dưới tiêu đề." },
          { id: "logo", label: "Logo", slot: "logo", why: "**Logo** nhỏ, đặt cuối cột để nhận diện.", hint: "Logo nhỏ đặt ở ô thấp nhất." },
        ],
        decoys: [{ id: "deco", label: "Nền mờ", icon: "photo", hint: "Hình nền lớn sẽ **che chữ**, để sau." }],
      },
    },
    {
      name: "sortmatch",
      label: "Phần mềm",
      icon: "tool",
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
      icon: "bulb",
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
      text: "Dựng áp phích: đặt đủ 4 khối vào ô",
      hint: "Hình to bên trái, logo nhỏ ở cuối cột.",
      when: { type: "done" },
      say: "Áp phích đã có bố cục cân đối!",
      card: { title: "Bố cục áp phích", text: "Hình lớn chiếm một nửa, bên cạnh là tiêu đề, chữ ngắn và logo nhỏ ở cuối. Khối trang trí quá to sẽ che chữ." },
    },
    {
      tab: 2,
      text: "Ghép 2 công dụng vào đúng phần mềm",
      hint: "Chạm một công dụng, rồi chạm tên phần mềm.",
      when: { type: "value", v: 2 },
      say: "Mỗi phần mềm có thế mạnh riêng!",
    },
    {
      tab: 2,
      text: "Ghép nốt các cặp còn lại",
      hint: "InDesign dàn trang, AutoCAD vẽ bản vẽ kĩ thuật.",
      when: { type: "done" },
      say: "Đủ bốn phần mềm!",
      card: { title: "Chọn đúng công cụ", text: "Vector hợp với logo, bitmap hợp với ảnh chụp. Người thiết kế thường dùng phối hợp vài phần mềm." },
    },
    {
      tab: 2,
      text: "Cần chỉnh màu một bức ảnh chụp, chọn phần mềm?",
      hint: "Ảnh chụp là ảnh bitmap.",
      ask: { type: "choice", options: ["Photoshop", "AutoCAD", "InDesign"], answer: 0 },
      say: "Đúng, Photoshop sửa ảnh!",
    },
    {
      tab: 3,
      text: "Trả lời hết 5 câu ôn nhanh",
      hint: "Bấm Câu tiếp sau mỗi câu đúng.",
      when: { type: "done" },
      say: "Em hiểu nghề thiết kế đồ họa rồi!",
      card: { title: "Học và việc làm", text: "Có thể học ở trung tâm, trường nghề hoặc đại học, cao đẳng về mĩ thuật, kiến trúc, thiết kế, công nghệ thông tin. Thông tin tuyển sinh đổi theo năm." },
    },
  ],
  cards: [],
});
