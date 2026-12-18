/* Bài 27. Tham số của hàm (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var L = function (a) { return a.join("\n"); };
var FSUM3 = L(["def f_sum(a, b, c):", "    return a + b + c", "x = 5", "y = 3", "print(f_sum(10, x, y))"]);
var FSUM = L(["def f_sum(A, b):", "    s = 0", "    for x in A:", "        if b == 0 or x > 0:", "            s = s + x", "    return s",
  "A = [1, -2, 3, -4]", "print(f_sum(A, 0), f_sum(A, 1))"]);
var LOI = L(["def g(x, y):", "    return x - y", "print(g(5, 2))", "print(g(5))"]);
var MERGE = L(["def merge_str(s1, s2):", "    S = \"\"", "    m = min(len(s1), len(s2))", "    for i in range(m):", "        S = S + s1[i] + s2[i]",
  "    if len(s1) > m:", "        S = S + s1[m:]", "    else:", "        S = S + s2[m:]", "    return S", "print(merge_str(\"12\", \"abcd\"))", "print(merge_str(\"1111\", \"0000\"))"]);
var DEM = L(["def f_dem(msg, sep):", "    return len(msg.split(sep))", "print(f_dem(\"Mùa thu lịch sử\", \" \"))", "print(f_dem(\"Mùa thu lịch sử\", \"-\"))"]);
var POW = L(["def power(a, b, c):", "    return (a + b) ** c", "print(power(1, 2, 3))", "print(power(2, 1, 2))"]);
TH.defineLesson("b27", {
  head: ["Tham số của hàm:", "tham số và đối số"],
  hero: "/tinhoc/lop-10/img/hero/b27.webp",
  title: "Tham số của hàm",
  fox: "Phân biệt tham số với đối số rồi truyền giá trị cho hàm nào!",
  tabs: [
    {
      name: "sortmatch",
      label: "Tham số?",
      info: [
        { t: "Hai nhóm", x: "Tham số nằm ở dòng def; đối số nằm ở lệnh gọi.", sel: ".sm-bins" },
        { t: "Thẻ", x: "Chạm thẻ rồi chạm nhóm em đoán.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "p", label: "Tham số" },
          { id: "d", label: "Đối số" },
        ],
        items: [
          { id: "e1", label: "a trong def f(a)", bin: "p" },
          { id: "e2", label: "5 trong f(5)", bin: "d" },
          { id: "e3", label: "msg trong def hi(msg)", bin: "p" },
          { id: "e4", label: "\"An\" trong hi(\"An\")", bin: "d" },
          { id: "e5", label: "x + 1 trong f(x + 1)", bin: "d" },
          { id: "e6", label: "n trong def g(n)", bin: "p" },
        ],
      },
    },
    {
      name: "trace",
      label: "Dò f_sum",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Khi vào hàm, a, b, c nhận giá trị của đối số.", sel: ".tr-vars" },
      ],
      params: { code: FSUM3 },
    },
    {
      name: "pyrun",
      label: "Chạy thử",
      info: [
        { t: "Ví dụ", x: "Chọn ví dụ ở ô chọn rồi bấm Chạy.", sel: ".pr-sel" },
        { t: "Mã", x: "Đổi đối số trong lệnh gọi để thử.", sel: ".pr-ed" },
      ],
      params: {
        rows: 7,
        code: FSUM,
        examples: [
          { label: "f_sum", code: FSUM },
          { label: "Thiếu đối số", code: LOI },
          { label: "Gộp xâu", code: MERGE },
          { label: "Đếm từ", code: DEM },
          { label: "power", code: POW },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Xếp 3 thẻ vào đúng nhóm",
      hint: "Tham số khai báo trong def; đối số là giá trị khi gọi.",
      when: { type: "value", v: 3 },
      say: "Em phân biệt được rồi!",
      card: { title: "Tham số và đối số", text: "Tham số là tên khai báo trong def. Đối số là giá trị thật truyền vào khi gọi hàm, theo đúng thứ tự." },
    },
    {
      tab: 0,
      text: "Xếp nốt các thẻ còn lại",
      hint: "Đối số có thể là số, biến hoặc biểu thức.",
      when: { type: "done" },
      say: "Sáu thẻ đã vào đúng nhóm!",
    },
    {
      tab: 1,
      text: "Bấm Bước đến khi chạy hết",
      hint: "Chú ý a, b, c khi vào hàm.",
      when: { type: "done" },
      say: "10, 5, 3 đã vào a, b, c!",
    },
    {
      tab: 1,
      text: "f_sum(10, x, y) với x = 5, y = 3 cho bao nhiêu?",
      hint: "Cộng ba giá trị 10, 5 và 3.",
      ask: { type: "num", label: "Kết quả", answer: "18" },
      say: "Đúng, 10 + 5 + 3 = 18!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ f_sum, đọc hai kết quả",
      hint: "b = 0 cộng tất cả; b khác 0 chỉ cộng số dương.",
      when: { type: "run", ok: true, out: "-2 4\n" },
      say: "Tham số b đổi cách tính!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ Thiếu đối số và đọc lỗi",
      hint: "Bấm Sửa mã, chọn Thiếu đối số rồi Chạy.",
      when: { type: "run", ok: false },
      say: "Gọi thiếu đối số thì Python báo TypeError!",
      card: { title: "Đủ đối số", text: "Số đối số khi gọi phải bằng số tham số khi khai báo. Thiếu hay thừa đều gây lỗi TypeError." },
    },
    {
      tab: 2,
      text: "Chạy ví dụ Gộp xâu",
      hint: "Bấm Sửa mã, chọn Gộp xâu rồi Chạy.",
      when: { type: "run", ok: true, out: "1a2bcd\n10101010\n" },
      say: "Xen kẽ từng kí tự, phần dư nối vào cuối!",
    },
    {
      tab: 2,
      text: "def f(x, y): return x + 2 * y. f(10, 3) cho?",
      hint: "x = 10, y = 3.",
      ask: { type: "choice", options: ["13", "16", "23"], answer: 1 },
      say: "Đúng, 10 + 2 * 3 = 16!",
    },
    {
      tab: 2,
      text: "Hàm hai tham số, gọi với 1 đối số: có lỗi. Đúng hay sai?",
      hint: "Nhớ ví dụ Thiếu đối số.",
      ask: { type: "tf", answer: true },
      say: "Đúng, thiếu đối số gây lỗi!",
    },
  ],
  cards: [],
});
})();
