/* Mã của các trang sổ bài 16. Trang ba mức và thông dịch có dòng không phải Python (mã minh hoạ, hợp ngữ) nên không chạy bằng py.js. */
export const SRC = {
  levels: (v) => [{ toggle: "m", text: () => ["01010101 00000010", "ADD 2, 3", "print(2 + 3)"][v.m], tip: () => ["máy", "hợp ngữ", "bậc cao"][v.m] }],
  trans: (v) => [{ toggle: "d", text: () => (v.d ? "# biên dịch" : "# thông dịch"), tip: () => "đổi cách" }, 'print("Dòng 1")', 'print("Dòng 2")'],
  python: () => ['print("{t}")'],
  print: () => ["print({e})"],
  kinds: () => ["print({n}, {n}/2)"],
  syntax: (v) => [{ toggle: "ok", text: () => (v.ok ? "print('Tôi là \"Hoa\"')" : 'print("Tôi là "Hoa"")'), tip: () => (v.ok ? "sai lại" : "sửa") }],
  comment: (v) => [{ toggle: "c", text: () => (v.c ? '# print("Xin chào")' : 'print("Xin chào")'), tip: () => (v.c ? "bỏ #" : "thêm #") }, 'print("Bíp")'],
};
export const VALUES = { levels: { m: [0, 1, 2] }, trans: { d: [0, 1] }, python: { t: ["Xin chào", "Python", "1991"] },
  print: { e: ["5 + 2*7", "3 + 4", "2*3 + 1"] }, kinds: { n: ["5", "4", "2.5"] }, syntax: { ok: [0, 1] }, comment: { c: [0, 1] } };
export const PYTHON = ["trans", "python", "print", "kinds", "syntax", "comment"];
export const QUIZ = { quiz1: ["print(5 + 2*7)"], quiz2: ["print(4/2)"], quiz3: ["print(3 +* 5)"] };
