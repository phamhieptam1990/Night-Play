/* Dữ liệu 10 trang sổ bài 17 (ý SGK đối chiếu: docs/STATE-TINHOC-DOT1-D.md) và 10 ô mục lục. */
import { SRC, QUIZ } from "./code.js";
import { varBins, assignBins, swapBins, hookScene, divBins, powBins, strBins, quiz1Bins, quiz2Bins, quiz3Bins } from "./scenes.js";

const why = (text, yaw = 0.45, pitch = 0.45) => ({ text, view: { yaw, pitch } });

export const PAGES = [
  { id: "var", kind: "code", name: "Biến", line: "Biến: chỗ chứa có tên, giữ một giá trị.", sub: "Chạm số để đổi.",
    vars: { v: { values: [5, 7, 12], init: 5, label: "giá trị" } }, src: SRC.var, scene: varBins,
    why: why("Gọi tên biến là lấy được giá trị bên trong. Gán số mới thì số cũ mất đi.") },
  { id: "assign", kind: "code", name: "Lệnh gán", line: "Tính vế phải trước, rồi cất vào biến.", sub: "biến = biểu thức",
    vars: { x: { values: [10, 4, 6], init: 10, label: "x" } }, src: SRC.assign, scene: assignBins,
    why: why("Dấu = là gán, không phải bằng nhau. x = x/2 + y dùng x cũ để tính x mới.", -0.45) },
  { id: "swap", kind: "code", name: "Đổi chỗ", line: "x, y = y, x đổi chỗ trong một dòng.", sub: "Chạm dòng giữa để đổi cách.",
    vars: { way: { values: [0, 1], init: 0, label: "cách đổi" } }, src: SRC.swap, scene: swapBins,
    why: why("x = y làm số 10 mất trước khi kịp cất sang y. Gán đồng thời tính cả vế phải rồi mới ghi.") },
  { id: "name", kind: "code", name: "Tên biến", line: "Chữ, số, dấu _. Không mở đầu bằng số.", sub: "Chạm tên để thử tên khác.",
    vars: { n: { values: ["_name", "12abc", "xyzABC", "My country", "true", "for"], init: "_name", label: "tên" } }, src: SRC.name,
    scene: hookScene,
    why: why("Không dấu cách, không trùng từ khoá như for, if. Hoa thường khác nhau: true không phải True.", -0.45, 0.35) },
  { id: "divmod", kind: "code", name: "// và %", line: "// lấy thương nguyên, % lấy số dư.", sub: "Chạm số giây để đổi.",
    vars: { s: { values: [125, 200, 3725], init: 125, label: "số giây" } }, src: SRC.divmod, scene: divBins,
    why: why("684500 giây: chia tiếp cho 86400, 3600, 60 ra 7 ngày 22 giờ 8 phút 20 giây.") },
  { id: "pow", kind: "code", name: "Mũ", line: "** là luỹ thừa, tính từ phải sang.", sub: "Chạm dòng đầu để thêm ngoặc.",
    vars: { par: { values: [0, 1], init: 0, label: "ngoặc" } }, src: SRC.pow, scene: powBins,
    why: why("4**2**3 là 4 mũ 8 bằng 65536. (4**2)**3 là 16 mũ 3 bằng 4096.") },
  { id: "ops", kind: "code", name: "Cộng, nhân xâu", line: "Xâu * số thì lặp, xâu + xâu thì nối.", sub: "Chạm xâu để đổi.",
    vars: { a: { values: ['"123"', '"ha"', '"=-"'], init: '"123"', label: "xâu" } }, src: SRC.str, scene: strBins,
    why: why("Xâu không cộng được với số, cũng không nhân được với xâu: máy báo TypeError.") },
  { id: "quiz1", kind: "qcode", name: "Gặp trong đề 1", q: "Dòng này chạy thì sao?", code: QUIZ.quiz1,
    scene: quiz1Bins, options: ["Báo lỗi", "-1019", "4076"], answer: 0,
    wait: "Máy đang đọc…", after: "Thiếu dấu *, Python tưởng số đứng trước là một hàm." },
  { id: "quiz2", kind: "qcode", name: "Gặp trong đề 2", q: "Đoạn này in ra gì?", code: QUIZ.quiz2,
    scene: quiz2Bins, options: ["10 7", "7 10", "7 7"], answer: 1,
    wait: "Xem hai giỏ…", after: "Cả vế phải được tính trước, rồi mới ghi vào x, y." },
  { id: "quiz3", kind: "qcode", name: "Gặp trong đề 3", q: "x = 10 thì y bằng?", code: QUIZ.quiz3,
    scene: quiz3Bins, options: ["19", "99", "81"], answer: 1,
    wait: "Xem củ vào giỏ…", after: "x**2 là 100, trừ 1 còn 99." },
];

const I = {
  box: '<path d="M4 9h16l-2 11H6zM8 9a4 4 0 018 0"/>', set: '<path d="M4 9h11M4 15h11M14 6l6 6-6 6"/>',
  swap: '<path d="M4 8h13l-4-4M20 16H7l4 4"/>', name: '<path d="M3 12l9-9h8v8l-9 9zM15 8h.1"/>',
  div: '<path d="M5 12h14M12 6h.1M12 18h.1"/>', pow: '<path d="M4 20l8-10M4 10l8 10M15 9V3l-3 3M19 3v6"/>',
  str: '<path d="M7 5C4 8 4 16 7 19M17 5c3 3 3 11 0 14M9 12h6"/>', q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["var", "Biến", I.box, "hộp giỏ chứa giá trị tên"], ["assign", "Lệnh gán", I.set, "dấu bằng vế phải gán lại"],
  ["swap", "Đổi chỗ", I.swap, "hoán đổi gán đồng thời"], ["name", "Tên biến", I.name, "đặt tên từ khoá quy tắc"],
  ["divmod", "// và %", I.div, "chia nguyên chia dư đổi giây"], ["pow", "Mũ", I.pow, "luỹ thừa hai dấu sao"],
  ["ops", "Xâu", I.str, "nối lặp xâu cộng nhân"], ["quiz1", "Đề 1", I.q, "gặp trong đề thiếu dấu nhân"],
  ["quiz2", "Đề 2", I.q, "gặp trong đề đổi chỗ"], ["quiz3", "Đề 3", I.q, "gặp trong đề mũ"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
