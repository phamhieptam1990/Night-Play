/* Trang sổ bài 27: chữ, đoạn mã (một nguồn cho chữ trên màn và cho py.js) và cảnh máy. */
import { fnScene } from "../../core/fn-so.js";

const why = (text, yaw = 0.35) => ({ text, view: { yaw, pitch: 0.3 } });
const out = (res) => (res.error ? `<b>${res.error.split(":")[0]}</b>` : `in ra <b>${res.output.trim().replace(/\n/g, " · ")}</b>`);

export const ORDER = ["12, 4", "4, 12"];
export const COUNT = ["2, 3, 4", "2, 3", "2, 3, 4, 5"];
export const EXPR = ["5", "x + 1", "x * 3"];
const HEAD = ["def tong(a, b, c):", "    return a + b + c"];
const pick = (key, list, text) => ({ toggle: key, text: (v) => text(list[v[key]]), tip: () => "đổi" });

export const SRC = {
  param: () => [...HEAD, "print(tong({x}, 5, 3))"],
  arg: () => ["def chao(msg):", "    print(\"Xin chào\", msg)", "ten = \"An\"", "chao(ten)", "chao(\"{n}\")"],
  order: () => ["def chia(a, b):", "    return a / b", pick("o", ORDER, (t) => `print(chia(${t}))`)],
  count: () => [...HEAD, pick("c", COUNT, (t) => `print(tong(${t}))`)],
  expr: () => ["x = 4", "def f(n):", "    return n * 2", pick("e", EXPR, (t) => `print(f(${t}))`)],
  fsum: () => ["def f_sum(A, b):", "    s = 0", "    for x in A:", "        if b == 0 or x > 0:", "            s = s + x", "    return s",
    "A = [1, -2, 3, -4]", "print(f_sum(A, {b}))"],
  merge: () => ["def tron(s1, s2):", "    S = \"\"", "    m = min(len(s1), len(s2))", "    for i in range(m):", "        S = S + s1[i] + s2[i]",
    "    return S + s1[m:] + s2[m:]", "print(tron(\"{s}\", \"abcd\"))"],
};
export const QUIZ = {
  quiz1: ["def f(x, y):", "    return x + 2 * y", "print(f(10, 3))"],
  quiz2: ["def g(x, y):", "    return x - y", "print(g(5))"],
};

export const PAGES = [
  { id: "param", kind: "code", name: "Tham số", line: "Tên khai báo trong dòng def.", sub: "a, b, c là tham số. Chạm số.",
    vars: { x: { values: [10, 8, 2], init: 10, label: "viên đầu" } }, src: SRC.param,
    scene: fnScene({ name: "tong", params: ["a", "b", "c"], color: "#5ac8fa", src: SRC.param, feed: (v) => [v.x, 5, 3], done: out }),
    why: why("Mỗi tham số giống một phễu: nhận một giá trị khi hàm được gọi.") },
  { id: "arg", kind: "code", name: "Đối số", line: "Giá trị thật đưa vào khi gọi.", sub: "Chạm chỗ tô vàng.",
    vars: { n: { values: ["Chi", "Nam", "Mai"], init: "Chi", label: "đối số" } }, src: SRC.arg,
    scene: fnScene({ name: "chao", params: ["msg"], color: "#7ad66b", src: SRC.arg, feed: (v) => [v.n], done: out }),
    why: why("msg là tham số. ten và chuỗi trong ngoặc là đối số: có thể là biến hoặc giá trị.", -0.35) },
  { id: "order", kind: "code", name: "Thứ tự", line: "Đối số vào tham số theo vị trí.", sub: "Chạm dòng cuối để đổi.",
    vars: { o: { values: [0, 1], init: 0, label: "thứ tự" } }, src: SRC.order,
    scene: fnScene({ name: "chia", params: ["a", "b"], color: "#ffc233", src: SRC.order, feed: (v) => ORDER[v.o].split(", "), done: out }),
    why: why("Viên đầu vào a, viên sau vào b. Đổi chỗ thì a, b đổi nghĩa.") },
  { id: "count", kind: "code", name: "Đủ đối số", line: "Thiếu hay thừa đều TypeError.", sub: "Chạm dòng cuối để đổi.",
    vars: { c: { values: [0, 1, 2], init: 0, label: "số đối số" } }, src: SRC.count,
    scene: fnScene({ name: "tong", params: ["a", "b", "c"], color: "#7ad66b", src: SRC.count, feed: (v) => COUNT[v.c].split(", "), done: out }),
    why: why("Khai báo bao nhiêu tham số thì khi gọi đưa đúng bấy nhiêu đối số.", -0.35) },
  { id: "expr", kind: "code", name: "Biểu thức", line: "Đối số có thể là phép tính.", sub: "Chạm dòng cuối để đổi.",
    vars: { e: { values: [0, 1, 2], init: 1, label: "đối số" } }, src: SRC.expr,
    scene: fnScene({ name: "f", params: ["n"], color: "#ff85b3", src: SRC.expr, feed: (v) => [EXPR[v.e]], done: out }),
    why: why("Python tính biểu thức ra giá trị trước, rồi mới đưa vào tham số.") },
  { id: "fsum", kind: "code", name: "f_sum", line: "Tham số b chọn cách cộng.", sub: "Chạm số để gạt b.",
    vars: { b: { values: [0, 1], init: 0, label: "b" } }, src: SRC.fsum,
    scene: fnScene({ name: "f_sum", params: ["A", "b"], color: "#b08cff", src: SRC.fsum, feed: (v) => ["A", v.b], done: out }),
    why: why("Tham số có thể là cả danh sách. b = 0 cộng tất cả, b khác 0 chỉ cộng số dương.", -0.35) },
  { id: "merge", kind: "code", name: "Gộp xâu", line: "Lấy xen kẽ từng kí tự.", sub: "Chạm chỗ tô vàng.",
    vars: { s: { values: ["12", "123456", "XY"], init: "12", label: "xâu đầu" } }, src: SRC.merge,
    scene: fnScene({ name: "tron", params: ["s1", "s2"], src: SRC.merge, feed: (v) => [v.s, "abcd"], done: out }),
    why: why("Lặp theo xâu ngắn hơn, phần dư của xâu dài nối vào cuối.") },
  { id: "quiz1", kind: "qcode", name: "Gặp trong đề 1", q: "Đoạn này in ra gì?", code: QUIZ.quiz1,
    scene: fnScene({ name: "f", params: ["x", "y"], color: "#5ac8fa", quiz: QUIZ.quiz1, src: () => QUIZ.quiz1 }),
    options: ["13", "16", "23"], answer: 1, wait: "Máy đang tính…", after: "x = 10, y = 3 nên 10 + 2 * 3 = 16." },
  { id: "quiz2", kind: "qcode", name: "Gặp trong đề 2", q: "Đoạn này ra sao?", code: QUIZ.quiz2,
    scene: fnScene({ name: "g", params: ["x", "y"], color: "#ff85b3", quiz: QUIZ.quiz2, src: () => QUIZ.quiz2 }),
    options: ["5", "None", "TypeError"], answer: 2, wait: "Xem máy chạy…", after: "g cần x và y mà chỉ có một đối số." },
];

const I = {
  funnel: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>', ball: '<circle cx="12" cy="12" r="6"/>', swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  two: '<path d="M8 5v14M16 5v14"/>', calc: '<path d="M6 12h12M12 6v12"/>', sum: '<path d="M17 5H7l6 7-6 7h10"/>',
  mix: '<path d="M4 7h4l8 10h4M4 17h4l8-10h4"/>', q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["param", "Tham số", I.funnel, "def phễu khai báo"], ["arg", "Đối số", I.ball, "giá trị truyền vào"], ["order", "Thứ tự", I.swap, "vị trí đổi chỗ noi tiep"],
  ["count", "Đủ số", I.two, "thiếu thừa typeerror"], ["expr", "Phép tính", I.calc, "biểu thức"], ["fsum", "f_sum", I.sum, "danh sách tổng dương"],
  ["merge", "Gộp xâu", I.mix, "xen kẽ chuỗi"], ["quiz1", "Đề 1", I.q, "gặp trong đề"], ["quiz2", "Đề 2", I.q, "gặp trong đề lỗi"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
