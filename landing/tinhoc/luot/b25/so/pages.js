/* Dữ liệu trang sổ bài 25 và các ô mục lục (ý gốc: lop-10/lessons/b25.js). */
import { SRC, QUIZ } from "./code.js";
import { beadSo } from "../../core/train-beads-so.js";
import { tocSo } from "../../core/train-so.js";

const why = (text, yaw = 0.25, pitch = 0.4) => ({ text, view: { yaw, pitch } });
const page = (id, name, line, sub, vars, o, w) => ({ id, kind: "code", name, line, sub, vars, src: SRC[id], why: w,
  scene: beadSo({ s: "s", len: 10, src: SRC[id], ...o }) });

export const PAGES = [
  page("find", "find", "Cho chỉ số đầu tiên; không thấy là -1.", "Chạm chỗ vàng để đổi xâu cần tìm.",
    { q: { values: ['"b"', '"12"', '"AB"'], init: '"b"', label: "xâu cần tìm" } },
    { len: 9, per: 5, mark: (v, r) => { const at = Number(r.output), n = v.q.length - 2; return (i) => (at < 0 ? "dim" : i >= at && i < at + n ? "good" : ""); } },
    why("Chỉ số đếm từ 0. find phân biệt chữ hoa, chữ thường nên \"AB\" khác \"ab\".")),
  page("split", "split", "Tách xâu thành danh sách các từ.", "Chạm dòng giữa để đổi kéo.",
    { o: { values: [0, 1], init: 0, label: "cách tách" } },
    { mark: (v) => (i) => ("gà,vịt chó"[i] === [" ", ","][v.o] ? "bad" : "") },
    why("split() không tham số tách ở dấu cách, nhiều dấu cách liền không sinh từ rỗng. split(\",\") tách ở dấu phẩy.", -0.25)),
  page("join", "join", "Nối danh sách xâu thành một xâu.", "Chạm chỗ vàng để đổi hạt nối.",
    { j: { values: ['"-"', '" "', '"+"'], init: '"-"', label: "hạt nối" } }, {},
    why("Xâu đứng trước dấu chấm được chèn vào giữa các phần tử. join là phép ngược của split.")),
  page("hoten", "Họ tên", "Tên là từ cuối cùng.", "Chạm chỗ vàng để đổi tên.",
    { ten: { values: ['"Lê Văn An"', '"Đỗ Thu Hà"'], init: '"Lê Văn An"', label: "tên" } },
    { s: "ten", mark: (v) => (i) => (i > v.ten.slice(1, -1).lastIndexOf(" ") ? "on" : "") },
    why("w[-1] là từ cuối, w[:-1] là các từ còn lại. Hoặc dùng last = w.pop() rồi \" \".join(w).", -0.25)),
  page("tungtu", "Từng từ", "Tách rồi duyệt từng từ.", "Chạm dòng cộng để đổi.",
    { o: { values: [0, 1], init: 0, label: "đổi số bằng" } }, {},
    why("x là xâu, phải đổi sang số rồi mới cộng. float cho số thực, int cho số nguyên.")),
  { id: "quiz1", kind: "qcode", name: "Gặp trong đề 1", q: "Đoạn này in ra gì?", code: QUIZ.quiz1,
    scene: beadSo({ s: "s", start: "a b  c", quiz: QUIZ.quiz1 }), options: ["3", "4", "5"], answer: 0,
    wait: "Chém dây…", after: "Hai dấu cách liền không sinh từ rỗng." },
  { id: "quiz2", kind: "qcode", name: "Gặp trong đề 2", q: "Đoạn này in ra gì?", code: QUIZ.quiz2,
    scene: beadSo({ s: "s", start: "Hà Nam", quiz: QUIZ.quiz2 }), options: ["4", "3", "-1"], answer: 1,
    wait: "Soi kính…", after: "H, à, dấu cách rồi tới Nam ở chỉ số 3." },
];

const I = {
  find: '<path d="M10 4a6 6 0 100 12 6 6 0 000-12zM15 15l5 5"/>',
  cut: '<path d="M7 5l10 12M17 5L7 17M6 19a2 2 0 10.1 0M18 19a2 2 0 10.1 0"/>',
  join: '<path d="M10 14l4-4M9 8l2-2a4 4 0 016 6l-2 2M15 16l-2 2a4 4 0 01-6-6l2-2"/>',
  name: '<path d="M4 6h16v12H4zM8 11h8M8 15h5"/>', loop: '<path d="M5 12a7 7 0 0112-5l2 2M19 5v4h-4M19 12a7 7 0 01-12 5l-2-2M5 19v-4h4"/>',
  q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["find", "find", I.find, "tìm vị trí -1"], ["split", "split", I.cut, "tách từ dấu phẩy cách"], ["join", "join", I.join, "nối ghép"],
  ["hoten", "Họ tên", I.name, "pop tên họ đệm"], ["tungtu", "Từng từ", I.loop, "for float tổng"],
  ["quiz1", "Đề 1", I.q, "gặp trong đề split"], ["quiz2", "Đề 2", I.q, "gặp trong đề find"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
export const TOC = tocSo(ENTRIES.length);
