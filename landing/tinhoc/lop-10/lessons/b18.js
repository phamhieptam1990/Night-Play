/* Bài 18. Các lệnh vào ra đơn giản (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b18", {
  head: ["Vào ra:", "input, print và đổi kiểu"],
  hero: "/tinhoc/lop-10/img/hero/b18.webp",
  title: "Các lệnh vào ra đơn giản",
  fox: "Nhập dữ liệu, đổi kiểu và xem kết quả nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b18-1.svg", alt: "Bàn phím đưa chữ vào băng chuyền tới hộp", t: "**input()** nhận dữ liệu", x: "input() chờ người dùng gõ rồi trả về một **xâu**. Chuỗi trong ngoặc là lời nhắc hiện lên màn hình.", ex: "ten = input(\"Tên: \")" },
    { img: "/tinhoc/lop-10/img/learn/b18-2.svg", alt: "Xâu 12 qua máy đổi kiểu thành số 12", t: "**Đổi kiểu** int, float", x: "Dữ liệu nhập luôn là xâu. Muốn tính toán, đưa qua **int()** hoặc **float()** để thành số.", ex: "n = int(input())" },
    { img: "/tinhoc/lop-10/img/learn/b18-3.svg", alt: "Máy báo lỗi khi gặp xâu có dấu chấm", t: "Khi **đổi kiểu** thất bại", x: "int(\"10.35\") báo **ValueError** vì xâu không phải số nguyên. Có số thập phân thì dùng float().", ex: "float(\"10.35\") là 10.35" },
    { img: "/tinhoc/lop-10/img/learn/b18-4.svg", alt: "Các giá trị chạy ra màn hình qua lệnh print", t: "**print()** hiện kết quả", x: "print() đưa giá trị ra màn hình, nhiều giá trị cách nhau dấu phẩy sẽ ngăn bằng một dấu cách.", ex: "print(\"Tổng\", 9)" },
  ],
  tabs: [
    {
      name: "pyrun",
      label: "Nhập xuất",
      icon: "code",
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
      name: "varroom",
      label: "Máy int()",
      icon: "func",
      info: [
        { t: "Phễu", x: "Đối số chạm vào sẽ rơi vào **phễu** của hàm.", sel: ".vr-funnels" },
        { t: "Ống ra", x: "Bấm Chạy: giá trị trả về hiện ở ống, hoặc báo lỗi.", sel: ".vr-mrow" },
      ],
      params: {
        mode: "machine",
        prompt: "Chạm một giá trị vào phễu rồi **Chạy** máy int().",
        func: {
          name: "int",
          params: ["s"],
          fn: function (s) {
            if (typeof s === "number") return Math.trunc(s);
            if (!/^\s*-?\d+\s*$/.test(s)) throw new Error("ValueError|int() không đổi được xâu " + JSON.stringify(s) + " thành số nguyên.");
            return parseInt(s, 10);
          },
        },
        args: ["12", 7.9, "10.35", "abc"],
      },
    },
    {
      name: "pyrun",
      label: "Đổi kiểu",
      icon: "reset",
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
      icon: "cube",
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
      text: "input() luôn trả về kiểu nào?",
      hint: "Kể cả khi em gõ một số.",
      ask: { type: "choice", options: ["int", "float", "str", "bool"], answer: 2 },
      say: "Đúng, input() luôn cho xâu!",
    },
    {
      tab: 1,
      text: "Cho xâu \"12\" vào máy int(), bấm Chạy",
      hint: "Chạm \"12\" ở khay dưới, rồi bấm nút Chạy.",
      when: { type: "call", ok: true, out: 12 },
      say: "Xâu \"12\" thành số 12!",
    },
    {
      tab: 1,
      text: "Cho xâu \"10.35\" vào máy rồi Chạy",
      hint: "Chạm \"10.35\" (có dấu nháy), rồi bấm Chạy.",
      when: { type: "call", ok: false, err: "ValueError" },
      say: "Máy báo ValueError!",
      card: { title: "ValueError", text: "int(\"10.35\") báo ValueError vì xâu chứa số thực. Xâu như \"12+45\" cũng không đổi được." },
    },
    {
      tab: 2,
      text: "Chạy ví dụ type()",
      hint: "Ô chọn ví dụ: type(), rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "<class 'int'> <class 'float'>\n<class 'str'> <class 'bool'>\n" },
      say: "Bốn kiểu cơ bản đã gặp đủ!",
      card: { title: "Bốn kiểu cơ bản", text: "int là số nguyên, float là số thực, str là xâu kí tự, bool chỉ có True hoặc False." },
    },

    {
      tab: 2,
      text: "Chạy ví dụ Nhập xâu",
      hint: "Bấm Sửa mã, chọn Nhập xâu rồi Chạy.",
      when: { type: "run", ok: false, error: "TypeError" },
      say: "Muốn tính phải bọc int() hoặc float()!",
      card: { title: "Đổi kiểu sau khi nhập", text: "Muốn tính toán với số nhập vào, viết n = int(input(...)) hoặc x = float(input(...))." },
    },
    {
      tab: 2,
      text: "int(7.9) cho số nào?",
      hint: "int() bỏ phần thập phân, không làm tròn.",
      ask: { type: "num", label: "Kết quả", answer: "7" },
      say: "Đúng, bỏ phần lẻ là 7!",
    },
    {
      tab: 3,
      text: "Xếp 3 giá trị vào đúng kiểu",
      hint: "Có dấu nháy là str; có dấu chấm là float.",
      when: { type: "value", v: 3 },
      say: "Em nhìn là biết kiểu rồi!",
    },
    {
      tab: 3,
      text: "Xếp nốt các giá trị còn lại",
      hint: "float(8) cho 8.0; str(150) cho \"150\".",
      when: { type: "done" },
      say: "Sáu giá trị vào đúng kiểu!",
    },
  ],
  cards: [],
});
