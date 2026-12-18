/* Bài 29. Nhận biết lỗi chương trình (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var L = function (a) { return a.join("\n"); };
var TINH = L(["sline = input(\"Nhập m n: \").split()", "m = int(sline[0])", "n = int(sline[1])", "print(m + n, m - n, m / n)"]);
var CHISO = L(["A = [1, 3, 10, 0]", "for i in range(5):", "    print(A[i], end=\" \")"]);
var LOGIC = L(["s = 0", "for i in range(3):", "    s = s + i", "print(s)"]);
TH.defineLesson("b29", {
  head: ["Nhận biết lỗi:", "cú pháp, ngoại lệ, logic"],
  hero: "/tinhoc/lop-10/img/hero/b29.webp",
  title: "Nhận biết lỗi chương trình",
  fox: "Phân loại lỗi rồi thử gây lỗi cho chương trình nào!",
  tabs: [
    {
      name: "sortmatch",
      label: "Loại lỗi",
      info: [
        { t: "Ba nhóm", x: "Cú pháp: dừng trước khi chạy. Ngoại lệ: dừng khi chạy. Logic: chạy xong nhưng sai.", sel: ".sm-bins" },
        { t: "Thẻ", x: "Chạm thẻ rồi chạm nhóm em đoán.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "s", label: "Cú pháp" },
          { id: "e", label: "Ngoại lệ" },
          { id: "l", label: "Logic" },
        ],
        items: [
          { id: "e1", label: "print(\"abc\"", bin: "s" },
          { id: "e2", label: "10 / 0", bin: "e" },
          { id: "e3", label: "1+2+3 ra 3", bin: "l" },
          { id: "e4", label: "x = = 3", bin: "s" },
          { id: "e5", label: "[1, 2][2]", bin: "e" },
          { id: "e6", label: "Chu vi sai", bin: "l" },
        ],
      },
    },
    {
      name: "reveal",
      label: "Mã lỗi",
      info: [
        { t: "Các thẻ", x: "Mỗi thẻ là một mã lỗi ngoại lệ hay gặp.", sel: ".rv-list" },
        { t: "Chi tiết", x: "Chạm thẻ để xem nghĩa và ví dụ.", sel: ".rv-det" },
      ],
      params: {
        need: 4,
        items: [
          { t: "Chia cho 0", x: "ZeroDivisionError: chia cho 0.", ex: "10 / 0", tag: "Số" },
          { t: "IndexError", x: "Chỉ số nằm ngoài phạm vi của danh sách hoặc xâu.", ex: "[1, 2][2]", tag: "Chỉ số" },
          { t: "NameError", x: "Dùng một tên chưa được gán hay định nghĩa.", ex: "print(y) khi y chưa gán", tag: "Tên" },
          { t: "TypeError", x: "Sai kiểu dữ liệu của phép toán.", ex: "\"10\" * 3.5", tag: "Kiểu" },
          { t: "ValueError", x: "Đúng kiểu nhưng giá trị không đổi được.", ex: "int(\"abc\")", tag: "Giá trị" },
          { t: "Thụt lề", x: "IndentationError: thụt đầu dòng sai.", ex: "Dòng sau if không lùi vào", tag: "Thụt lề" },
        ],
      },
    },
    {
      name: "pyrun",
      label: "Thử lỗi",
      info: [
        { t: "Ví dụ", x: "Chọn ví dụ ở ô chọn rồi bấm Chạy.", sel: ".pr-sel" },
        { t: "Nhập", x: "Cùng một chương trình, dữ liệu nhập khác sẽ báo lỗi khác.", sel: ".pr-in" },
      ],
      params: {
        rows: 4,
        code: TINH,
        input: "7 2",
        examples: [
          { label: "Nhập đúng", code: TINH, input: "7 2" },
          { label: "Chia cho 0", code: TINH, input: "7 0" },
          { label: "Thiếu số", code: TINH, input: "7" },
          { label: "Nhập chữ", code: TINH, input: "a 2" },
          { label: "Chỉ số", code: CHISO },
          { label: "Lỗi logic", code: LOGIC },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Xếp 3 thẻ vào đúng nhóm",
      hint: "Cú pháp: viết sai quy tắc. Logic: chạy được nhưng kết quả sai.",
      when: { type: "value", v: 3 },
      say: "Em phân loại đúng rồi!",
      card: { title: "Ba loại lỗi", text: "Lỗi cú pháp dừng ngay trước khi chạy. Lỗi ngoại lệ làm chương trình dừng giữa chừng. Lỗi logic chạy hết nhưng kết quả sai." },
    },
    {
      tab: 0,
      text: "Xếp nốt các thẻ còn lại",
      hint: "Chia cho 0 và chỉ số vượt phạm vi là lỗi khi chạy.",
      when: { type: "done" },
      say: "Sáu lỗi đã vào đúng nhóm!",
    },
    {
      tab: 1,
      text: "Chạm xem 4 mã lỗi",
      hint: "Chạm từng thẻ trong danh sách.",
      when: { type: "all" },
      say: "Mã lỗi cho biết lỗi gì, ở dòng nào!",
      card: { title: "Đọc mã lỗi", text: "Thông báo lỗi nói tên lỗi và dòng gây lỗi. Đọc kĩ hai thứ đó là cách sửa nhanh nhất." },
    },
    {
      tab: 2,
      text: "Chạy ví dụ Nhập đúng",
      hint: "Ô chọn ví dụ: Nhập đúng, rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "Nhập m n: 7 2\n9 5 3.5\n" },
      say: "Tổng 9, hiệu 5, thương 3.5!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ Chia cho 0 và đọc lỗi",
      hint: "Bấm Sửa mã, chọn Chia cho 0 rồi Chạy.",
      when: { type: "run", ok: false },
      say: "Mẫu số bằng 0 nên báo ZeroDivisionError!",
    },
    {
      tab: 2,
      text: "Chỉ nhập một số \"7\" thì báo lỗi gì?",
      hint: "split() cho một phần tử, mà chương trình đọc phần tử thứ hai.",
      ask: { type: "choice", options: ["IndexError", "ValueError", "TypeError"], answer: 0 },
      say: "Đúng, thiếu phần tử thứ hai!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ Lỗi logic",
      hint: "Bấm Sửa mã, chọn Lỗi logic rồi Chạy.",
      when: { type: "run", ok: true, out: "3\n" },
      say: "Không báo lỗi nhưng đúng phải là 6!",
      card: { title: "Vì sao ra 3?", text: "range(3) cho 0, 1, 2 nên tổng là 3. Muốn 1 + 2 + 3 thì dùng range(1, 4). Lỗi logic không có mã lỗi." },
    },
    {
      tab: 2,
      text: "int(\"abc\") báo lỗi gì?",
      hint: "Đúng kiểu xâu nhưng không đổi được thành số.",
      ask: { type: "choice", options: ["NameError", "ValueError", "IndexError"], answer: 1 },
      say: "Đúng, ValueError!",
    },
    {
      tab: 2,
      text: "Lỗi logic làm chương trình dừng và báo mã lỗi. Đúng hay sai?",
      hint: "Nhớ ví dụ Lỗi logic.",
      ask: { type: "tf", answer: false },
      say: "Đúng, lỗi logic chạy xong mà vẫn sai!",
    },
  ],
  cards: [],
});
})();
