/* Mã của các trang sổ bài 22: một nguồn cho chữ trên màn và cho trình chạy (py.js). */
const pick = (k, list) => ({ toggle: k.name, text: () => list[k.v], tip: () => "đổi" });
const BASE = "A = [3, 2, 1, 5]";
export const MAKE = [BASE, "A = [1, 2] + [3, 4]", "A = [0] * 3", "A = []"];
export const OPS = ["A[1] = 7", "A.append(6)", "del A[0]"];
export const SRC = {
  ds: (v) => [pick({ name: "k", v: v.k }, MAKE), "print(A)", "print(len(A))"],
  chiso: () => [BASE, "print(A[{i}])"],
  am: () => [BASE, "print(A[{i}])"],
  loi: () => [BASE, "print(A[{i}])"],
  sua: (v) => [BASE, pick({ name: "o", v: v.o }, OPS), "print(A)"],
  duyet: () => ["A = [-2, 3, 0, 4]", "S = 0", "for i in range(len(A)):", "    if A[i] {c} 0:", "        S = S + A[i]", "print(S)"],
  max: () => ["A = [3, 9, 1, 12, 5]", "m = A[0]", "k = 0", "for i in range(1, len(A)):", "    if A[i] {c} m:", "        m = A[i]", "        k = i", "print(m, k)"],
};
export const QUIZ = {
  quiz1: ["A = [1, 2, 3]", "print(A[len(A)])"],
  quiz2: ["A = [3, 2, 1, 5]", "del A[1]", "print(A[1])"],
};
