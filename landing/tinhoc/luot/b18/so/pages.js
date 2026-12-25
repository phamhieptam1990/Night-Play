/* 10 trang sổ bài 18 và 10 ô mục lục. */
import { pageScene, why } from "../../core/garden-io-so.js";
import { typeOfOut } from "../levels.js";
import { SRC, INPUTS, VALUES, QUIZ } from "./code.js";

const out = (res) => res.output.trim();
const bad = (res) => res.error.split(":")[0];
const card = (text, kind) => ({ text, kind, sub: kind });
const vars = (id, label, names = {}) => Object.fromEntries(Object.entries(VALUES[id]).map(([k, values]) => [k, { values, init: values[0], label: names[k] || label }]));
const page = (id, name, line, sub, label, view, w) => ({
  id, kind: "code", name, line, sub, vars: vars(id, label), src: SRC[id], scene: pageScene({ src: SRC[id], inputs: INPUTS[id], view, seed: id.length * 7 }), why: w,
});
const quiz = (id, n, q, options, answer, after, view) => ({
  id, kind: "qcode", name: "Gặp trong đề " + n, q, code: QUIZ[id], options, answer, after, wait: "Máy đang chạy…",
  scene: pageScene({ src: () => QUIZ[id], view, quiz: QUIZ[id], seed: n * 11 }),
});

export const PAGES = [
  page("input", "input()", "Chờ người dùng nhập rồi trả về xâu.", "Chữ trong ngoặc là lời nhắc.", "tên gõ vào",
    (v, r) => ({ head: "in ra", lines: [out(r).split("\n").pop().replace("Tên: ", "")], tone: "good", cards: [card(`"${v.ten}"`, "str")], say: `t là <b>"${v.ten}"</b>` }),
    why("Lời nhắc giúp người dùng biết cần nhập gì.")),
  page("text", "Luôn là xâu", "Gõ số thì input() vẫn cho xâu.", "Chạm số để đổi.", "số gõ vào",
    (v, r) => ({ head: "a + b", lines: [out(r)], tone: "bad", cards: [card(`"${v.a}"`, "str"), card(`"${v.a}"`, "str")], say: `in ra <b>${out(r)}</b>` }),
    why("Cộng hai xâu là nối chúng lại: \"5\" + \"5\" thành \"55\".", -0.45)),
  page("cast", "Đổi kiểu", "int() ra số nguyên, float() ra số thực.", "str() đổi ngược lại thành xâu.", "số gõ vào",
    (v, r) => ({ head: "in ra", lines: [out(r)], tone: "good", cards: [card(v.a, "int"), card(Number(v.a).toFixed(1), "float"), card(`"${v.a}"`, "str")],
      say: `in ra <b>${out(r)}</b>` }),
    why("Nhập xong mà muốn tính toán thì bọc int() hoặc float() quanh input().")),
  page("error", "ValueError", "Đổi không được thì máy báo lỗi.", "Chạm xâu để thử.", "xâu",
    (v, r) => (r.error ? { head: bad(r), lines: [`int(${v.x})`], tone: "bad", say: `<b>${bad(r)}</b>` }
      : { head: "đổi được", lines: [out(r)], tone: "good", cards: [card(out(r), "int")], say: `n là <b>${out(r)}</b>` }),
    why('int("10.35") lỗi vì xâu có dấu chấm; float("10.35") thì được.', -0.45)),
  page("cut", "Phần lẻ", "int() của số thực bỏ phần lẻ.", "Không làm tròn.", "số thực",
    (v, r) => ({ head: `int(${v.x})`, lines: [out(r)], tone: "good", cards: [card(v.x, "float"), card(out(r), "int")], say: `còn <b>${out(r)}</b>` }),
    why("12.6 thành 12, không phải 13.")),
  page("types", "Bốn kiểu", "int, float, str, bool.", "Chạm giá trị để soi.", "giá trị",
    (v, r) => ({ head: `type(${v.v})`, lines: [typeOfOut(out(r))], tone: "good", cards: [card(v.v, typeOfOut(out(r)))], say: `<b>${typeOfOut(out(r))}</b>` }),
    why("bool chỉ có hai giá trị: True và False. Phép so sánh cho ra bool.", -0.45)),
  page("print", "print()", "Dấu phẩy chèn một dấu cách.", "Chạm dòng để thêm, bớt.", "số giá trị",
    (v, r) => ({ head: "in ra (␣ là dấu cách)", lines: [out(r).replace(/ /g, "␣")], tone: "good", say: `in ra <b>${out(r)}</b>` }),
    why("Nhiều giá trị in trên cùng một dòng.")),
  quiz("quiz1", 1, "Đoạn này in ra gì?", ["5", "23", "Báo lỗi"], 1, "Hai xâu cộng nhau là nối lại.",
    (v, r) => ({ head: "nối xâu", lines: [out(r)], tone: "good", cards: [card('"2"', "str"), card('"3"', "str")] })),
  quiz("quiz2", 2, "In ra gì?", ["13 8", "12 8", "12 8.0"], 2, "int bỏ phần lẻ, float(8) là số thực.",
    (v, r) => ({ head: "in ra", lines: [out(r)], tone: "good", cards: [card("12", "int"), card("8.0", "float")] })),
  quiz("quiz3", 3, "Dòng này chạy thì sao?", ["In 10", "Báo ValueError", "In 10.35"], 1, "Xâu có dấu chấm không đổi thẳng thành số nguyên.",
    (v, r) => ({ head: bad(r), lines: ['int("10.35")'], tone: "bad" })),
];

const I = {
  ask: '<path d="M4 5h16v11H11l-5 4v-4H4z"/>', str: '<path d="M7 5C4 8 4 16 7 19M17 5c3 3 3 11 0 14M9 12h6"/>',
  cast: '<path d="M4 8h13l-4-4M20 16H7l4 4"/>', err: '<path d="M12 4l9 16H3zM12 10v4M12 17h.1"/>', cut: '<path d="M4 12h16M7 6l10 12"/>',
  kind: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', out: '<path d="M4 5h16v12H4zM8 21h8M8 11h8"/>',
  q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["input", "input()", I.ask, "nhập bàn phím lời nhắc"], ["text", "Là xâu", I.str, "xâu nối 55"], ["cast", "Đổi kiểu", I.cast, "int float str"],
  ["error", "Lỗi đổi", I.err, "valueerror báo lỗi"], ["cut", "Phần lẻ", I.cut, "bỏ phần thập phân"], ["types", "Bốn kiểu", I.kind, "type int float str bool"],
  ["print", "print()", I.out, "in ra dấu cách dấu phẩy"], ["quiz1", "Đề 1", I.q, "gặp trong đề nối xâu"], ["quiz2", "Đề 2", I.q, "gặp trong đề int float"],
  ["quiz3", "Đề 3", I.q, "gặp trong đề lỗi"],
];
