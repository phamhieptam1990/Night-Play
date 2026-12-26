/* Sáu việc của xưởng máy hàm (bài 26): mã Python hiện trong cảnh. Không dính three.js để robot kiểm chạy bằng node. */

/* hàm có sẵn: mỗi máy một danh sách dữ liệu để đổi */
export const BUILTINS = {
  abs: { args: ["-4", "7", "-2.5"], color: "#ff8a5c" },
  len: { args: ['"Python"', '"Tin học"', "[5, 2, 9]"], color: "#ffc233" },
  int: { args: ['"12"', "3.9", "-2.7"], color: "#5ac8fa" },
  round: { args: ["2.567", "2.567, 1", "7.5"], color: "#7ad66b" },
  ord: { args: ['"A"', '"a"', '"Z"'], color: "#b08cff" },
  chr: { args: ["65", "97", "90"], color: "#ff85b3" },
};
export const DEF_LINES = { h: "def f(x):", t: "    return x * 2", f: "return x * 2" };
export const NAMES = ["may_cua_em", "sieu_may", "robot_ti"];
export const BODIES = ["x * 2", "x * x", "x + 5", "x * 10 - 1"];

const F = ["def f(x):", "    return x * 2"];
const ARGS = { "5": "5", "3": "3", "8": "8", "": "trống", "5, 3": "5, 3" };

export const LEVELS = [
  {
    id: "builtin", title: "Máy có sẵn", sky: "morning", auto: true,
    params: { f: "abs", ...Object.fromEntries(Object.entries(BUILTINS).map(([k, b]) => [k, b.args[0]])) },
    ctl: Object.fromEntries(Object.entries(BUILTINS).map(([k, b]) => [k, { options: b.args }])),
    code: (p) => [`print(${p.f}({${p.f}}))`],
    intro: "Máy bán sẵn. Chạm một máy đi!",
  },
  {
    id: "def", title: "Lắp máy bằng def", sky: "sunny", auto: false, errors: true,
    params: { l: "" }, ctl: {}, run: ["▶", "Chạy đoạn mã"],
    code: (p) => (p.l ? [...p.l].map((k) => DEF_LINES[k]) : ["# vỏ máy trống: chạm dòng để dán"]),
    src: (p) => [...p.l].map((k) => DEF_LINES[k]).join("\n"),
    intro: "Lắp máy mới: dán tên, rồi lắp ruột.",
  },
  {
    id: "call", title: "Gọi hàm", sky: "morning", run: ["Gạt", "Gạt cần: chạy lời gọi"],
    params: { a: "5" }, ctl: { a: { options: ["5", "3", "8", "", "5, 3"], labels: ARGS } },
    code: () => [...F, "y = f({a})", "print(y)"],
    intro: "Thả số vào phễu, rồi gạt cần.",
    changed: (p) => (p.a === "" ? "Phễu trống. Gạt cần thử xem?" : p.a === "5, 3" ? "Hai viên, một phễu. Gạt thử?" : `Viên ${p.a} chờ sẵn. Gạt cần!`),
  },
  {
    id: "ret", title: "print khác return", sky: "cloudy",
    params: { m: "in_ra", c: "" }, ctl: { m: { options: ["in_ra", "tra_ve"] }, c: { options: ["", " + 1"], labels: { "": "…", " + 1": "+ 1" } } },
    code: () => ["def in_ra(x):", "    print(x * 2)", "def tra_ve(x):", "    return x * 2", "u = {m}(5)", "print(u{c})"],
    intro: "Hai máy giống nhau. Hứng thử ống ra!",
    changed: (p) => (p.c ? `Đem u cộng 1 với máy ${p.m}. Chạy!` : `Chọn máy ${p.m}. Chạy!`),
  },
  {
    id: "prime", title: "Đóng máy một lần, dùng mãi", sky: "evening",
    params: { m: 21 }, ctl: { m: { options: [21, 11, 31] } },
    code: () => ["def prime(n):", "    C = 0", "    for k in range(1, n):", "        if n % k == 0:", "            C = C + 1",
      "    return C == 1", "for n in range(1, {m}):", "    if prime(n):", '        print(n, end=" ")'],
    intro: "Một máy prime, lọc cả dãy số.",
  },
  {
    id: "own", title: "Máy của em", sky: "sunny", run: ["▶", "Cho máy chạy"],
    params: { t: NAMES[0], b: BODIES[0], n: 4 }, ctl: { t: { options: NAMES }, b: { options: BODIES }, n: { options: [4, 3, 7, 10] } },
    code: () => ["def {t}(x):", "    return {b}", "print({t}({n}))"],
    intro: "Đặt tên, chọn ruột máy, rồi chạy.",
    changed: (p) => `Máy ${p.t} chờ số ${p.n}.`,
  },
];
