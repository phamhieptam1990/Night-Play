/* Sáu việc của bài 29 (bàn thử lỗi): mã Python hiện trong cảnh. Không dính three.js để robot kiểm chạy bằng node. */
export const TRUCKS = {
  a: ['print("Đi nào")', 'print("Tới nơi"'],
  b: ['print("Đi nào")', "print(10 / 0)", 'print("Tới nơi")'],
  c: ["s = 0", "for i in range(3):", "    s = s + i", "print(s)   # cần 6"],
};
export const PAREN = (k) => ['print("Mở máy")', `print("abc"${k}`];
export const INPUTS = ["7 2", "7 0", "7", "a 2"];
export const INPUT_CODE = ['sline = input("Nhập m n: ").split()', "m = int(sline[0])", "n = int(sline[1])", "print(m + n, m - n, m / n)"];
/* sáu con bọ, mỗi con một đoạn gây ra nó */
export const BUGS = {
  zero: { name: "ZeroDivisionError", code: ['print("Chạy")', "print(10 / 0)"] },
  index: { name: "IndexError", code: ["A = [1, 2]", "print(A[2])"] },
  name: { name: "NameError", code: ["x = 5", "print(y)"] },
  type: { name: "TypeError", code: ['s = "10"', "print(s * 3.5)"] },
  value: { name: "ValueError", code: ['s = "abc"', "print(int(s))"] },
  indent: { name: "IndentationError", code: ['print("Chạy")', "if 5 > 1:", 'print("Lớn")'] },
};
export const RANGES = ["3", "4", "1, 3", "1, 4"];
export const candyCode = (r) => ["s = 0", `for i in range(${r}):`, "    s = s + i", "print(s)"];
/* máy tốt và sáu cách gài một con bọ: { dòng bị đổi (từ 0), chữ mới } */
const GOOD = ["ds = [1, 2, 3]", "s = 0", "for x in ds:", "    s = s + x", 'print("Tổng:", s)'];
export const PLANTS = [
  null,
  { chip: "bỏ dấu :", line: 2, text: "for x in ds" },
  { chip: "gõ S hoa", line: 3, text: "    s = S + x" },
  { chip: "0 / 0", line: 1, text: "s = 0 / 0" },
  { chip: "ds[x]", line: 3, text: "    s = s + ds[x]" },
  { chip: "ds[1:]", line: 2, text: "for x in ds[1:]:" },
  { chip: "chữ + số", line: 4, text: 'print("Tổng: " + s)' },
];
export const plantCode = (g) => GOOD.map((l, i) => (PLANTS[g]?.line === i ? PLANTS[g].text : l));

export const LEVELS = [
  {
    id: "trucks", title: "Ba cỗ xe hỏng", sky: "morning", auto: true, run: ["▶", "Cho xe chạy"],
    params: { m: "a" }, ctl: {}, code: (p) => TRUCKS[p.m],
    intro: "Máy không kêu, vẫn sai? Chạm từng xe!",
  },
  {
    id: "paren", title: "Dấu ngoặc bị rơi", sky: "sunny", run: ["▶", "Nổ máy"],
    params: { k: "" }, ctl: { k: { options: ["", ")"], labels: { "": "?", ")": ")" } } },
    code: () => ['print("Mở máy")', 'print("abc"{k}'],
    src: (p) => PAREN(p.k).join("\n"),
    intro: "Rơi mất một dấu ngoặc. Nổ máy thử!",
    changed: (p) => (p.k ? "Dán rồi. Nổ máy!" : "Gỡ ra rồi. Máy thiếu ngoặc."),
  },
  {
    id: "input", title: "Vặn dữ liệu nhập", sky: "cloudy", auto: true,
    params: { v: "7 2" }, ctl: {}, code: () => INPUT_CODE,
    intro: "Cùng một máy. Đổi dữ liệu nhập xem!",
  },
  {
    id: "jars", title: "Bắt sáu loại bọ", sky: "evening", auto: true,
    params: { q: "zero" }, ctl: {}, code: (p) => BUGS[p.q].code,
    intro: "Chạm một lọ để gây đúng lỗi đó.",
  },
  {
    id: "candy", title: "Đếm kẹo cùng máy", sky: "sunny",
    params: { r: "3" }, ctl: { r: { options: RANGES } }, code: () => candyCode("{r}"),
    intro: "Tay đếm 1 + 2 + 3 = 6. Máy đếm mấy?",
    changed: (p) => `range(${p.r}). Chạy xem!`,
  },
  {
    id: "plant", title: "Gài bọ cho bạn tìm", sky: "morning",
    params: { g: 0 }, ctl: {}, code: (p) => plantCode(p.g),
    intro: "Máy đang tốt. Chọn một con bọ để gài.",
    changed: (p) => (p.g ? "Gài xong. Chạy xem bọ làm gì!" : "Đã gỡ bọ. Máy tốt lại."),
  },
];
