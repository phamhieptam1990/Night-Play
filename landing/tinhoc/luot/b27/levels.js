/* Sáu việc của máy nhiều phễu (bài 27). Không dính three.js để robot kiểm chạy bằng node. */
export const NAMES = ["An", "Bình", "Chi", "Dũng", "Linh", "Mai", "Nam", "Khánh"];
export const CALLS = ["10, 5, 3", "10, 5", "10", "10, 5, 3, 8"];
export const BALLS = ["10", "5", "3", "8"];

const SUM = ["def tong(a, b, c):", "    return a + b + c"];

export const LEVELS = [
  {
    id: "name", title: "Tham số và đối số", sky: "morning", errors: true,
    params: { q: "" }, ctl: {},
    code: (p) => [...SUM, p.q ? `print(tong(${p.q}))` : "# chạm 3 viên bên dưới"],
    src: (p) => [...SUM, `print(tong(${p.q}))`].join("\n"),
    intro: "Ba phễu a, b, c. Thả ba viên vào!",
    changed: (p) => (!p.q ? "Phễu trống. Thả viên đầu tiên." : `Đã thả ${p.q.split(", ").length}/3 viên.`),
  },
  {
    id: "order", title: "Đúng thứ tự", sky: "sunny",
    params: { o: "12, 4" }, ctl: { o: { options: ["12, 4", "4, 12"] } },
    code: () => ["def chia(a, b):", "    return a / b", "print(chia({o}))"],
    intro: "chia(12, 4) ra mấy? Chạy rồi đổi chỗ.",
    changed: (p) => `Giờ gọi chia(${p.o}). Chạy!`,
  },
  {
    id: "count", title: "Đủ số lượng", sky: "cloudy", auto: true, errors: true,
    params: { q: CALLS[0] }, ctl: { q: { options: CALLS } },
    code: () => [...SUM, "print(tong({q}))"],
    intro: "Thử thả thiếu hoặc thừa một viên.",
  },
  {
    id: "expr", title: "Đối số là phép tính", sky: "morning", run: ["Gạt", "Gạt cần: chạy lời gọi"],
    params: { x: 4, e: "x + 1" }, ctl: { x: { options: [4, 7, 10] }, e: { options: ["x + 1", "x * 3", "7"] } },
    code: () => ["x = {x}", "def gap(n):", "    return n * 2", "print(gap({e}))"],
    intro: "Thả cả phép tính vào phễu. Gạt!",
    changed: (p) => `x = ${p.x}, đối số là ${p.e}. Gạt!`,
  },
  {
    id: "sum", title: "Công tắc b", sky: "evening",
    params: { b: 0 }, ctl: { b: { options: [0, 1] } },
    code: () => ["def f_sum(A, b):", "    s = 0", "    for x in A:", "        if b == 0 or x > 0:", "            s = s + x", "    return s",
      "A = [1, -2, 3, -4]", "print(f_sum(A, {b}))"],
    intro: "b = 0 hay 1? Chạy rồi gạt thử.",
    changed: (p) => (p.b ? "b = 1: chỉ cộng số dương. Chạy!" : "b = 0: cộng tất cả. Chạy!"),
  },
  {
    id: "merge", title: "Món của em", sky: "sunny",
    params: { u: "An", v: "Khánh" }, ctl: { u: { options: NAMES }, v: { options: NAMES } },
    code: () => ["def tron(s1, s2):", '    S = ""', "    m = min(len(s1), len(s2))", "    for i in range(m):", "        S = S + s1[i] + s2[i]",
      "    return S + s1[m:] + s2[m:]", 'print(tron("{u}", "{v}"))'],
    intro: "Trộn tên em với tên bạn!",
    changed: (p) => `Trộn ${p.u} với ${p.v}. Chạy!`,
  },
];
