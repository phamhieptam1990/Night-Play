/* Mã của các trang sổ: một nguồn cho chữ trên màn và cho trình chạy (py.js), nên dòng tô sáng luôn khớp. */
export const SRC = {
  bool: () => ["a = {a}", "print(a {op} 5)", "print(a % 2 == 0)"],
  if: () => ["dat = {dat}", "if dat < 50:", "    tuoi()"],
  else: () => ["n = {n}", "if n % 2 == 0:", '    print("Số chẵn.")', "else:", '    print("Số lẻ.")'],
  elif: () => ["dat = {dat}", "if dat < 30:", '    print("tưới nhiều")', "elif dat < 50:", '    print("tưới ít")', "else:", '    print("nghỉ")'],
  indent: () => ["for dat in [20, 70]:", "    if dat < 50:", "        tuoi()",
    { toggle: "in", text: (v) => (v.in ? "        cam_co()" : "    cam_co()"), tip: (v) => (v.in ? "⇤ lùi ra" : "⇥ thụt vào") }],
  money: () => ["k = {k}", "if k <= 50:", "    t = k*1.678", "elif k <= 100:", "    t = 83.9 + (k-50)*1.734",
    "else:", "    t = 170.6 + (k-100)*2.014", "print(round(t))"],
  year: () => ["n = {n}", "a = n % 400 == 0", "b = n % 4 == 0 and n % 100 != 0", "if a or b:", '    print("nhuận")',
    "else:", '    print("không nhuận")'],
};
export const QUIZ = {
  quiz1: ["print(5 > 3 and 2 > 4)", "print(not (2 > 4))"],
  quiz2: ["k = 80", "if k <= 50:", '    print("bậc 1")', "elif k <= 100:", '    print("bậc 2")', "else:", '    print("bậc 3")'],
  quiz3: ["x = 17", "if x % 2 == 0:", '    print("Số chẵn.")', "else:", '    print("Số lẻ.")'],
};
export const source = (lines, v = {}) =>
  lines.map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => v[k]) : l.text(v))).join("\n");
