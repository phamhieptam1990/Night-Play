/* Bài 4. Hệ nhị phân và dữ liệu số nguyên (Tin học 10, Chủ đề 1). Diễn đạt lại theo SGK Tin học 10 – Kết nối tri thức; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b04", {
  head: ["Hệ nhị phân:", "công tắc 0 và 1"],   // tiêu đề hai tông: phần đậm + phần nhấn (màu accent)
  hero: "/tinhoc/lop-10/img/hero/b04.webp",   // (tùy chọn) ảnh hero WebP ≤60KB, vd "/tinhoc/lop-10/img/hero/b04.webp"
  title: "Hệ nhị phân và dữ liệu số nguyên",
  fox: "Máy tính chỉ biết 0 và 1. Bật tắt công tắc thử xem!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b04-1.svg", alt: "Tám công tắc bật tắt tạo thành một byte", t: "**Bit** chỉ có 0 và 1", x: "Máy tính chỉ có hai trạng thái nên mỗi chữ số nhị phân là một **bit**. Tám bit là một **byte**.", ex: "1 byte = 8 bit." },
    { img: "/tinhoc/lop-10/img/learn/b04-2.svg", alt: "Năm công tắc có giá trị 16, 8, 4, 2, 1", t: "**Giá trị** của mỗi bit", x: "Từ phải sang trái các bit có giá trị 1, 2, 4, 8… Số là **tổng** giá trị các bit đang bật.", ex: "10011 = 16 + 2 + 1 = 19." },
    { img: "/tinhoc/lop-10/img/learn/b04-3.svg", alt: "Chia 19 liên tiếp cho 2, ghi số dư", t: "Đổi sang **nhị phân**", x: "Chia liên tiếp cho 2, ghi **số dư** mỗi lần, dừng khi thương bằng 0, rồi đọc số dư từ dưới lên.", ex: "19 đổi thành 10011." },
    { img: "/tinhoc/lop-10/img/learn/b04-4.svg", alt: "Cộng hai số nhị phân có nhớ 1", t: "**Cộng** nhị phân", x: "Cộng từng cột từ phải sang trái. Hai số 1 cộng nhau bằng 10: viết 0 và **nhớ 1** sang cột bên.", ex: "1011 + 110 = 10001." },
  ],
  tabs: [
    { name: "bits", info: [{ t: "0 và 1", x: "Mỗi công tắc chỉ có 0 (tắt) hoặc 1 (bật).", sel: ".bt-row" }, { t: "Giá trị", x: "Mỗi bit có một giá trị: 1, 2, 4, 8…", sel: ".bt-w" }, { t: "Tổng", x: "Cộng giá trị các bit đang bật.", sel: ".bt-box" }],  label: "Công tắc", icon: "bolt", params: { bits: 8 } },
    { name: "divide2", info: [{ t: "Chia 2", x: "Chia cho 2 và ghi số dư.", sel: ".thw-btns" }, { t: "Số dư", x: "Các số dư đọc ngược là số nhị phân.", sel: ".dv-res" }],  label: "Chia 2", icon: "split", params: { n: 19 } },
    {
      name: "binadd", info: [{ t: "Từng cột", x: "Cộng từng cột từ phải sang trái.", sel: ".ba-grid" }, { t: "Nhớ 1", x: "Hai số 1 cộng nhau bằng 10, nhớ sang cột bên.", sel: ".ba-c" }], 
      label: "Cộng", icon: "plus",
      params: {
        pairs: [
          { a: "1011", b: "110" },
          { a: "11011", b: "11010" },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Bật **công tắc** để tạo số 19",
      hint: "19 = 16 + 2 + 1: bật công tắc 16, 2 và 1.",
      when: { type: "value", v: 19 },
      say: "19 viết là 10011 trong nhị phân!",
      card: { title: "19 = 10011 (nhị phân)", text: "Mỗi công tắc bật là một **lũy thừa của 2**: 16 + 2 + 1 = 19." },
    },
    {
      tab: 0,
      text: "Tạo số lớn nhất trong 1 **byte** (bật cả 8 công tắc)",
      hint: "Bật tất cả 8 công tắc.",
      when: { type: "value", v: 255 },
      say: "255 là số lớn nhất của 8 bit!",
      card: { title: "255 = 2⁸ − 1", text: "Một **byte** có 8 bit nên biểu diễn được 256 số, từ 0 đến 255." },
    },
    {
      tab: 1,
      text: "Đổi 19 sang **nhị phân**: chạy hết phép chia cho 2",
      hint: "Bấm Chạy hết, rồi đọc số dư từ dưới lên.",
      when: { type: "done", n: 19 },
      say: "Đọc số dư từ dưới lên: 10011.",
      card: { title: "Chia liên tiếp cho 2", text: "Ghi **số dư** mỗi lần chia, dừng khi thương bằng 0, rồi đọc các số dư từ dưới lên." },
    },
    {
      tab: 1,
      text: "Đổi số **13**: nhập 13 vào ô rồi chạy hết",
      hint: "Gõ 13 vào ô Số cần đổi, sau đó bấm Chạy hết.",
      when: { type: "done", n: 13 },
      say: "13 = 1101. Khớp với công tắc 8 + 4 + 1!",
    },
    {
      tab: 2,
      text: "Cộng 1011 + 110 đến hết, **nhớ 1** sang cột bên",
      hint: "Bấm Bước tiếp cho tới khi xong.",
      when: { type: "done", i: 0 },
      say: "11 + 6 = 17 = 10001!",
      card: { title: "1 + 1 = 10", text: "Trong nhị phân, 1 + 1 bằng 10: viết 0 và **nhớ 1** sang cột bên trái." },
    },
    {
      tab: 2,
      text: "11011 + 11010 bằng bao nhiêu? (viết **nhị phân**)",
      hint: "Chọn phép cộng thứ hai ở trên, bấm Bước tiếp để xem.",
      ask: { type: "num", label: "Kết quả nhị phân", answer: "110101" },
      say: "27 + 26 = 53 = 110101!",
    },
  ],
  cards: [
    { when: { type: "toggle", bit: 3, on: true }, title: "2³ = 8", text: "Công tắc thứ 3 (đếm từ phải, bắt đầu từ 0) có giá trị 8." },
    { when: { type: "toggle", bit: 0, on: true }, title: "2⁰ = 1", text: "Công tắc ngoài cùng bên phải có giá trị 1." },
  ],
});
