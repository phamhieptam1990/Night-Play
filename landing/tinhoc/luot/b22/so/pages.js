/* Dữ liệu trang sổ bài 22 và các ô mục lục (ý gốc: lop-10/lessons/b22.js). */
import { SRC, QUIZ } from "./code.js";
import { trainSo, tocSo } from "../../core/train-so.js";

const why = (text, yaw = 0.3, pitch = 0.45) => ({ text, view: { yaw, pitch } });
const BASE = [3, 2, 1, 5];
const at = (o) => ({ start: BASE, pointer: (v) => v.i, ...o });
const printed = ({ output }) => `in ra <b>${output.trim()}</b>`;
const page = (id, name, line, sub, vars, o, w) => ({ id, kind: "code", name, line, sub, vars, src: SRC[id], why: w,
  scene: trainSo({ watch: "A", src: SRC[id], ...o }) });

export const PAGES = [
  page("ds", "Danh sách", "Nhiều giá trị xếp thành hàng, có thứ tự.", "Chạm dòng đầu để đổi.",
    { k: { values: [0, 1, 2, 3], init: 0, label: "cách tạo" } }, { start: [], slots: 5 },
    why("Tạo bằng ngoặc vuông. + ghép hai danh sách, * lặp lại, [] là danh sách rỗng. len(A) là số phần tử.")),
  page("chiso", "Chỉ số", "Chỉ số đếm từ 0, đến len(A) - 1.", "Chạm số để đổi toa.",
    { i: { values: [0, 1, 2, 3], init: 1, label: "chỉ số" } }, at({}),
    why("A[1] là phần tử thứ hai. Toa đầu là A[0], toa cuối là A[len(A) - 1].", -0.3)),
  page("am", "Chỉ số âm", "A[-1] là toa cuối, A[-2] là toa kế cuối.", "Chạm số để đổi toa.",
    { i: { values: [-1, -2, -3, -4], init: -1, label: "chỉ số" } }, at({ neg: true }),
    why("Số âm đếm từ đuôi lên. A[-1] cũng chính là A[len(A) - 1].")),
  page("loi", "IndexError", "Gọi ngoài đoàn tàu thì báo lỗi.", "Chạm số để thử.",
    { i: { values: [4, 3, -5, -4], init: 4, label: "chỉ số" } }, at({ neg: true, done: (r) => (r.error ? '<b>IndexError</b>' : printed(r)) }),
    why("Danh sách 4 phần tử chỉ có chỉ số 0 đến 3 (hoặc -4 đến -1). Ra ngoài là IndexError.", -0.3)),
  page("sua", "append, del", "Sửa, thêm cuối, xoá một phần tử.", "Chạm dòng giữa để đổi lệnh.",
    { o: { values: [0, 1, 2], init: 0, label: "lệnh" } }, { start: BASE },
    why("A[i] = x đổi phần tử. A.append(x) thêm x vào cuối. del A[i] xoá phần tử ở chỉ số i. Đọc n số: tạo A = [] rồi append từng số.")),
  page("duyet", "Duyệt", "for i in range(len(A)) đi qua từng toa.", "Chạm dấu > để đổi.",
    { c: { values: [">", "<"], init: ">", label: "dấu so sánh" } }, { start: [-2, 3, 0, 4], scan: "i" },
    why("Cộng dồn: bắt đầu S = 0, gặp toa đúng điều kiện thì S = S + A[i]. Muốn trung bình thì lấy tổng chia len(A).", -0.3)),
  page("max", "Lớn nhất", "Giữ kỉ lục m và chỉ số k của nó.", "Chạm dấu > để tìm nhỏ nhất.",
    { c: { values: [">", "<"], init: ">", label: "dấu so sánh" } }, { start: [3, 9, 1, 12, 5], scan: "i" },
    why("Chỉ cần một đoạn thì đổi range: for i in range(2, 5) đi qua A[2], A[3], A[4].")),
  { id: "quiz1", kind: "qcode", name: "Gặp trong đề 1", q: "Đoạn này ra sao?", code: QUIZ.quiz1,
    scene: trainSo({ watch: "A", start: [1, 2, 3], quiz: QUIZ.quiz1 }), options: ["3", "IndexError", "0"], answer: 1,
    wait: "Gọi toa…", after: "len(A) = 3 nhưng chỉ số cuối là 2." },
  { id: "quiz2", kind: "qcode", name: "Gặp trong đề 2", q: "Đoạn này in ra gì?", code: QUIZ.quiz2,
    scene: trainSo({ watch: "A", start: BASE, quiz: QUIZ.quiz2 }), options: ["1", "2", "5"], answer: 0,
    wait: "Tháo toa…", after: "Tháo A[1] xong, số 1 dồn lên chỉ số 1." },
];

const I = {
  list: '<path d="M3 8h5v8H3zM10 8h5v8h-5zM17 8h4v8h-4z"/>', zero: '<path d="M12 5c3 0 4 3 4 7s-1 7-4 7-4-3-4-7 1-7 4-7z"/>',
  neg: '<path d="M20 12H5M10 7l-5 5 5 5"/>', err: '<path d="M12 4l9 16H3zM12 10v4M12 17h.1"/>', add: '<path d="M12 5v14M5 12h14"/>',
  loop: '<path d="M5 12a7 7 0 0112-5l2 2M19 5v4h-4M19 12a7 7 0 01-12 5l-2-2M5 19v-4h4"/>', flag: '<path d="M6 21V4h12l-3 4 3 4H6"/>',
  q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["ds", "Danh sách", I.list, "tạo ghép rỗng len"], ["chiso", "Chỉ số", I.zero, "bắt đầu từ 0"], ["am", "Số âm", I.neg, "chỉ số âm cuối"],
  ["loi", "Lỗi", I.err, "indexerror vượt quá"], ["sua", "append", I.add, "del sửa thêm xoá"], ["duyet", "Duyệt", I.loop, "for range len tổng"],
  ["max", "Lớn nhất", I.flag, "nhỏ nhất vị trí đoạn"], ["quiz1", "Đề 1", I.q, "gặp trong đề lỗi"], ["quiz2", "Đề 2", I.q, "gặp trong đề del"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
export const TOC = tocSo(ENTRIES.length);
