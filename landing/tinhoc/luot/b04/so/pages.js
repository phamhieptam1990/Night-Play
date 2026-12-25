/* Dữ liệu 10 trang sổ bài 4 và 10 ngăn mục lục. */
import { bitScene, posScene, byteScene, quizRead } from "./scene-bits.js";
import { divScene, intScene, quizMax } from "./scene-div.js";
import { ruleScene, addScene, quizAdd } from "./scene-add.js";

export const PAGES = [
  { id: "bit", kind: "big", name: "Bit và byte", line: "Máy tính chỉ dùng hai chữ số: 0 và 1.", sub: "Mỗi chữ số là một bit. Lật thử.",
    scene: bitScene,
    why: { text: "Tắt và bật là hai trạng thái dễ phân biệt nhất. Tám bit gộp lại thành một byte.", view: { yaw: 0.45, pitch: 0.24 } } },
  { id: "pos", kind: "big", name: "Giá trị vị trí", line: "Từ phải sang trái: 1, 2, 4, 8, 16.", sub: "Số là tổng các đĩa bằng 1.",
    scene: posScene,
    why: { text: "Sang trái một vị trí thì giá trị gấp đôi. 10011 = 16 + 2 + 1 = 19.", view: { yaw: -0.4, pitch: 0.24 } } },
  { id: "byte", kind: "steps", name: "Một byte", scene: byteScene,
    steps: [
      { line: "8 bit đều 0: số 0.", state: 0 },
      { line: "8 bit đều 1: số 255, lớn nhất.", state: 1 },
      { line: "1 byte chứa 256 số: 0 đến 255.", state: 2 },
      { line: "255 thêm 1 thì tràn: 8 bit về 0.", state: 3 },
    ],
    why: { text: "8 bit có 2⁸ = 256 cách xếp. Đếm từ 0 nên số lớn nhất là 255 = 2⁸ − 1.", view: { yaw: 0.4, pitch: 0.2 } } },
  { id: "div", kind: "steps", name: "Đổi bằng chia 2", sub: "Chia cho 2, ghi số dư.", scene: divScene,
    steps: [
      { line: "Đổi 19 sang nhị phân.", state: 0 },
      { line: "19 : 2 = 9, dư 1.", state: 1 },
      { line: "9 : 2 = 4, dư 1.", state: 2 },
      { line: "4 : 2 = 2, dư 0.", state: 3 },
      { line: "2 : 2 = 1, dư 0.", state: 4 },
      { line: "1 : 2 = 0, dư 1. Thương 0 thì dừng.", state: 5 },
      { line: "Đọc dư từ dưới lên: 10011. Số 13 ra 1101.", state: 6 },
    ],
    why: { text: "Số dư lần đầu là bit ngoài cùng bên phải, nên phải đọc ngược từ dưới lên.", view: { yaw: 0.45, pitch: 0.24 } } },
  { id: "rule", kind: "compare", name: "Cộng một cột", keepName: true, line: "1 + 1 = 10: viết 0, nhớ 1.", sub: "Chọn một phép để thả bi.",
    scene: ruleScene,
    items: [
      { id: "0+0", name: "0+0", line: "0 + 0 = 0." },
      { id: "0+1", name: "0+1", line: "0 + 1 = 1." },
      { id: "1+0", name: "1+0", line: "1 + 0 = 1." },
      { id: "1+1", name: "1+1", line: "1 + 1 = 10: viết 0, nhớ 1." },
    ],
    why: { text: "Nhị phân không có chữ số 2. Đủ hai là thành một ở cột bên trái.", view: { yaw: -0.4, pitch: 0.22 } } },
  { id: "add", kind: "steps", name: "Cộng nhị phân", sub: "Cộng từng cột, từ phải sang trái.", scene: addScene,
    steps: [
      { line: "Tính 1011 + 110.", state: 0 },
      { line: "Cột 1: 1 + 0 = 1.", state: 1 },
      { line: "Cột 2: 1 + 1 = 10, nhớ 1.", state: 2 },
      { line: "Cột 3: 0 + 1 + nhớ 1 = 10.", state: 3 },
      { line: "Cột 4: 1 + 0 + nhớ 1 = 10.", state: 4 },
      { line: "Số nhớ xuống: 10001.", state: 5 },
    ],
    why: { text: "Giống cộng thập phân, chỉ khác là đủ 2 đã nhớ. Kiểm lại: 11 + 6 = 17.", view: { yaw: 0.45, pitch: 0.24 } } },
  { id: "int", kind: "compare", name: "Số nguyên", keepName: true, line: "Máy lưu số nguyên bằng một dãy bit.", sub: "Chọn một số, xem 8 đèn.",
    scene: intScene,
    items: [
      { id: "5", name: "5", line: "5 lưu là 00000101." },
      { id: "13", name: "13", line: "13 lưu là 00001101." },
      { id: "19", name: "19", line: "19 lưu là 00010011." },
      { id: "53", name: "53", line: "53 lưu là 00110101." },
    ],
    why: { text: "Một byte đủ cho số không âm tới 255. Số lớn hơn thì máy dùng nhiều byte.", view: { yaw: 0.45, pitch: 0.26 } } },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề 1", q: "Số nhị phân 10011 bằng bao nhiêu?", scene: quizRead,
    options: ["19", "13", "35"], answer: 0, wait: "Cộng các đĩa bật…", after: "Lấy 16 + 2 + 1 = 19." },
  { id: "quiz2", kind: "quiz", name: "Gặp trong đề 2", q: "1 byte biểu diễn được số lớn nhất là bao nhiêu?", scene: quizMax,
    options: ["256", "255", "128"], answer: 1, wait: "Bật hết đèn xem…", after: "Có 256 số nhưng đếm từ 0, nên lớn nhất là 255." },
  { id: "quiz3", kind: "quiz", name: "Gặp trong đề 3", q: "11011 + 11010 = ?", scene: quizAdd,
    options: ["110101", "110001", "100101"], answer: 0, wait: "Thả bi từng cột…", after: "Nhớ sang tận cột thứ sáu: 27 + 26 = 53." },
];

const I = {
  bit: '<path d="M8 7a3 3 0 016 0v10a3 3 0 01-6 0zM17 7h3v10"/>', pos: '<path d="M4 20v-4M10 20v-8M16 20V5M3 20h18"/>',
  byte: '<path d="M4 6h16v12H4zM8 6v12M12 6v12M16 6v12"/>', div: '<path d="M5 12h14M12 6.5h.1M12 17.5h.1"/>',
  rule: '<path d="M12 5v14M5 12h14"/>', add: '<path d="M7 4v8M3 8h8M14 17h7M4 20h17M14 7h7"/>',
  int: '<path d="M5 9h14M5 15h14M10 4L8 20M17 4l-2 16"/>', q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["bit", "Bit, byte", I.bit, "0 1 công tắc 8 bit một byte"], ["pos", "Vị trí", I.pos, "giá trị 1 2 4 8 16 19 10011"],
  ["byte", "0…255", I.byte, "256 tràn 11111111 lớn nhất"], ["div", "Chia 2", I.div, "đổi thập phân số dư đọc ngược 13 1101"],
  ["rule", "1 + 1", I.rule, "bảng cộng nhớ"], ["add", "Cộng", I.add, "cộng nhị phân 1011 110 10001"],
  ["int", "Số nguyên", I.int, "lưu dữ liệu số nguyên byte"], ["quiz1", "Đề 1", I.q, "gặp trong đề 10011"],
  ["quiz2", "Đề 2", I.q, "gặp trong đề 255 byte"], ["quiz3", "Đề 3", I.q, "gặp trong đề cộng 11011"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
