/* Bảy việc ở quầy hỏi đáp (bài 18, lệnh vào ra): mã Python hiện trong cảnh, chỗ em chạm được. Không dính three.js để robot kiểm chạy bằng node. */
export const ANSWERS = { name: ["An", "Linh", "Nam"], num: ["3", "4", "5"], age: ["14", "15", "16", "mười lăm"] };
export const TOKENS = ['"Bạn"', "ten", "tuoi", '"tuổi"'];
export const TYPES = ["7", "2.5", '"7"', "3 > 2", "float(8)", "str(150)"];
export const VALUES = ['"12"', '"10.35"', "7.9", '"12+45"'];

const convert = (on, v) => ({ btn: "e" + v, text: on ? `${v} = int(${v})` : `${v} = ${v}`, tip: on ? "bỏ int()" : "ép int()" });

export const LEVELS = [
  {
    id: "ask", title: "Robot hỏi, em đáp", sky: "morning", ask: () => true,
    params: { nhac: '"Bạn tên gì? "' }, ctl: { nhac: { options: ['"Bạn tên gì? "', '"Tên em là: "'] } },
    code: () => ["ten = input({nhac})", 'print("Chào", ten)'],
    intro: "Robot sẽ hỏi. Bấm chạy!", ready: "Lời nhắc đổi rồi. Bấm chạy.",
  },
  {
    id: "sum", title: "5 cộng 5 bằng 55?", sky: "cloudy", ask: () => true,
    params: {}, ctl: {},
    code: () => ['a = input("Số a? ")', 'b = input("Số b? ")', "c = a + b", "print(c)"],
    intro: "5 cộng 5 bằng 55? Chạy thử!",
  },
  {
    id: "int", title: "Máy ép int()", sky: "sunny", auto: true, inputs: () => ["5", "5"],
    params: { ea: 0, eb: 0 }, ctl: {},
    code: (p) => ["a = input()", "b = input()", convert(p.ea, "a"), convert(p.eb, "b"), "print(a + b)"],
    intro: "Hai giỏ đang giữ xâu. Ép đi!",
  },
  {
    id: "value", title: "Phễu int, phễu float", sky: "evening", auto: true, autostart: true,
    params: { x: '"12"', f: "int" }, ctl: { x: { options: VALUES }, f: { options: ["int", "float"] } },
    code: () => ["x = {x}", "n = {f}(x)", "print(n)"],
    intro: "Đổi x, đổi phễu rồi xem máy.",
  },
  {
    id: "type", title: "Đèn soi type()", sky: "cloudy", auto: true, autostart: true,
    params: { v: "7" }, ctl: { v: { options: TYPES } },
    code: () => ["print(type({v}))"],
    intro: "Chạm một món để soi kiểu.",
  },
  {
    id: "print", title: "Nhiều giá trị vào print()", sky: "sunny", auto: true,
    params: { items: [] }, ctl: {},
    code: (p) => ['ten = "An"', "tuoi = 15", `print(${p.items.join(", ")})`],
    intro: "Thả giá trị vào print().",
  },
  {
    id: "desk", title: "Robot lễ tân", sky: "morning", ask: () => true,
    params: {}, ctl: {},
    code: () => ['ten = input("Tên bạn là gì? ")', 'tuoi = int(input("Bạn mấy tuổi? "))', 'print("Chào", ten)', 'print("Sang năm", tuoi + 1, "tuổi")'],
    intro: "Robot lễ tân đợi khách. Chạy đi!",
  },
];
export function source(lv, p) {
  return lv.code(p).map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => p[k]) : l.text)).join("\n");
}
export const typeOfOut = (out) => (/'(\w+)'/.exec(out) || [])[1];
