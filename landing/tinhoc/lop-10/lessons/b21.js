/* Bài 21. Câu lệnh lặp while (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var L = function (a) { return a.join("\n"); };
var DEMO = L(["S = 0", "k = 1", "while k < 20:", "    S = S + k", "    k = k + 7", "print(S)"]);
var CONG = L(["S = 0", "k = 1", "while k < 100:", "    S = S + k", "    k = k + 7", "print(S)"]);
var CHU = L(["i = 0", "k = 65", "while k <= 90:", "    i = i + 1", "    if i % 10 == 0:", "        print(chr(k))", "    else:", "        print(chr(k), end=\" \")", "    k = k + 1"]);
var VOHAN = L(["k = 1", "S = 0", "while k < 5:", "    S = S + k"]);
var CHAN = L(["S = 0", "k = 2", "while k <= 100:", "    S = S + k", "    k = k + 2", "print(S)"]);
TH.defineLesson("b21", {
  head: ["Vòng lặp while:", "lặp khi điều kiện còn đúng"],
  hero: "/tinhoc/lop-10/img/hero/b21.webp",
  title: "Câu lệnh lặp while",
  fox: "Cho vòng while chạy đến khi điều kiện sai nào!",
  tabs: [
    {
      name: "trace",
      label: "Dò vòng",
      info: [
        { t: "Điều kiện", x: "Dòng while được kiểm tra trước mỗi vòng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "S và k đổi sau mỗi vòng.", sel: ".tr-vars" },
      ],
      params: { code: DEMO },
    },
    {
      name: "pyrun",
      label: "Chạy thử",
      info: [
        { t: "Chạy", x: "Chọn một ví dụ trong danh sách rồi bấm Chạy.", sel: ".pr-run" },
        { t: "Mã", x: "Thử sửa số hoặc điều kiện trong mã.", sel: ".pr-ed" },
      ],
      params: {
        rows: 5,
        code: CONG,
        examples: [
          { label: "Cộng 7", code: CONG },
          { label: "Chẵn", code: CHAN },
          { label: "A-Z", code: CHU },
          { label: "Vô hạn", code: VOHAN },
        ],
      },
    },
    {
      name: "sortmatch",
      label: "Cấu trúc",
      info: [
        { t: "Ba nhóm", x: "Tuần tự, rẽ nhánh và lặp.", sel: ".sm-bins" },
        { t: "Lệnh", x: "Chạm một lệnh rồi chạm nhóm của nó.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "tt", label: "Tuần tự" },
          { id: "rn", label: "Rẽ nhánh" },
          { id: "lap", label: "Lặp" },
        ],
        items: [
          { id: "c1", label: "x = 5", bin: "tt" },
          { id: "c2", label: "print(x)", bin: "tt" },
          { id: "c3", label: "if x > 3:", bin: "rn" },
          { id: "c4", label: "elif x > 0:", bin: "rn" },
          { id: "c5", label: "for k in range(5):", bin: "lap" },
          { id: "c6", label: "while k < 5:", bin: "lap" },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Bấm Bước đến khi chạy hết",
      hint: "Xem k tăng thêm 7 sau mỗi vòng.",
      when: { type: "done" },
      say: "Vòng while dừng khi k không còn nhỏ hơn 20!",
      card: { title: "Lặp khi còn đúng", text: "while kiểm tra điều kiện trước. Còn đúng thì chạy thân vòng lặp, sai thì dừng hẳn." },
    },
    {
      tab: 0,
      text: "Khi vòng lặp dừng, k bằng bao nhiêu?",
      hint: "Dãy k là 1, 8, 15, rồi tiếp theo.",
      ask: { type: "num", label: "Giá trị k", answer: "22" },
      say: "Đúng, k = 22 không nhỏ hơn 20!",
    },
    {
      tab: 1,
      text: "Chạy ví dụ Cộng 7",
      hint: "Tổng 1 + 8 + 15 + ... + 99.",
      when: { type: "run", ok: true, out: "750\n" },
      say: "15 số cộng lại được 750!",
    },
    {
      tab: 1,
      text: "Chạy ví dụ A-Z",
      hint: "Bấm Sửa mã, chọn A-Z rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "A B C D E F G H I J\nK L M N O P Q R S T\nU V W X Y Z " },
      say: "Ba hàng 10, 10 và 6 chữ cái!",
      card: { title: "break và chr", text: "chr(k) đổi mã số thành kí tự. break thoát khỏi vòng lặp ngay dù điều kiện còn đúng." },
    },
    {
      tab: 1,
      text: "Chạy ví dụ Vô hạn, đọc thông báo",
      hint: "Bấm Sửa mã, chọn Vô hạn rồi bấm Chạy.",
      when: { type: "run", ok: false },
      say: "Điều kiện luôn đúng nên không bao giờ dừng!",
      card: { title: "Lặp vô hạn", text: "Trong thân while phải có lệnh làm điều kiện có lúc sai, như k = k + 1." },
    },
    {
      tab: 2,
      text: "Xếp 3 lệnh vào đúng nhóm",
      hint: "if rẽ nhánh, for và while là lặp.",
      when: { type: "value", v: 3 },
      say: "Em phân loại đúng rồi!",
    },
    {
      tab: 2,
      text: "Xếp nốt các lệnh còn lại",
      hint: "Gán và in chạy lần lượt từ trên xuống.",
      when: { type: "done" },
      say: "Ba cấu trúc cơ bản của chương trình!",
      card: { title: "Ba cấu trúc", text: "Mọi chương trình ghép từ ba cấu trúc: tuần tự, rẽ nhánh và lặp." },
    },
    {
      tab: 2,
      text: "Lệnh nào thoát khỏi vòng lặp ngay?",
      hint: "Từ khóa này cũng dùng được trong for.",
      ask: { type: "choice", options: ["break", "stop", "exit"], answer: 0 },
      say: "Đúng, lệnh break!",
    },
  ],
  cards: [],
});
})();
