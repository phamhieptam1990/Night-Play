/* Sáu việc ở sân + phòng kính (bài 28). Không dính three.js để robot kiểm chạy bằng node. */
const F1 = ["t = 10", "def f(n):", "    b = n * 2", "    return b", "print(f({n}))"];
const F2 = ["t = 10", "def f(n):", "    t = n + 1", "    return t", "print(f({n}), t)"];
const F3 = ["t = 10", "def g():", "    return t + {k}", "print(g(), t)"];
const F4 = ["def h(a):", "    b = a * 2", "    return b", "y = h(3)", "print({v})"];
export const GUESS = [
  { lines: ["t = 10", "def f(n):", "    global t", "    t = t + n", "    return t", "print(f(5), t)"], hit: "out" },
  { lines: ["t = 10", "def f(n):", "    t = n + 1", "    return t", "print(f(5), t)"], hit: "in" },
  { lines: ["t = 10", "def f(t):", "    t = t * 2", "    return t", "print(f(t), t)"], hit: "in" },
];
export const G5 = (g) => ["t = 10", "def f(n):", g ? "    global t" : "    # chưa có thẻ", "    t = 2 * n + 1", "    return t", "print(f(1), t)"];
const code = (lines) => () => lines;

export const LEVELS = [
  {
    id: "local", title: "Phòng kính hiện ra", sky: "morning", run: ["▶", "Gọi hàm f"],
    params: { n: 3 }, ctl: { n: { options: [3, 4, 7] } }, code: code(F1),
    intro: "Hộp t ngoài sân. Gọi f xem!",
    changed: (p) => `n sẽ là ${p.n}. Gọi f nhé!`,
  },
  {
    id: "shadow", title: "Hai hộp tên t", sky: "sunny", run: ["▶", "Chạy mã"],
    params: { n: 5 }, ctl: { n: { options: [5, 2, 8] } }, code: code(F2),
    intro: "Hai biến tên t. Ai thật?",
    changed: (p) => `Đổi n thành ${p.n}. Chạy!`,
  },
  {
    id: "read", title: "Nhìn qua kính", sky: "morning", run: ["▶", "Gọi hàm g"],
    params: { k: 1 }, ctl: { k: { options: [1, 5, 90] } }, code: code(F3),
    intro: "g không có hộp t. Gọi thử xem!",
    changed: (p) => `g sẽ tính t + ${p.k}. Gọi g!`,
  },
  {
    id: "name", title: "Thò tay tìm biến", sky: "cloudy", run: ["▶", "Chạy mã"],
    params: { v: "b" }, ctl: { v: { options: ["b", "a", "y"] } }, code: code(F4),
    intro: "Hàm xong rồi, b còn không?",
    changed: (p) => (p.v === "y" ? "y nhận giá trị hàm trả về. Chạy!" : `Ở ngoài mà in ${p.v}. Chạy!`),
  },
  {
    id: "global", title: "Thẻ global", sky: "evening", run: ["▶", "Chạy mã"],
    params: { g: 0 }, ctl: {}, code: (p) => G5(p.g).map((l, i) => (i === 2 ? { btn: "g", text: l, tip: p.g ? "rút thẻ" : "cắm thẻ" } : l)),
    src: (p) => G5(p.g).join("\n"),
    intro: "Muốn f sửa hộp t ngoài sân?",
    changed: (p) => (p.g ? "Đã cắm thẻ global t. Chạy!" : "Đã rút thẻ. Chạy thử!"),
  },
  {
    id: "guess", title: "Cắm cờ đoán", sky: "sunny", run: ["▶", "Chạy xem hộp nào đổi"],
    params: { r: 0, c: "" }, ctl: { r: { options: [0, 1, 2] }, c: { options: ["", "out", "in"] } },
    code: (p) => GUESS[p.r].lines,
    intro: "Hộp t nào sẽ đổi? Cắm cờ!",
    changed: (p) => (p.c ? `Cờ ở hộp t ${p.c === "out" ? "ngoài" : "trong"}. Chạy xem!` : "Hộp t nào sẽ đổi? Cắm cờ!"),
  },
];
