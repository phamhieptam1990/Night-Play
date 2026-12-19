/* Bài 21. Câu lệnh lặp while (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var L = function (a) { return a.join("\n"); };
var DEMO = L(["S = 0", "k = 1", "while k < 20:", "    S = S + k", "    k = k + 7", "print(S)"]);
var CONG = L(["S = 0", "k = 1", "while k < 100:", "    S = S + k", "    k = k + 7", "print(S)"]);
var CHU = L(["i = 0", "k = 65", "while k <= 90:", "    i = i + 1", "    if i % 10 == 0:", "        print(chr(k))", "    else:", "        print(chr(k), end=\" \")", "    k = k + 1"]);
var VOHAN = L(["k = 1", "S = 0", "while k < 5:", "    S = S + k"]);
var CHAN = L(["S = 0", "k = 2", "while k <= 100:", "    S = S + k", "    k = k + 2", "print(S)"]);
TH.defineLesson("b21", {
  head: ["Vòng lặp while:", "lặp khi điều kiện còn đúng"],
  hero: "/tinhoc/lop-10/img/hero/b21.webp",
  title: "Câu lệnh lặp while",
  fox: "Cho vòng while chạy đến khi điều kiện sai nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b21-1.svg", alt: "Cốc được rót nước dần cho tới khi đầy", t: "Vòng lặp **while**", x: "Lặp lại khi **điều kiện còn đúng**. Số vòng không cần biết trước.", ex: "Rót nước tới khi cốc đầy." },
    { img: "/tinhoc/lop-10/img/learn/b21-2.svg", alt: "Hình thoi kiểm tra trước, đúng thì vào vòng, sai thì thoát", t: "Kiểm tra **trước**", x: "Mỗi vòng Python hỏi điều kiện trước. **Đúng** thì chạy thân vòng, **sai** thì thoát.", ex: "Hỏi còn đói không rồi mới ăn tiếp." },
    { img: "/tinhoc/lop-10/img/learn/b21-3.svg", alt: "Vòng lặp vô hạn kèm dấu cảnh báo", t: "Tránh **lặp vô hạn**", x: "Trong thân vòng phải có lệnh làm điều kiện **có lúc sai**, nếu không vòng chạy mãi.", ex: "k = k + 7 làm k tăng dần." },
    { img: "/tinhoc/lop-10/img/learn/b21-4.svg", alt: "Mũi tên rời vòng tròn và đi qua cửa thoát", t: "Lệnh **break**", x: "break **thoát khỏi vòng lặp ngay**, không cần chờ điều kiện sai.", ex: "Tìm thấy chìa khoá thì thôi không tìm nữa." },
  ],
  tabs: [
    {
      name: "flow",
      icon: "repeat",
      label: "Lưu đồ while",
      info: [
        { t: "Cổng", x: "Hình thoi hỏi điều kiện trước mỗi vòng.", sel: ".fl-stage" },
        { t: "Giới hạn", x: "Chạm + hoặc − để đổi L rồi chạy lại.", sel: ".fl-ctl" },
      ],
      params: {
        kind: "loop",
        vh: 116,
        prompt: "Lắp 3 khối cho vòng **while k < L**.",
        init: { S: 0, k: 1 },
        inputs: [{ id: "L", label: "L", min: 5, max: 40, step: 5, value: 20 }],
        nodes: [
          { id: "i", type: "start", label: "S=0, k=1", x: 20, y: 14, w: 60, h: 26, note: "Gán **S = 0** và k = 1." },
          { id: "d", type: "decide", slot: true, ph: "while ?", label: "k < L", x: 58, y: 14, w: 80, h: 34, test: ["k", "<", "L"] },
          { id: "o", type: "end", label: "In S", x: 90, y: 14, w: 38, h: 26, out: "S", note: "Điều kiện sai, thoát vòng và **in S**." },
          { id: "b1", type: "proc", slot: true, ph: "Thân 1", label: "S = S + k", x: 58, y: 50, w: 78, h: 28, act: ["S", "+=", "k"] },
          { id: "b2", type: "proc", slot: true, ph: "Thân 2", label: "k = k + 7", x: 58, y: 86, w: 72, h: 28, act: ["k", "+=", 7] },
        ],
        edges: [["i", "d"], ["d", "b1", "yes"], ["d", "o", "no"], ["b1", "b2"], ["b2", "d", "", [[37, 86], [37, 14]]]],
        tray: [
          { id: "c", label: "k < L", slot: "d", why: "Còn **k < L** thì lặp tiếp.", hint: "Ô hình thoi cần điều kiện **kiểm tra trước**." },
          { id: "e1", label: "S = S + k", slot: "b1", why: "Mỗi vòng **cộng k** vào S.", hint: "Khối này cộng dồn, thử ô thân vòng." },
          { id: "e2", label: "k = k + 7", slot: "b2", why: "k **tăng 7** để điều kiện có lúc sai.", hint: "Khối này làm k tăng, nằm cuối thân vòng." },
          { id: "e3", label: "k = k", hint: "k không đổi thì điều kiện luôn đúng: lặp vô hạn." },
        ],
      },
    },
    {
      name: "trace",
      icon: "step",
      label: "Dò vòng",
      info: [
        { t: "Điều kiện", x: "Dòng while được kiểm tra trước mỗi vòng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "S và k đổi sau mỗi vòng.", sel: ".tr-vars" },
      ],
      params: { code: DEMO },
    },
    {
      name: "pyrun",
      icon: "code",
      label: "Chạy thử",
      info: [
        { t: "Chạy", x: "Chọn một ví dụ trong danh sách rồi bấm Chạy.", sel: ".pr-run" },
        { t: "Mã", x: "Thử sửa số hoặc điều kiện trong mã.", sel: ".pr-ed" },
      ],
      params: {
        rows: 5,
        code: CONG,
        examples: [
          { label: "Cộng 7", code: CONG },
          { label: "Chẵn", code: CHAN },
          { label: "A-Z", code: CHU },
          { label: "Vô hạn", code: VOHAN },
        ],
      },
    },
    {
      name: "sortmatch",
      icon: "branch",
      label: "Cấu trúc",
      info: [
        { t: "Ba nhóm", x: "Tuần tự, rẽ nhánh và lặp.", sel: ".sm-bins" },
        { t: "Lệnh", x: "Chạm một lệnh rồi chạm nhóm của nó.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "tt", label: "Tuần tự" },
          { id: "rn", label: "Rẽ nhánh" },
          { id: "lap", label: "Lặp" },
        ],
        items: [
          { id: "c1", label: "x = 5", bin: "tt" },
          { id: "c2", label: "print(x)", bin: "tt" },
          { id: "c3", label: "if x > 3:", bin: "rn" },
          { id: "c4", label: "elif x > 0:", bin: "rn" },
          { id: "c5", label: "for k in range(5):", bin: "lap" },
          { id: "c6", label: "while k < 5:", bin: "lap" },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Lắp 3 khối vào vòng **while**",
      hint: "Hình thoi hỏi trước, thân vòng nằm bên dưới.",
      when: { type: "done" },
      say: "Vòng while đã lắp xong!",
      card: { title: "Thân vòng lặp", text: "Trong **thân vòng** phải có lệnh đổi k, nếu không điều kiện không bao giờ sai và chương trình lặp mãi." },
    },
    {
      tab: 0,
      text: "Chạy với L = 20, k nhảy mấy lần?",
      hint: "k đi 1, 8, 15 rồi vượt 20.",
      when: function (e) { return !!(e.type === "run" && e.ok && e.input && e.input.L === 20); },
      say: "k = 1, 8, 15 còn nhỏ hơn 20, nên S = 24!",
    },
    {
      tab: 1,
      text: "Bấm Bước đến khi chạy hết",
      hint: "Xem k tăng thêm 7 sau mỗi vòng.",
      when: { type: "done" },
      say: "Vòng while dừng khi k không còn nhỏ hơn 20!",
      card: { title: "Lặp khi còn đúng", text: "while kiểm tra điều kiện trước. Còn đúng thì chạy thân vòng lặp, sai thì dừng hẳn." },
    },
    {
      tab: 2,
      text: "Chạy ví dụ Cộng 7",
      hint: "Tổng 1 + 8 + 15 + ... + 99.",
      when: { type: "run", ok: true, out: "750\n" },
      say: "15 số cộng lại được 750!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ A-Z",
      hint: "Bấm Sửa mã, chọn A-Z rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "A B C D E F G H I J\nK L M N O P Q R S T\nU V W X Y Z " },
      say: "Ba hàng 10, 10 và 6 chữ cái!",
      card: { title: "break và chr", text: "chr(k) đổi mã số thành kí tự. break thoát khỏi vòng lặp ngay dù điều kiện còn đúng." },
    },
    {
      tab: 2,
      text: "Chạy ví dụ Vô hạn, đọc thông báo",
      hint: "Bấm Sửa mã, chọn Vô hạn rồi bấm Chạy.",
      when: { type: "run", ok: false },
      say: "Điều kiện luôn đúng nên không bao giờ dừng!",
      card: { title: "Lặp vô hạn", text: "Trong thân while phải có lệnh làm điều kiện có lúc sai, như k = k + 1." },
    },
    {
      tab: 3,
      text: "Xếp 3 lệnh vào đúng nhóm",
      hint: "if rẽ nhánh, for và while là lặp.",
      when: { type: "value", v: 3 },
      say: "Em phân loại đúng rồi!",
    },
    {
      tab: 3,
      text: "Xếp nốt các lệnh còn lại",
      hint: "Gán và in chạy lần lượt từ trên xuống.",
      when: { type: "done" },
      say: "Ba cấu trúc cơ bản của chương trình!",
      card: { title: "Ba cấu trúc", text: "Mọi chương trình ghép từ ba cấu trúc: tuần tự, rẽ nhánh và lặp." },
    },
    {
      tab: 3,
      text: "Lệnh nào thoát khỏi vòng lặp ngay?",
      hint: "Từ khóa này cũng dùng được trong for.",
      ask: { type: "choice", options: ["break", "stop", "exit"], answer: 0 },
      say: "Đúng, lệnh break!",
    },
  ],
  cards: [],
});
})();
