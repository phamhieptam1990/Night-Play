/* Bài 18. Các lệnh vào ra đơn giản (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b18", {
  head: ["Vào ra:", "input, print và đổi kiểu"],
  hero: "/tinhoc/lop-10/img/hero/b18.webp",
  title: "Các lệnh vào ra đơn giản",
  fox: "Nhập dữ liệu, đổi kiểu và xem kết quả nào!",
  tabs: [
    {
      name: "pyrun",
      label: "Nhập xuất",
      info: [
        { t: "Dữ liệu nhập", x: "Mỗi dòng là một lần gọi input().", sel: ".pr-in" },
        { t: "Mã", x: "Chọn ví dụ ở ô chọn rồi bấm Chạy.", sel: ".pr-ed" },
      ],
      params: {
        rows: 5,
        code: 'm = int(input("Nhập m: "))\nn = int(input("Nhập n: "))\np = int(input("Nhập p: "))\nprint("Tổng ba số là", m + n + p)',
        input: "2\n3\n4",
        examples: [
          {
            label: "Tổng",
            code: 'm = int(input("Nhập m: "))\nn = int(input("Nhập n: "))\np = int(input("Nhập p: "))\nprint("Tổng ba số là", m + n + p)',
            input: "2\n3\n4",
          },
          {
            label: "Tuổi",
            code: 'ten = input("Nhập họ tên: ")\ntuoi = int(input("Nhập tuổi: "))\nprint("Bạn", ten, tuoi, "tuổi")',
            input: "Nguyễn Hòa Bình\n15",
          },
          {
            label: "Tam giác",
            code: 'a = float(input("a: "))\nb = float(input("b: "))\nc = float(input("c: "))\np = (a + b + c) / 2\nS = (p * (p-a) * (p-b) * (p-c)) ** 0.5\n'
              + 'print("Chu vi:", 2*p, "Diện tích:", S)',
            input: "3\n4\n5",
          },
        ],
      },
    },
    {
      name: "pyrun",
      label: "Đổi kiểu",
      info: [
        { t: "Ví dụ", x: "Chọn ví dụ ở ô chọn, mỗi ví dụ một kiểu hoặc lỗi.", sel: ".pr-sel" },
        { t: "Lỗi", x: "Đổi kiểu sai thì báo ValueError.", sel: ".pr-ed" },
      ],
      params: {
        rows: 4,
        code: 'print(type(10), type(1.8))\nprint(type("One"), type(3 > 2))',
        examples: [
          { label: "type()", code: 'print(type(10), type(1.8))\nprint(type("One"), type(3 > 2))' },
          { label: "Đổi", code: 'print(int(12.6), int("123"), float(8), str(12+34))' },
          { label: "Lỗi int", code: 'print(int("10.35"))' },
          { label: "Nhập xâu", code: 'x = input("Nhập số: ")\nprint(x + 1)', input: "12" },
        ],
      },
    },
    {
      name: "sortmatch",
      label: "Các kiểu",
      info: [
        { t: "Bốn kiểu", x: "int, float, str và bool.", sel: ".sm-bins" },
        { t: "Giá trị", x: "Chạm một thẻ rồi chạm kiểu phù hợp.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "i", label: "int" },
          { id: "f", label: "float" },
          { id: "s", label: "str" },
          { id: "b", label: "bool" },
        ],
        items: [
          { id: "a", label: "7 + 5", bin: "i" },
          { id: "b", label: "2.5", bin: "f" },
          { id: "c", label: '"7"', bin: "s" },
          { id: "d", label: "3 > 2", bin: "b" },
          { id: "e", label: "float(8)", bin: "f" },
          { id: "f", label: "str(150)", bin: "s" },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Chạy ví dụ Tổng",
      hint: "Dữ liệu nhập đã điền sẵn 2, 3, 4.",
      when: { type: "run", ok: true, out: "Nhập m: 2\nNhập n: 3\nNhập p: 4\nTổng ba số là 9\n" },
      say: "2 + 3 + 4 = 9!",
      card: { title: "input() và print()", text: "input() nhận dữ liệu từ bàn phím, print() đưa kết quả ra màn hình. Dòng trong ngoặc là lời nhắc." },
    },
    {
      tab: 0,
      text: "Chạy ví dụ Tam giác",
      hint: "Bấm Sửa mã, chọn Tam giác rồi Chạy.",
      when: { type: "run", ok: true, out: "a: 3\nb: 4\nc: 5\nChu vi: 12.0 Diện tích: 6.0\n" },
      say: "Chu vi 12, diện tích 6!",
    },
    {
      tab: 0,
      text: "input() luôn trả về kiểu nào?",
      hint: "Kể cả khi em gõ một số.",
      ask: { type: "choice", options: ["int", "float", "str", "bool"], answer: 2 },
      say: "Đúng, input() luôn cho xâu!",
    },
    {
      tab: 1,
      text: "Chạy ví dụ type()",
      hint: "Ô chọn ví dụ: type(), rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "<class 'int'> <class 'float'>\n<class 'str'> <class 'bool'>\n" },
      say: "Bốn kiểu cơ bản đã gặp đủ!",
      card: { title: "Bốn kiểu cơ bản", text: "int là số nguyên, float là số thực, str là xâu kí tự, bool chỉ có True hoặc False." },
    },
    {
      tab: 1,
      text: "Chạy ví dụ Lỗi int, đọc lỗi",
      hint: "Bấm Sửa mã, chọn Lỗi int rồi Chạy.",
      when: { type: "run", ok: false, error: "ValueError" },
      say: "Với số thực phải dùng float()!",
      card: { title: "ValueError", text: "int(\"10.35\") báo ValueError vì xâu chứa số thực. Xâu như \"12+45\" cũng không đổi được." },
    },
    {
      tab: 1,
      text: "Chạy ví dụ Nhập xâu",
      hint: "Bấm Sửa mã, chọn Nhập xâu rồi Chạy.",
      when: { type: "run", ok: false, error: "TypeError" },
      say: "Muốn tính phải bọc int() hoặc float()!",
      card: { title: "Đổi kiểu sau khi nhập", text: "Muốn tính toán với số nhập vào, viết n = int(input(...)) hoặc x = float(input(...))." },
    },
    {
      tab: 1,
      text: "int(7.9) cho số nào?",
      hint: "int() bỏ phần thập phân, không làm tròn.",
      ask: { type: "num", label: "Kết quả", answer: "7" },
      say: "Đúng, bỏ phần lẻ là 7!",
    },
    {
      tab: 2,
      text: "Xếp 3 giá trị vào đúng kiểu",
      hint: "Có dấu nháy là str; có dấu chấm là float.",
      when: { type: "value", v: 3 },
      say: "Em nhìn là biết kiểu rồi!",
    },
    {
      tab: 2,
      text: "Xếp nốt các giá trị còn lại",
      hint: "float(8) cho 8.0; str(150) cho \"150\".",
      when: { type: "done" },
      say: "Sáu giá trị vào đúng kiểu!",
    },
  ],
  cards: [],
});
