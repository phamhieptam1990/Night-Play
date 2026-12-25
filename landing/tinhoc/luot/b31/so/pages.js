/* Trang sổ bài 31: chữ, đoạn mã (một nguồn cho chữ trên màn và cho py.js) và cảnh máy. */
import { fnScene } from "../../core/fn-so.js";

const why = (text, yaw = 0.35) => ({ text, view: { yaw, pitch: 0.3 } });
const last = (res) => (res.error ? `<b>${res.error.split(":")[0]}</b>` : `in ra <b>${res.output.trim().split("\n").pop()}</b>`);

export const SRC = {
  factor: () => ["m, k, NT = {n}, 2, []", "while m > 1:", "    if m % k == 0:", "        NT.append(k)", "        m = m // k",
    "    else: k = k + 1", "print(NT)"],
  cases: () => ["a, b, c = {a}, {b}, {c}", "d = b * b - 4 * a * c", 'if a == 0: k = "bậc nhất"', 'elif d > 0: k = "2 nghiệm"',
    'elif d == 0: k = "kép"', 'else: k = "vô nghiệm"', "print(k)"],
  retry: () => ['a = float(input("a = "))', "while a <= 0:", '    a = float(input("Lại: "))', 'print("a =", a)', "# khách gõ {x}, rồi gõ 5"],
  euclid: () => ["a, b = {a}, {b}", "while b != 0:", "    a, b = b, a % b", "print(a)"],
};
export const QUIZ = {
  quiz1: ["m, k, NT = 7, 2, []", "while m > 1:", "    if m % k == 0:", "        NT.append(k)", "        m = m // k", "    else:",
    "        k = k + 1", "print(len(NT))"],
  quiz2: ["a, b, c = 1, 0, -4", "d = b * b - 4 * a * c", "if d > 0:", "    r = d ** 0.5", "    print((-b+r)/2, (-b-r)/2)"],
};
const scene = (o) => fnScene(o);

export const PAGES = [
  { id: "factor", kind: "code", name: "Thừa số", line: "Chia hết thì ghi k, không thì tăng k.", sub: "Chạm số để đổi.",
    vars: { n: { values: [100, 12, 7], init: 100, label: "n" } }, src: SRC.factor,
    scene: scene({ name: "tach", params: ["n"], src: SRC.factor, feed: (v) => [v.n], done: last }),
    why: why("Vòng while dừng khi m = 1. NT chỉ có một phần tử là n thì n là số nguyên tố.") },
  { id: "cases", kind: "code", name: "Đủ trường hợp", line: "Xét a = 0 trước, rồi tới delta.", sub: "Chạm số để đổi.",
    vars: { a: { values: [1, 0], init: 1, label: "a" }, b: { values: [-2, 0, 2], init: -2, label: "b" }, c: { values: [-3, 1, 3], init: -3, label: "c" } },
    src: SRC.cases,
    scene: scene({ name: "giai", params: ["a", "b", "c"], color: "#b08cff", src: SRC.cases, feed: (v) => [v.a, v.b, v.c], done: last }),
    why: why("a = 0: b khác 0 có một nghiệm; b = c = 0 vô số nghiệm; còn lại vô nghiệm. a khác 0: xem delta.", -0.35) },
  { id: "retry", kind: "code", name: "Nhập lại", line: "while hỏi tới khi a > 0.", sub: "Chạm số để đổi.",
    vars: { x: { values: [-2, 0, 7], init: -2, label: "số khách gõ" } }, src: SRC.retry,
    scene: scene({ name: "cong", params: ["a"], color: "#ff85b3", src: SRC.retry, inputs: (v) => [String(v.x), "5"], feed: (v) => [v.x],
      done: (res) => `ra <b>${res.output.trim().split("a = ").pop().replace(/^/, "a = ")}</b>` }),
    why: why("Điều kiện của while là điều kiện SAI: còn a <= 0 thì còn hỏi lại.") },
  { id: "euclid", kind: "code", name: "Euclid", line: "Thay (a, b) bằng (b, a % b).", sub: "Chạm số để đổi.",
    vars: { a: { values: [48, 30, 36], init: 48, label: "a" }, b: { values: [18, 12, 27], init: 18, label: "b" } }, src: SRC.euclid,
    scene: scene({ name: "ucln", params: ["a", "b"], color: "#5ac8fa", src: SRC.euclid, feed: (v) => [v.a, v.b], done: last }),
    why: why("Khi b = 0 thì a là ước chung lớn nhất. Như cắt ô vuông lớn nhất khỏi sàn cho tới hết.", -0.35) },
  { id: "quiz1", kind: "qcode", name: "Gặp trong đề 1", q: "n = 7. In ra mấy?", code: QUIZ.quiz1,
    scene: scene({ name: "tach", params: ["n"], color: "#b08cff", quiz: QUIZ.quiz1, src: () => QUIZ.quiz1 }),
    options: ["1", "2", "7"], answer: 0, wait: "Máy đang chia…", after: "NT = [7]: 7 chỉ có một thừa số nên là số nguyên tố." },
  { id: "quiz2", kind: "qcode", name: "Gặp trong đề 2", q: "x² - 4 = 0: in ra gì?", code: QUIZ.quiz2,
    scene: scene({ name: "giai", params: [""], color: "#5ac8fa", quiz: QUIZ.quiz2, src: () => QUIZ.quiz2 }),
    options: ["2.0", "2.0 -2.0", "Không in"], answer: 1, wait: "Máy đang tính delta…", after: "delta = 16 > 0 nên có hai nghiệm." },
];

export const ENTRIES = [
  { label: "Thừa số", id: "factor", key: "thua so nguyen to chia", icon: "<path d='M5 5l14 14M19 5L5 19'/>" },
  { label: "Trường hợp", id: "cases", key: "bac hai delta nghiem", icon: "<path d='M4 6c2 16 14 16 16 0M3 14h18'/>" },
  { label: "Nhập lại", id: "retry", key: "while nhap input", icon: "<path d='M20 8a8 8 0 10.5 7M20 3v5h-5'/>" },
  { label: "Euclid", id: "euclid", key: "uoc chung lon nhat ucln du", icon: "<path d='M3 5h18v14H3zM15 5v14M15 12h6'/>" },
  { label: "Đề 1", id: "quiz1", key: "de thi 7", icon: "<path d='M9 9a3 3 0 115 2c-2 1-2 2-2 3M12 18h.01'/>" },
  { label: "Đề 2", id: "quiz2", key: "de thi nghiem", icon: "<path d='M9 9a3 3 0 115 2c-2 1-2 2-2 3M12 18h.01'/>" },
];
