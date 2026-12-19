/* Bài 13. Bổ sung các đối tượng đồ họa (Tin học 10, Chủ đề 4, Inkscape). Diễn đạt lại theo SGK Tin học 10 – Kết nối tri thức; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b13", {
  head: ["Đồ họa vector:", "sao và ghép hình"],   // tiêu đề hai tông: phần đậm + phần nhấn (màu accent)
  hero: "/tinhoc/lop-10/img/hero/b13.webp",   // (tùy chọn) ảnh hero WebP ≤60KB, vd "/tinhoc/lop-10/img/hero/b13.webp"
  title: "Bổ sung các đối tượng đồ họa",
  fox: "Vẽ sao rồi ghép hình nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b13-1.svg", alt: "Ngôi sao năm cánh và các thanh trượt", t: "Vẽ **ngôi sao**", x: "Kéo thanh để đổi số đỉnh và độ nhọn của sao. Hình vectơ là công thức nên sửa lúc nào cũng được.", ex: "Sao 5 cánh làm huy hiệu, sao nhiều cánh làm bông hoa." },
    { img: "/tinhoc/lop-10/img/learn/b13-2.svg", alt: "Hình vuông và hình tròn hợp thành một mảng liền", t: "Phép **hợp**", x: "Union gộp nhiều hình chồng nhau thành một hình liền, mất các nét ở chỗ giao.", ex: "Hợp hình vuông với hình tròn thành hình ngôi nhà tròn." },
    { img: "/tinhoc/lop-10/img/learn/b13-3.svg", alt: "Một cặp chỉ còn phần chung, một cặp bị khoét", t: "**Giao** và **trừ**", x: "Intersection chỉ giữ phần chung của hai hình. Difference lấy hình dưới trừ đi phần hình trên che.", ex: "Khoét hình tròn khỏi hình vuông để làm lỗ nút áo." },
    { img: "/tinhoc/lop-10/img/learn/b13-4.svg", alt: "Hai hình bị cắt đứt ở chỗ giao, kèm cây kéo", t: "**Cắt đường** viền", x: "Cut Path chỉ còn nét viền, bị cắt đứt ở các chỗ hai hình giao nhau, không còn phần tô.", ex: "Dùng để làm nét cắt cho máy cắt giấy." },
  ],
  tabs: [
    { name: "star", info: [{ t: "Số cánh", x: "Kéo thanh để đổi số đỉnh của sao.", sel: ".thw-range" }, { t: "Vector", x: "Vector là công thức hình, phóng to không vỡ.", sel: ".st-svg" }],  label: "Ngôi sao", params: { corners: 5, rounded: 0, ratio: 0.5 } },
    { name: "shapes", info: [{ t: "Hình", x: "Ghép các hình cơ bản thành hình mới.", sel: ".sh-svg" }, { t: "Chế độ", x: "Chọn cách ghép: hợp, cắt, trừ.", sel: ".sh-modes" }],  label: "Ghép hình", params: { mode: "none" } },
    {
      name: "wire", label: "Nối phép",
      info: [{ t: "Tên phép", x: "Mỗi lệnh trong Path cho một kiểu hình kết quả.", sel: ".wi-board" }, { t: "Hình kết quả", x: "Nhìn phần nào còn lại, phần nào bị bỏ đi.", sel: ".wi-board" }],
      params: {
        prompt: "Nối **tên phép** với **hình kết quả**.",
        hint: "Difference: hình dưới trừ hình trên. Cut Path chỉ còn nét viền.",
        cols: "minmax(0, 1.5fr) minmax(0, 1fr)",
        left: [
          { id: "intersection", label: "Intersection", glyph: "∩" },
          { id: "union", label: "Union", glyph: "∪" },
          { id: "cut", label: "Cut Path", icon: "tool" },
          { id: "difference", label: "Difference", glyph: "−" },
        ],
        right: [
          { id: "r-difference", img: "/tinhoc/lop-10/img/wire/b13-difference.svg", alt: "Hình vuông bị khoét mất phần hình tròn" },
          { id: "r-union", img: "/tinhoc/lop-10/img/wire/b13-union.svg", alt: "Hai hình hợp thành một hình liền" },
          { id: "r-cut", img: "/tinhoc/lop-10/img/wire/b13-cut.svg", alt: "Chỉ còn nét viền, bị cắt đứt ở hai chỗ giao" },
          { id: "r-intersection", img: "/tinhoc/lop-10/img/wire/b13-intersection.svg", alt: "Chỉ còn phần chung của hai hình" },
        ],
        pairs: [["intersection", "r-intersection"], ["union", "r-union"], ["cut", "r-cut"], ["difference", "r-difference"]],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Làm tròn đỉnh sao: kéo **Rounded** lên từ 50%",
      hint: "Kéo thanh Rounded sang phải.",
      when: { type: "change", key: "r", r: { gte: 0.5 } },
      say: "Đỉnh sao cong rồi!",
      card: { title: "Rounded", text: "Thuộc tính Rounded làm cong tròn các đỉnh của sao." },
    },
    {
      tab: 0,
      text: "Tạo ngôi sao **8 đỉnh**",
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
      text: "Bấm **Intersection**",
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
    {
      tab: 2,
      text: "Nối 2 **phép** với hình kết quả",
      hint: "Chạm tên phép rồi chạm hình bên phải.",
      when: { type: "value", v: 2 },
      say: "Dây sáng là đúng!",
    },
    {
      tab: 2,
      text: "Nối đủ 4 **phép ghép** hình",
      hint: "Union giữ cả hai, Intersection chỉ giữ phần chung.",
      when: { type: "done" },
      say: "Em đọc được kết quả của từng phép!",
      card: { title: "Lệnh Path", text: "Union **hợp** hai hình, Intersection giữ phần **chung**, Difference trừ, Cut Path chỉ cắt nét viền." },
    },
  ],
  cards: [
    { when: { type: "mode", mode: "union" }, title: "Union (hợp)", text: "Giữ mọi phần thuộc một trong hai hình, thành một hình liền." },
    { when: { type: "mode", mode: "excl" }, title: "Exclusion", text: "Giữ phần không chung của hai hình." },
    { when: { type: "mode", mode: "div" }, title: "Division (chia)", text: "Hình dưới bị cắt thành các mảnh theo đường viền hình trên." },
  ],
});
