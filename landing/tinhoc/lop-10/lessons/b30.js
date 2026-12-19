/* Bài 30. Kiểm thử và gỡ lỗi chương trình (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var L = function (a) { return a.join("\n"); };
var TRACE = L(["m, n = 20, 16", "while m != n:", "    if m < n:", "        n = n - m", "    else:", "        m = m - n", "print(m)"]);
var GCDIN = L(["m = int(input(\"m: \"))", "n = int(input(\"n: \"))", "while m != n:", "    print(m, n)", "    if m < n:", "        n = n - m", "    else:", "        m = m - n", "print(m)"]);
var CONG = L(["m = input(\"m: \")", "n = input(\"n: \")", "print(m + n)"]);
var CONGINT = L(["m = int(input(\"m: \"))", "n = int(input(\"n: \"))", "print(m + n)"]);
var CHEN = function (dk) {
  return L(["A = [10, 1, 5, 2, 8, 0, 4]", "for i in range(len(A) - 1):", "    j = i + 1", "    while j > " + dk + " and A[j] < A[j - 1]:",
    "        A[j], A[j - 1] = A[j - 1], A[j]", "        j = j - 1", "print(A)"]);
};
TH.defineLesson("b30", {
  head: ["Kiểm thử, gỡ lỗi:", "tìm bug từng bước"],
  hero: "/tinhoc/lop-10/img/hero/b30.webp",
  title: "Kiểm thử và gỡ lỗi chương trình",
  fox: "Theo dõi từng bước để bắt bug nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b30-1.svg", alt: "Ba thẻ test, hai thẻ qua và một thẻ báo lỗi", t: "**Kiểm thử** là gì?", x: "Chạy chương trình với nhiều **bộ dữ liệu** để tìm lỗi. Mỗi bộ gồm đầu vào và kết quả mong đợi.", ex: "Test qua hết chưa chắc đã hết lỗi." },
    { img: "/tinhoc/lop-10/img/learn/b30-2.svg", alt: "Trục số 0 đến 1 có hai đầu mút được đánh dấu", t: "Bộ test **biên**", x: "Lỗi hay nằm ở **biên** của miền cho phép, nên thử giá trị nhỏ nhất, lớn nhất và cả giá trị ngoài miền.", ex: "Miền 0 đến 1: thử 0 và 1." },
    { img: "/tinhoc/lop-10/img/learn/b30-3.svg", alt: "Mã có điểm dừng và bảng giá trị biến", t: "**Gỡ lỗi** từng bước", x: "In giá trị trung gian hoặc đặt **điểm dừng** để xem biến thay đổi sau mỗi lệnh.", ex: "print(m, n) trong vòng lặp." },
    { img: "/tinhoc/lop-10/img/learn/b30-4.svg", alt: "Cờ lê sửa lỗi rồi chạy lại bộ test, ba đèn xanh", t: "Sửa xong **test lại**", x: "Sau khi sửa, chạy lại **cả bộ test cũ** để chắc không làm hỏng chỗ khác.", ex: "Đổi j > 1 thành j > 0, rồi test lại." },
  ],
  tabs: [
    {
      name: "story",
      label: "Bộ test",
      icon: "flag",
      info: [
        { t: "Cảnh", x: "Máy chạy **chương trình**; đèn xanh là qua, đèn đỏ là lỗi.", sel: ".sy-stage" },
        { t: "Chọn", x: "Chạm thẻ để chọn **bộ test** hoặc cách sửa.", sel: ".sy-choices" },
        { t: "Uy tín", x: "Làm sai mất một tim, hết tim là thua.", sel: ".sy-meter" },
      ],
      params: {
        scene: "testlab",
        meter: { label: "Uy tín", max: 3, loseTo: "lose" },
        beats: [
          { who: "Bit kĩ sư test", mood: "think", show: ["tests"], say: "Xếp loại: **điểm từ 8** trở lên là Giỏi. Em chọn **bộ test** để bắt bug nhé!" },
          {
            who: "Chọn test", mood: "think",
            say: "Test nào dễ làm lộ lỗi nhất?",
            choices: [
              { t: "Điểm **5**", d: 0, ok: false, show: ["lamp-g"], why: "Đèn xanh, qua. Nhưng chưa thử chỗ dễ sai nhất, thử lại nhé." },
              { t: "Điểm **8** (biên)", ok: true, show: ["lamp-r", "bug"], hide: ["lamp-g"], why: "Đèn đỏ! 8 phải là Giỏi mà máy báo khác: **bug** lộ ra." },
              { t: "Điểm **9**", d: 0, ok: false, show: ["lamp-g"], why: "Đèn xanh, qua. Chưa phải chỗ ranh giới, thử lại nhé." },
            ],
          },
          {
            who: "Gỡ lỗi", mood: "think",
            say: "Đèn đỏ ở điểm 8. Làm sao tìm ra **dòng gây lỗi**?",
            choices: [
              { t: "Đoán rồi **sửa bừa**", ok: false, why: "Sửa bừa dễ gây thêm lỗi. Hãy quan sát có hệ thống." },
              { t: "In giá trị hoặc **điểm dừng**", ok: true, show: ["hl"], hide: ["lamp-r"], why: "Đúng! Dừng ở dòng so sánh, thấy 8 > 8 là **sai**." },
              { t: "Xoá **viết lại** hết", ok: false, why: "Viết lại mất công mà bug có thể quay lại." },
            ],
          },
          {
            who: "Sửa lỗi", mood: "think",
            say: "Dòng đó viết **diem > 8**. Sửa thế nào?",
            choices: [
              { t: "Đổi thành **>=**", ok: true, show: ["fixed", "lamp-g"], hide: ["hl", "bug"], why: "Đúng! **>=** tính cả điểm 8." },
              { t: "Đổi 8 thành **7**", ok: false, why: "Điểm 7.5 sẽ bị tính là Giỏi. Lại sai ở biên khác." },
              { t: "Đổi thành **<**", ok: false, why: "Đảo ngược nghĩa thì điểm cao lại thành không Giỏi." },
            ],
          },
          {
            who: "Test lại", mood: "think",
            say: "Đã sửa xong. Còn việc cuối cùng nào?",
            choices: [
              { t: "Chạy lại **cả bộ test**", ok: true, show: ["lamp-g"], why: "Đúng! Sửa xong phải test lại để chắc không hỏng chỗ khác." },
              { t: "Xong rồi, **nộp luôn**", ok: false, why: "Sửa lỗi có thể gây lỗi mới, nên cần test lại." },
            ],
          },
          { id: "win", end: "win", mood: "happy", who: "Bit kĩ sư test", show: ["lamp-g"], say: "Cả bộ test **xanh hết**! Nhớ: test biên, gỡ từng bước, sửa xong test lại." },
          { id: "lose", end: "lose", mood: "sad", who: "Bit kĩ sư test", show: ["lamp-r", "bug"], hide: ["lamp-g"], say: "Hết **uy tín** rồi. Bug vẫn còn đó, thử lại nhé!" },
        ],
      },
    },
    {
      name: "trace",
      label: "Dò ƯCLN",
      icon: "step",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng, như khi gỡ lỗi từng lệnh.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Xem m và n đổi sau mỗi vòng lặp.", sel: ".tr-vars" },
      ],
      params: { code: TRACE },
    },
    {
      name: "pyrun",
      label: "Thử lệnh",
      icon: "code",
      info: [
        { t: "Ví dụ", x: "Chọn ví dụ ở ô chọn rồi bấm Chạy.", sel: ".pr-sel" },
        { t: "Mã", x: "Ở ví dụ Chèn, đổi j > 1 thành j > 0 để sửa lỗi.", sel: ".pr-ed" },
      ],
      params: {
        rows: 7,
        code: GCDIN,
        input: "20\n16",
        examples: [
          { label: "In trung gian", code: GCDIN, input: "20\n16" },
          { label: "Cộng xâu", code: CONG, input: "3\n5" },
          { label: "Có int", code: CONGINT, input: "3\n5" },
          { label: "Chèn có lỗi", code: CHEN(1) },
          { label: "Chèn đã sửa", code: CHEN(0) },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Chọn bộ **test biên** làm đèn đỏ sáng",
      hint: "Lỗi hay nấp ở biên: thử đúng giá trị 8.",
      when: { type: "choice", ok: true },
      say: "Đèn đỏ rồi, bug lộ ra!",
      card: { title: "Test biên", text: "Lỗi hay nằm ở **biên** miền cho phép: thử nhỏ nhất, lớn nhất và đúng ranh giới." },
    },
    {
      tab: 0,
      text: "Bắt và sửa **bug** đến khi hết đèn đỏ",
      hint: "Tìm dòng so sánh, sửa rồi chạy lại cả bộ test.",
      when: { type: "done", ending: "win" },
      say: "Bug đã bị bắt gọn!",
    },
    {
      tab: 1,
      text: "Bấm Bước đến hết",
      hint: "m = 20, n = 16: xem m, n đổi mỗi vòng.",
      when: { type: "done" },
      say: "m và n gặp nhau ở 4!",
      card: { title: "Chạy từng bước", text: "Chạy từng lệnh và xem biến đổi là cách gỡ lỗi cơ bản. Phần mềm soạn thảo gọi là chạy từng dòng." },
    },
    {
      tab: 1,
      text: "Ở bước cuối, m bằng bao nhiêu?",
      hint: "Khi m bằng n thì vòng lặp dừng; m là kết quả.",
      ask: { type: "num", label: "Giá trị m", answer: "4" },
      say: "Đúng, ƯCLN(20, 16) = 4!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ In trung gian, đọc các cặp m n",
      hint: "Mỗi vòng in một dòng; cuối cùng in kết quả.",
      when: { type: "run", ok: true, out: "m: 20\nn: 16\n20 16\n4 16\n4 12\n4 8\n4\n" },
      say: "Các cặp khớp với bảng theo dõi!",
      card: { title: "In giá trị trung gian", text: "Thêm print(m, n) trong vòng lặp để thấy từng bước, rồi xóa đi khi chương trình đúng. Điểm dừng làm việc tương tự." },
    },
    {
      tab: 2,
      text: "Chạy ví dụ Cộng xâu với 3 và 5",
      hint: "Bấm Sửa mã, chọn Cộng xâu rồi Chạy.",
      when: { type: "run", ok: true, out: "m: 3\nn: 5\n35\n" },
      say: "Ra 35 chứ không phải 8!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ Có int và so sánh",
      hint: "Bấm Sửa mã, chọn Có int rồi Chạy.",
      when: { type: "run", ok: true, out: "m: 3\nn: 5\n8\n" },
      say: "input() trả về xâu, int() mới đổi ra số!",
      card: { title: "Bug cộng xâu", text: "input() luôn trả về xâu nên \"3\" + \"5\" là \"35\". Chạy không lỗi nhưng sai: đó là bug. Sửa bằng int()." },
    },
    {
      tab: 2,
      text: "Chạy ví dụ Chèn có lỗi và đọc dãy",
      hint: "Bấm Sửa mã, chọn Chèn có lỗi rồi Chạy; chưa sắp xếp xong.",
      when: { type: "run", ok: true, out: "[10, 0, 1, 2, 4, 5, 8]\n" },
      say: "Số 10 đứng đầu chưa được so sánh!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ Chèn đã sửa",
      hint: "Bấm Sửa mã, chọn Chèn đã sửa rồi Chạy.",
      when: { type: "run", ok: true, out: "[0, 1, 2, 4, 5, 8, 10]\n" },
      say: "Đổi j > 1 thành j > 0 là xong!",
    },
  ],
  cards: [],
});
})();
