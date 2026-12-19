/* Bài 26. Hàm trong Python (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var L = function (a) { return a.join("\n"); };
var PRIME = ["def prime(n):", "    C = 0", "    k = 1", "    while k < n:", "        if n % k == 0:", "            C = C + 1", "        k = k + 1", "    return C == 1"];
var TRACE = L(["def prime(n):", "    C = 0", "    for k in range(1, n):", "        if n % k == 0:", "            C = C + 1", "    return C == 1", "print(prime(4))"]);
var INC = L(["def inc(n):", "    return n + 1", "print(inc(3))"]);
var CHAO = L(["def thong_bao(msg):", "    print(\"Xin chào bạn\", msg)", "thong_bao(\"Trần Quang Minh\")"]);
var RET = L(["def hi():", "    print(\"Chào\")", "x = hi()", "print(x)"]);
var KT = L(PRIME.concat(["for n in [1, 2, 4, 7, 9]:", "    print(n, prime(n))"]));
var NT = L(PRIME.concat(["kq = []", "for k in range(1, 21):", "    if prime(k):", "        kq.append(k)", "print(kq)"]));
var DEM = L(["def numbers(s):", "    d = 0", "    for c in s:", "        if \"0\" <= c <= \"9\":", "            d = d + 1", "    return d", "print(numbers(\"0101abc\"), numbers(\"abc\"))"]);
TH.defineLesson("b26", {
  head: ["Hàm trong Python:", "gom lệnh, gọi bằng tên"],
  hero: "/tinhoc/lop-10/img/hero/b26.webp",
  title: "Hàm trong Python",
  fox: "Gọi và tự viết hàm bằng def nào!",
  learn: [
    {
      img: "/tinhoc/lop-10/img/learn/b26-1.svg",
      alt: "Hộp dụng cụ chứa các hàm có sẵn",
      t: "Hàm có sẵn",
      x: "Python có sẵn nhiều **hàm** như abs, len, int. Em chỉ cần gọi tên rồi đưa dữ liệu vào ngoặc.",
      ex: "len(\"Python\") cho 6",
    },
    {
      img: "/tinhoc/lop-10/img/learn/b26-2.svg",
      alt: "Máy hàm có phễu nhận tham số",
      t: "Tự viết hàm bằng **def**",
      x: "def đặt tên cho một nhóm lệnh. Dữ liệu vào đi qua **tham số**, phần thụt lề là thân hàm.",
      ex: "def f(x):",
    },
    {
      img: "/tinhoc/lop-10/img/learn/b26-3.svg",
      alt: "Lệnh f(5) đi vào máy và ra 10",
      t: "**Gọi hàm** bằng tên",
      x: "Gõ tên hàm kèm giá trị để máy chạy. Mỗi lần gọi có thể đưa vào giá trị khác nhau.",
      ex: "f(5) cho 10",
    },
    {
      img: "/tinhoc/lop-10/img/learn/b26-4.svg",
      alt: "return trả giá trị còn print chỉ hiện chữ",
      t: "**return** trả giá trị",
      x: "return gửi kết quả về chỗ gọi hàm để dùng tiếp. print chỉ hiện chữ, không trả gì nên được None.",
      ex: "x = f(5)",
    },
  ],
  tabs: [
    {
      name: "reveal",
      label: "Hàm sẵn",
      icon: "book",
      info: [
        { t: "Các thẻ", x: "Mỗi thẻ là một hàm có sẵn của Python.", sel: ".rv-list" },
        { t: "Chi tiết", x: "Chạm thẻ để xem hàm làm gì và ví dụ.", sel: ".rv-det" },
      ],
      params: {
        need: 4,
        items: [
          { t: "abs", x: "Lấy giá trị tuyệt đối của một số.", ex: "abs(-4) cho 4", tag: "Số" },
          { t: "round", x: "Làm tròn số thực, có thể chọn số chữ số thập phân.", ex: "round(2.567, 1) cho 2.6", tag: "Số" },
          { t: "len", x: "Đếm số phần tử của xâu hoặc danh sách.", ex: "len(\"Python\") cho 6", tag: "Đếm" },
          { t: "int", x: "Đổi xâu hoặc số thực thành số nguyên.", ex: "int(\"12\") cho 12", tag: "Đổi kiểu" },
          { t: "ord và chr", x: "ord cho mã của một kí tự; chr đổi mã ngược lại thành kí tự.", ex: "ord(\"A\") cho 65", tag: "Kí tự" },
        ],
      },
    },
    {
      name: "flow",
      label: "Lời gọi",
      icon: "link",
      info: [
        { t: "Đường đi", x: "Lệnh gọi đi qua các bước rồi ra kết quả.", sel: ".fl-stage" },
        { t: "Khay", x: "Chạm bước rồi chạm ô trống để lắp.", sel: ".fl-dock" },
      ],
      params: {
        kind: "pipeline",
        vh: 100,
        prompt: "Lắp hai **bước** để lệnh **f(5)** ra được kết quả.",
        nodes: [
          { id: "a", type: "io", label: "f(5)", x: 19, y: 25, w: 60, h: 30, note: "Lệnh **f(5)** gọi hàm với đối số 5." },
          { id: "b", type: "proc", slot: true, ph: "Bước 1", label: "Nhận x", x: 73, y: 25, w: 80, h: 38, note: "Đối số 5 được **gán cho tham số x**." },
          { id: "c", type: "proc", slot: true, ph: "Bước 2", label: "Chạy thân", x: 73, y: 75, w: 72, h: 38, note: "Thân hàm tính **x * 2** rồi **return**." },
          { id: "d", type: "end", label: "10", x: 19, y: 75, w: 50, h: 30, note: "Giá trị return **10** về chỗ gọi hàm." },
        ],
        edges: [["a", "b"], ["b", "c"], ["c", "d"]],
        tray: [
          { id: "t1", label: "Nhận x", slot: "b", why: "Trước hết đối số phải vào **tham số x**.", hint: "Muốn tính phải có giá trị cho x trước." },
          { id: "t2", label: "Chạy thân", slot: "c", why: "Có x rồi mới **chạy thân hàm** và return.", hint: "Bước này cần x đã có giá trị." },
          { id: "t3", label: "Đổi tên", hint: "Gọi hàm không đổi tên hàm, thử bước khác." },
        ],
      },
    },
    {
      name: "varroom",
      label: "Máy hàm",
      icon: "func",
      info: [
        { t: "Phễu", x: "Đối số chạm vào sẽ rơi vào **phễu** x.", sel: ".vr-funnels" },
        { t: "Ống ra", x: "Bấm Chạy: giá trị return hiện ở ống ra.", sel: ".vr-mrow" },
      ],
      params: {
        mode: "machine",
        prompt: "Chạm một số vào phễu rồi **Chạy** hàm f.",
        func: { name: "f", params: ["x"], ret: "x * 2" },
        args: [5, 3, 8, 2],
      },
    },
    {
      name: "trace",
      label: "Dò prime",
      icon: "step",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Trong hàm có thêm n, C, k; xem chúng đổi.", sel: ".tr-vars" },
      ],
      params: { code: TRACE },
    },
    {
      name: "pyrun",
      label: "Chạy thử",
      icon: "code",
      info: [
        { t: "Ví dụ", x: "Chọn ví dụ ở ô chọn rồi bấm Chạy.", sel: ".pr-sel" },
        { t: "Mã", x: "Sửa tên hàm hoặc đối số để thử.", sel: ".pr-ed" },
      ],
      params: {
        rows: 6,
        code: INC,
        examples: [
          { label: "inc", code: INC },
          { label: "Chào", code: CHAO },
          { label: "Return", code: RET },
          { label: "prime", code: KT },
          { label: "Số nguyên tố", code: NT },
          { label: "Đếm số", code: DEM },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Chạm xem 3 hàm có sẵn",
      hint: "Chạm từng thẻ trong danh sách.",
      when: { type: "view", seen: 3 },
      say: "Hàm có sẵn dùng ngay, không cần tự viết!",
      card: { title: "Gọi hàm", text: "Gọi hàm bằng tên kèm ngoặc: tên(tham số). Có hàm không cần tham số, như input()." },
    },
    {
      tab: 1,
      text: "Lắp hai **bước** cho lệnh f(5)",
      hint: "Đối số phải vào tham số trước khi chạy thân hàm.",
      when: { type: "done" },
      say: "Lời gọi hàm đã thông suốt!",
      card: { title: "Hành trình lời gọi", text: "Lệnh gọi đưa đối số vào tham số, thân hàm chạy từng lệnh, return gửi giá trị trở lại chỗ gọi." },
    },
    {
      tab: 2,
      text: "Cho số 5 vào phễu rồi Chạy",
      hint: "Chạm 5 ở khay dưới, rồi bấm Chạy.",
      when: { type: "call", ok: true, out: 10 },
      say: "f(5) trả về 10!",
    },
    {
      tab: 2,
      text: "Cho hai số vào phễu rồi Chạy",
      hint: "Hàm chỉ có một tham số, đưa hai đối số sẽ lỗi.",
      when: { type: "call", ok: false, err: "TypeError" },
      say: "Dư đối số thì Python báo TypeError!",
      card: { title: "Đủ đối số", text: "Số đối số khi gọi phải bằng số tham số của hàm. Thừa hay thiếu đều báo TypeError." },
    },
    {
      tab: 3,
      text: "Bấm Bước đến khi chạy hết",
      hint: "Hàm prime đếm các ước k từ 1 đến n - 1.",
      when: { type: "done" },
      say: "Hàm đã trả về kết quả!",
      card: { title: "def và return", text: "def đặt tên hàm; khối lệnh thụt lề là thân hàm. return gửi giá trị trả lại nơi gọi và kết thúc hàm." },
    },
    {
      tab: 3,
      text: "Cuối vòng lặp, C bằng mấy?",
      hint: "Với n = 4, các ước k = 1 và 2 làm C tăng.",
      ask: { type: "num", label: "Giá trị C", answer: "2" },
      say: "C = 2, khác 1 nên prime(4) là False!",
    },
    {
      tab: 4,
      text: "Chạy ví dụ Return và đọc dòng cuối",
      hint: "Bấm Sửa mã, chọn Return rồi Chạy.",
      when: { type: "run", ok: true, out: "Chào\nNone\n" },
      say: "Hàm không có return thì trả về None!",
      card: { title: "print khác return", text: "print chỉ hiện chữ lên màn hình. return mới đưa giá trị về cho chỗ gọi hàm dùng tiếp." },
    },
    {
      tab: 4,
      text: "Chạy ví dụ Số nguyên tố",
      hint: "Bấm Sửa mã, chọn Số nguyên tố rồi Chạy.",
      when: { type: "run", ok: true, out: "[2, 3, 5, 7, 11, 13, 17, 19]\n" },
      say: "Tám số nguyên tố đến 20!",
      card: { title: "Dùng lại hàm", text: "Viết prime một lần, gọi cho từng số. Chương trình ngắn và dễ sửa hơn là chép lại khối lệnh." },
    },
    {
      tab: 4,
      text: "Hàm không có return trả về None. Đúng hay sai?",
      hint: "Nhớ lại ví dụ Return.",
      ask: { type: "tf", answer: true },
      say: "Đúng, không có return thì được None!",
    },
  ],
  cards: [],
});
})();
