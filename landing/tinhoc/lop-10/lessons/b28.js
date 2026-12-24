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
  learn: [
    {
      img: "/tinhoc/lop-10/img/learn/b28-1.svg",
      alt: "Hai phòng ngoài hàm và trong hàm, mỗi phòng một hộp biến",
      t: "Biến ở **hai phòng**",
      x: "Biến ngoài mọi hàm là **toàn cục**. Biến tạo trong hàm là **cục bộ**, chỉ thuộc phòng của hàm.",
      ex: "t = 10 ở ngoài hàm",
    },
    {
      img: "/tinhoc/lop-10/img/learn/b28-2.svg",
      alt: "Biến b chỉ có trong hàm, ngoài hàm gọi b báo NameError",
      t: "Cục bộ chỉ **sống trong hàm**",
      x: "Hàm chạy xong, biến cục bộ biến mất. Gọi tên nó ở ngoài hàm sẽ báo **NameError**.",
      ex: "print(b) là lỗi",
    },
    {
      img: "/tinhoc/lop-10/img/learn/b28-3.svg",
      alt: "Từ khoá global mở cửa kính",
      t: "**global** mở cửa kính",
      x: "Viết global t trong hàm thì phép gán t sửa luôn biến t ở ngoài, không tạo biến mới.",
      ex: "global t",
    },
    {
      img: "/tinhoc/lop-10/img/learn/b28-4.svg",
      alt: "Hai hộp cùng tên t ở hai phòng giữ hai giá trị",
      t: "Cùng tên, khác **biến**",
      x: "Gán t = ... trong hàm mà không có global thì tạo một t cục bộ, **che** t ngoài hàm.",
      ex: "t ngoài vẫn là 10",
    },
  ],
  tabs: [
    {
      name: "varroom",
      label: "Hai phòng",
      icon: "building",
      info: [
        { t: "Hai phòng", x: "Phòng ngoài hàm và phòng trong hàm.", sel: ".vr-rooms" },
        { t: "Biến", x: "Chạm một biến rồi chạm phòng em chọn.", sel: ".vr-dock" },
      ],
      params: {
        mode: "rooms",
        prompt: "Chạm biến rồi chạm **phòng** đúng của nó.",
        vars: [
          { name: "a", val: 5, home: "in", hint: "Tham số a viết trong def nên thuộc **phòng trong hàm**." },
          { name: "t", val: 9, home: "out", hint: "t = 9 viết ở ngoài mọi hàm nên thuộc **phòng ngoài**." },
          { name: "b", val: 7, home: "in", hint: "b = a * 2 viết trong hàm nên là biến **cục bộ**." },
          { name: "N", val: 3, home: "out", hint: "N viết ngoài mọi hàm là biến **toàn cục**." },
        ],
      },
    },
    {
      name: "varroom",
      label: "Cửa kính",
      icon: "lock",
      info: [
        { t: "Cửa kính", x: "global mở cửa để hàm sửa được biến ở ngoài.", sel: ".vr-wall" },
        { t: "Hộp biến", x: "Chạm hộp trong phòng để biết ngoài hàm có thấy không.", sel: ".vr-rooms" },
      ],
      params: {
        mode: "rooms",
        prompt: "Đặt biến vào phòng, rồi **chạm hộp** xem ngoài hàm thấy không.",
        vars: [
          { name: "t", val: 3, home: "out", glass: true, hint: "t có **global** là biến **toàn cục**, thuộc phòng ngoài; hàm sửa nó qua cửa kính." },
          { name: "s", val: 7, home: "in", hint: "s gán trong hàm và không có global nên là **cục bộ**." },
          { name: "k", val: 1, home: "out", hint: "k gán ở ngoài mọi hàm nên ở **phòng ngoài**." },
        ],
      },
    },
    {
      name: "trace",
      label: "Dò biến",
      icon: "step",
      info: [
        { t: "Nơi chạy", x: "Bảng biến cho biết đang ở chương trình chính hay trong hàm.", sel: ".tr-vars" },
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
      ],
      params: { code: CUCBO },
    },
    {
      name: "pyrun",
      label: "Chạy thử",
      icon: "code",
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
      text: "Đặt 3 biến vào đúng phòng",
      hint: "Biến viết trong hàm là cục bộ.",
      when: { type: "value", v: 3 },
      say: "Em chia đúng rồi!",
      card: { title: "Cục bộ và toàn cục", text: "Biến (kể cả tham số) khai báo trong hàm chỉ dùng được trong hàm. Biến ngoài hàm là toàn cục, hàm đọc được." },
    },
    {
      tab: 0,
      text: "Đặt nốt biến còn lại",
      hint: "Chương trình chính là nơi ngoài mọi hàm.",
      when: { type: "done" },
      say: "Bốn biến đã vào đúng phòng!",
    },
    {
      tab: 1,
      text: "Đặt cả 3 biến vào phòng của chúng",
      hint: "Biến có global là biến toàn cục, ở phòng ngoài.",
      when: { type: "done" },
      say: "Có global thì cửa kính mở!",
      card: { title: "Từ khoá global", text: "Viết global t trong hàm để mọi phép gán t sửa biến t ở ngoài hàm thay vì tạo biến cục bộ." },
    },
    {
      tab: 2,
      text: "Bấm Bước đến khi chạy hết",
      hint: "Chú ý t trong hàm f và t ở chương trình chính.",
      when: { type: "done" },
      say: "Hai biến t khác nhau dù cùng tên!",
      card: { title: "Gán trong hàm", text: "Gán t = ... trong hàm tạo biến cục bộ mới, che biến t ngoài. Biến t ngoài hàm vẫn giữ nguyên." },
    },
    {
      tab: 2,
      text: "Sau khi gọi f(5), t ở ngoài hàm bằng bao nhiêu?",
      hint: "Nhìn dòng in ra: số thứ hai là t ngoài hàm.",
      ask: { type: "num", label: "Giá trị t", answer: "10" },
      say: "Đúng, t ngoài hàm vẫn là 10!",
    },
    {
      tab: 3,
      text: "Chạy ví dụ Cục bộ, đọc ba số",
      hint: "Số sau cùng là a và b ngoài hàm.",
      when: { type: "run", ok: true, out: "16 1 2\n" },
      say: "a và b ngoài hàm vẫn là 1 và 2!",
    },
    {
      tab: 3,
      text: "Chạy ví dụ global và đọc t",
      hint: "Bấm Sửa mã, chọn global rồi Chạy.",
      when: { type: "run", ok: true, out: "3 3\n" },
      say: "Có global thì hàm sửa được t ngoài hàm!",
    },
    {
      tab: 3,
      text: "Chạy ví dụ NameError và đọc lỗi",
      hint: "Bấm Sửa mã, chọn NameError rồi Chạy.",
      when: { type: "run", ok: false },
      say: "Biến b chỉ có trong hàm nên ngoài hàm báo lỗi!",
    },
    {
      tab: 3,
      text: "t = 5; def g(): t = 7. Sau g(), t là bao nhiêu?",
      hint: "Gán trong hàm không có global.",
      ask: { type: "choice", options: ["5", "7", "Báo lỗi"], answer: 0 },
      say: "Đúng, t ngoài hàm vẫn là 5!",
    },
  ],
  cards: [],
});
})();
