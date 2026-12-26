/* Dữ liệu 11 trang sổ bài 21 (ý SGK đối chiếu: docs/STATE-TINHOC-DOT1-D.md) và 11 ô mục lục. */
import { SRC, QUIZ } from "./code.js";
import { whileBins, checkBins, foreverBins, breakBins, forBins, threeBins, chrBins, quiz1Bins, quiz2Bins, quiz3Bins } from "./scenes.js";
import { flowScene } from "./scene-flow.js";

const why = (text, yaw = 0.45, pitch = 0.45) => ({ text, view: { yaw, pitch } });
const flow = (line, node, vars) => ({ line, state: { node, vars } });

export const PAGES = [
  { id: "while", kind: "code", name: "while", line: "Còn đúng điều kiện thì còn lặp.", sub: "Chạm số 20 để đổi.",
    vars: { L: { values: [20, 40, 100], init: 20, label: "giới hạn" } }, src: SRC.while, scene: whileBins,
    why: why("Dùng khi chưa biết trước số vòng. Dòng while có dấu hai chấm, thân vòng lùi vào 4 dấu cách.") },
  { id: "check", kind: "code", name: "Kiểm tra trước", line: "Hỏi điều kiện rồi mới làm.", sub: "Chạm số để đổi mức đầu.",
    vars: { n: { values: [0, 7, 15], init: 0, label: "nước ban đầu" } }, src: SRC.check, scene: checkBins,
    why: why("nuoc = 15 thì 15 < 10 sai ngay, thân vòng không chạy lần nào.", -0.45) },
  { id: "forever", kind: "code", name: "Lặp vô hạn", line: "Biến trong điều kiện phải đổi.", sub: "Chạm dòng cuối để gỡ.",
    vars: { off: { values: [0, 1], init: 0, label: "gỡ dòng k = k + 1" } }, src: SRC.forever, scene: foreverBins,
    why: why("Thân vòng phải có lệnh làm điều kiện có lúc sai. Lỡ lặp mãi thì bấm Ctrl+C.") },
  { id: "break", kind: "code", name: "break", line: "break thoát vòng lặp ngay.", sub: "Chạm số hoặc dòng break.",
    vars: { m: { values: [3, 5, 7], init: 3, label: "số cần tìm" }, no: { values: [0, 1], init: 0, label: "bỏ break" } }, src: SRC.brk, scene: breakBins,
    why: why("Điều kiện k < 9 còn đúng mà vẫn thoát. break cũng dùng được trong for.", -0.45) },
  { id: "forwhile", kind: "code", name: "for, while", line: "Biết số lần: for. Chưa biết: while.", sub: "Chạm dòng lặp để đổi.",
    vars: { f: { values: [0, 1], init: 0, label: "loại vòng" }, n: { values: [3, 4, 5], init: 3, label: "n" } }, src: SRC.forwhile, scene: forBins,
    why: why("for tự tăng k. while thì em phải tự viết k = k + 1.") },
  { id: "three", kind: "code", name: "Ba cấu trúc", line: "Tuần tự, rẽ nhánh, lặp.", sub: "Chạm số đầu để đổi.",
    vars: { x: { values: [2, 5, 10], init: 2, label: "x" } }, src: SRC.three, scene: threeBins,
    why: why("Lệnh gán, print chạy tuần tự; if rẽ nhánh; while và for lặp. Mọi chương trình ghép từ ba loại này.", -0.45) },
  { id: "flow", kind: "steps", name: "Lưu đồ lặp", sub: "Thoi: hỏi. Chữ nhật: làm. Mũi tên ngược: lặp.", scene: flowScene,
    steps: [
      flow("Bắt đầu: S = 0, k = 1. Hỏi 1 < 20? Đúng.", "ask", "S = 0, k = 1"), flow("Thân vòng: cộng k vào S, tăng k.", "body", "S = 1, k = 8"),
      flow("Quay lại hỏi: 8 < 20? Đúng.", "ask", "S = 1, k = 8"), flow("Thân vòng lần hai.", "body", "S = 9, k = 15"),
      flow("Hỏi: 15 < 20? Đúng.", "ask", "S = 9, k = 15"), flow("Thân vòng lần ba.", "body", "S = 24, k = 22"),
      flow("Hỏi: 22 < 20? Sai.", "ask", "S = 24, k = 22"), flow("Ra khỏi vòng, in 24.", "out", "S = 24, k = 22"),
    ] },
  { id: "chr", kind: "code", name: "chr", line: "chr(mã số) cho ra một kí tự.", sub: "Chạm số để đổi mã đầu.",
    vars: { k: { values: [65, 70, 97], init: 65, label: "mã đầu" } }, src: SRC.chr, scene: chrBins,
    why: why('chr(65) là "A", chr(97) là "a". end=" " thay dấu xuống dòng bằng dấu cách nên chữ nằm cùng hàng.') },
  { id: "quiz1", kind: "qcode", name: "Gặp trong đề 1", q: "Đoạn này in ra gì?", code: QUIZ.quiz1,
    scene: quiz1Bins, options: ["3", "5", "7"], answer: 1,
    wait: "Xem k chạy…", after: "k đi 1, 3, 5. 5 < 5 sai nên dừng." },
  { id: "quiz2", kind: "qcode", name: "Gặp trong đề 2", q: "Đoạn này ra sao?", code: QUIZ.quiz2,
    scene: quiz2Bins, options: ["S = 10", "S = 4", "Lặp mãi"], answer: 2,
    wait: "Xem nước dâng…", after: "k không đổi nên k < 5 đúng mãi." },
  { id: "quiz3", kind: "qcode", name: "Gặp trong đề 3", q: "Đoạn này in ra gì?", code: QUIZ.quiz3,
    scene: quiz3Bins, options: ["3", "9", "2"], answer: 0,
    wait: "Chờ break…", after: "k = 3 thì gặp break, thoát ngay." },
];

const I = {
  loop: '<path d="M5 12a7 7 0 0112-5l2 2M19 5v4h-4M19 12a7 7 0 01-12 5l-2-2M5 19v-4h4"/>', q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
  if: '<path d="M12 3l8 9-8 9-8-9z"/>', inf: '<path d="M6 9c4 0 8 6 12 6a3 3 0 000-6c-4 0-8 6-12 6a3 3 0 010-6z"/>',
  out: '<path d="M10 4H5v16h5M9 12h11M16 8l4 4-4 4"/>', two: '<path d="M4 7h12l-3-3M20 17H8l3 3"/>', three: '<path d="M5 6h14M5 12h14M5 18h14"/>',
  chart: '<path d="M8 3h8v5H8zM12 8v4M12 12l4 4-4 4-4-4z"/>', abc: '<path d="M4 18l4-12 4 12M5.5 14h5M15 8v10M15 13c5-2 5 6 0 4"/>',
};
export const ENTRIES = [
  ["while", "while", I.loop, "vòng lặp điều kiện"], ["check", "Hỏi trước", I.if, "kiểm tra trước không lần nào"],
  ["forever", "Vô hạn", I.inf, "lặp mãi ctrl c"], ["break", "break", I.out, "thoát vòng"], ["forwhile", "for/while", I.two, "so sánh số lần biết trước"],
  ["three", "Cấu trúc", I.three, "tuần tự rẽ nhánh lặp"], ["flow", "Lưu đồ", I.chart, "sơ đồ khối hình thoi"],
  ["chr", "chr", I.abc, "kí tự mã end"], ["quiz1", "Đề 1", I.q, "gặp trong đề"], ["quiz2", "Đề 2", I.q, "gặp trong đề vô hạn"],
  ["quiz3", "Đề 3", I.q, "gặp trong đề break"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
