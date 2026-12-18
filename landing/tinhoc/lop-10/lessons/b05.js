/* Bài 5. Dữ liệu lôgic (Tin học 10, Chủ đề 1). Diễn đạt lại theo SGK Tin học 10 – Kết nối tri thức; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b05", {
  head: ["Dữ liệu lôgic:", "đúng, sai và các phép toán"],
  hero: "/tinhoc/lop-10/img/hero/b05.webp",
  title: "Dữ liệu lôgic",
  fox: "Bật công tắc p, q và đoán kết quả nào!",
  tabs: [
    {
      name: "truth",
      label: "Chân trị",
      info: [
        { t: "Công tắc", x: "Chạm p, q để đổi giữa 1 (đúng) và 0 (sai).", sel: ".tt-pq" },
        { t: "Bảng", x: "Dòng ▶ là trường hợp đang chọn.", sel: ".tt-tb" },
      ],
      params: { modes: ["table"], predict: true, ops: ["AND", "OR", "XOR", "NOT"] },
    },
    {
      name: "truth",
      label: "Mạch đèn",
      info: [
        { t: "Hai công tắc", x: "K1, K2 đóng là 1, mở là 0.", sel: ".tt-pq" },
        { t: "Kiểu nối", x: "Nối tiếp ứng với AND, song song ứng với OR.", sel: ".tt-sel" },
      ],
      params: { modes: ["circuit"], start: "series" },
    },
    {
      name: "truth",
      label: "Vùng, bit",
      info: [
        { t: "Chọn dạng", x: "Đổi giữa vùng tô trên mặt phẳng và phép toán trên 8 bit.", sel: ".tt-sel" },
        { t: "Phép toán", x: "Chọn AND, OR, XOR để xem phần được tô.", sel: ".thw-seg" },
      ],
      params: { modes: ["region", "bits"], start: "region", ops: ["AND", "OR", "XOR", "NOT"] },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Đoán p AND q (p=1, q=0)",
      hint: "Cuộn xuống, chạm 0 hoặc 1 ở hàng Đoán.",
      when: { type: "predict", ok: true },
      say: "AND chỉ đúng khi cả hai đều đúng!",
      card: { title: "AND (và)", text: "Chỉ đúng khi cả hai giá trị đều đúng; chỉ cần một vế sai là kết quả sai." },
    },
    {
      tab: 0,
      text: "Chọn phép XOR",
      hint: "Thanh phép toán ở đầu bảng.",
      when: { type: "value", mode: "table", op: "XOR" },
      say: "XOR là cộng loại trừ.",
    },
    {
      tab: 0,
      text: "XOR: bật p và q cùng 1",
      hint: "Chạm công tắc q để thành 1.",
      when: { type: "value", mode: "table", op: "XOR", p: 1, q: 1, out: 0 },
      say: "Hai giá trị giống nhau thì XOR bằng 0.",
      card: { title: "XOR", text: "Đúng khi hai giá trị khác nhau; hai giá trị giống nhau thì sai." },
    },
    {
      tab: 1,
      text: "Nối tiếp: đóng K1 và K2",
      hint: "K1 đang đóng, chạm K2 để đóng.",
      when: { type: "value", mode: "series", p: 1, q: 1 },
      say: "Nối tiếp: phải đóng cả hai đèn mới sáng.",
      card: { title: "Nối tiếp là AND", text: "Hai công tắc nối tiếp: đèn sáng khi K1 AND K2, tức cả hai cùng đóng." },
    },
    {
      tab: 1,
      text: "Song song: mở K1, đóng K2",
      hint: "Chọn Mạch song song ở ô chọn, rồi chạm K1 tắt, K2 bật.",
      when: { type: "value", mode: "parallel", p: 0, q: 1 },
      say: "Song song: một công tắc đóng là đèn sáng.",
      card: { title: "Song song là OR", text: "Hai công tắc song song: đèn sáng khi K1 OR K2, tức ít nhất một công tắc đóng." },
    },
    {
      tab: 2,
      text: "Xem vùng tô của phép XOR",
      hint: "Thanh phép toán nằm dưới ô chọn dạng.",
      when: { type: "value", mode: "region", op: "XOR" },
      say: "XOR tô phần không chung của hai dải.",
    },
    {
      tab: 2,
      text: "Dạng 8 bit, chọn phép OR",
      hint: "Ô chọn dạng: AND/OR/XOR trên 8 bit; chạm OR.",
      when: { type: "value", mode: "bits", op: "OR" },
      say: "OR làm từng cặp bit tương ứng.",
      card: { title: "Phép toán trên byte", text: "Với hai dãy bit, phép lôgic áp dụng riêng cho từng cặp bit cùng vị trí." },
    },
    {
      tab: 2,
      text: "p AND NOT p luôn bằng?",
      hint: "p và NOT p không bao giờ cùng đúng.",
      ask: { type: "choice", options: ["Luôn bằng 0", "Luôn bằng 1", "Tùy giá trị p"], answer: 0 },
      say: "Đúng, luôn sai!",
    },
    {
      tab: 2,
      text: "Python coi số 0 là Sai?",
      hint: "Chỉ số 0 là Sai; mọi số khác 0 là Đúng.",
      ask: { type: "tf", answer: true },
      say: "Đúng rồi!",
    },
  ],
  cards: [
    {
      when: { type: "value", mode: "table", op: "OR" },
      title: "OR (hoặc)",
      text: "Đúng khi ít nhất một giá trị đúng; chỉ sai khi cả hai đều sai.",
    },
    {
      when: { type: "value", mode: "table", op: "NOT" },
      title: "NOT (phủ định)",
      text: "Đảo giá trị: NOT 1 = 0 và NOT 0 = 1.",
    },
  ],
});
