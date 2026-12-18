/* Bài 30. Kiểm thử và gỡ lỗi chương trình (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var L = function (a) { return a.join("\n"); };
var TRACE = L(["m, n = 20, 16", "while m != n:", "    if m < n:", "        n = n - m", "    else:", "        m = m - n", "print(m)"]);
var GCDIN = L(["m = int(input(\"m: \"))", "n = int(input(\"n: \"))", "while m != n:", "    print(m, n)", "    if m < n:", "        n = n - m", "    else:", "        m = m - n", "print(m)"]);
var CONG = L(["m = input(\"m: \")", "n = input(\"n: \")", "print(m + n)"]);
var CONGINT = L(["m = int(input(\"m: \"))", "n = int(input(\"n: \"))", "print(m + n)"]);
var CHEN = function (dk) {
  return L(["A = [10, 1, 5, 2, 8, 0, 4]", "for i in range(len(A) - 1):", "    j = i + 1", "    while j > " + dk + " and A[j] < A[j - 1]:",
    "        A[j], A[j - 1] = A[j - 1], A[j]", "        j = j - 1", "print(A)"]);
};
TH.defineLesson("b30", {
  head: ["Kiểm thử, gỡ lỗi:", "tìm bug từng bước"],
  hero: "/tinhoc/lop-10/img/hero/b30.webp",
  title: "Kiểm thử và gỡ lỗi chương trình",
  fox: "Theo dõi từng bước để bắt bug nào!",
  tabs: [
    {
      name: "trace",
      label: "Dò ƯCLN",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng, như khi gỡ lỗi từng lệnh.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Xem m và n đổi sau mỗi vòng lặp.", sel: ".tr-vars" },
      ],
      params: { code: TRACE },
    },
    {
      name: "pyrun",
      label: "Thử lệnh",
      info: [
        { t: "Ví dụ", x: "Chọn ví dụ ở ô chọn rồi bấm Chạy.", sel: ".pr-sel" },
        { t: "Mã", x: "Ở ví dụ Chèn, đổi j > 1 thành j > 0 để sửa lỗi.", sel: ".pr-ed" },
      ],
      params: {
        rows: 7,
        code: GCDIN,
        input: "20\n16",
        examples: [
          { label: "In trung gian", code: GCDIN, input: "20\n16" },
          { label: "Cộng xâu", code: CONG, input: "3\n5" },
          { label: "Có int", code: CONGINT, input: "3\n5" },
          { label: "Chèn có lỗi", code: CHEN(1) },
          { label: "Chèn đã sửa", code: CHEN(0) },
        ],
      },
    },
    {
      name: "quiz-pick",
      label: "Bộ test",
      info: [
        { t: "Câu hỏi", x: "Đọc kĩ rồi chọn đáp án đúng nhất.", sel: ".qp-q" },
        { t: "Lời giải", x: "Sai thì thử lại, đúng thì có lời giải ngắn.", sel: ".qp-grid" },
      ],
      params: {
        questions: [
          {
            q: "Miền 0 ≤ x, y ≤ 1. Bộ test biên nào đủ nhất?",
            options: [{ label: "(0.5, 0.5)" }, { label: "(0,0) (0,1) (1,0) (1,1)", ok: true }, { label: "(2, 2)" }],
            explain: "Lỗi hay nằm ở biên, nên thử các góc của miền cho phép.",
          },
          {
            q: "Muốn xem m, n giữa vòng lặp, em làm gì?",
            options: [{ label: "Đoán bằng mắt" }, { label: "In giá trị hoặc đặt điểm dừng", ok: true }, { label: "Chạy lại nhiều lần" }],
            explain: "In giá trị trung gian hoặc điểm dừng cho thấy biến đổi từng bước.",
          },
          {
            q: "Test qua hết thì chắc chắn không còn lỗi?",
            options: [{ label: "Đúng, chắc chắn" }, { label: "Không chắc, còn trường hợp chưa thử", ok: true }],
            explain: "Kiểm thử chỉ tìm ra lỗi trong các bộ test đã thử, không chứng minh hết lỗi.",
          },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Bấm Bước đến hết",
      hint: "m = 20, n = 16: xem m, n đổi mỗi vòng.",
      when: { type: "done" },
      say: "m và n gặp nhau ở 4!",
      card: { title: "Chạy từng bước", text: "Chạy từng lệnh và xem biến đổi là cách gỡ lỗi cơ bản. Phần mềm soạn thảo gọi là chạy từng dòng." },
    },
    {
      tab: 0,
      text: "Ở bước cuối, m bằng bao nhiêu?",
      hint: "Khi m bằng n thì vòng lặp dừng; m là kết quả.",
      ask: { type: "num", label: "Giá trị m", answer: "4" },
      say: "Đúng, ƯCLN(20, 16) = 4!",
    },
    {
      tab: 1,
      text: "Chạy ví dụ In trung gian, đọc các cặp m n",
      hint: "Mỗi vòng in một dòng; cuối cùng in kết quả.",
      when: { type: "run", ok: true, out: "m: 20\nn: 16\n20 16\n4 16\n4 12\n4 8\n4\n" },
      say: "Các cặp khớp với bảng theo dõi!",
      card: { title: "In giá trị trung gian", text: "Thêm print(m, n) trong vòng lặp để thấy từng bước, rồi xóa đi khi chương trình đúng. Điểm dừng làm việc tương tự." },
    },
    {
      tab: 1,
      text: "Chạy ví dụ Cộng xâu với 3 và 5",
      hint: "Bấm Sửa mã, chọn Cộng xâu rồi Chạy.",
      when: { type: "run", ok: true, out: "m: 3\nn: 5\n35\n" },
      say: "Ra 35 chứ không phải 8!",
    },
    {
      tab: 1,
      text: "Chạy ví dụ Có int và so sánh",
      hint: "Bấm Sửa mã, chọn Có int rồi Chạy.",
      when: { type: "run", ok: true, out: "m: 3\nn: 5\n8\n" },
      say: "input() trả về xâu, int() mới đổi ra số!",
      card: { title: "Bug cộng xâu", text: "input() luôn trả về xâu nên \"3\" + \"5\" là \"35\". Chạy không lỗi nhưng sai: đó là bug. Sửa bằng int()." },
    },
    {
      tab: 1,
      text: "Chạy ví dụ Chèn có lỗi và đọc dãy",
      hint: "Bấm Sửa mã, chọn Chèn có lỗi rồi Chạy; chưa sắp xếp xong.",
      when: { type: "run", ok: true, out: "[10, 0, 1, 2, 4, 5, 8]\n" },
      say: "Số 10 đứng đầu chưa được so sánh!",
    },
    {
      tab: 1,
      text: "Chạy ví dụ Chèn đã sửa",
      hint: "Bấm Sửa mã, chọn Chèn đã sửa rồi Chạy.",
      when: { type: "run", ok: true, out: "[0, 1, 2, 4, 5, 8, 10]\n" },
      say: "Đổi j > 1 thành j > 0 là xong!",
    },
    {
      tab: 2,
      text: "Trả lời 3 câu hỏi về kiểm thử",
      hint: "Chọn đáp án; sai thì thử lại.",
      when: { type: "done" },
      say: "Em nắm được cách kiểm thử rồi!",
    },
  ],
  cards: [],
});
})();
