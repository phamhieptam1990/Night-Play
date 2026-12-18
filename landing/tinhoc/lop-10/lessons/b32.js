/* Bài 32. Ôn tập lập trình Python (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var L = function (a) { return a.join("\n"); };
var HOTEN = L(["ten = input(\"Họ tên: \")", "s = ten.split()", "print(\"Họ:\", s[0])", "if len(s) > 2:",
  "    print(\"Đệm:\", \" \".join(s[1:len(s) - 1]))", "print(\"Tên:\", s[-1])"]);
var HANHTINH = L(["P0 = 490", "ten = [\"Mặt Trăng\", \"Hỏa tinh\", \"Kim tinh\", \"Mộc tinh\"]", "g = [1.62, 3.711, 8.83, 24.79]",
  "for i in range(len(ten)):", "    P = round(P0 * g[i] / 9.8, 3)", "    print(ten[i], P)"]);
var NGAY = L(["ngay = int(input(\"Ngày: \"))", "thang = int(input(\"Tháng: \"))", "nam = int(input(\"Năm: \"))",
  "nhuan = nam % 400 == 0 or (nam % 4 == 0 and nam % 100 != 0)", "so = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]",
  "if nhuan:", "    so[1] = 29", "if nam > 0 and 1 <= thang <= 12 and 1 <= ngay <= so[thang - 1]:", "    print(\"Hợp lệ\")", "else:", "    print(\"Không hợp lệ\")"]);
var NGUYENTO = L(["n = int(input(\"Nhập n: \"))", "la_nt = n > 1", "k = 2", "while k * k <= n:", "    if n % k == 0:", "        la_nt = False",
  "        break", "    k = k + 1", "if la_nt:", "    print(n, \"là số nguyên tố\")", "else:", "    print(n, \"không nguyên tố\")"]);
var NT49 = NGUYENTO.replace("n = int(input(\"Nhập n: \"))", "n = 49");
var run = function (s) { return function (e) { return e.type === "run" && e.ok && e.out.indexOf(s) >= 0; }; };
TH.defineLesson("b32", {
  head: ["Ôn Python:", "ghép lệnh giải bài toán"],
  hero: "/tinhoc/lop-10/img/hero/b32.webp",
  title: "Ôn tập lập trình Python",
  fox: "Chạy thử bốn chương trình ôn tập và dò từng vòng lặp nào!",
  tabs: [
    {
      name: "pyrun",
      label: "Chạy thử",
      info: [
        { t: "Chạy", x: "Chọn một ví dụ trong danh sách rồi bấm Chạy.", sel: ".pr-run" },
        { t: "Dữ liệu", x: "Sửa dữ liệu nhập để thử trường hợp khác.", sel: ".pr-ed" },
      ],
      params: {
        rows: 6,
        code: HOTEN,
        input: "Nguyễn Thị Mai Hương",
        examples: [
          { label: "Họ tên", code: HOTEN, input: "Nguyễn Thị Mai Hương" },
          { label: "Hành tinh", code: HANHTINH },
          { label: "Ngày", code: NGAY, input: "29\n2\n2000" },
          { label: "Nguyên tố", code: NGUYENTO, input: "97" },
        ],
      },
    },
    {
      name: "trace",
      label: "Dò vòng",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Xem k và la_nt đổi sau mỗi vòng.", sel: ".tr-vars" },
      ],
      params: { code: NT49 },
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
            q: "\"Nguyễn Văn An\".split() cho mấy phần tử?",
            options: [{ label: "2" }, { label: "3", ok: true }, { label: "4" }],
            explain: "split() tách theo dấu cách: Nguyễn, Văn, An.",
          },
          {
            q: "P0 = 490 N, g = 1,62. Trọng lượng trên Mặt Trăng?",
            options: [{ label: "81,0 N", ok: true }, { label: "490 N" }, { label: "3,0 N" }],
            explain: "P = 490 x 1,62 / 9,8 = 81,0 N.",
          },
          {
            q: "Ngày 29-02-2100 có hợp lệ không?",
            options: [{ label: "Hợp lệ" }, { label: "Không hợp lệ", ok: true }],
            explain: "2100 chia hết cho 100 nhưng không chia hết cho 400, nên không nhuận.",
          },
          {
            q: "\"-\".join([\"Lan\", \"Hương\"]) cho kết quả?",
            options: [{ label: "Lan-Hương", ok: true }, { label: "Lan Hương" }, { label: "-LanHương" }],
            explain: "join nối các phần tử bằng chuỗi đứng trước dấu chấm.",
          },
          {
            q: "49 có phải số nguyên tố không?",
            options: [{ label: "Có" }, { label: "Không, 49 = 7 x 7", ok: true }],
            explain: "Thử ước đến căn bậc hai của 49 là 7 sẽ thấy 7 chia hết 49.",
          },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Chạy ví dụ Họ tên",
      hint: "Bấm Chạy. Phần Đệm chỉ hiện khi tên có hơn 2 từ.",
      when: run("Đệm: Thị Mai"),
      say: "Họ, đệm, tên đã được tách!",
      card: { title: "Tách họ tên", text: "split() tách xâu thành danh sách từ. Họ là phần tử đầu, tên là phần tử cuối, đệm nối các phần tử giữa bằng join()." },
    },
    {
      tab: 0,
      text: "Chạy ví dụ Hành tinh",
      hint: "Bấm Sửa mã, chọn Hành tinh rồi bấm Chạy.",
      when: run("Mộc tinh 1239.5"),
      say: "Hai danh sách song song đi cùng chỉ số!",
      card: { title: "Hai danh sách", text: "Tên hành tinh và gia tốc g nằm ở hai danh sách cùng vị trí. P = P0 x g / 9,8 tính cho từng chỉ số i." },
    },
    {
      tab: 0,
      text: "Chạy ví dụ Ngày với 29-02-2000",
      hint: "Bấm Sửa mã, chọn Ngày rồi bấm Chạy.",
      when: run("Hợp lệ"),
      say: "Năm 2000 là năm nhuận!",
      card: { title: "Năm nhuận", text: "Năm nhuận chia hết cho 400, hoặc chia hết cho 4 mà không chia hết cho 100. Khi đó tháng 2 có 29 ngày." },
    },
    {
      tab: 0,
      text: "29-02-1900 có hợp lệ không?",
      hint: "1900 chia hết cho 100 nhưng không chia hết cho 400.",
      ask: { type: "choice", options: ["Hợp lệ", "Không hợp lệ"], answer: 1 },
      say: "Đúng, 1900 không phải năm nhuận!",
    },
    {
      tab: 1,
      text: "Bấm Bước đến khi chạy hết",
      hint: "Quan sát k tăng và la_nt đổi.",
      when: { type: "done" },
      say: "Vòng while dừng ngay khi tìm ra ước!",
      card: { title: "Chỉ thử đến căn bậc hai", text: "Nếu n có ước thì có một ước không vượt quá căn bậc hai của n, nên vòng lặp chỉ cần chạy khi k x k <= n." },
    },
    {
      tab: 1,
      text: "Với n = 49, vòng lặp dừng khi k bằng mấy?",
      hint: "Nhìn bảng biến lúc chạy lệnh break.",
      ask: { type: "num", label: "Giá trị k", answer: "7" },
      say: "Đúng, 7 là ước của 49!",
    },
    {
      tab: 2,
      text: "Trả lời đúng câu đầu tiên",
      hint: "Chọn số phần tử sau split().",
      when: { type: "answer", q: 0, ok: true },
      say: "Ba từ, ba phần tử!",
    },
    {
      tab: 2,
      text: "Trả lời hết 5 câu ôn tập",
      hint: "Bấm Câu tiếp sau mỗi câu đúng.",
      when: { type: "done" },
      say: "Em đã ôn xong Python của chủ đề 5!",
    },
  ],
  cards: [],
});
})();
