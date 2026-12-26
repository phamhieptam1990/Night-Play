/* Trang sổ bài 29: chữ, đoạn mã (một nguồn cho chữ trên màn và cho py.js) và cảnh máy. */
import { fnScene } from "../../core/fn-so.js";

const why = (text, yaw = 0.35) => ({ text, view: { yaw, pitch: 0.3 } });
const out = (res) => (res.error ? `<b>${res.error.split(":")[0]}</b> ở dòng ${res.errorInfo.lineNo}`
  : res.output.trim() ? `in ra <b>${res.output.trim().replace(/\n/g, " · ")}</b>` : "không in gì");

const KIND = ["cú pháp", "ngoại lệ", "logic"];
const CASES = [
  ["chia 0", ["print(10 / 0)"]], ["chỉ số", ["A = [1, 2]", "print(A[2])"]], ["tên lạ", ["print(y)"]],
  ["sai kiểu", ["print(\"10\" * 3.5)"]], ["giá trị", ["print(int(\"abc\"))"]], ["thụt lề", ["if 5 > 1:", "print(\"Lớn\")"]],
];
export const SRC = {
  kinds: (v) => [{ toggle: "k", text: () => `# lỗi ${KIND[v.k]}`, tip: () => "đổi" },
    ...[["print(\"Đi\")", "print(\"abc\""], ["print(\"Đi\")", "print(10 / 0)"], ["s = 0", "for i in range(3):", "    s = s + i", "print(s)"]][v.k]],
  syntax: (v) => ["print(\"A\")", { toggle: "c", text: () => (v.c ? "print(\"B\")" : "print(\"B\""), tip: () => (v.c ? "bỏ )" : "dán )") }],
  codes: (v) => [{ toggle: "e", text: () => `# thử: ${CASES[v.e][0]}`, tip: () => "đổi" }, ...CASES[v.e][1]],
  logic: () => ["s = 0", "for i in range({a}, {b}):", "    s = s + i", "print(s)"],
  read: () => ["a = 10", "b = {b}", "print(\"Chia\")", "print(a / b)"],
};
export const QUIZ = {
  quiz1: ["print(\"A\")", "print(5 / 0)", "print(\"B\")"],
  quiz2: ["x = \"5\"", "print(x + 2)"],
};
const scene = (o) => fnScene(o);

export const PAGES = [
  { id: "kinds", kind: "code", name: "Ba loại lỗi", line: "Mỗi loại lộ ra một lúc khác.", sub: "Chạm dòng đầu để đổi.",
    vars: { k: { values: [0, 1, 2], init: 0, label: "loại lỗi" } }, src: SRC.kinds,
    scene: scene({ name: "chạy", params: [""], color: "#ff8a5c", src: SRC.kinds, done: out }),
    why: why("Cú pháp: dừng trước khi chạy. Ngoại lệ: dừng giữa chừng. Logic: chạy hết mà kết quả sai.") },
  { id: "syntax", kind: "code", name: "Cú pháp", line: "Viết sai quy tắc: máy không chạy.", sub: "Chạm dòng cuối để dán ).",
    vars: { c: { values: [0, 1], init: 0, label: "dấu ngoặc" } }, src: SRC.syntax,
    scene: scene({ name: "chạy", params: [""], src: SRC.syntax, done: out }),
    why: why("Máy đọc hết mã trước. Sai cú pháp thì dòng đúng phía trên cũng không chạy.", -0.35) },
  { id: "codes", kind: "code", name: "Mã lỗi", line: "Tên lỗi nói chuyện gì xảy ra.", sub: "Chạm dòng đầu để đổi.",
    vars: { e: { values: [0, 1, 2, 3, 4, 5], init: 0, label: "tình huống" } }, src: SRC.codes,
    scene: scene({ name: "chạy", params: [""], color: "#b08cff", src: SRC.codes, done: out }),
    why: why("Bài học kể IndentationError chung với các mã lỗi. Python thật chặn nó trước khi chạy.") },
  { id: "logic", kind: "code", name: "Lỗi logic", line: "Không báo gì, vẫn sai.", sub: "Chạm số để đổi.",
    vars: { a: { values: [0, 1], init: 0, label: "số đầu" }, b: { values: [3, 4], init: 3, label: "số cuối" } }, src: SRC.logic,
    scene: scene({ name: "tổng", params: [""], color: "#7ad66b", src: SRC.logic, done: out }),
    why: why("Muốn 1 + 2 + 3 = 6 thì dùng range(1, 4). Lỗi logic không có mã lỗi, phải tự kiểm kết quả.", -0.35) },
  { id: "read", kind: "code", name: "Đọc lỗi", line: "Xem tên lỗi và số dòng.", sub: "Chạm số để đổi.",
    vars: { b: { values: [0, 2], init: 0, label: "b" } }, src: SRC.read,
    scene: scene({ name: "chia", params: [""], color: "#5ac8fa", src: SRC.read, done: out }),
    why: why("Thông báo lỗi ghi tên lỗi và dòng gây lỗi. Đọc kĩ hai thứ đó rồi mới sửa.") },
  { id: "quiz1", kind: "qcode", name: "Gặp trong đề 1", q: "Máy in ra gì rồi dừng?", code: QUIZ.quiz1,
    scene: scene({ name: "chạy", params: [""], color: "#ff8a5c", quiz: QUIZ.quiz1, src: () => QUIZ.quiz1 }),
    options: ["A", "A và B", "Không in"], answer: 0, wait: "Máy đang chạy…", after: "Dòng 1 chạy xong, tới dòng 2 thì ZeroDivisionError." },
  { id: "quiz2", kind: "qcode", name: "Gặp trong đề 2", q: "Đoạn này gây lỗi gì?", code: QUIZ.quiz2,
    scene: scene({ name: "chạy", params: [""], color: "#b08cff", quiz: QUIZ.quiz2, src: () => QUIZ.quiz2 }),
    options: ["ValueError", "TypeError", "NameError"], answer: 1, wait: "Xem máy chạy…", after: "x là xâu, không cộng được với số." },
];

const I = {
  three: '<path d="M5 7h14M5 12h14M5 17h14"/>', par: '<path d="M9 4C6 7 6 17 9 20M15 4c3 3 3 13 0 16"/>',
  bug: '<path d="M8 9a4 4 0 018 0v6a4 4 0 01-8 0zM8 11H4M16 11h4M8 16l-3 3M16 16l3 3M12 9v10"/>',
  brain: '<path d="M5 12l4 4L19 6"/>', read: '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',
  q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["kinds", "Ba loại", I.three, "cú pháp ngoại lệ logic"], ["syntax", "Cú pháp", I.par, "syntaxerror ngoặc"],
  ["codes", "Mã lỗi", I.bug, "zerodivision index name type value indentation thụt lề ngoại lệ"], ["logic", "Logic", I.brain, "range kết quả sai noi tiep"],
  ["read", "Đọc lỗi", I.read, "thông báo dòng"], ["quiz1", "Đề 1", I.q, "gặp trong đề chia"], ["quiz2", "Đề 2", I.q, "gặp trong đề kiểu"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
