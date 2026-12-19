/* Bài 31. Thực hành viết chương trình đơn giản (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var L = function (a) { return a.join("\n"); };
var VONG = ["n = int(input(\"Nhập n: \"))", "m = n", "k = 2", "NT = []", "while m > 1:", "    if m % k == 0:", "        NT.append(k)", "        m = m // k", "    else:", "        k = k + 1"];
var TRACE = L(["m, k, NT = 100, 2, []", "while m > 1:", "    if m % k == 0:", "        NT.append(k)", "        m = m // k", "    else:", "        k = k + 1"]);
var THUASO = L(VONG.concat(["if len(NT) == 0:", "    print(n, \"không là số nguyên tố, cũng không là hợp số\")", "elif len(NT) == 1:", "    print(n, \"là số nguyên tố\")",
  "else:", "    kq = []", "    for p in NT:", "        kq.append(str(p))", "    print(n, \"=\", \" x \".join(kq))"]));
var PT2 = L(["a = float(input(\"a: \"))", "b = float(input(\"b: \"))", "c = float(input(\"c: \"))", "if a == 0:", "    if b != 0:", "        print(\"Một nghiệm x =\", round(-c / b, 1))",
  "    elif c == 0:", "        print(\"Vô số nghiệm\")", "    else:", "        print(\"Vô nghiệm\")", "else:", "    d = b * b - 4 * a * c", "    if d > 0:",
  "        x1 = round((-b + d ** 0.5) / (2 * a), 1)", "        x2 = round((-b - d ** 0.5) / (2 * a), 1)", "        print(\"x1 =\", x1, \"x2 =\", x2)", "    elif d == 0:",
  "        print(\"Nghiệm kép x =\", round(-b / (2 * a), 1))", "    else:", "        print(\"Vô nghiệm\")"]);
var DUONG = L(["a = float(input(\"Nhập a > 0: \"))", "while a <= 0:", "    print(\"Nhập sai, a phải lớn hơn 0\")", "    a = float(input(\"Nhập lại: \"))", "print(\"a =\", a)"]);
var NHUAN = L(["y1 = int(input(\"Từ năm: \"))", "y2 = int(input(\"Đến năm: \"))", "dem = 0", "for y in range(y1, y2 + 1):",
  "    if y % 400 == 0 or (y % 4 == 0 and y % 100 != 0):", "        dem = dem + 1", "print(\"Số năm nhuận:\", dem)"]);
var EUCLID = L(["a = int(input(\"a: \"))", "b = int(input(\"b: \"))", "while b > 0:", "    a, b = b, a % b", "print(\"ƯCLN:\", a)"]);
TH.defineLesson("b31", {
  head: ["Thực hành:", "viết chương trình đơn giản"],
  hero: "/tinhoc/lop-10/img/hero/b31.webp",
  title: "Thực hành viết chương trình đơn giản",
  fox: "Viết chương trình đơn giản nào!",
  learn: [
    {
      img: "/tinhoc/lop-10/img/learn/b31-1.svg",
      alt: "Số 100 chia dần thành 2, 2, 5, 5",
      t: "Chia dần **thừa số**",
      x: "Thử chia m cho k. Chia hết thì ghi k lại rồi chia m, không thì tăng k. Dừng khi m về **1**.",
      ex: "100 = 2 x 2 x 5 x 5",
    },
    {
      img: "/tinhoc/lop-10/img/learn/b31-2.svg",
      alt: "Delta chia ba nhánh số nghiệm",
      t: "Xét **đủ trường hợp**",
      x: "Phương trình bậc hai có ba nhánh theo **delta**: hai nghiệm, nghiệm kép hoặc vô nghiệm.",
      ex: "if, elif, else",
    },
    {
      img: "/tinhoc/lop-10/img/learn/b31-3.svg",
      alt: "Vòng while hỏi lại tới khi nhập đúng",
      t: "Nhập lại bằng **while**",
      x: "Vòng while lặp lời nhắc cho tới khi dữ liệu hợp lệ. Dữ liệu sai thì quay lại hỏi.",
      ex: "while a <= 0:",
    },
    {
      img: "/tinhoc/lop-10/img/learn/b31-4.svg",
      alt: "Hai thanh 48 và 18 rút về ước chung 6",
      t: "**Euclid** tìm ước chung",
      x: "Thay cặp (a, b) bằng (b, a chia lấy dư b) cho tới khi b bằng 0, a là ước chung lớn nhất.",
      ex: "a, b = b, a % b",
    },
  ],
  tabs: [
    {
      name: "trace",
      label: "Dò số",
      icon: "step",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Xem k, m và danh sách NT đổi sau mỗi bước.", sel: ".tr-vars" },
      ],
      params: { code: TRACE },
    },
    {
      name: "flow",
      label: "Số nghiệm",
      icon: "branch",
      info: [
        { t: "Sơ đồ", x: "Hình thoi hỏi delta, mũi tên chỉ nhánh.", sel: ".fl-stage" },
        { t: "Khay", x: "Chạm điều kiện rồi chạm ô trống để lắp.", sel: ".fl-dock" },
      ],
      params: {
        kind: "branch",
        vh: 112,
        prompt: "Lắp hai **điều kiện** để chia số nghiệm theo delta.",
        inputs: [{ id: "d", label: "Δ", min: -4, max: 4, step: 1, value: 1 }],
        nodes: [
          { id: "in", type: "io", label: "Tính Δ", x: 13, y: 25, w: 56, h: 28, note: "Tính **d = b*b - 4*a*c**." },
          { id: "d1", type: "decide", slot: true, ph: "if ?", x: 46, y: 25, w: 84, h: 42, test: ["d", ">", 0] },
          { id: "r1", type: "end", label: "2 nghiệm", x: 86, y: 25, w: 64, h: 28, note: "Delta dương: phương trình có **hai nghiệm** khác nhau." },
          { id: "r3", type: "end", label: "Vô nghiệm", x: 13, y: 75, w: 64, h: 28, note: "Còn lại, delta âm: **vô nghiệm**." },
          { id: "d2", type: "decide", slot: true, ph: "elif ?", x: 46, y: 75, w: 84, h: 42, test: ["d", "==", 0] },
          { id: "r2", type: "end", label: "Nghiệm kép", x: 86, y: 75, w: 64, h: 28, note: "Delta bằng 0: **nghiệm kép**." },
        ],
        edges: [["in", "d1"], ["d1", "r1", "yes"], ["d1", "d2", "no"], ["d2", "r2", "yes"], ["d2", "r3", "no"]],
        tray: [
          { id: "c1", label: "Δ > 0", slot: "d1", why: "Delta dương cho **hai nghiệm**.", hint: "Nhánh hai nghiệm cần delta lớn hơn 0." },
          { id: "c2", label: "Δ == 0", slot: "d2", why: "Delta bằng 0 cho **nghiệm kép**.", hint: "Nhánh nghiệm kép cần delta bằng 0." },
          { id: "c3", label: "Δ < 0", hint: "Nhánh else đã là delta âm, không cần hỏi thêm." },
        ],
      },
    },
    {
      name: "pyrun",
      label: "Chạy thử",
      icon: "code",
      info: [
        { t: "Ví dụ", x: "Chọn ví dụ ở ô chọn rồi bấm Chạy.", sel: ".pr-sel" },
        { t: "Nhập", x: "Đổi dữ liệu nhập để thử số khác.", sel: ".pr-in" },
      ],
      params: {
        rows: 7,
        code: THUASO,
        input: "100",
        examples: [
          { label: "Thừa số 100", code: THUASO, input: "100" },
          { label: "Thừa số 97", code: THUASO, input: "97" },
          { label: "Giải PT bậc 2", code: PT2, input: "1\n-3\n2" },
          { label: "Nhập a > 0", code: DUONG, input: "-2\n5" },
          { label: "Năm nhuận", code: NHUAN, input: "2000\n2020" },
          { label: "Euclid", code: EUCLID, input: "48\n18" },
        ],
      },
    },
    {
      name: "quiz-pick",
      label: "Ôn nhanh",
      icon: "bulb",
      info: [
        { t: "Câu hỏi", x: "Đọc kĩ rồi chọn đáp án đúng.", sel: ".qp-q" },
        { t: "Lời giải", x: "Sai thì thử lại, đúng thì có lời giải ngắn.", sel: ".qp-grid" },
      ],
      params: {
        questions: [
          {
            q: "n = 7. Danh sách NT có mấy phần tử?",
            options: [{ label: "1", ok: true }, { label: "2" }, { label: "7" }],
            explain: "7 chỉ có một thừa số nguyên tố là 7, nên là số nguyên tố.",
          },
          {
            q: "x² - 4 = 0 có các nghiệm nào?",
            options: [{ label: "x = 2" }, { label: "x = 2 và x = -2", ok: true }, { label: "Vô nghiệm" }],
            explain: "Delta = 16 > 0 nên có hai nghiệm là 2 và -2.",
          },
          {
            q: "Năm 1900 có phải năm nhuận không?",
            options: [{ label: "Có" }, { label: "Không", ok: true }],
            explain: "1900 chia hết cho 100 nhưng không chia hết cho 400.",
          },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Bấm Bước đến hết",
      hint: "m = 100: xem k, m và NT đổi.",
      when: { type: "done" },
      say: "100 = 2 x 2 x 5 x 5!",
      card: { title: "Chia dần thừa số", text: "Thử chia m cho k. Chia hết thì ghi k vào NT rồi chia m; không chia hết thì tăng k lên 1. Dừng khi m = 1." },
    },
    {
      tab: 0,
      text: "Khi kết thúc, danh sách NT có mấy phần tử?",
      hint: "NT = [2, 2, 5, 5].",
      ask: { type: "num", label: "Số phần tử", answer: "4" },
      say: "Đúng, 4 thừa số nguyên tố!",
    },
    {
      tab: 1,
      text: "Lắp hai điều kiện vào sơ đồ",
      hint: "Hai nghiệm khi delta dương; nghiệm kép khi delta bằng 0.",
      when: { type: "done" },
      say: "Sơ đồ đã đủ ba nhánh!",
      card: { title: "Xét đủ trường hợp", text: "Với a = 0 là phương trình bậc nhất hoặc vô nghiệm/vô số nghiệm. Với a khác 0, delta quyết định số nghiệm." },
    },
    {
      tab: 1,
      text: "Bấm **Chạy** để xem bi đi qua nhánh",
      hint: "Nút Chạy nằm góc phải dưới sơ đồ.",
      when: { type: "run", ok: true },
      say: "Bi đi đúng nhánh theo delta!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ Thừa số 100",
      hint: "Ô chọn ví dụ: Thừa số 100, rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "Nhập n: 100\n100 = 2 x 2 x 5 x 5\n" },
      say: "Chương trình ghép đúng dòng kết quả!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ Giải PT bậc 2 (x² - 3x + 2 = 0)",
      hint: "Bấm Sửa mã, chọn Giải PT bậc 2 rồi Chạy.",
      when: { type: "run", ok: true, out: "a: 1\nb: -3\nc: 2\nx1 = 2.0 x2 = 1.0\n" },
      say: "Hai nghiệm x1 = 2 và x2 = 1!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ Euclid với 48 và 18",
      hint: "Bấm Sửa mã, chọn Euclid rồi Chạy.",
      when: { type: "run", ok: true, out: "a: 48\nb: 18\nƯCLN: 6\n" },
      say: "ƯCLN(48, 18) = 6!",
    },
    {
      tab: 3,
      text: "Trả lời 3 câu ôn nhanh",
      hint: "Chọn đáp án; sai thì thử lại.",
      when: { type: "done" },
      say: "Em hoàn thành bài thực hành rồi!",
    },
  ],
  cards: [],
});
})();
