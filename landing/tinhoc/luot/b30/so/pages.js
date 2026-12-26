/* Trang sổ bài 30: chữ, đoạn mã (một nguồn cho chữ trên màn và cho py.js) và cảnh máy. */
import { fnScene } from "../../core/fn-so.js";

const why = (text, yaw = 0.35) => ({ text, view: { yaw, pitch: 0.3 } });
const out = (res) => (res.error ? `<b>${res.error.split(":")[0]}</b>` : `in ra <b>${res.output.trim().replace(/\n/g, " · ")}</b>`);

const LOAI = ["def loai(diem):", "    if diem >= 8:", "        return \"Giỏi\"", "    return \"Chưa giỏi\""];
export const SRC = {
  test: () => [...LOAI, "print(loai({d}))"],
  edge: () => ["def loai(diem):", "    if diem {c} 8:", "        return \"Giỏi\"", "    return \"Chưa giỏi\"", "print(loai({d}))"],
  debug: (v) => ["m, n = 20, 16", "while m != n:",
    { toggle: "p", text: () => (v.p ? "    print(m, n)" : "    # không in"), tip: () => (v.p ? "bỏ in" : "thêm in") },
    "    if m < n: n = n - m", "    else: m = m - n", "print(m)"],
  retest: () => ["def loai(diem):", "    if diem >= {k}:", "        return \"Giỏi\"", "    return \"Chưa giỏi\"", "print(loai(7.5), loai(8))"],
  insert: () => ["A = [10, 1, 5, 2]", "for i in range(len(A) - 1):", "    j = i + 1", "    while (j > {b} and", "           A[j] < A[j - 1]):",
    "        A[j], A[j - 1] = (", "            A[j - 1], A[j])", "        j = j - 1", "print(A)"],
};
export const QUIZ = {
  quiz1: ["m = \"3\"", "n = \"5\"", "print(m + n)"],
  quiz2: [...["def loai(diem):", "    if diem > 8:", "        return \"Giỏi\"", "    return \"Chưa giỏi\""], "print(loai(8))"],
};
const scene = (o) => fnScene(o);

export const PAGES = [
  { id: "test", kind: "code", name: "Kiểm thử", line: "Đưa dữ liệu vào, so với mong đợi.", sub: "Chạm số để đổi.",
    vars: { d: { values: [5, 9, 10], init: 5, label: "điểm" } }, src: SRC.test,
    scene: scene({ name: "loai", params: ["diem"], color: "#5ac8fa", src: SRC.test, feed: (v) => [v.d], done: out }),
    why: why("Một test gồm đầu vào và kết quả mong đợi. Qua hết test chưa chắc đã hết lỗi.") },
  { id: "edge", kind: "code", name: "Test biên", line: "Lỗi hay nấp ở ranh giới.", sub: "Chạm dấu và số để đổi.",
    vars: { c: { values: [">", ">="], init: ">", label: "dấu" }, d: { values: [8, 0, 10, 7.5], init: 8, label: "điểm" } }, src: SRC.edge,
    scene: scene({ name: "loai", params: ["diem"], color: "#ff9f43", src: SRC.edge, feed: (v) => [v.d], done: out }),
    why: why("Thử nhỏ nhất, lớn nhất, đúng ranh giới và cả giá trị ngoài miền cho phép.", -0.35) },
  { id: "debug", kind: "code", name: "Gỡ lỗi", line: "In ra để soi biến.", sub: "Chạm dòng tô để đổi.",
    vars: { p: { values: [0, 1], init: 1, label: "lệnh in" } }, src: SRC.debug,
    scene: scene({ name: "ucln", params: [""], color: "#7ad66b", src: SRC.debug, done: out }),
    why: why("Phần mềm soạn thảo còn có điểm dừng và chạy từng bước để xem biến đổi.") },
  { id: "retest", kind: "code", name: "Test lại", line: "Sửa xong, chạy lại test cũ.", sub: "Chạm số để đổi.",
    vars: { k: { values: [7, 8], init: 7, label: "mốc" } }, src: SRC.retest,
    scene: scene({ name: "loai", params: ["diem"], color: "#b08cff", src: SRC.retest, feed: () => [7.5], done: out }),
    why: why("Sửa chỗ này có thể làm hỏng chỗ khác. Mốc 7 làm 7.5 thành Giỏi.", -0.35) },
  { id: "insert", kind: "code", name: "Lỗi chèn", line: "j > 1 bỏ quên phần tử đầu.", sub: "Chạm số để đổi.",
    vars: { b: { values: [1, 0], init: 1, label: "mốc j" } }, src: SRC.insert,
    scene: scene({ name: "xếp", params: [""], color: "#ff8a5c", src: SRC.insert, done: out }),
    why: why("Đổi thành j > 0 thì j = 1 còn được so với A[0].") },
  { id: "quiz1", kind: "qcode", name: "Gặp trong đề 1", q: "Đoạn này in ra gì?", code: QUIZ.quiz1,
    scene: scene({ name: "cộng", params: [""], color: "#5ac8fa", quiz: QUIZ.quiz1, src: () => QUIZ.quiz1 }),
    options: ["8", "35", "Lỗi"], answer: 1, wait: "Máy đang ghép…", after: "Hai xâu cộng là nối lại. Muốn ra 8 thì dùng int." },
  { id: "quiz2", kind: "qcode", name: "Gặp trong đề 2", q: "Đề: từ 8 là Giỏi. In gì?", code: QUIZ.quiz2,
    scene: scene({ name: "loai", params: ["diem"], color: "#ff9f43", quiz: QUIZ.quiz2, src: () => QUIZ.quiz2 }),
    options: ["Giỏi", "Chưa giỏi", "Lỗi"], answer: 1, wait: "Xem máy chạy…", after: "8 > 8 là sai nên máy trả Chưa giỏi: bọ ở biên." },
];

const I = {
  test: '<path d="M5 12l4 4L19 6"/>', edge: '<path d="M4 6v12M20 6v12M4 12h16"/>', flag: '<path d="M6 21V4h12l-3 4 3 4H6"/>',
  loop: '<path d="M5 12a7 7 0 0112-5l2 2M19 5v4h-4M19 12a7 7 0 01-12 5l-2-2M5 19v-4h4"/>', sort: '<path d="M6 18v-5M12 18V9M18 18V5"/>',
  q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["test", "Kiểm thử", I.test, "bộ test đầu vào mong đợi"], ["edge", "Biên", I.edge, "test biên ngoài miền"],
  ["debug", "Gỡ lỗi", I.flag, "điểm dừng in trung gian ucln từng bước"], ["retest", "Test lại", I.loop, "sửa chạy lại noi tiep"],
  ["insert", "Lỗi chèn", I.sort, "sắp xếp chèn j"], ["quiz1", "Đề 1", I.q, "gặp trong đề cộng xâu int"], ["quiz2", "Đề 2", I.q, "gặp trong đề loại"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
