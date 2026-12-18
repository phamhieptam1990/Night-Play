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
  tabs: [
    {
      name: "trace",
      label: "Dò số",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Xem k, m và danh sách NT đổi sau mỗi bước.", sel: ".tr-vars" },
      ],
      params: { code: TRACE },
    },
    {
      name: "pyrun",
      label: "Chạy thử",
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
      text: "Chạy ví dụ Thừa số 100",
      hint: "Ô chọn ví dụ: Thừa số 100, rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "Nhập n: 100\n100 = 2 x 2 x 5 x 5\n" },
      say: "Chương trình ghép đúng dòng kết quả!",
    },
    {
      tab: 1,
      text: "Chạy ví dụ Thừa số 97",
      hint: "Bấm Sửa mã, chọn Thừa số 97 rồi Chạy.",
      when: { type: "run", ok: true, out: "Nhập n: 97\n97 là số nguyên tố\n" },
      say: "NT chỉ có 1 phần tử nên 97 là số nguyên tố!",
    },
    {
      tab: 1,
      text: "Chạy ví dụ Giải PT bậc 2 (x² - 3x + 2 = 0)",
      hint: "Bấm Sửa mã, chọn Giải PT bậc 2 rồi Chạy.",
      when: { type: "run", ok: true, out: "a: 1\nb: -3\nc: 2\nx1 = 2.0 x2 = 1.0\n" },
      say: "Hai nghiệm x1 = 2 và x2 = 1!",
      card: { title: "Xét đủ trường hợp", text: "Với a = 0 là phương trình bậc nhất hoặc vô nghiệm/vô số nghiệm. Với a khác 0, delta quyết định số nghiệm." },
    },
    {
      tab: 1,
      text: "Chạy ví dụ Năm nhuận từ 2000 đến 2020",
      hint: "Bấm Sửa mã, chọn Năm nhuận rồi Chạy.",
      when: { type: "run", ok: true, out: "Từ năm: 2000\nĐến năm: 2020\nSố năm nhuận: 6\n" },
      say: "Có 6 năm nhuận!",
    },
    {
      tab: 1,
      text: "Chạy ví dụ Euclid với 48 và 18",
      hint: "Bấm Sửa mã, chọn Euclid rồi Chạy.",
      when: { type: "run", ok: true, out: "a: 48\nb: 18\nƯCLN: 6\n" },
      say: "ƯCLN(48, 18) = 6!",
    },
    {
      tab: 2,
      text: "Trả lời 3 câu ôn nhanh",
      hint: "Chọn đáp án; sai thì thử lại.",
      when: { type: "done" },
      say: "Em hoàn thành bài thực hành rồi!",
    },
  ],
  cards: [],
});
})();
