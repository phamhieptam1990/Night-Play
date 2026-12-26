/* Mã của các trang sổ bài 25: một nguồn cho chữ trên màn và cho trình chạy (py.js). */
const pick = (name, list, v) => ({ toggle: name, text: () => list[v], tip: () => "đổi" });
export const CUTS = ['ds = s.split()', 'ds = s.split(",")'];
export const SUMS = ["    T = T + float(x)", "    T = T + int(x)"];
export const SRC = {
  find: () => ['s = "ab bc 123"', "print(s.find({q}))"],
  split: (v) => ['s = "gà,vịt chó"', pick("o", CUTS, v.o), "print(ds)"],
  join: () => ['ds = ["Lê", "Văn", "An"]', "s = {j}.join(ds)", "print(s)"],
  hoten: () => ["ten = {ten}", "w = ten.split()", "print(w[-1])", 'print(" ".join(w[:-1]))'],
  tungtu: (v) => ['s = "1 2 3"', "T = 0", "for x in s.split():", pick("o", SUMS, v.o), "print(T)"],
};
export const QUIZ = {
  quiz1: ['s = "a b  c"', "print(len(s.split()))"],
  quiz2: ['s = "Hà Nam"', 'print(s.find("Nam"))'],
};
