/* Dữ liệu trang sổ bài 24 và các ô mục lục (ý gốc: lop-10/lessons/b24.js). */
import { SRC, QUIZ } from "./code.js";
import { beadSo } from "../../core/train-beads-so.js";
import { tocSo } from "../../core/train-so.js";

const why = (text, yaw = 0.25, pitch = 0.4) => ({ text, view: { yaw, pitch } });
const on = (from, to) => (i) => (i >= from && i < to ? "on" : "dim");
const page = (id, name, line, sub, vars, o, w) => ({ id, kind: "code", name, line, sub, vars, src: SRC[id], why: w,
  scene: beadSo({ s: "s", src: SRC[id], ...o }) });

export const PAGES = [
  page("xau", "Xâu", "Dãy kí tự liền nhau, như chuỗi hạt.", "Chạm dòng đầu để đổi xâu.",
    { k: { values: [0, 1, 2], init: 0, label: "xâu" } }, { len: 10 },
    why("len(s) là số kí tự, dấu cách cũng là một kí tự. Mỗi kí tự là một xâu dài 1.")),
  page("chiso", "Chỉ số", "Đếm từ 0; số âm đếm từ cuối.", "Chạm số để đổi hạt.",
    { i: { values: [0, 1, 5, -1, -6, 6], init: 1, label: "chỉ số" } },
    { neg: true, mark: (v, r) => (r.error ? () => "dim" : (i) => (i === (v.i + 6) % 6 ? "on" : "")),
      done: (r) => (r.error ? '<b class="err">IndexError</b>' : `in ra <b>${r.output.trim()}</b>`) },
    why("Chỉ số chạy từ 0 đến len(s) - 1. Ra ngoài thì báo IndexError, giống danh sách.", -0.25)),
  page("sua", "Bất biến", "Không sửa được từng kí tự.", "Chạm dòng giữa để đổi cách.",
    { o: { values: [0, 1], init: 0, label: "cách đổi" } },
    { mark: (v, r) => (i) => (i ? "" : r.error ? "bad" : "good"), done: (r) => (r.error ? '<b class="err">TypeError</b>' : `in ra <b>${r.output.trim()}</b>`) },
    why("Danh sách sửa được từng phần tử, còn xâu thì không. Muốn đổi phải tạo xâu mới rồi gán lại cho s.")),
  page("cat", "Cắt xâu", "s[a:b] lấy từ a đến b - 1.", "Chạm hai số để dời kéo.",
    { a: { values: [0, 1, 2, 3], init: 2, label: "a" }, b: { values: [3, 4, 5, 6], init: 5, label: "b" } },
    { mark: (v) => on(v.a, v.b) },
    why("Hạt ở chỉ số b không được lấy. s[:m] là từ đầu, s[m:] là tới hết, nên s[:m] + x + s[m:] chèn x vào giữa.", -0.25)),
  page("duyet", "Duyệt", "for ch in s lấy từng kí tự.", "Chạm dấu để đổi lẻ, chẵn.",
    { c: { values: ["!=", "=="], init: "!=", label: "dấu so sánh" } }, { t: "skq", start: "81723" },
    why("Cách kia: for i in range(len(s)) rồi lấy s[i]. Cần chỉ số thì dùng cách đó.")),
  page("con", "Xâu con", "x in s: x có nằm liền trong s không?", "Chạm chỗ vàng để đổi x.",
    { q: { values: ['"10"', '"11"', '"01"', '"ab"'], init: '"10"', label: "x" } },
    { s: "S", done: (r) => `in ra <b>${r.output.trim()}</b>` },
    why("Phải liền nhau và đúng thứ tự. Tự dò thì duyệt i và so S[i:i + 2] với x.", -0.25)),
  { id: "quiz1", kind: "qcode", name: "Gặp trong đề 1", q: "Đoạn này ra sao?", code: QUIZ.quiz1,
    scene: beadSo({ s: "s", start: "abc", quiz: QUIZ.quiz1 }), options: ["Abc", "TypeError", "abc"], answer: 1,
    wait: "Giật hạt…", after: "Xâu không cho gán từng kí tự." },
  { id: "quiz2", kind: "qcode", name: "Gặp trong đề 2", q: "Đoạn này in ra gì?", code: QUIZ.quiz2,
    scene: beadSo({ s: "s", start: "Python", quiz: QUIZ.quiz2 }), options: ["yth", "ytho", "Pyt"], answer: 0,
    wait: "Cắt dây…", after: "Lấy chỉ số 1, 2, 3; dừng trước 4." },
];

const I = {
  str: '<path d="M3 12h18M7 12a2 2 0 10.1 0M12 12a2 2 0 10.1 0M17 12a2 2 0 10.1 0"/>', zero: '<path d="M12 5c3 0 4 3 4 7s-1 7-4 7-4-3-4-7 1-7 4-7z"/>',
  lock: '<path d="M6 11h12v9H6zM9 11V8a3 3 0 016 0v3"/>', cut: '<path d="M7 5l10 12M17 5L7 17M6 19a2 2 0 10.1 0M18 19a2 2 0 10.1 0"/>',
  loop: '<path d="M5 12a7 7 0 0112-5l2 2M19 5v4h-4M19 12a7 7 0 01-12 5l-2-2M5 19v-4h4"/>', find: '<path d="M10 4a6 6 0 100 12 6 6 0 000-12zM15 15l5 5"/>',
  q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["xau", "Xâu", I.str, "len độ dài dãy kí tự"], ["chiso", "Chỉ số", I.zero, "indexerror âm"], ["sua", "Bất biến", I.lock, "typeerror không sửa"],
  ["cat", "Cắt", I.cut, "slice nối chèn"], ["duyet", "Duyệt", I.loop, "for range số lẻ"], ["con", "Xâu con", I.find, "in chứa 10"],
  ["quiz1", "Đề 1", I.q, "gặp trong đề lỗi"], ["quiz2", "Đề 2", I.q, "gặp trong đề cắt"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
export const TOC = tocSo(ENTRIES.length);
