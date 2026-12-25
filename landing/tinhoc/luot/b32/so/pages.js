/* Trang sổ bài 32: chữ, đoạn mã (một nguồn cho chữ trên màn và cho py.js) và cảnh máy. */
import { fnScene } from "../../core/fn-so.js";

const why = (text, yaw = 0.35) => ({ text, view: { yaw, pitch: 0.3 } });
const last = (res) => (res.error ? `<b>${res.error.split(":")[0]}</b>` : `in ra <b>${res.output.trim().split("\n").join(" · ")}</b>`);

const NAMES = ["Lan Hương", "Trần Văn An"];
const OPS = ["ho_ten.split()", '"-".join(ho_ten.split())', "ho_ten[0]"];
export const SRC = {
  string: (v) => [{ toggle: "t", text: () => `ho_ten = "${NAMES[v.t]}"`, tip: () => "đổi" },
    { toggle: "o", text: () => `x = ${OPS[v.o]}`, tip: () => "đổi" }, "print(x)"],
  pair: () => ['ten = ["Trăng", "Hỏa",', '       "Kim", "Mộc"]', "g = [1.62,3.711,8.87,24.79]", "i = {i}", "P = round(490*g[i]/9.8, 1)", "print(ten[i], P)"],
  leap: () => ["nam = {y}", "a = nam % 400 == 0", "c = nam % 100 != 0", "b = nam % 4 == 0 and c", "print(a or b)"],
  break: () => ["n = {n}", "k = 2", "while k * k <= n:", "    if n % k == 0: break", "    k = k + 1", "print(k)"],
};
export const QUIZ = {
  quiz1: ['t = "Nguyễn Văn An".split()', "print(len(t))"],
  quiz2: ["nam = 2100", "a = nam % 400 == 0", "c = nam % 100 != 0", "b = nam % 4 == 0 and c", "if a or b: print(29)", "else: print(28)"],
};
const scene = (o) => fnScene(o);

export const PAGES = [
  { id: "string", kind: "code", name: "Xâu, danh sách", line: "split cho danh sách, join cho xâu.", sub: "Chạm dòng vàng để đổi.",
    vars: { t: { values: [0, 1], init: 0, label: "tên" }, o: { values: [0, 1, 2], init: 0, label: "lệnh" } }, src: SRC.string,
    scene: scene({ name: "may", params: ["x"], color: "#ff7eb0", src: SRC.string, feed: (v) => [NAMES[v.t]], done: last }),
    why: why("Biết kết quả là xâu hay danh sách thì mới viết đúng lệnh tiếp theo.") },
  { id: "pair", kind: "code", name: "Song song", line: "Cùng chỉ số i là một cặp.", sub: "Chạm số để đổi.",
    vars: { i: { values: [0, 1, 2, 3], init: 0, label: "i" } }, src: SRC.pair,
    scene: scene({ name: "can", params: ["i"], color: "#22b8a6", src: SRC.pair, feed: (v) => [v.i], done: last }),
    why: why("Hai danh sách cùng độ dài, phần tử cùng vị trí đi với nhau. P = P0 × g / 9,8.", -0.35) },
  { id: "leap", kind: "code", name: "Năm nhuận", line: "Chia hết 400, hoặc 4 mà không 100.", sub: "Chạm số để đổi.",
    vars: { y: { values: [2000, 1900, 2100, 2024], init: 2000, label: "năm" } }, src: SRC.leap,
    scene: scene({ name: "nhuan", params: ["nam"], color: "#ff9f43", src: SRC.leap, feed: (v) => [v.y], done: last }),
    why: why("Năm nhuận có ngày 29/02. Kiểm ngày hợp lệ thì đổi số ngày tháng 2 thành 29.") },
  { id: "break", kind: "code", name: "break", line: "Gặp ước là thoát vòng ngay.", sub: "Chạm số để đổi.",
    vars: { n: { values: [49, 97, 91], init: 49, label: "n" } }, src: SRC.break,
    scene: scene({ name: "thu", params: ["n"], color: "#8a7cf6", src: SRC.break, feed: (v) => [v.n], done: last }),
    why: why("Nếu n có ước thì có một ước không quá căn bậc hai của n, nên chỉ thử khi k * k <= n.", -0.35) },
  { id: "quiz1", kind: "qcode", name: "Gặp trong đề 1", q: "In ra mấy?", code: QUIZ.quiz1,
    scene: scene({ name: "may", params: [""], color: "#ff7eb0", quiz: QUIZ.quiz1, src: () => QUIZ.quiz1 }),
    options: ["2", "3", "13"], answer: 1, wait: "Máy đang cắt tên…", after: "Ba phần tử: Nguyễn, Văn, An." },
  { id: "quiz2", kind: "qcode", name: "Gặp trong đề 2", q: "Tháng 2 năm 2100: in ra?", code: QUIZ.quiz2,
    scene: scene({ name: "nhuan", params: [""], color: "#ff9f43", quiz: QUIZ.quiz2, src: () => QUIZ.quiz2 }),
    options: ["28", "29", "Lỗi"], answer: 0, wait: "Máy đang xét năm…", after: "2100 chia hết 100 mà không chia hết 400." },
];

export const ENTRIES = [
  { label: "Xâu", id: "string", key: "split join danh sach lat", icon: "<path d='M8 4H5v16h3M16 4h3v16h-3M9 12h6'/>" },
  { label: "Song song", id: "pair", key: "hai danh sach chi so trong luong", icon: "<path d='M4 8h16M4 16h16M9 5v14'/>" },
  { label: "Nhuận", id: "leap", key: "nam nhuan ngay 29", icon: "<path d='M4 6h16v14H4zM4 10h16M8 3v5M16 3v5'/>" },
  { label: "break", id: "break", key: "nguyen to can bac hai while", icon: "<path d='M6 12h12M6 5v14M18 5v14'/>" },
  { label: "Đề 1", id: "quiz1", key: "de thi split", icon: "<path d='M9 9a3 3 0 115 2c-2 1-2 2-2 3M12 18h.01'/>" },
  { label: "Đề 2", id: "quiz2", key: "de thi nhuan", icon: "<path d='M9 9a3 3 0 115 2c-2 1-2 2-2 3M12 18h.01'/>" },
];
