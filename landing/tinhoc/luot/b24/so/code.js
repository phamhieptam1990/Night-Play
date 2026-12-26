/* Mã của các trang sổ bài 24: một nguồn cho chữ trên màn và cho trình chạy (py.js). */
const pick = (name, list, v) => ({ toggle: name, text: () => list[v], tip: () => "đổi" });
export const TEXTS = ['s = "Python"', 's = "Tây Nguyên"', 's = "81723"'];
export const SRC = {
  xau: (v) => [pick("k", TEXTS, v.k), "print(s)", "print(len(s))"],
  chiso: () => ['s = "Python"', "print(s[{i}])"],
  sua: (v) => ['s = "Python"', pick("o", ['s[0] = "J"', 's = "J" + s[1:]'], v.o), "print(s)"],
  cat: () => ['s = "Python"', "print(s[{a}:{b}])"],
  duyet: (v) => ['s = "81723"', 'skq = ""', "for ch in s:", "    if int(ch) % 2 {c} 0:", "        skq = skq + ch", "print(skq)"],
  con: () => ['S = "0101"', "print({q} in S)"],
};
export const QUIZ = {
  quiz1: ['s = "abc"', 's[0] = "A"', "print(s)"],
  quiz2: ['s = "Python"', "print(s[1:4])"],
};
