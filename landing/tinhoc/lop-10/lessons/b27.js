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
  learn: [
    {
      img: "/tinhoc/lop-10/img/learn/b27-1.svg",
      alt: "Hàm f_sum có ba phễu a, b, c",
      t: "**Tham số** là phễu của hàm",
      x: "Tham số là tên khai báo trong dòng def, giống mỗi phễu nhận một giá trị.",
      ex: "def f_sum(a, b, c):",
    },
    {
      img: "/tinhoc/lop-10/img/learn/b27-2.svg",
      alt: "Đối số 10, 5, 3 rơi vào phễu a, b, c",
      t: "**Đối số** là giá trị thật",
      x: "Khi gọi hàm, các đối số vào tham số theo đúng **thứ tự**: giá trị đầu vào tham số đầu.",
      ex: "f_sum(10, 5, 3)",
    },
    {
      img: "/tinhoc/lop-10/img/learn/b27-3.svg",
      alt: "Thiếu đối số nên máy báo TypeError",
      t: "Phải **đủ** đối số",
      x: "Số đối số phải bằng số tham số. Gọi thiếu hay thừa đều bị báo lỗi **TypeError**.",
      ex: "f_sum(2, 3) là lỗi",
    },
    {
      img: "/tinhoc/lop-10/img/learn/b27-4.svg",
      alt: "Biểu thức x + 1 thành đối số",
      t: "Đối số có thể là **biểu thức**",
      x: "Đối số là số, biến hay cả phép tính; Python tính xong giá trị rồi mới đưa vào phễu.",
      ex: "f(x + 1)",
    },
  ],
  tabs: [
    {
      name: "sortmatch",
      label: "Tham số?",
      icon: "variable",
      info: [
        { t: "Hai nhóm", x: "Tham số nằm ở dòng def; đối số nằm ở lệnh gọi.", sel: ".sm-bins" },
        { t: "Thẻ", x: "Chạm thẻ rồi chạm nhóm em đoán.", sel: ".sm-pool" },
      ],
      params: {
        skin: "funnel",
        bins: [
          { id: "p", label: "Tham số", art: 1 },
          { id: "d", label: "Đối số", art: 2 },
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
      name: "varroom",
      label: "Máy 3 phễu",
      icon: "func",
      info: [
        { t: "Ba phễu", x: "Mỗi phễu nhận một đối số theo thứ tự a, b, c.", sel: ".vr-funnels" },
        { t: "Ống ra", x: "Bấm Chạy: tổng hiện ở ống, thiếu đối số thì báo lỗi.", sel: ".vr-mrow" },
      ],
      params: {
        mode: "machine",
        prompt: "Chạm **3 số** vào phễu rồi **Chạy** f_sum.",
        func: { name: "f_sum", params: ["a", "b", "c"], ret: "a + b + c" },
        args: [10, 5, 3, 8],
      },
    },
    {
      name: "varroom",
      label: "Thứ tự",
      icon: "split",
      info: [
        { t: "Phễu a và b", x: "Đối số vào trước sẽ vào tham số a.", sel: ".vr-funnels" },
        { t: "Ống ra", x: "Đổi thứ tự đối số thì kết quả khác.", sel: ".vr-mrow" },
      ],
      params: {
        mode: "machine",
        prompt: "Hàm **chia(a, b)** tính a / b. Thử hai **thứ tự** khác nhau.",
        func: { name: "chia", params: ["a", "b"], ret: "a / b" },
        args: [12, 4],
      },
    },
    {
      name: "trace",
      label: "Dò f_sum",
      icon: "step",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Khi vào hàm, a, b, c nhận giá trị của đối số.", sel: ".tr-vars" },
      ],
      params: { code: FSUM3 },
    },
    {
      name: "pyrun",
      label: "Chạy thử",
      icon: "code",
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
      text: "Cho 10, 5, 3 vào ba phễu rồi Chạy",
      hint: "Chạm lần lượt 10, 5, 3 ở khay dưới, rồi bấm Chạy.",
      when: { type: "call", ok: true, out: 18 },
      say: "10 + 5 + 3 = 18!",
    },
    {
      tab: 1,
      text: "Chỉ cho một hoặc hai số vào phễu rồi Chạy",
      hint: "Còn phễu trống thì Python báo lỗi.",
      when: { type: "call", ok: false, err: "TypeError" },
      say: "Gọi thiếu đối số thì Python báo TypeError!",
      card: { title: "Đủ đối số", text: "Số đối số khi gọi phải bằng số tham số khi khai báo. Thiếu hay thừa đều gây lỗi TypeError." },
    },
    {
      tab: 2,
      text: "Cho 12 vào trước, 4 vào sau, rồi Chạy",
      hint: "12 vào phễu a, 4 vào phễu b: a / b.",
      when: { type: "call", ok: true, out: 3 },
      say: "12 / 4 = 3!",
      card: { title: "Thứ tự đối số", text: "Đối số vào tham số theo vị trí. Đổi chỗ hai đối số thì a, b đổi nghĩa và kết quả đổi theo." },
    },
    {
      tab: 3,
      text: "f_sum(10, x, y) với x = 5, y = 3 cho bao nhiêu?",
      hint: "Cộng ba giá trị 10, 5 và 3.",
      ask: { type: "num", label: "Kết quả", answer: "18" },
      say: "Đúng, 10 + 5 + 3 = 18!",
    },
    {
      tab: 4,
      text: "Chạy ví dụ f_sum, đọc hai kết quả",
      hint: "b = 0 cộng tất cả; b khác 0 chỉ cộng số dương.",
      when: { type: "run", ok: true, out: "-2 4\n" },
      say: "Tham số b đổi cách tính!",
    },
    {
      tab: 4,
      text: "Chạy ví dụ Thiếu đối số và đọc lỗi",
      hint: "Bấm Sửa mã, chọn Thiếu đối số rồi Chạy.",
      when: { type: "run", ok: false },
      say: "Lỗi TypeError giống máy 3 phễu!",
    },
    {
      tab: 4,
      text: "def f(x, y): return x + 2 * y. f(10, 3) cho?",
      hint: "x = 10, y = 3.",
      ask: { type: "choice", options: ["13", "16", "23"], answer: 1 },
      say: "Đúng, 10 + 2 * 3 = 16!",
    },
  ],
  cards: [],
});
})();
