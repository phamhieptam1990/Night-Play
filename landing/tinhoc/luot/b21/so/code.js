/* Mã của các trang sổ: một nguồn cho chữ trên màn và cho trình chạy (py.js), nên dòng tô sáng luôn khớp. */
export const SRC = {
  while: () => ["S = 0", "k = 1", "while k < {L}:", "    S = S + k", "    k = k + 7", "print(S)"],
  check: () => ["nuoc = {n}", "while nuoc < 10:", "    nuoc = nuoc + 3", "print(nuoc)"],
  forever: (v) => ["k = 1", "while k < 4:", "    print(k)",
    { toggle: "off", text: () => (v.off ? "    # k = k + 1" : "    k = k + 1"), tip: () => (v.off ? "gắn lại" : "gỡ ra") }],
  brk: (v) => ["k = 0", "while k < 9:", "    k = k + 1", "    if k == {m}:",
    { toggle: "no", text: () => (v.no ? "        pass" : "        break"), tip: () => (v.no ? "gắn break" : "bỏ break") }, "print(k)"],
  forwhile: (v) => (v.f
    ? ["n = {n}", { toggle: "f", text: () => "for k in range(n):", tip: () => "đổi while" }, "    print(k)"]
    : ["n = {n}", "k = 0", { toggle: "f", text: () => "while k < n:", tip: () => "đổi for" }, "    print(k)", "    k = k + 1"]),
  three: () => ["x = {x}", "if x > 3:", "    x = x + 1", "while x < 9:", "    x = x + 2", "print(x)"],
  chr: () => ["k = {k}", "while k < {k} + 5:", '    print(chr(k), end=" ")', "    k = k + 1"],
};
export const QUIZ = {
  quiz1: ["k = 1", "while k < 5:", "    k = k + 2", "print(k)"],
  quiz2: ["k = 1", "S = 0", "while k < 5:", "    S = S + k"],
  quiz3: ["k = 0", "while k < 9:", "    k = k + 1", "    if k == 3:", "        break", "print(k)"],
};
export const source = (lines, v = {}) =>
  lines.map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => v[k]) : l.text(v))).join("\n");
