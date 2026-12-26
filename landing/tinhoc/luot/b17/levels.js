/* Bảy việc của kho giỏ (bài 17, biến và lệnh gán): mã Python hiện trong cảnh, chỗ em chỉnh được.
   Không dính three.js để robot kiểm chạy bằng node. {tên} trong mã = chỗ chỉnh; { btn, text, tip } = dòng bấm được. */
export const CROPS = [5, 7, 12];
export const BLOCKS = ["_", "12", "abc", "for", "My", " ", "country", "true"];
export const NAME_MAX = 14;
export const NAMES = ["ten_toi", "An", "Linh", "Bi"];

export const view = { short: false };
export const LEVELS = [
  {
    id: "var", title: "Giỏ dán nhãn x", sky: "morning",
    params: { v: 5 }, ctl: { v: { options: CROPS } },
    code: () => ["x = {v}", "print(x)"],
    intro: "Thả củ cải vào giỏ x.",
  },
  {
    id: "calc", title: "x = x + 1. Toán khóc", sky: "cloudy",
    params: { v: 5, op: "+", n: 1 }, ctl: { v: { options: CROPS }, op: { options: ["+", "*"] }, n: { options: [1, 2, 3] } },
    code: () => ["x = {v}", "y = x + 1", "x = x {op} {n}", "print(x, y)"],
    intro: "x = x + 1. Toán khóc. Chạy thử!",
  },
  {
    id: "swap", title: "Đổi chỗ hai giỏ", sky: "sunny",
    params: { way: 0 }, ctl: {},
    code: (p) => ["x, y = 10, 7",
      ...(p.way ? [{ btn: "way", text: "x, y = y, x", tip: "gán lần lượt" }]
        : [{ btn: "way", text: "x = y", tip: "đổi 1 dòng" }, "y = x"]),
      "print(x, y)"],
    intro: "Đổi củ 10 và củ 7. Chạy thử.",
  },
  {
    id: "name", title: "Treo bảng tên", sky: "sunny",
    params: { name: "" }, ctl: {}, errors: true,
    code: (p) => [`${p.name || "▢"} = 5`],
    intro: "Ghép khối thành tên, rồi treo.",
  },
  {
    id: "time", title: "684500 giây là bao lâu?", sky: "evening",
    params: { s: 684500 }, ctl: { s: { options: [684500, 3725, 90061, 200000] } },
    code: () => ["s = {s}", "ngay = s // 86400", "s = s % 86400", "gio = s // 3600", "s = s % 3600",
      "phut = s // 60", "giay = s % 60", "print(ngay, gio, phut, giay)"],
    intro: "Xay giây thành ngày, giờ, phút.",
  },
  {
    id: "ops", title: "Nhân xâu, cộng xâu, mũ", sky: "morning",
    params: { a: '"123"', op: "*", b: "3" }, errors: true,
    ctl: { a: { options: ['"123"', '"Hà Nội"', "4"] }, op: { options: ["*", "+", "**"] }, b: { options: ["3", '" Việt Nam"', "2"] } },
    code: () => ["a = {a}", "c = a {op} {b}", "print(c)"],
    intro: "Ghép thử xâu với số xem sao.",
  },
  {
    id: "card", title: "Thẻ của em", sky: "cloudy",
    params: { ten: '"An"', tuoi: 15, diem: 9 },
    ctl: { ten: { options: ['"An"', '"Linh"', '"Bi"', '"Nam"'] }, tuoi: { options: [11, 12, 13, 14, 15, 16, 17, 18] }, diem: { options: [7, 8, 9, 10] } },
    /* máy dọc thấp: ba lệnh gán viết gọn thành một (vẫn là Python đúng) để chừa chỗ cho tấm thẻ */
    code: () => [...(view.short ? ["ten, tuoi, diem = {ten}, {tuoi}, {diem}"] : ["ten = {ten}", "tuoi = {tuoi}", "diem = {diem}"]),
      "giay = tuoi*365*86400", "print(ten, tuoi, diem)", "print(giay)"],
    intro: "Ba giỏ, một tấm thẻ. Chạy đi!",
  },
];

/* dòng hiển thị + giá trị đang chọn -> mã chạy được */
export function source(lv, p) {
  return lv.code(p).map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => p[k]) : l.text)).join("\n");
}
export const HOST = {};
export const KEYWORDS = ["False", "None", "True", "and", "as", "assert", "async", "await", "break", "class", "continue", "def", "del", "elif", "else",
  "except", "finally", "for", "from", "global", "if", "import", "in", "is", "lambda", "nonlocal", "not", "or", "pass", "raise", "return", "try",
  "while", "with", "yield"];
/* vì sao một tên không dùng được (chuỗi rỗng = dùng được) */
export function nameError(name) {
  if (!name) return "Chưa có chữ nào.";
  if (/\s/.test(name)) return "Tên không được có dấu cách.";
  if (/^\d/.test(name)) return "Tên không bắt đầu bằng chữ số.";
  if (KEYWORDS.includes(name)) return `${name} là từ khoá của Python.`;
  if (!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(name)) return "Chỉ dùng chữ, số và dấu _.";
  return "";
}
/* loại phép của cảnh 6 */
export function opKind(p) {
  const str = (v) => v.startsWith('"');
  if (p.op === "*" && str(p.a) && !str(p.b)) return "repeat";
  if (p.op === "+" && str(p.a) && str(p.b)) return "join";
  if (str(p.a) || str(p.b)) return "error";
  return p.op === "**" ? "power" : p.op === "*" ? "times" : "plus";
}
