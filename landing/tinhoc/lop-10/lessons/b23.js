/* Bài 23. Một số lệnh làm việc với dữ liệu danh sách (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var L = function (a) { return a.join("\n"); };
var XOA = L(["A = [0, 1, -3, -10, 5]", "i = 0", "while i < len(A):", "    if A[i] < 0:", "        A.remove(A[i])", "    else:", "        i = i + 1", "print(A)"]);
var BUOC = L(["A = [1, 2, 6, 10]", "A.insert(2, 5)", "A.remove(1)", "print(2 in A)", "print(A)"]);
var THUOC = L(["A = [1, 2, 3, 4, 5]", "print(2 in A)", "print(10 in A)", "for k in A:", "    print(k * k, end=\" \")", "print()"]);
var CHEN = L(["A = [1, 2, 6, 10]", "A.insert(2, 5)", "print(A)", "B = []", "B.insert(-10, 1)", "B.insert(100, 2)", "print(B)"]);
var LOI = L(["A = [2, 3, 4]", "A.remove(3)", "print(A)", "A.remove(10)", "print(A)"]);
var FIBO = L(["n = int(input(\"Nhập n: \"))", "F = [0, 1]", "for i in range(2, n):", "    F.append(F[i - 1] + F[i - 2])", "print(F)"]);
TH.defineLesson("b23", {
  head: ["Lệnh với danh sách:", "chèn, xóa và kiểm tra"],
  hero: "/tinhoc/lop-10/img/hero/b23.webp",
  title: "Một số lệnh làm việc với dữ liệu danh sách",
  fox: "Chèn và xóa phần tử trong danh sách nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b23-1.svg", alt: "Toa mới móc vào cuối đoàn tàu", t: "**append** thêm cuối", x: "**A.append(x)** móc thêm toa x vào cuối danh sách.", ex: "A.append(9) làm A dài thêm 1." },
    { img: "/tinhoc/lop-10/img/learn/b23-2.svg", alt: "Toa số 5 rơi xuống chen vào giữa", t: "**insert** chen vào", x: "**A.insert(k, x)** chèn x vào vị trí k, các toa từ k trở đi **lùi sang phải**.", ex: "A.insert(2, 5)" },
    { img: "/tinhoc/lop-10/img/learn/b23-3.svg", alt: "Một toa được tháo ra, các toa sau dồn lên", t: "**remove** tháo toa", x: "**A.remove(x)** tháo toa x đầu tiên; không có x thì lỗi **ValueError**.", ex: "A.remove(3)" },
    { img: "/tinhoc/lop-10/img/learn/b23-4.svg", alt: "Kính lúp kiểm tra một số có trong tàu", t: "Toán tử **in**", x: "**x in A** cho **True** nếu x có trong A, ngược lại **False**.", ex: "6 in A là True." },
  ],
  tabs: [
    {
      name: "cells",
      icon: "grid",
      label: "Chèn xóa",
      info: [
        { t: "Ô chọn", x: "Chạm một ô để chọn vị trí chèn.", sel: ".ce-cells" },
        { t: "Lệnh", x: "Bấm một lệnh, dòng đọc cho thấy kết quả.", sel: ".ce-read" },
      ],
      params: { mode: "list", skin: "train", name: "A", items: [1, 2, 6, 10], tools: ["edit"], ops: ["remove", "insert"], start: 2 },
    },
    {
      name: "cells",
      icon: "search",
      label: "Kiểm tra",
      info: [
        { t: "Kính lúp", x: "Toa tìm thấy được sáng lên cùng kính lúp.", sel: ".ce-cells" },
        { t: "Giá trị", x: "Gõ số cần tìm, dòng đọc cho biết có trong A không.", sel: ".ce-ctl" },
      ],
      params: { mode: "list", skin: "train", name: "A", items: [1, 2, 6, 10], tools: ["find"], find: { q: "2" } },
    },
    {
      name: "trace",
      icon: "step",
      label: "Dò vòng",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Xem A đổi sau mỗi lệnh insert, remove.", sel: ".tr-vars" },
      ],
      params: { code: BUOC },
    },
    {
      name: "pyrun",
      icon: "code",
      label: "Chạy thử",
      info: [
        { t: "Chạy", x: "Chọn một ví dụ trong danh sách rồi bấm Chạy.", sel: ".pr-run" },
        { t: "Mã", x: "Sửa số trong mã để thử giá trị khác.", sel: ".pr-ed" },
      ],
      params: {
        rows: 5,
        code: CHEN,
        examples: [
          { label: "Chèn", code: CHEN },
          { label: "Xóa âm", code: XOA },
          { label: "Phép in", code: THUOC },
          { label: "Lỗi xóa", code: LOI },
          { label: "Fibo", code: FIBO, input: "8" },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Xóa số 7 bằng remove(v)",
      hint: "A chưa có số 7 nên sẽ báo lỗi.",
      when: { type: "edit", op: "remove", err: true },
      say: "ValueError: không có giá trị để xóa!",
      card: { title: "remove(x)", text: "remove(x) xóa lần xuất hiện đầu tiên của x. Nếu x không có thì báo lỗi ValueError." },
    },
    {
      tab: 0,
      text: "Chọn ô A[2], bấm insert(i, v)",
      hint: "Số 7 sẽ chen vào trước ô đang chọn.",
      when: { type: "edit", op: "insert", err: false },
      say: "Các ô sau lùi sang phải!",
      card: { title: "insert(k, x)", text: "insert(k, x) chèn x vào vị trí k, các phần tử từ k trở đi lùi sang phải." },
    },
    {
      tab: 0,
      text: "Bấm remove(v) lần nữa để xóa số 7",
      hint: "Lần này A đã có số 7.",
      when: { type: "edit", op: "remove", err: false },
      say: "Số 7 đã bị xóa!",
    },
    {
      tab: 2,
      text: "Bấm Bước đến khi chạy hết",
      hint: "Xem A đổi sau insert rồi remove.",
      when: { type: "done" },
      say: "Chèn dài thêm một ô, xóa ngắn đi một ô!",
      card: { title: "Chèn rồi xóa", text: "insert làm danh sách dài thêm 1, remove làm ngắn đi 1. Toán tử in cho True hoặc False." },
    },
    {
      tab: 1,
      text: "Tìm số 10 trong A",
      hint: "Gõ 10 vào ô Tìm giá trị.",
      when: function (e) { return !!(e.type === "find" && e.q === "10" && e.idx === 3); },
      say: "10 ở chỉ số 3, ngay toa cuối!",
      card: { title: "Toán tử in", text: "x in A cho True nếu có x trong A. A.index(x) cho chỉ số của x." },
    },
    {
      tab: 3,
      text: "Chạy ví dụ Chèn, xem insert ngoài phạm vi",
      hint: "Chỉ số quá lớn hoặc âm không báo lỗi.",
      when: { type: "run", ok: true, out: "[1, 2, 5, 6, 10]\n[1, 2]\n" },
      say: "insert không báo lỗi khi vượt phạm vi!",
      card: { title: "Chỉ số ngoài phạm vi", text: "insert với k âm thì đếm từ cuối; k ≤ -độ dài thì chèn vào đầu, k lớn hơn độ dài thì chèn vào cuối." },
    },
    {
      tab: 3,
      text: "Chạy ví dụ Lỗi xóa, đọc lỗi",
      hint: "Bấm Sửa mã, chọn Lỗi xóa rồi bấm Chạy.",
      when: { type: "run", ok: false, error: "ValueError" },
      say: "ValueError vì 10 không có trong A!",
    },
    {
      tab: 3,
      text: "Chạy ví dụ Xóa âm",
      hint: "Bấm Sửa mã, chọn Xóa âm rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "[0, 1, 5]\n" },
      say: "Mọi số âm đã bị xóa!",
      card: { title: "Xóa khi duyệt", text: "Sau remove, phần tử kế dồn lên chỗ i nên chỉ tăng i khi không xóa." },
    },
    {
      tab: 3,
      text: "A = [1, 2, 3, 2], sau A.remove(2) thì A là?",
      hint: "remove chỉ xóa lần xuất hiện đầu tiên.",
      ask: { type: "choice", options: ["[1, 3, 2]", "[1, 3]", "[1, 2, 3]"], answer: 0 },
      say: "Đúng, chỉ số 2 đầu tiên bị xóa!",
    },
  ],
  cards: [],
});
})();
