/* Mã của các trang sổ bài 18 (một nguồn cho chữ trên màn và cho py.js). Không dính three.js để robot kiểm chạy bằng node. */
export const SRC = {
  input: () => ['t = input("Tên: ")', 'print("Chào", t)'],
  text: () => ["a = input()", "b = input()", "print(a + b)"],
  cast: () => ["a = int(input())", "b = float(input())", "print(a, b, str(a))"],
  error: () => ["n = int({x})", "print(n)"],
  cut: () => ["print(int({x}))"],
  types: () => ["print(type({v}))"],
  print: (v) => [{ toggle: "three", text: () => (v.three ? 'print("Tổng", 9, "!")' : 'print("Tổng", 9)'), tip: () => (v.three ? "bớt" : "thêm") }],
};
export const INPUTS = { input: (v) => [v.ten], text: (v) => [v.a, v.a], cast: (v) => [v.a, v.a] };
export const VALUES = { input: { ten: ["An", "Linh", "Nam"] }, text: { a: ["2", "5", "10"] }, cast: { a: ["5", "7", "12"] },
  error: { x: ['"12"', '"10.35"', '"12+45"'] }, cut: { x: ["12.6", "7.9", "3.2"] }, types: { v: ["10", "1.8", '"One"', "3 > 2"] }, print: { three: [0, 1] } };
export const QUIZ = {
  quiz1: ['a = "2"', 'b = "3"', "print(a + b)"],
  quiz2: ["print(int(12.6), float(8))"],
  quiz3: ['print(int("10.35"))'],
};
