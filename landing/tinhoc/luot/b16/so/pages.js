/* 10 trang sổ bài 16 và 10 ô mục lục. */
import { pageScene, why } from "../../core/garden-io-so.js";
import { SRC, VALUES, QUIZ } from "./code.js";

const out = (res) => res.output.trim();
const card = (text, kind, sub = "") => ({ text, kind, sub });
const vars = (id, label) => Object.fromEntries(Object.entries(VALUES[id]).map(([k, values]) => [k, { values, init: values[0], label }]));
/* run = mã đem chạy khi dòng trên màn không phải Python (mã minh hoạ, hợp ngữ) */
const page = (id, name, line, sub, label, view, w, run = SRC[id]) => ({
  id, kind: "code", name, line, sub, vars: vars(id, label), src: SRC[id], scene: pageScene({ src: run, view, seed: id.length * 5 }), why: w,
});
const quiz = (id, n, q, options, answer, after, view) => ({
  id, kind: "qcode", name: "Gặp trong đề " + n, q, code: QUIZ[id], options, answer, after, wait: "Máy đang chạy…",
  scene: pageScene({ src: () => QUIZ[id], view, quiz: QUIZ[id], seed: n * 13 }),
});
const MUC = [["ngôn ngữ máy", "chỉ 0 và 1"], ["hợp ngữ", "từ viết tắt"], ["bậc cao", "gần lời người"]];

export const PAGES = [
  page("levels", "Ba mức", "Máy, hợp ngữ, bậc cao.", "Chạm dòng để đổi mức.", "mức",
    (v) => ({ head: MUC[v.m][0], lines: [MUC[v.m][1]], tone: "good",
      cards: [card("0 1", "none", "máy"), card("ADD", "str", "hợp ngữ"), card("print", "int", "bậc cao")].slice(0, v.m + 1),
      say: `<b>${MUC[v.m][0]}</b>` }),
    why("Máy chỉ hiểu mã nhị phân. Bậc cao như Python, Java, C/C++ dễ viết hơn, nhưng cần dịch."), () => ["print(2)"]),
  page("trans", "Thông dịch", "Đọc từng dòng, dịch rồi chạy ngay.", "Biên dịch: dịch cả bài trước.", "cách",
    (v, r) => ({ head: v.d ? "biên dịch" : "thông dịch", lines: out(r).split("\n"), tone: "good", say: v.d ? "dịch hết rồi chạy" : "dịch đâu chạy đó" }),
    why("Cả hai đều đưa mã bậc cao về lệnh máy. Python dùng cách thông dịch.", -0.45)),
  page("python", "Python", "Ra đời 1991, gọn và dễ đọc.", "Chạm chữ để đổi.", "chữ",
    (v, r) => ({ head: "in ra", lines: [out(r)], tone: "good", say: `in ra <b>${out(r)}</b>` }),
    why("Một dòng print() là in được lời chào.")),
  page("print", "print()", "Đưa kết quả ra màn hình.", "Nhân tính trước cộng.", "phép tính",
    (v, r) => ({ head: `print(${v.e})`, lines: [out(r)], tone: "good", say: `in ra <b>${out(r)}</b>` }),
    why("Nhiều giá trị cách nhau dấu phẩy sẽ in trên một dòng.", -0.45)),
  page("kinds", "Số", "Số nguyên và số thực.", "Phép / cho số thực.", "số",
    (v, r) => { const [a, b] = out(r).split(" "); return { head: "n, n/2", lines: [out(r)], tone: "good",
      cards: [card(a, a.includes(".") ? "float" : "int", a.includes(".") ? "float" : "int"), card(b, "float", "float")], say: `in ra <b>${out(r)}</b>` }; },
    why("Kể cả khi chia hết, phép / vẫn cho số thực: 4/2 là 2.0.")),
  page("syntax", "Lỗi cú pháp", "Sai quy tắc: SyntaxError.", "Chạm dòng để sửa.", "cách viết",
    (v, r) => (r.error ? { head: "SyntaxError", lines: [`dòng ${r.errorInfo.lineNo}`], tone: "bad", say: "<b>SyntaxError</b>" }
      : { head: "in ra", lines: [out(r)], tone: "good", say: `in ra <b>${out(r)}</b>` }),
    why("Nháy kép lồng trong nháy kép làm xâu kết thúc sớm. Bao ngoài bằng nháy đơn là được.", -0.45)),
  page("comment", "Chú thích", "Dấu # mở đầu chú thích.", "Python bỏ qua dòng đó.", "dấu #",
    (v, r) => ({ head: "in ra", lines: out(r).split("\n"), tone: "good", say: v.c ? "dòng # bị bỏ qua" : "chạy cả hai dòng" }),
    why("Chú thích để người đọc hiểu mã, máy không chạy.")),
  quiz("quiz1", 1, "Dòng này in ra gì?", ["49", "19", "14"], 1, "Nhân trước, cộng sau.", (v, r) => ({ head: "in ra", lines: [out(r)], tone: "good" })),
  quiz("quiz2", 2, "In ra gì?", ["2", "2.0", "4/2"], 1, "Phép / cho kết quả số thực.", (v, r) => ({ head: "in ra", lines: [out(r)], tone: "good" })),
  quiz("quiz3", 3, "Dòng này chạy thì sao?", ["In 8", "In 15", "SyntaxError"], 2, "Viết +* liền nhau là sai cú pháp.",
    () => ({ head: "SyntaxError", lines: ["3 +* 5"], tone: "bad" })),
];

const I = {
  stair: '<path d="M4 20h5v-5h5v-5h6"/>', trans: '<path d="M4 8h13l-4-4M20 16H7l4 4"/>', py: '<path d="M7 9V5h8v7H8v7h8v-4"/>',
  out: '<path d="M4 5h16v12H4zM8 21h8M8 11h8"/>', num: '<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',
  err: '<path d="M12 4l9 16H3zM12 10v4M12 17h.1"/>', hash: '<path d="M4 9h16M4 15h16M10 4L8 20M16 4l-2 16"/>',
  q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["levels", "Ba mức", I.stair, "ngôn ngữ máy hợp ngữ bậc cao"], ["trans", "Dịch", I.trans, "thông dịch biên dịch"],
  ["python", "Python", I.py, "1991 dễ đọc"], ["print", "print()", I.out, "in ra màn hình"], ["kinds", "Số", I.num, "số nguyên số thực chia"],
  ["syntax", "Lỗi", I.err, "syntaxerror cú pháp nháy"], ["comment", "#", I.hash, "chú thích"], ["quiz1", "Đề 1", I.q, "gặp trong đề nhân trước"],
  ["quiz2", "Đề 2", I.q, "gặp trong đề chia"], ["quiz3", "Đề 3", I.q, "gặp trong đề cú pháp"],
];
