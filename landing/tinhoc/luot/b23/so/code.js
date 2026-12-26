/* Mã của các trang sổ bài 23: một nguồn cho chữ trên màn và cho trình chạy (py.js). */
export const ADDS = ["A.append(5)", "A.append(1)", "A.append(10)"];
const BASE = "A = [1, 2, 6, 10]";
export const SRC = {
  append: (v) => [BASE, { toggle: "o", text: () => ADDS[v.o], tip: () => "đổi" }, "print(A)"],
  fibo: () => ["n = {n}", "F = [0, 1]", "for i in range(2, n):", "    F.append(F[i-1] + F[i-2])", "print(F)"],
  insert: () => [BASE, "A.insert({k}, 5)", "print(A)"],
  remove: () => ["A = [1, 2, 6, 2]", "A.remove({x})", "print(A)"],
  in: () => [BASE, "x = {x}", "print(x in A)", "if x in A:", "    print(A.index(x))"],
  for: () => ["A = [1, 2, 3, 4, 5]", "for k in A:", "    print(k * {m}, end=\" \")"],
  xoa: (v) => ["A = [0, 1, -3, -10, 5]", "i = 0", "while i < len(A):", "    if A[i] < 0:", "        A.remove(A[i])",
    { toggle: "f", text: () => (v.f ? "    else:" : "    # luôn bước"), tip: () => (v.f ? "bỏ else" : "thêm else") },
    v.f ? "        i = i + 1" : "    i = i + 1", "print(A)"],
};
export const QUIZ = {
  quiz1: ["A = [1, 2, 3, 2]", "A.remove(2)", "print(A)"],
  quiz2: ["A = [1, 2, 6]", "A.insert(-1, 9)", "print(A)"],
};
