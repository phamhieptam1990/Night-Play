/* Bài 15. Hoàn thiện hình ảnh đồ họa (Tin học 10, Chủ đề 4, Inkscape). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
TH.defineLesson("b15", {
  head: ["Tờ rơi:", "ghép hình và xuất PNG"],
  hero: "/tinhoc/lop-10/img/hero/b15.webp",
  title: "Hoàn thiện hình ảnh đồ họa",
  fox: "Dựng tờ rơi từng bước rồi xuất ảnh nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b15-1.svg", alt: "Trang giấy chia ô cho tiêu đề, hình và chữ", t: "**Dàn trang** tờ rơi", x: "Sắp **tiêu đề**, hình và chữ vào đúng chỗ để dễ đọc. Khối quan trọng nhất to nhất và nằm ở **đầu trang**.", ex: "Tên hội chợ đặt trên cùng." },
    { img: "/tinhoc/lop-10/img/learn/b15-2.svg", alt: "Hai hình tròn chồng nhau thành một hình mới", t: "**Union** và **Difference**", x: "**Union** gộp nhiều hình thành một. **Difference** lấy hình dưới rồi cắt đi phần hình trên chồng vào.", ex: "Tạo răng cưa của dây cờ và bong bóng." },
    { img: "/tinhoc/lop-10/img/learn/b15-3.svg", alt: "Ba lớp hình xếp chồng được gom thành một nhóm", t: "**Group** và lớp", x: "**Group** gom nhiều đối tượng để di chuyển, co giãn cùng lúc. Hình vẽ sau nằm ở **lớp trên**.", ex: "Nền vẽ trước, chi tiết vẽ sau." },
    { img: "/tinhoc/lop-10/img/learn/b15-4.svg", alt: "Lưới điểm ảnh của tệp PNG kèm mũi tên xuất ra", t: "Xuất **PNG**", x: "Rộng × cao là số **điểm ảnh**: càng nhiều thì ảnh càng nét nhưng tệp **nặng** hơn. PNG phóng to sẽ vỡ hạt.", ex: "300 × 200 = 60 000 điểm ảnh." },
  ],
  tabs: [
    {
      name: "assemble",
      label: "Tờ rơi",
      icon: "puzzle",
      info: [
        { t: "Khung trang", x: "Bốn ô nét đứt là chỗ của **tiêu đề**, **hình**, **chữ** và **logo**.", sel: ".as-stage" },
        { t: "Khối nội dung", x: "Chạm một khối rồi chạm ô. Có một khối **không** nên đặt vào.", sel: ".as-dock" },
      ],
      params: {
        scene: "page",
        mode: "layout",
        prompt: "Dàn **4 khối** vào tờ rơi.",
        done: "Tờ rơi đã dàn xong!",
        parts: [
          { id: "head", label: "Tiêu đề", slot: "head", why: "Tên hội chợ to nhất, nằm **đầu trang**.", hint: "Khối to nhất đặt ở đầu trang." },
          { id: "pic", label: "Hình", slot: "pic", why: "**Hình lớn** thu hút mắt, đặt bên trái.", hint: "Hình cần một ô cao và rộng." },
          { id: "txt", label: "Chữ", slot: "txt", why: "Mỗi đoạn chữ là một **đối tượng riêng**.", hint: "Đoạn chữ ngắn nằm cạnh hình." },
          { id: "logo", label: "Logo", slot: "logo", why: "**Logo** nhỏ, đặt cuối để nhận diện.", hint: "Logo nhỏ, đặt ở góc cuối." },
        ],
        decoys: [{ id: "deco", label: "Nền mờ", icon: "photo", hint: "Hình trang trí lớn sẽ **che chữ**, để sau." }],
      },
    },
    {
      name: "vecedit",
      label: "Xuất PNG",
      icon: "photo",
      info: [
        { t: "Kích thước", x: "Chọn hoặc gõ chiều rộng, chiều cao tự theo tỉ lệ 3 : 2.", sel: ".ve-xrow" },
        { t: "Điểm ảnh", x: "Rộng × cao là số điểm ảnh; càng nhiều tệp càng nặng.", sel: ".ve-xbox" },
      ],
      params: { tools: ["export"], export: { w: 600, ratio: [3, 2], sizes: [100, 300, 800, 1600], svgKB: 2 } },
    },
    {
      name: "quiz-pick",
      label: "Hỏi nhanh",
      icon: "bulb",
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
    {
      name: "slidefx",
      label: "In ảnh",
      icon: "search",
      info: [
        { t: "Phóng 1 inch", x: "Hình nhỏ là chỗ **phóng to 1 inch** của tờ rơi: ít dpi thì ô vuông to, chữ răng cưa.", sel: ".fx-fig" },
        { t: "Hai chế độ", x: "Chạm biểu tượng bên trái để đổi **kích thước in** (dpi) hay **độ phân giải** (px).", sel: ".fx-ctl" },
      ],
      params: {
        modes: ["dpi", "pixel"],
        dpi: { steps: [72, 150, 300, 600], start: 600, reach: [72, 300], inches: [4, 6] },
        pixel: { steps: [8, 16, 32, 64, 128], start: 128, reach: [8, 128] },
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Dàn 2 khối vào tờ rơi",
      hint: "Chạm khối, rồi chạm ô nét đứt.",
      when: { type: "value", v: 2 },
      say: "Đã có đầu trang và hình!",
      card: { title: "Chia nhóm đối tượng", text: "Tờ rơi chia thành các nhóm nhỏ: nền, dây cờ, sách, chữ, bong bóng, nét đứt. Làm từng nhóm cho dễ." },
    },
    {
      tab: 0,
      text: "Dàn đủ 4 khối",
      hint: "Không đặt hình mờ: nó che chữ.",
      when: { type: "done" },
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
    {
      tab: 3,
      text: "Đặt **300 dpi** để in sắc nét",
      hint: "Chạm − hoặc kéo thanh tới 300 dpi.",
      when: { type: "reach", mode: "dpi", v: 300 },
      say: "300 dpi là chuẩn in tờ rơi!",
      card: { title: "dpi và px", text: "dpi là số điểm ảnh trên mỗi inch khi in. Tờ 4×6 inch ở 300 dpi có 1200 × 1800 px." },
    },
    {
      tab: 3,
      text: "Tờ rộng 4 inch, in 300 dpi cần ảnh rộng bao nhiêu px?",
      hint: "4 × 300.",
      ask: { type: "num", label: "Số px", answer: "1200" },
      say: "Đúng, 1200 px!",
    },
  ],
  cards: [
    { when: { type: "place", ok: true }, title: "Bắt đầu từ nền", text: "Nền vẽ trước nằm lớp dưới; các chi tiết vẽ sau sẽ nằm lên trên." },
  ],
});
})();
