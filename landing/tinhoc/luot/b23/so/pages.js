/* Dữ liệu trang sổ bài 23 và các ô mục lục (ý gốc: lop-10/lessons/b23.js). */
import { SRC, QUIZ } from "./code.js";
import { trainSo, tocSo } from "../../core/train-so.js";

const why = (text, yaw = 0.3, pitch = 0.45) => ({ text, view: { yaw, pitch } });
const BASE = [1, 2, 6, 10];
const page = (id, name, line, sub, vars, o, w) => ({ id, kind: "code", name, line, sub, vars, src: SRC[id], why: w,
  scene: trainSo({ watch: "A", src: SRC[id], start: BASE, ...o }) });
const last = (r) => r.output.trim().split("\n");

export const PAGES = [
  page("append", "append", "A.append(x) nối x vào đuôi.", "Chạm dòng giữa để đổi.",
    { o: { values: [0, 1, 2], init: 0, label: "lệnh" } }, {},
    why("append chỉ thêm ở cuối, danh sách dài thêm 1. Dựng dãy số dần dần rất tiện.")),
  page("fibo", "Fibonacci", "Số sau bằng tổng hai số trước.", "Chạm số để đổi n.",
    { n: { values: [8, 5, 6], init: 8, label: "n" } }, { watch: "F", start: [0, 1], slots: 8 },
    why("Bắt đầu F = [0, 1], mỗi vòng F.append một số mới cho đủ n số. Trong bài gốc n được nhập từ bàn phím.", -0.3)),
  page("insert", "insert", "A.insert(k, x) chen x vào chỗ k.", "Chạm số để đổi chỗ chen.",
    { k: { values: [2, 0, -1, -10, 100], init: 2, label: "chỗ k" } }, {},
    why("k âm thì đếm từ cuối: k = -1 chen trước toa cuối. k ≤ -len(A) thì vào đầu, k ≥ len(A) thì vào đuôi. Không báo lỗi.", -0.3)),
  page("remove", "remove", "A.remove(x) xoá x đầu tiên.", "Chạm số để đổi.",
    { x: { values: [2, 6, 1, 7], init: 2, label: "giá trị x" } }, { start: [1, 2, 6, 2] },
    why("Có nhiều x thì chỉ toa đầu tiên rời đi. Không có x thì báo ValueError.")),
  page("in", "in", "x in A cho True hoặc False.", "Chạm số để tìm.",
    { x: { values: [6, 7, 10, 1], init: 6, label: "số cần tìm" } }, { done: (r) => `in ra <b>${last(r).join(" · ")}</b>` },
    why("A.index(x) cho chỉ số của x đầu tiên. Nên hỏi x in A trước, vì không có x thì index báo lỗi.", -0.3)),
  page("for", "for k in A", "Đi qua từng phần tử, không cần chỉ số.", "Chạm số để đổi.",
    { m: { values: [1, 2, 10], init: 2, label: "nhân với" } }, { start: [1, 2, 3, 4, 5], scan: null },
    why("k lần lượt là 1, 2, 3, 4, 5. Muốn sửa phần tử thì dùng chỉ số: for i in range(len(A)).")),
  page("xoa", "Xoá khi duyệt", "Xoá xong, toa sau dồn lên.", "Chạm dòng vàng để sửa.",
    { f: { values: [0, 1], init: 0, label: "dùng else" } },
    { start: [0, 1, -3, -10, 5], scan: "i", done: (r) => `in ra <b>${r.output.trim()}</b>` },
    why("Luôn tăng i thì bỏ sót toa vừa dồn lên. Chỉ tăng i khi không xoá.", -0.3)),
  { id: "quiz1", kind: "qcode", name: "Gặp trong đề 1", q: "Đoạn này in ra gì?", code: QUIZ.quiz1,
    scene: trainSo({ watch: "A", start: [1, 2, 3, 2], quiz: QUIZ.quiz1 }), options: ["[1, 3, 2]", "[1, 3]", "[1, 2, 3]"], answer: 0,
    wait: "Tháo toa…", after: "remove chỉ xoá số 2 đầu tiên." },
  { id: "quiz2", kind: "qcode", name: "Gặp trong đề 2", q: "Đoạn này in ra gì?", code: QUIZ.quiz2,
    scene: trainSo({ watch: "A", start: [1, 2, 6], quiz: QUIZ.quiz2 }), options: ["[9,1,2,6]", "[1,2,9,6]", "[1,2,6,9]"], answer: 1,
    wait: "Chen toa…", after: "-1 đếm từ cuối: chen trước số 6." },
];

const I = {
  fib: '<path d="M4 20V9h6v11M10 20V4h10v16zM4 14h6"/>',
  add: '<path d="M3 9h9v7H3zM17 9v7M13.5 12.5h7"/>', ins: '<path d="M3 13h6v6H3zM15 13h6v6h-6zM12 4v10M8 10l4 4 4-4"/>',
  cut: '<path d="M5 12h14"/>', find: '<path d="M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM15.5 15.5L20 20"/>',
  loop: '<path d="M5 12a7 7 0 0112-5l2 2M19 5v4h-4M19 12a7 7 0 01-12 5l-2-2M5 19v-4h4"/>', broom: '<path d="M14 4l-4 9M6 13h9l2 7H4z"/>',
  q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["append", "append", I.add, "thêm cuối"], ["fibo", "Fibo", I.fib, "fibonacci dãy số"], ["insert", "insert", I.ins, "chen chèn ngoài phạm vi"],
  ["remove", "remove", I.cut, "xoá valueerror"], ["in", "in", I.find, "index tìm true false"], ["for", "for k", I.loop, "duyệt từng phần tử"],
  ["xoa", "Xoá, duyệt", I.broom, "xoá khi duyệt số âm"], ["quiz1", "Đề 1", I.q, "gặp trong đề remove"], ["quiz2", "Đề 2", I.q, "gặp trong đề insert"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
export const TOC = tocSo(ENTRIES.length);
