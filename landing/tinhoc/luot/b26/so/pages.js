/* Trang sổ bài 26: chữ, đoạn mã (một nguồn cho chữ trên màn và cho py.js) và cảnh máy. */
import { fnScene } from "../../core/fn-so.js";

const why = (text, yaw = 0.35) => ({ text, view: { yaw, pitch: 0.3 } });
const out = (res) => (res.error ? `<b>${res.error.split(":")[0]}</b>` : res.output.trim() ? `in ra <b>${res.output.trim().replace(/\n/g, " · ")}</b>` : "không in gì");

const ARGS = ["3", "", "3, 4"];
export const SRC = {
  builtin: () => ["print(abs({x}))", "print(len(\"Python\"))", "print(int(\"12\"))", "print(round(2.567, 1))", "print(ord(\"A\"), chr(65))"],
  def: (v) => ["def f(x):", "    return x * 2",
    { toggle: "g", text: () => (v.g ? "print(f(5))" : "# chưa gọi f"), tip: () => (v.g ? "bỏ gọi" : "gọi thử") }],
  call: () => ["def f(x):", "    return x * 2", "y = f({a})", "print(y)"],
  ret: () => ["def hi():", "    print(\"Chào\")", "x = hi()", "print(x)"],
  args: (v) => ["def inc(n):", "    return n + 1",
    { toggle: "a", text: () => `print(inc(${ARGS[v.a]}))`, tip: () => "đổi" }],
  pr: (v) => ["def in_ra(x):", "    print(x * 2)", "def tra_ve(x):", "    return x * 2",
    { toggle: "m", text: () => `u = ${["in_ra", "tra_ve"][v.m]}(5)`, tip: () => "đổi" }, "print(u)"],
  prime: () => ["def prime(n):", "    C = 0", "    for k in range(1, n):", "        if n % k == 0:", "            C = C + 1",
    "    return C == 1", "print(prime({n}))"],
};
export const QUIZ = {
  quiz1: ["def prime(n):", "    C = 0", "    for k in range(1, n):", "        if n % k == 0:", "            C = C + 1", "    return C == 1", "print(prime(4))"],
  quiz2: ["def hi():", "    print(\"Chào\")", "x = hi()", "print(x)"],
};
const scene = (o) => fnScene(o);

export const PAGES = [
  { id: "builtin", kind: "code", name: "Hàm có sẵn", line: "Gọi tên, đưa dữ liệu vào ngoặc.", sub: "Chạm số để đổi.",
    vars: { x: { values: [-4, 7, -2], init: -4, label: "số đưa vào abs" } }, src: SRC.builtin,
    scene: scene({ name: "abs", params: ["x"], color: "#ff8a5c", src: SRC.builtin, feed: (v) => [v.x], done: out }),
    why: why("abs, len, int, round, ord, chr có sẵn trong Python. Có hàm không cần dữ liệu, như input().") },
  { id: "def", kind: "code", name: "def", line: "def đặt tên cho một nhóm lệnh.", sub: "Chạm dòng cuối.",
    vars: { g: { values: [0, 1], init: 0, label: "gọi hàm" } }, src: SRC.def,
    scene: scene({ name: "f", params: ["x"], src: SRC.def, feed: (v) => (v.g ? [5] : []), done: out }),
    why: why("Dòng def có tên, tham số và dấu hai chấm. Phần thụt lề là thân hàm, chỉ chạy khi được gọi.", -0.35) },
  { id: "call", kind: "code", name: "Gọi hàm", line: "Gõ tên hàm kèm giá trị để chạy.", sub: "Chạm số để đổi.",
    vars: { a: { values: [5, 3, 8], init: 5, label: "đối số" } }, src: SRC.call,
    scene: scene({ name: "f", params: ["x"], src: SRC.call, feed: (v) => [v.a], done: out }),
    why: why("Giá trị trong ngoặc vào tham số x. Mỗi lần gọi có thể đưa giá trị khác.") },
  { id: "return", kind: "code", name: "return", line: "return gửi giá trị về chỗ gọi.", sub: "print chỉ hiện chữ.",
    vars: {}, src: SRC.ret,
    scene: scene({ name: "hi", params: [""], color: "#5ac8fa", src: SRC.ret, done: out }),
    why: why("hi() không có return nên x nhận None. return cũng kết thúc hàm ngay.", -0.35) },
  { id: "print", kind: "code", name: "print ≠ return", line: "print hiện chữ, return đưa giá trị.", sub: "Chạm dòng gán để đổi.",
    vars: { m: { values: [0, 1], init: 0, label: "máy" } }, src: SRC.pr,
    scene: scene({ name: "f", params: ["x"], color: "#5ac8fa", src: SRC.pr, feed: () => [5], done: out }),
    why: why("Máy chỉ print thì chỗ gọi nhận None, không đem tính tiếp được.") },
  { id: "args", kind: "code", name: "Đủ đối số", line: "Một tham số, đúng một đối số.", sub: "Chạm dòng cuối để đổi.",
    vars: { a: { values: [0, 1, 2], init: 0, label: "số đối số" } }, src: SRC.args,
    scene: scene({ name: "inc", params: ["n"], color: "#7ad66b", src: SRC.args, feed: (v) => [["3"], [], ["3", "4"]][v.a], done: out }),
    why: why("Gọi thiếu hoặc thừa đối số thì Python báo TypeError.") },
  { id: "prime", kind: "code", name: "Dùng lại", line: "Viết một lần, gọi nhiều lần.", sub: "Chạm số để thử.",
    vars: { n: { values: [7, 4, 2, 9, 1], init: 7, label: "n" } }, src: SRC.prime,
    scene: scene({ name: "prime", params: ["n"], color: "#b08cff", src: SRC.prime, feed: (v) => [v.n], done: out }),
    why: why("Thay vì chép khối lệnh cho từng số, em gọi prime(n). Chương trình ngắn và dễ sửa hơn.", -0.35) },
  { id: "quiz1", kind: "qcode", name: "Gặp trong đề 1", q: "Đoạn này in ra gì?", code: QUIZ.quiz1,
    scene: scene({ name: "prime", params: ["n"], color: "#b08cff", quiz: QUIZ.quiz1, src: () => QUIZ.quiz1 }),
    options: ["True", "False", "2"], answer: 1, wait: "Máy đang đếm ước…", after: "k = 1, 2 chia hết nên C = 2, khác 1." },
  { id: "quiz2", kind: "qcode", name: "Gặp trong đề 2", q: "Dòng cuối in ra gì?", code: QUIZ.quiz2,
    scene: scene({ name: "hi", params: [""], color: "#5ac8fa", quiz: QUIZ.quiz2, src: () => QUIZ.quiz2 }),
    options: ["Chào", "None", "Lỗi"], answer: 1, wait: "Xem máy chạy…", after: "hi không có return nên x là None." },
];

const I = {
  box: '<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>', def: '<path d="M8 4H5v16h3M16 4h3v16h-3M9 12h6"/>',
  call: '<path d="M5 12h12M13 7l5 5-5 5"/>', ret: '<path d="M19 6v5a3 3 0 01-3 3H6M10 10l-4 4 4 4"/>',
  two: '<path d="M8 5v14M16 5v14"/>', loop: '<path d="M5 12a7 7 0 0112-5l2 2M19 5v4h-4M19 12a7 7 0 01-12 5l-2-2M5 19v-4h4"/>',
  q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["builtin", "Có sẵn", I.box, "abs len int round ord chr input"], ["def", "def", I.def, "tự viết thân thụt lề tham số"],
  ["call", "Gọi hàm", I.call, "lời gọi đối số"], ["return", "return", I.ret, "print none trả về"],
  ["print", "print", I.ret, "print khác return none"],
  ["args", "Đối số", I.two, "đủ thiếu thừa typeerror"], ["prime", "Dùng lại", I.loop, "prime số nguyên tố noi tiep"],
  ["quiz1", "Đề 1", I.q, "gặp trong đề prime"], ["quiz2", "Đề 2", I.q, "gặp trong đề none"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
