/* Bài 24. Xâu kí tự (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var L = function (a) { return a.join("\n"); };
var MUOI = L(["S = \"0101\"", "kq = False", "for i in range(len(S) - 1):", "    if S[i:i + 2] == \"10\":", "        kq = True", "print(kq)"]);
var DAI = L(["s = \"Tây Nguyên\"", "print(len(s))", "print(s[0], s[-1])", "print(\"Nguyên\" in s)"]);
var LOI = L(["s = \"abc\"", "print(s[0])", "s[0] = \"A\"", "print(s)"]);
var LE = L(["s = \"81723\"", "skq = \"\"", "for ch in s:", "    if int(ch) % 2 != 0:", "        skq = skq + ch", "print(skq)"]);
var CHEN = L(["s1 = \"XY\"", "s2 = \"abcd\"", "m = len(s2) // 2", "print(s2[:m] + s1 + s2[m:])"]);
TH.defineLesson("b24", {
  head: ["Xâu kí tự:", "dãy kí tự không sửa được"],
  hero: "/tinhoc/lop-10/img/hero/b24.webp",
  title: "Xâu kí tự",
  fox: "Chạm từng kí tự của xâu để xem chỉ số nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b24-1.svg", alt: "Chuỗi hạt chữ Python trên một sợi dây", t: "**Xâu** là chuỗi hạt", x: "**Xâu** là dãy kí tự liền nhau; mỗi kí tự là một hạt.", ex: "s = 'Python' có 6 hạt." },
    { img: "/tinhoc/lop-10/img/learn/b24-2.svg", alt: "Mỗi hạt có chỉ số dương và âm", t: "**Chỉ số** kí tự", x: "Hạt có chỉ số từ 0; **s[-1]** là hạt cuối, giống danh sách.", ex: "s[0] là P, s[-1] là n." },
    { img: "/tinhoc/lop-10/img/learn/b24-3.svg", alt: "Hạt bị khoá nên không đổi được", t: "Xâu **không sửa**", x: "Không gán được từng kí tự: **s[0] = 'A'** báo lỗi **TypeError**.", ex: "Muốn đổi phải tạo xâu mới." },
    { img: "/tinhoc/lop-10/img/learn/b24-4.svg", alt: "Ngoặc ôm các hạt để cắt xâu con", t: "**Cắt** xâu con", x: "**s[a:b]** lấy các hạt từ chỉ số a đến b - 1.", ex: "s[1:4] = 'yth'" },
  ],
  tabs: [
    {
      name: "cells",
      icon: "textsize",
      label: "Hạt chữ",
      info: [
        { t: "Kí tự", x: "Mỗi ô là một kí tự của xâu.", sel: ".ce-cells" },
        { t: "Công cụ", x: "Chuyển giữa xem chỉ số và duyệt từng kí tự.", sel: ".thw-seg" },
      ],
      params: { mode: "str", skin: "beads", name: "s", text: "Python", tools: ["index", "loop"], loop: { acc: "none" } },
    },
    {
      name: "cells",
      icon: "split",
      label: "Cắt xâu",
      info: [
        { t: "Hạt sáng", x: "Các hạt được cắt sáng lên.", sel: ".ce-cells" },
        { t: "a và b", x: "Bấm − và + để dời hai đầu cắt.", sel: ".ce-ctl" },
      ],
      params: { mode: "str", skin: "beads", name: "s", text: "Python", tools: ["slice"], slice: { a: 0, b: 2, s: 1 } },
    },
    {
      name: "trace",
      icon: "step",
      label: "Dò xâu",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Xem i và kq đổi sau mỗi bước.", sel: ".tr-vars" },
      ],
      params: { code: MUOI },
    },
    {
      name: "pyrun",
      icon: "code",
      label: "Chạy thử",
      info: [
        { t: "Chạy", x: "Chọn một ví dụ trong danh sách rồi bấm Chạy.", sel: ".pr-run" },
        { t: "Mã", x: "Sửa xâu trong mã để thử.", sel: ".pr-ed" },
      ],
      params: {
        rows: 5,
        code: LE,
        examples: [
          { label: "Số lẻ", code: LE },
          { label: "Sửa", code: LOI },
          { label: "Chèn", code: CHEN },
          { label: "Độ dài", code: DAI },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Chạm ô s[4]",
      hint: "Chỉ số đếm từ 0, nên ô thứ năm là s[4].",
      when: { type: "index", i: 4, err: false },
      say: "s[4] là chữ o!",
      card: { title: "Xâu như danh sách", text: "Kí tự trong xâu có chỉ số từ 0 đến len(s) - 1. Mỗi kí tự là một xâu dài 1." },
    },
    {
      tab: 0,
      text: "Bấm + ở s[ ] đến khi vượt kí tự cuối",
      hint: "Xâu này có 6 kí tự, chỉ số lớn nhất là 5.",
      when: { type: "index", err: true },
      say: "IndexError: chỉ số vượt quá xâu!",
    },
    {
      tab: 0,
      text: "Chọn Duyệt, bấm Bước đến hết xâu",
      hint: "Công cụ Duyệt nằm ở thanh trên các ô.",
      when: { type: "loop", done: true },
      say: "for ch in s duyệt từng kí tự!",
      card: { title: "Duyệt xâu", text: "Có hai cách: for i in range(len(s)) lấy s[i], hoặc for ch in s lấy thẳng từng kí tự." },
    },
    {
      tab: 2,
      text: "Bấm Bước đến khi chạy hết",
      hint: "Tìm cặp kí tự liền nhau là 1 rồi 0.",
      when: { type: "done" },
      say: "Chuỗi 0101 có chứa 10!",
      card: { title: "Kiểm tra xâu con", text: "Duyệt i, so S[i:i + 2] với \"10\". Dùng toán tử in thì \"10\" in S cho kết quả ngay." },
    },
    {
      tab: 2,
      text: "Nếu S = \"111\" thì kq cuối cùng là True. Đúng hay sai?",
      hint: "Trong 111 không có chữ 1 đứng trước chữ 0.",
      ask: { type: "tf", answer: false },
      say: "Sai, kq vẫn là False!",
    },
    {
      tab: 1,
      text: "Cắt lấy \"tho\" từ Python",
      hint: "Đặt a = 2 và b = 5.",
      when: function (e) { return !!(e.type === "slice" && e.out === "tho"); },
      say: "s[2:5] = \"tho\"!",
      card: { title: "Cắt xâu s[a:b]", text: "s[a:b] lấy từ chỉ số a đến b - 1, không lấy hạt ở chỉ số b." },
    },
    {
      tab: 3,
      text: "Chạy ví dụ Sửa, đọc lỗi",
      hint: "Xâu không cho gán từng kí tự.",
      when: { type: "run", ok: false, error: "TypeError" },
      say: "Xâu không sửa được từng kí tự!",
      card: { title: "Xâu bất biến", text: "Danh sách sửa được từng phần tử, còn xâu thì không. Muốn đổi phải tạo xâu mới." },
    },
    {
      tab: 3,
      text: "Chạy ví dụ Chèn",
      hint: "Bấm Sửa mã, chọn Chèn rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "abXYcd\n" },
      say: "XY nằm giữa abcd!",
    },
    {
      tab: 3,
      text: "\"ab\" in \"ba\" cho kết quả nào?",
      hint: "Các kí tự phải liền nhau và đúng thứ tự.",
      ask: { type: "choice", options: ["True", "False"], answer: 1 },
      say: "Đúng, ba khác ab!",
    },
  ],
  cards: [],
});
})();
