/* Mã của các trang: một nguồn duy nhất cho chữ trên màn và cho trình chạy (py.js), nên dòng tô sáng luôn khớp. */
const loop = (head, ...body) => [head, ...body.map((l) => (typeof l === "string" ? "    " + l : l))];

export const SRC = {
  for: () => loop("for i in range({n}):", "toi(i)", "tuoi()"),
  range: () => loop("for i in range({n}):", "toi(i)"),
  water: (x) => () => loop("for i in range(5):", "toi(i)", `tuoi(${x})`),
  range2: () => loop("for i in range({a}, {b}):", "toi(i)"),
  indent: () => [...loop("for i in range(4):", "toi(i)", "tuoi()"),
    { toggle: "in", text: (v) => (v.in ? "    hat()" : "hat()"), tip: (v) => (v.in ? "⇤ lùi ra" : "⇥ thụt vào") }],
  ifs: () => ["dem = 0", "for i in range({n}):", "    if i % {k} == 0:", "        toi(i); tuoi()", "        dem += 1", "print(dem)"],
  divs: () => ["n = {n}", "for k in range(1, n + 1):", "    if n % k == 0:", '        print(k, end=" ")'],
};
/* dòng hiển thị + giá trị đang chọn -> mã chạy được */
export const source = (lines, v = {}) =>
  lines.map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => v[k]) : l.text(v))).join("\n");
