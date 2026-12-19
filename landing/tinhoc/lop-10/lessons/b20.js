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
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b20-1.svg", alt: "Mũi tên vòng tròn với ba khối đi theo", t: "Vòng lặp **for**", x: "Lặp lại một khối lệnh **số lần biết trước**, mỗi vòng k lấy một giá trị mới.", ex: "Điểm danh lần lượt từng bạn trong lớp." },
    { img: "/tinhoc/lop-10/img/learn/b20-2.svg", alt: "Dãy ô số 1, 2, 3, 4 và ô số 5 bị bỏ", t: "Hàm **range()**", x: "range(a, b) cho a, a+1, ..., b-1. Giá trị **b không được tính**.", ex: "range(1, 5) cho 1, 2, 3, 4." },
    { img: "/tinhoc/lop-10/img/learn/b20-3.svg", alt: "Các cột tăng dần gom vào khối tổng S", t: "Biến **cộng dồn**", x: "Đặt S = 0 trước vòng lặp, mỗi vòng **cộng thêm k** vào S.", ex: "Bỏ thêm tiền vào heo đất mỗi ngày." },
    { img: "/tinhoc/lop-10/img/learn/b20-4.svg", alt: "Các lệnh lùi vào nằm trong vòng for", t: "**Thụt lề** trong for", x: "Chỉ các lệnh **lùi vào** sau dấu hai chấm mới được lặp lại.", ex: "print() lùi ra ngoài chỉ chạy một lần." },
  ],
  tabs: [
    {
      name: "flow",
      icon: "repeat",
      label: "Lưu đồ lặp",
      info: [
        { t: "Vòng", x: "Bi đi vòng lại tới khối điều kiện sau mỗi lần.", sel: ".fl-stage" },
        { t: "Số lần", x: "Chạm + hoặc − để đổi n rồi chạy lại.", sel: ".fl-ctl" },
      ],
      params: {
        kind: "loop",
        vh: 116,
        prompt: "Lắp 3 khối cho vòng **for k in range(1, n + 1)**.",
        init: { S: 0, k: 1 },
        inputs: [{ id: "n", label: "n", min: 1, max: 5, step: 1, value: 3 }],
        nodes: [
          { id: "i", type: "start", label: "S=0, k=1", x: 20, y: 14, w: 60, h: 26, note: "Gán **S = 0** và k = 1." },
          { id: "d", type: "decide", slot: true, ph: "k ? n", label: "k <= n", x: 58, y: 14, w: 80, h: 34, test: ["k", "<=", "n"] },
          { id: "o", type: "end", label: "In S", x: 90, y: 14, w: 38, h: 26, out: "S", note: "Hết vòng lặp, **in S**." },
          { id: "b1", type: "proc", slot: true, ph: "Thân 1", label: "S = S + k", x: 58, y: 50, w: 78, h: 28, act: ["S", "+=", "k"] },
          { id: "b2", type: "proc", slot: true, ph: "Thân 2", label: "k = k + 1", x: 58, y: 86, w: 72, h: 28, act: ["k", "+=", 1] },
        ],
        edges: [["i", "d"], ["d", "b1", "yes"], ["d", "o", "no"], ["b1", "b2"], ["b2", "d", "", [[37, 86], [37, 14]]]],
        tray: [
          { id: "c", label: "k <= n", slot: "d", why: "Còn **k <= n** thì vào thân vòng lặp.", hint: "Ô hình thoi cần một **điều kiện** để hỏi." },
          { id: "e1", label: "S = S + k", slot: "b1", why: "Mỗi vòng **cộng k** vào S.", hint: "Khối này cộng dồn, thử ô thân vòng lặp." },
          { id: "e2", label: "k = k + 1", slot: "b2", why: "k **tăng 1** để sang vòng sau.", hint: "Khối này làm k tăng, nằm cuối thân vòng." },
          { id: "e3", label: "k = k - 1", hint: "k mà giảm thì không bao giờ vượt n, vòng không dừng." },
        ],
      },
    },
    {
      name: "cells",
      icon: "grid",
      label: "Cộng dồn",
      info: [
        { t: "Các ô", x: "Mỗi ô là một giá trị k trong range(6).", sel: ".ce-cells" },
        { t: "Kết quả", x: "Dòng đọc cho biết k và tổng S sau mỗi vòng.", sel: ".ce-read" },
      ],
      params: { mode: "list", name: "k", items: [0, 1, 2, 3, 4, 5], tools: ["loop"], loop: { acc: "sum" } },
    },
    {
      name: "trace",
      icon: "step",
      label: "Dò vòng",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Xem k và count đổi sau mỗi vòng.", sel: ".tr-vars" },
      ],
      params: { code: DEM },
    },
    {
      name: "pyrun",
      icon: "code",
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
      text: "Lắp 3 khối vào **vòng lặp**",
      hint: "Hình thoi hỏi điều kiện, hai ô dưới là thân vòng.",
      when: { type: "done" },
      say: "Vòng lặp for đã lắp xong!",
      card: { title: "Lưu đồ vòng lặp", text: "Vòng lặp luôn có **điều kiện**, **thân vòng** và mũi tên **quay lại**. for lo giúp em việc tăng k và kiểm tra." },
    },
    {
      tab: 0,
      text: "Chạy với n = 3, theo dõi S",
      hint: "Bấm Chạy, đọc dòng chữ mô tả S và k.",
      when: function (e) { return !!(e.type === "run" && e.ok && e.input && e.input.n === 3); },
      say: "S = 1 + 2 + 3 = 6!",
    },
    {
      tab: 1,
      text: "Bấm Bước đến khi hết 6 ô",
      hint: "Mỗi lần bấm là một vòng lặp.",
      when: { type: "loop", done: true },
      say: "Vòng lặp đã đi qua cả 6 giá trị!",
      card: { title: "range(6)", text: "range(6) cho 0, 1, ..., 5. Giá trị stop là 6 không được tính." },
    },
    {
      tab: 1,
      text: "Tổng S = 0 + 1 + ... + 5 bằng bao nhiêu?",
      hint: "Đọc dòng kết quả ở cuối vòng lặp.",
      ask: { type: "num", label: "Tổng S", answer: "15" },
      say: "Đúng, S = 15!",
      card: { title: "Biến cộng dồn", text: "Đặt S = 0 trước vòng lặp, mỗi vòng cộng thêm k, in S sau vòng lặp." },
    },
    {
      tab: 2,
      text: "Bấm Bước đến khi chạy hết",
      hint: "Xem count tăng khi n chia hết cho k.",
      when: { type: "done" },
      say: "count đếm số ước của 10!",
      card: { title: "Đếm bằng for", text: "Vòng for đi qua từng k, lệnh if kiểm tra điều kiện, count tăng 1 mỗi lần đúng." },
    },
    {
      tab: 2,
      text: "10 có mấy ước thực sự (nhỏ hơn 10)?",
      hint: "Đó là giá trị count khi kết thúc.",
      ask: { type: "num", label: "Giá trị count", answer: "3" },
      say: "Đúng, ba ước là 1, 2, 5!",
    },
    {
      tab: 3,
      text: "Chạy ví dụ Ước số với n = 10",
      hint: "Chọn Ước số rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "Nhập n: 10\n1 2 5 10 \n" },
      say: "Bốn ước của 10 nằm trên một hàng!",
      card: { title: "end=\" \"", text: "print(k, end=\" \") in các giá trị cùng một hàng, cách nhau bằng dấu cách." },
    },
    {
      tab: 3,
      text: "Chạy ví dụ Tích với n = 5",
      hint: "Bấm Sửa mã, chọn Tích rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "Nhập n: 5\n120\n" },
      say: "5! = 120!",
    },
    {
      tab: 3,
      text: "Ví dụ Bội 3 (n = 20) ra 7. Vì sao?",
      hint: "range(20) bắt đầu từ 0.",
      ask: { type: "choice", options: ["Có tính số 0", "Có tính số 20", "Vòng lặp bị lỗi"], answer: 0 },
      say: "Đúng, 0 chia hết cho 3!",
    },
  ],
  cards: [],
});
})();
