/* Bài 25. Một số lệnh làm việc với xâu kí tự (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var L = function (a) { return a.join("\n"); };
var TACH = L(["ten = \"Lê Văn An\"", "sline = ten.split()", "last = sline.pop()", "hodem = \" \".join(sline)", "print(last, \"|\", hodem)"]);
var TIM = L(["s = \"ab bc cd 123 456 00\"", "print(s.find(\"b\"))", "print(s.find(\"12\"))", "print(s.find(\"AB\"))"]);
var TONG = L(["s = input(\"Nhập các số: \")", "T = 0", "for x in s.split():", "    T = T + float(x)", "print(T)"]);
var HOTEN = L(["ten = input(\"Họ tên: \")", "w = ten.split()", "print(\"Tên:\", w[-1])", "print(\"Họ đệm:\", \" \".join(w[:-1]))"]);
var NOI = L(["s = \"gà, vịt, chó, lợn\"", "parts = s.split(\",\")", "for i in range(len(parts)):", "    parts[i] = parts[i].strip()", "print(\"-\".join(parts))"]);
TH.defineLesson("b25", {
  head: ["Lệnh với xâu:", "find, split và join"],
  hero: "/tinhoc/lop-10/img/hero/b25.webp",
  title: "Một số lệnh làm việc với xâu kí tự",
  fox: "Tìm, tách và nối xâu kí tự nào!",
  tabs: [
    {
      name: "cells",
      label: "Tìm tách",
      info: [
        { t: "Vị trí", x: "find cho chỉ số đầu tiên, không có thì -1.", sel: ".ce-cells" },
        { t: "Công cụ", x: "Chuyển giữa tìm xâu con và tách nối.", sel: ".thw-seg" },
      ],
      params: { mode: "str", name: "s", text: "Hà Nam", tools: ["find", "split"], find: { q: "Nam" }, split: { sep: " ", join: "-" } },
    },
    {
      name: "trace",
      label: "Dò tên",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Xem sline, last, hodem đổi sau mỗi bước.", sel: ".tr-vars" },
      ],
      params: { code: TACH },
    },
    {
      name: "pyrun",
      label: "Chạy thử",
      info: [
        { t: "Chạy", x: "Chọn một ví dụ trong danh sách rồi bấm Chạy.", sel: ".pr-run" },
        { t: "Mã", x: "Sửa xâu hoặc dữ liệu nhập để thử.", sel: ".pr-ed" },
      ],
      params: {
        rows: 5,
        code: TIM,
        examples: [
          { label: "find", code: TIM },
          { label: "Tổng số", code: TONG, input: "1 2.5 3" },
          { label: "Họ tên", code: HOTEN, input: "Nguyễn Văn An" },
          { label: "Nối", code: NOI },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Chọn Tách để xem s.split() ra mấy từ",
      hint: "Công cụ Tách nằm ở thanh trên các ô.",
      when: { type: "value", tool: "split", n: 2 },
      say: "Hai từ: Hà và Nam!",
      card: { title: "split và join", text: "split() cắt xâu thành danh sách các từ. Kí tự.join(danh sách) nối lại, là phép ngược của split." },
    },
    {
      tab: 0,
      text: "Chọn Tìm: s.find(\"Nam\") cho vị trí nào?",
      hint: "Công cụ Tìm tô sáng các ô; đếm từ chỉ số 0.",
      ask: { type: "num", label: "Vị trí", answer: "3" },
      say: "Đúng, \"Nam\" bắt đầu ở chỉ số 3!",
      card: { title: "find", text: "s.find(x) trả về chỉ số đầu tiên của x trong s. Không tìm thấy thì trả về -1." },
    },
    {
      tab: 1,
      text: "Bấm Bước đến khi chạy hết",
      hint: "pop() lấy từ cuối ra khỏi danh sách.",
      when: { type: "done" },
      say: "Tên và họ đệm đã tách xong!",
      card: { title: "Tách họ tên", text: "Tên là từ cuối sline[-1]. Phần còn lại ghép bằng join là họ đệm." },
    },
    {
      tab: 1,
      text: "Sau pop(), sline còn mấy từ?",
      hint: "Ban đầu có 3 từ, đã lấy tên ra.",
      ask: { type: "num", label: "Số từ", answer: "2" },
      say: "Đúng, còn Lê và Văn!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ find, đọc vị trí của \"12\"",
      hint: "-1 nghĩa là không tìm thấy.",
      when: { type: "run", ok: true, out: "1\n9\n-1\n" },
      say: "\"AB\" viết hoa nên không có, được -1!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ Tổng số với dữ liệu 1 2.5 3",
      hint: "Bấm Sửa mã, chọn Tổng số rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "Nhập các số: 1 2.5 3\n6.5\n" },
      say: "Tổng là 6.5!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ Họ tên",
      hint: "Bấm Sửa mã, chọn Họ tên rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "Họ tên: Nguyễn Văn An\nTên: An\nHọ đệm: Nguyễn Văn\n" },
      say: "Tên An, họ đệm Nguyễn Văn!",
    },
    {
      tab: 2,
      text: "\"a b  c\".split() cho mấy phần tử?",
      hint: "split() không tham số bỏ qua dấu cách thừa.",
      ask: { type: "choice", options: ["3", "4", "5"], answer: 0 },
      say: "Đúng, ba từ a, b, c!",
    },
  ],
  cards: [],
});
})();
