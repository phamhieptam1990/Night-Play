/* Trang sổ bài 28: chữ, đoạn mã (một nguồn cho chữ trên màn và cho py.js) và cảnh. */
import { scopeSoScene } from "../../core/scope-so.js";

const why = (text, yaw = 0.3) => ({ text, view: { yaw, pitch: 0.24 } });
const bold = (t) => `<b>${t}</b>`;

export const SRC = {
  local: () => ["def f(n):", "    b = n * 2", "    return b", "print(f({n}))"],
  read: () => ["t = 10", "def g():", "    return t + {k}", "print(g(), t)"],
  name: () => ["def h(a):", "    b = a * 2", "    return b", "print(h(3))", "print({v})"],
  global: (v) => ["t = 10", "def f(n):",
    { toggle: "g", text: () => (v.g ? "    global t" : "    # chưa có thẻ"), tip: () => (v.g ? "rút" : "cắm") },
    "    t = 2 * n + 1", "    return t", "print(f(1), t)"],
  shadow: () => ["t = 10", "def f(n):", "    t = n + 1", "    return t", "print(f({n}), t)"],
};
export const QUIZ = {
  quiz1: ["def func(a, b):", "    n = 10", "    a = a * 2", "    b = a + b", "    return a + b + n", "a = 1", "b = 2", "print(func(a, b), a, b)"],
  quiz2: ["t = 5", "def g():", "    t = 7", "g()", "print(t)"],
};
const scene = (o) => scopeSoScene(o);

export const PAGES = [
  { id: "local", kind: "code", name: "Cục bộ", line: "Biến trong hàm chỉ sống trong hàm.", sub: "Chạm số để đổi.",
    vars: { n: { values: [3, 4, 7], init: 3, label: "đối số" } }, src: SRC.local,
    scene: scene({ src: SRC.local, out: (v) => `trong phòng ${bold("n, b")} · in ra ${bold(v.n * 2)}` }),
    why: why("Biến tạo trong hàm, kể cả tham số n, là cục bộ. Hàm chạy xong thì biến mất.") },
  { id: "read", kind: "code", name: "Toàn cục", line: "Biến ngoài mọi hàm, hàm đọc được.", sub: "Chạm số để đổi.",
    vars: { k: { values: [1, 5, 90], init: 1, label: "số cộng thêm" } }, src: SRC.read,
    scene: scene({ src: SRC.read, out: (v) => `in ra ${bold(`${10 + v.k} 10`)}` }),
    why: why("g không gán t nên tên t trong g chính là t ở ngoài.", -0.3) },
  { id: "name", kind: "code", name: "NameError", line: "Ngoài hàm không thấy biến cục bộ.", sub: "Chạm chữ để đổi.",
    vars: { v: { values: ["b", "a", "y"], init: "b", label: "tên biến" } },
    src: (v) => [...SRC.name().slice(0, 3), "y = h(3)", "print({v})"],
    scene: scene({ src: (v) => [...SRC.name().slice(0, 3), "y = h(3)", "print({v})"], out: (v) => (v.v === "y" ? `in ra ${bold(6)}` : bold("NameError")) }),
    why: why("a và b mất khi h chạy xong. Muốn giữ giá trị thì return rồi gán cho một biến bên ngoài.") },
  { id: "global", kind: "code", name: "global", line: "global t: sửa luôn t ở ngoài.", sub: "Chạm dòng thẻ để đổi.",
    vars: { g: { values: [1, 0], init: 1, label: "thẻ global" } }, src: SRC.global,
    scene: scene({ src: SRC.global, out: (v) => `in ra ${bold(v.g ? "3 3" : "3 10")}` }),
    why: why("Có global thì mọi phép gán t trong hàm sửa biến t ở ngoài, không tạo biến mới.", -0.3) },
  { id: "shadow", kind: "code", name: "Che biến", line: "Cùng tên nhưng là hai biến.", sub: "Chạm số để đổi.",
    vars: { n: { values: [5, 2, 8], init: 5, label: "đối số" } }, src: SRC.shadow,
    scene: scene({ src: SRC.shadow, out: (v) => `in ra ${bold(`${v.n + 1} 10`)}` }),
    why: why("Gán t trong hàm mà không có global thì tạo một t cục bộ, che t ngoài hàm.") },
  { id: "quiz1", kind: "qcode", name: "Gặp trong đề 1", q: "Đoạn này in ra gì?", code: QUIZ.quiz1,
    scene: scene({ quiz: QUIZ.quiz1, src: () => QUIZ.quiz1 }),
    options: ["16 1 2", "16 2 4", "Lỗi"], answer: 0, wait: "Phòng kính đang chạy…", after: "a, b trong func là biến cục bộ, a, b ngoài vẫn là 1 và 2." },
  { id: "quiz2", kind: "qcode", name: "Gặp trong đề 2", q: "Dòng cuối in ra gì?", code: QUIZ.quiz2,
    scene: scene({ quiz: QUIZ.quiz2, src: () => QUIZ.quiz2 }),
    options: ["5", "7", "Lỗi"], answer: 0, wait: "Phòng kính đang chạy…", after: "t = 7 là biến cục bộ của g, t ngoài vẫn là 5." },
];

const I = {
  room: '<path d="M4 20V9l8-5 8 5v11zM4 20h16M9 20v-6h6v6"/>', yard: '<path d="M3 18h18M7 18V9M7 9a3 3 0 100-.1M16 18v-6"/>',
  err: '<path d="M12 4l9 16H3zM12 10v4M12 17h.1"/>', g: '<path d="M5 19L19 5M9 5h10v10"/>',
  two: '<path d="M4 7h7v7H4zM13 11h7v7h-7z"/>', q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["local", "Cục bộ", I.room, "cuc bo tham so trong ham"], ["read", "Toàn cục", I.yard, "toan cuc doc duoc"],
  ["name", "NameError", I.err, "loi ten bien"], ["global", "global", I.g, "sua bien ngoai"],
  ["shadow", "Che biến", I.two, "cung ten khac bien"],
  ["quiz1", "Đề 1", I.q, "gặp trong đề func"], ["quiz2", "Đề 2", I.q, "gặp trong đề"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
