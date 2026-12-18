/* Bài 20. Câu lệnh lặp for (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var L = function (a) { return a.join("\n"); };
var UOC = L(["n = int(input(\"Nhập n: \"))", "for k in range(1, n + 1):", "    if n % k == 0:", "        print(k, end=\" \")", "print()"]);
var TONG = L(["n = int(input(\"Nhập n: \"))", "S = 0", "for k in range(1, n + 1):", "    S = S + k", "print(S)"]);
var TICH = L(["n = int(input(\"Nhập n: \"))", "tich = 1", "for k in range(1, n + 1):", "    tich = tich * k", "print(tich)"]);
var NGHICH = L(["n = int(input(\"Nhập n: \"))", "S = 0", "for k in range(1, n + 1):", "    S = S + 1 / k", "print(S)"]);
var BOI = L(["n = int(input(\"Nhập n: \"))", "dem = 0", "for k in range(n):", "    if k % 3 == 0:", "        dem = dem + 1", "print(dem)"]);
var DEM = L(["n = 10", "count = 0", "for k in range(1, n):", "    if n % k == 0:", "        count = count + 1", "print(count)"]);
TH.defineLesson("b20", {
  head: ["Vòng lặp for:", "lặp theo dãy range"],
  hero: "/tinhoc/lop-10/img/hero/b20.webp",
  title: "Câu lệnh lặp for",
  fox: "Cho vòng lặp for chạy từng bước nào!",
  tabs: [
    {
      name: "cells",
      label: "Cộng dồn",
      info: [
        { t: "Các ô", x: "Mỗi ô là một giá trị k trong range(6).", sel: ".ce-cells" },
        { t: "Kết quả", x: "Dòng đọc cho biết k và tổng S sau mỗi vòng.", sel: ".ce-read" },
      ],
      params: { mode: "list", name: "k", items: [0, 1, 2, 3, 4, 5], tools: ["loop"], loop: { acc: "sum" } },
    },
    {
      name: "trace",
      label: "Dò vòng",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Xem k và count đổi sau mỗi vòng.", sel: ".tr-vars" },
      ],
      params: { code: DEM },
    },
    {
      name: "pyrun",
      label: "Chạy thử",
      info: [
        { t: "Chạy", x: "Chọn một ví dụ trong danh sách rồi bấm Chạy.", sel: ".pr-run" },
        { t: "Mã", x: "Sửa mã hoặc dữ liệu nhập để thử số khác.", sel: ".pr-ed" },
      ],
      params: {
        rows: 5,
        code: UOC,
        input: "10",
        examples: [
          { label: "Ước số", code: UOC, input: "10" },
          { label: "Tổng", code: TONG, input: "20" },
          { label: "Tích", code: TICH, input: "5" },
          { label: "1/k", code: NGHICH, input: "4" },
          { label: "Bội 3", code: BOI, input: "20" },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Bấm Bước đến khi hết 6 ô",
      hint: "Mỗi lần bấm là một vòng lặp.",
      when: { type: "loop", done: true },
      say: "Vòng lặp đã đi qua cả 6 giá trị!",
      card: { title: "range(6)", text: "range(6) cho 0, 1, ..., 5. Giá trị stop là 6 không được tính." },
    },
    {
      tab: 0,
      text: "Tổng S = 0 + 1 + ... + 5 bằng bao nhiêu?",
      hint: "Đọc dòng kết quả ở cuối vòng lặp.",
      ask: { type: "num", label: "Tổng S", answer: "15" },
      say: "Đúng, S = 15!",
      card: { title: "Biến cộng dồn", text: "Đặt S = 0 trước vòng lặp, mỗi vòng cộng thêm k, in S sau vòng lặp." },
    },
    {
      tab: 1,
      text: "Bấm Bước đến khi chạy hết",
      hint: "Xem count tăng khi n chia hết cho k.",
      when: { type: "done" },
      say: "count đếm số ước của 10!",
      card: { title: "Đếm bằng for", text: "Vòng for đi qua từng k, lệnh if kiểm tra điều kiện, count tăng 1 mỗi lần đúng." },
    },
    {
      tab: 1,
      text: "10 có mấy ước thực sự (nhỏ hơn 10)?",
      hint: "Đó là giá trị count khi kết thúc.",
      ask: { type: "num", label: "Giá trị count", answer: "3" },
      say: "Đúng, ba ước là 1, 2, 5!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ Ước số với n = 10",
      hint: "Chọn Ước số rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "Nhập n: 10\n1 2 5 10 \n" },
      say: "Bốn ước của 10 nằm trên một hàng!",
      card: { title: "end=\" \"", text: "print(k, end=\" \") in các giá trị cùng một hàng, cách nhau bằng dấu cách." },
    },
    {
      tab: 2,
      text: "Chạy ví dụ Tích với n = 5",
      hint: "Bấm Sửa mã, chọn Tích rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "Nhập n: 5\n120\n" },
      say: "5! = 120!",
    },
    {
      tab: 2,
      text: "Dãy 5, 6, ..., 10 viết bằng range thế nào?",
      hint: "Giá trị stop không được tính.",
      ask: { type: "choice", options: ["range(5, 10)", "range(5, 11)", "range(6, 11)"], answer: 1 },
      say: "Đúng, stop phải là 11!",
    },
    {
      tab: 2,
      text: "Ví dụ Bội 3 (n = 20) ra 7. Vì sao?",
      hint: "range(20) bắt đầu từ 0.",
      ask: { type: "choice", options: ["Có tính số 0", "Có tính số 20", "Vòng lặp bị lỗi"], answer: 0 },
      say: "Đúng, 0 chia hết cho 3!",
    },
  ],
  cards: [],
});
})();
