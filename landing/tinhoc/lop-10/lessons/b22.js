/* Bài 22. Kiểu dữ liệu danh sách (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var L = function (a) { return a.join("\n"); };
var DS = "A = [3, 2, 1, 5, 6, 10, 7, 12, 18]";
var MAXMIN = L([DS, "vmax = A[0]", "imax = 0", "vmin = A[0]", "imin = 0", "for i in range(1, len(A)):", "    if A[i] > vmax:",
  "        vmax = A[i]", "        imax = i", "    if A[i] < vmin:", "        vmin = A[i]", "        imin = i",
  "print(\"Lớn nhất:\", vmax, \"tại chỉ số\", imax)", "print(\"Nhỏ nhất:\", vmin, \"tại chỉ số\", imin)"]);
var DUYET = L([DS, "for i in range(2, 5):", "    print(A[i], end=\" \")", "print()"]);
var GHEP = L(["A = [1, 2] + [3, 4, 5, 6]", "B = [0] * 3", "print(A, B)", "print(len(A), A[0], A[-1])"]);
var TB = L(["A = []", "T = 0", "n = int(input(\"Nhập n: \"))", "for i in range(n):", "    num = int(input(\"Số thứ \" + str(i + 1) + \": \"))",
  "    A.append(num)", "    T = T + num", "print(A)", "print(\"Tổng:\", T)", "print(\"Trung bình:\", T / n)"]);
var DUONG = L(["A = [-2, 3, 0, 4]", "S = 0", "for i in range(len(A)):", "    if A[i] > 0:", "        S = S + A[i]", "print(S)"]);
TH.defineLesson("b22", {
  head: ["Danh sách:", "chỉ số bắt đầu từ 0"],
  hero: "/tinhoc/lop-10/img/hero/b22.webp",
  title: "Kiểu dữ liệu danh sách",
  fox: "Chạm từng ô của danh sách để xem chỉ số nào!",
  tabs: [
    {
      name: "cells",
      label: "Các ô",
      info: [
        { t: "Chỉ số", x: "Số nhỏ trên ô là chỉ số, bắt đầu từ 0.", sel: ".ce-cells" },
        { t: "Công cụ", x: "Chuyển giữa xem chỉ số và sửa danh sách.", sel: ".thw-seg" },
      ],
      params: { mode: "list", name: "A", items: [4, 7, 1, 9, 6], tools: ["index", "edit"], ops: ["append", "del"], start: 0 },
    },
    {
      name: "trace",
      label: "Dò vòng",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Xem i và S đổi sau mỗi vòng.", sel: ".tr-vars" },
      ],
      params: { code: DUONG },
    },
    {
      name: "pyrun",
      label: "Chạy thử",
      info: [
        { t: "Chạy", x: "Chọn một ví dụ trong danh sách rồi bấm Chạy.", sel: ".pr-run" },
        { t: "Mã", x: "Sửa mã hoặc dữ liệu nhập để thử.", sel: ".pr-ed" },
      ],
      params: {
        rows: 5,
        code: MAXMIN,
        examples: [
          { label: "Lớn nhỏ", code: MAXMIN },
          { label: "Đoạn", code: DUYET },
          { label: "Ghép", code: GHEP },
          { label: "Tổng TB", code: TB, input: "3\n4\n5\n6" },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Chạm ô A[3]",
      hint: "Ô thứ tư có chỉ số 3 vì đếm từ 0.",
      when: { type: "index", i: 3, err: false },
      say: "A[3] = 9, ô thứ tư!",
      card: { title: "Chỉ số từ 0", text: "Danh sách n phần tử có chỉ số 0 đến n - 1. Ô đầu là A[0], ô cuối là A[len(A) - 1]." },
    },
    {
      tab: 0,
      text: "Bấm + ở A[ ] đến khi vượt ô cuối",
      hint: "Danh sách có 5 ô nên A[5] không tồn tại.",
      when: { type: "index", err: true },
      say: "IndexError: chỉ số vượt quá danh sách!",
      card: { title: "IndexError", text: "Truy cập chỉ số lớn hơn len(A) - 1 làm chương trình báo lỗi IndexError." },
    },
    {
      tab: 0,
      text: "Chọn Sửa, bấm append(v) để thêm một ô",
      hint: "Công cụ Sửa nằm ở thanh trên các ô.",
      when: { type: "edit", op: "append", err: false },
      say: "append thêm phần tử vào cuối!",
      card: { title: "append và del", text: "A.append(x) thêm x vào cuối danh sách. del A[i] xóa phần tử có chỉ số i." },
    },
    {
      tab: 1,
      text: "Bấm Bước đến khi chạy hết",
      hint: "Chỉ phần tử dương mới được cộng vào S.",
      when: { type: "done" },
      say: "Vòng for đã duyệt từng phần tử!",
      card: { title: "Duyệt theo chỉ số", text: "for i in range(len(A)) cho i chạy từ 0 đến len(A) - 1, và A[i] là phần tử thứ i." },
    },
    {
      tab: 1,
      text: "Tổng các phần tử dương S bằng bao nhiêu?",
      hint: "Số âm và số 0 không làm S thay đổi.",
      ask: { type: "num", label: "Giá trị S", answer: "7" },
      say: "Đúng, 3 + 4 = 7!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ Lớn nhỏ",
      hint: "Chọn Lớn nhỏ rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "Lớn nhất: 18 tại chỉ số 8\nNhỏ nhất: 1 tại chỉ số 2\n" },
      say: "Số lớn nhất nằm ở ô cuối!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ Đoạn",
      hint: "Bấm Sửa mã, chọn Đoạn rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "1 5 6 \n" },
      say: "Ba phần tử ở chỉ số 2, 3, 4!",
    },
    {
      tab: 2,
      text: "A = [1, 2, 3]. A[len(A)] gây lỗi nào?",
      hint: "Chỉ số 3 vượt quá ô cuối.",
      ask: { type: "choice", options: ["IndexError", "TypeError", "ValueError"], answer: 0 },
      say: "Đúng, IndexError!",
    },
  ],
  cards: [],
});
})();
