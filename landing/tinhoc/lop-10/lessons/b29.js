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
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b29-1.svg", alt: "Ba hộp: cú pháp, ngoại lệ, logic", t: "**Ba loại** lỗi", x: "Lỗi **cú pháp**, lỗi **ngoại lệ** và lỗi **logic**. Mỗi loại lộ ra ở một thời điểm khác nhau.", ex: "Máy báo lỗi khác với kết quả sai." },
    { img: "/tinhoc/lop-10/img/learn/b29-2.svg", alt: "Dòng print thiếu ngoặc đóng", t: "Lỗi **cú pháp**", x: "Viết sai quy tắc của ngôn ngữ nên máy **không hiểu** và dừng trước khi chạy.", ex: "print(\"abc\" thiếu dấu )." },
    { img: "/tinhoc/lop-10/img/learn/b29-3.svg", alt: "Đường chạy bị cắt giữa chừng vì chia cho 0", t: "Lỗi **ngoại lệ**", x: "Chương trình đã chạy nhưng gặp việc không làm được, nên **dừng giữa chừng** và báo mã lỗi.", ex: "10 / 0 báo ZeroDivisionError." },
    { img: "/tinhoc/lop-10/img/learn/b29-4.svg", alt: "Chạy hết nhưng kết quả ra 3 thay vì 6", t: "Lỗi **logic**", x: "Chạy hết, không báo lỗi nhưng **kết quả sai** vì ý tưởng hay công thức sai.", ex: "range(3) cho tổng 3, không phải 6." },
  ],
  tabs: [
    {
      name: "story",
      label: "Thám tử",
      icon: "search",
      info: [
        { t: "Cảnh", x: "Tờ giấy trên bàn là **chương trình** gặp sự cố.", sel: ".sy-stage" },
        { t: "Chọn", x: "Chạm một thẻ để kết luận **loại lỗi**.", sel: ".sy-choices" },
        { t: "Uy tín", x: "Mỗi lần kết luận sai mất một tim.", sel: ".sy-meter" },
      ],
      params: {
        scene: "detective",
        meter: { label: "Uy tín", max: 3, loseTo: "lose" },
        beats: [
          { who: "Bit thám tử", mood: "think", show: ["glow"], say: "Mỗi **vụ án** là một chương trình gặp sự cố. Em kết luận đúng **loại lỗi** nhé!" },
          {
            who: "Vụ 1", mood: "think", show: ["p-syn"],
            say: "Bấm Chạy là máy **từ chối ngay**, chưa chạy nổi dòng nào. Lỗi gì đây?",
            choices: [
              { t: "Lỗi **cú pháp**", ok: true, show: ["stamp-ok"], why: "Đúng! Thiếu dấu ) nên máy không hiểu, dừng **trước khi chạy**." },
              { t: "Lỗi **ngoại lệ**", show: ["stamp-bad"], hide: ["stamp-ok"], why: "Ngoại lệ chỉ xảy ra khi đã chạy. Ở đây chưa chạy được dòng nào." },
              { t: "Lỗi **logic**", show: ["stamp-bad"], why: "Lỗi logic thì chương trình vẫn chạy được. Em thử lại nhé." },
            ],
          },
          {
            who: "Vụ 2", mood: "think", hide: ["p-syn", "stamp-ok", "stamp-bad"], show: ["p-run"],
            say: "Chương trình **chạy một lúc rồi dừng**, báo ZeroDivisionError. Lỗi gì đây?",
            choices: [
              { t: "Lỗi **cú pháp**", show: ["stamp-bad"], why: "Viết đúng quy tắc, máy vẫn chạy được. Em thử lại nhé." },
              { t: "Lỗi **ngoại lệ**", ok: true, show: ["stamp-ok"], hide: ["stamp-bad"], why: "Đúng! Chạy tới phép chia cho 0 thì **dừng giữa chừng**." },
              { t: "Lỗi **logic**", show: ["stamp-bad"], why: "Lỗi logic thì không báo lỗi và không dừng. Em thử lại nhé." },
            ],
          },
          {
            who: "Vụ 3", mood: "think", hide: ["p-run", "stamp-ok", "stamp-bad"], show: ["p-log"],
            say: "Chạy hết, **không báo gì**, nhưng 1+2+3 ra 3. Lỗi gì?",
            choices: [
              { t: "Lỗi **ngoại lệ**", show: ["stamp-bad"], why: "Không có thông báo lỗi nào cả, nên không phải ngoại lệ." },
              { t: "Lỗi **cú pháp**", show: ["stamp-bad"], why: "Máy đã chạy xong, nên viết đúng quy tắc. Em thử lại nhé." },
              { t: "Lỗi **logic**", ok: true, show: ["stamp-ok"], hide: ["stamp-bad"], why: "Đúng! Chạy hết mà **kết quả sai**, nên mới khó phát hiện." },
            ],
          },
          {
            id: "win", end: "win", mood: "happy", hide: ["p-log", "stamp-ok", "stamp-bad"], who: "Bit thám tử",
            say: "Phá xong 3 vụ! **Cú pháp** dừng trước chạy, **ngoại lệ** dừng giữa chừng, **logic** sai kết quả.",
          },
          { id: "lose", end: "lose", mood: "sad", hide: ["p-syn", "p-run", "p-log", "stamp-ok"], who: "Bit thám tử", say: "Hết **uy tín** rồi. Đọc lại ba loại lỗi rồi phá án lại nhé!" },
        ],
      },
    },
    {
      name: "reveal",
      label: "Mã lỗi",
      icon: "bug",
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
      icon: "code",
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
      text: "Phá **vụ án** đầu: chọn đúng loại lỗi",
      hint: "Máy từ chối chạy ngay: lỗi thuộc nhóm nào?",
      when: { type: "choice", ok: true },
      say: "Thiếu dấu ) là lỗi cú pháp!",
      card: { title: "Ba loại lỗi", text: "**Cú pháp**: dừng trước khi chạy. **Ngoại lệ**: dừng giữa chừng. **Logic**: chạy hết nhưng sai." },
    },
    {
      tab: 0,
      text: "Phá hết **3 vụ án** khi còn uy tín",
      hint: "Chia cho 0 là ngoại lệ, kết quả sai mà không báo gì là logic.",
      when: { type: "done", ending: "win" },
      say: "Em là thám tử lỗi giỏi quá!",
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
