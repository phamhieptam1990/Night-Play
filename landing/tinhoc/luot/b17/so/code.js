/* Mã của các trang sổ: một nguồn cho chữ trên màn và cho trình chạy (py.js), nên dòng tô sáng luôn khớp. */
export const SRC = {
  var: () => ["x = {v}", "print(x)"],
  assign: () => ["x = {x}", "y = x**2 - 1", "x = x/2 + y", "print(x, y)"],
  swap: (v) => ["x, y = 10, 7",
    ...(v.way ? [{ toggle: "way", text: () => "x, y = y, x", tip: () => "gán lần lượt" }]
      : [{ toggle: "way", text: () => "x = y", tip: () => "đổi 1 dòng" }, "y = x"]),
    "print(x, y)"],
  name: () => ["{n} = 5"],
  divmod: () => ["s = {s}", "phut = s // 60", "giay = s % 60", "print(phut, giay)"],
  pow: (v) => [{ toggle: "par", text: () => (v.par ? "a = (4**2)**3" : "a = 4**2**3"), tip: () => (v.par ? "bỏ ngoặc" : "+ ngoặc") }, "print(a)"],
  str: () => ["a = {a} * 3", 'b = "Hà Nội" + " Việt Nam"', "print(a)", "print(b)"],
};
export const QUIZ = {
  /* xuống dòng trong ngoặc vẫn là Python đúng; một dòng thì tràn máy 320 */
  quiz1: ["print((13 + 45**2)", "      (30//12 - 5/2))"],
  quiz2: ["x, y = 10, 7", "x, y = y, x", "print(x, y)"],
  quiz3: ["x = 10", "y = x**2 - 1", "print(y)"],
};
export const source = (lines, v = {}) =>
  lines.map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => v[k]) : l.text(v))).join("\n");
