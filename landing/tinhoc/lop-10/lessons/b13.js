/* Bài 13. Bổ sung các đối tượng đồ họa (Tin học 10, Chủ đề 4, Inkscape). Diễn đạt lại theo SGK Tin học 10 – Kết nối tri thức; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b13", {
  head: ["Đồ họa vector:", "sao và ghép hình"],   // tiêu đề hai tông: phần đậm + phần nhấn (màu accent)
  hero: "/tinhoc/lop-10/img/hero/b13.webp",   // (tùy chọn) ảnh hero WebP ≤60KB, vd "/tinhoc/lop-10/img/hero/b13.webp"
  title: "Bổ sung các đối tượng đồ họa",
  fox: "Vẽ sao rồi ghép hình nào!",
  tabs: [
    { name: "star", info: [{ t: "Số cánh", x: "Kéo thanh để đổi số đỉnh của sao.", sel: ".thw-range" }, { t: "Vector", x: "Vector là công thức hình, phóng to không vỡ.", sel: ".st-svg" }],  label: "Ngôi sao", params: { corners: 5, rounded: 0, ratio: 0.5 } },
    { name: "shapes", info: [{ t: "Hình", x: "Ghép các hình cơ bản thành hình mới.", sel: ".sh-svg" }, { t: "Chế độ", x: "Chọn cách ghép: hợp, cắt, trừ.", sel: ".sh-modes" }],  label: "Ghép hình", params: { mode: "none" } },
  ],
  missions: [
    {
      tab: 0,
      text: "Làm tròn các đỉnh sao: kéo Rounded lên từ 50%",
      hint: "Kéo thanh Rounded sang phải.",
      when: { type: "change", key: "r", r: { gte: 0.5 } },
      say: "Đỉnh sao cong rồi!",
      card: { title: "Rounded", text: "Thuộc tính Rounded làm cong tròn các đỉnh của sao." },
    },
    {
      tab: 0,
      text: "Tạo ngôi sao 8 đỉnh",
      hint: "Kéo thanh Corners tới 8.",
      when: { type: "change", key: "n", n: 8 },
      say: "Corners là số đỉnh của sao.",
    },
    {
      tab: 1,
      text: "Kéo hình tròn sang chỗ khác",
      hint: "Đặt ngón tay lên hình tròn rồi kéo; hoặc dùng phím mũi tên.",
      when: { type: "move" },
      say: "Hai hình chồng nhau theo cách em đặt.",
    },
    {
      tab: 1,
      text: "Bấm Intersection",
      hint: "Nút Intersection ở hàng nút phía dưới hình.",
      when: { type: "mode", mode: "inter" },
      say: "Giao: chỉ giữ phần chung!",
    },
    {
      tab: 1,
      text: "Bấm Difference (vuông trừ tròn)",
      hint: "Nút Difference.",
      when: { type: "mode", mode: "diff" },
      say: "Hiệu: hình dưới trừ hình trên.",
      card: { title: "Hình dưới – hình trên", text: "Difference lấy hình nằm dưới trừ đi phần của hình nằm trên." },
    },
    {
      tab: 1,
      text: "Bấm Cut Path để cắt nét viền",
      hint: "Nút Cut Path.",
      when: { type: "mode", mode: "cut" },
      say: "Cắt nét viền, không có màu tô!",
    },
    {
      tab: 1,
      text: "Phép nào bỏ phần chung, giữ hai phần còn lại?",
      hint: "Thử lần lượt các nút để xem.",
      ask: { type: "choice", options: ["Union", "Intersection", "Exclusion", "Division"], answer: 2 },
      say: "Exclusion = hợp trừ giao.",
    },
  ],
  cards: [
    { when: { type: "mode", mode: "union" }, title: "Union (hợp)", text: "Giữ mọi phần thuộc một trong hai hình, thành một hình liền." },
    { when: { type: "mode", mode: "excl" }, title: "Exclusion", text: "Giữ phần không chung của hai hình." },
    { when: { type: "mode", mode: "div" }, title: "Division (chia)", text: "Hình dưới bị cắt thành các mảnh theo đường viền hình trên." },
  ],
});
