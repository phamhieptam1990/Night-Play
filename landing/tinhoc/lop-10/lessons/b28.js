/* Bài 28. Phạm vi của biến (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var L = function (a) { return a.join("\n"); };
var CUCBO = L(["t = 10", "def f(n):", "    t = n + 1", "    return t", "print(f(5), t)"]);
var FUNC = L(["def func(a, b):", "    n = 10", "    a = a * 2", "    b = a + b", "    return a + b + n", "a = 1", "b = 2", "print(func(a, b), a, b)"]);
var GLOB = L(["t = 10", "def f(n):", "    global t", "    t = 2 * n + 1", "    return t", "print(f(1), t)"]);
var NAME = L(["def h(a):", "    b = a * 2", "    return b", "print(h(3))", "print(b)"]);
var SEL = L(["def Select(A, x):", "    B = []", "    for k in A:", "        if k >= x:", "            B.append(k)", "    return B", "print(Select([1, 5, 3, 8], 3))"]);
var TACH = L(["def Tach_tu(Str, c):", "    A = Str.split()", "    for k in range(len(A)):", "        if c == 0:", "            A[k] = A[k].upper()",
  "        if c == 1:", "            A[k] = A[k].lower()", "        if c == 2:", "            A[k] = A[k].title()", "    return A",
  "print(Tach_tu(\"hoc tap tot\", 0))", "print(Tach_tu(\"hoc tap tot\", 2))"]);
TH.defineLesson("b28", {
  head: ["Phạm vi của biến:", "trong hàm và ngoài hàm"],
  hero: "/tinhoc/lop-10/img/hero/b28.webp",
  title: "Phạm vi của biến",
  fox: "Xem biến nào dùng được ở đâu nào!",
  tabs: [
    {
      name: "sortmatch",
      label: "Ở đâu?",
      info: [
        { t: "Hai nhóm", x: "Biến cục bộ nằm trong hàm; toàn cục nằm ngoài hàm.", sel: ".sm-bins" },
        { t: "Thẻ", x: "Chạm thẻ rồi chạm nhóm em đoán.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "c", label: "Cục bộ" },
          { id: "g", label: "Toàn cục" },
        ],
        items: [
          { id: "e1", label: "Tham số a của def f(a)", bin: "c" },
          { id: "e2", label: "t = 10 ở đầu chương trình", bin: "g" },
          { id: "e3", label: "b = a * 2 viết trong hàm", bin: "c" },
          { id: "e4", label: "N = 10 viết ngoài mọi hàm", bin: "g" },
          { id: "e5", label: "n = 10 viết trong hàm", bin: "c" },
          { id: "e6", label: "x = 5 ở chương trình chính", bin: "g" },
        ],
      },
    },
    {
      name: "trace",
      label: "Dò biến",
      info: [
        { t: "Nơi chạy", x: "Bảng biến cho biết đang ở chương trình chính hay trong hàm.", sel: ".tr-vars" },
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
      ],
      params: { code: CUCBO },
    },
    {
      name: "pyrun",
      label: "Chạy thử",
      info: [
        { t: "Ví dụ", x: "Chọn ví dụ ở ô chọn rồi bấm Chạy.", sel: ".pr-sel" },
        { t: "Mã", x: "Thử bỏ dòng global để xem t có đổi không.", sel: ".pr-ed" },
      ],
      params: {
        rows: 7,
        code: FUNC,
        examples: [
          { label: "Cục bộ", code: FUNC },
          { label: "global", code: GLOB },
          { label: "NameError", code: NAME },
          { label: "Select", code: SEL },
          { label: "Đổi chữ", code: TACH },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Xếp 3 thẻ vào đúng nhóm",
      hint: "Biến viết trong hàm là cục bộ.",
      when: { type: "value", v: 3 },
      say: "Em chia đúng rồi!",
      card: { title: "Cục bộ và toàn cục", text: "Biến (kể cả tham số) khai báo trong hàm chỉ dùng được trong hàm. Biến ngoài hàm là toàn cục, hàm đọc được." },
    },
    {
      tab: 0,
      text: "Xếp nốt các thẻ còn lại",
      hint: "Chương trình chính là nơi ngoài mọi hàm.",
      when: { type: "done" },
      say: "Sáu thẻ đã vào đúng nhóm!",
    },
    {
      tab: 1,
      text: "Bấm Bước đến khi chạy hết",
      hint: "Chú ý t trong hàm f và t ở chương trình chính.",
      when: { type: "done" },
      say: "Hai biến t khác nhau dù cùng tên!",
      card: { title: "Gán trong hàm", text: "Gán t = ... trong hàm tạo biến cục bộ mới, che biến t ngoài. Biến t ngoài hàm vẫn giữ nguyên." },
    },
    {
      tab: 1,
      text: "Sau khi gọi f(5), t ở ngoài hàm bằng bao nhiêu?",
      hint: "Nhìn dòng in ra: số thứ hai là t ngoài hàm.",
      ask: { type: "num", label: "Giá trị t", answer: "10" },
      say: "Đúng, t ngoài hàm vẫn là 10!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ Cục bộ, đọc ba số",
      hint: "Số sau cùng là a và b ngoài hàm.",
      when: { type: "run", ok: true, out: "16 1 2\n" },
      say: "a và b ngoài hàm vẫn là 1 và 2!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ global và đọc t",
      hint: "Bấm Sửa mã, chọn global rồi Chạy.",
      when: { type: "run", ok: true, out: "3 3\n" },
      say: "Có global thì hàm sửa được t ngoài hàm!",
      card: { title: "Từ khoá global", text: "Viết global t trong hàm để mọi phép gán t sửa biến t ở ngoài hàm thay vì tạo biến cục bộ." },
    },
    {
      tab: 2,
      text: "Chạy ví dụ NameError và đọc lỗi",
      hint: "Bấm Sửa mã, chọn NameError rồi Chạy.",
      when: { type: "run", ok: false },
      say: "Biến b chỉ có trong hàm nên ngoài hàm báo lỗi!",
    },
    {
      tab: 2,
      text: "t = 5; def g(): t = 7. Sau g(), t là bao nhiêu?",
      hint: "Gán trong hàm không có global.",
      ask: { type: "choice", options: ["5", "7", "Báo lỗi"], answer: 0 },
      say: "Đúng, t ngoài hàm vẫn là 5!",
    },
    {
      tab: 2,
      text: "Biến khai báo trong hàm dùng được ngoài hàm. Đúng hay sai?",
      hint: "Nhớ ví dụ NameError.",
      ask: { type: "tf", answer: false },
      say: "Đúng, biến cục bộ chỉ sống trong hàm!",
    },
  ],
  cards: [],
});
})();
