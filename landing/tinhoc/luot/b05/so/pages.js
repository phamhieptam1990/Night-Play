/* Dữ liệu 12 trang sổ bài 5 (đúng nội dung SGK trong ../sotay.js) và 12 ô mục lục. */
import { truthScene, notScene } from "./scene-basic.js";
import { andScene, orScene } from "./scene-gates.js";
import { xorScene } from "./scene-xor.js";
import { tableScene } from "./scene-table.js";
import { exprScene, exam1Scene } from "./scene-wire.js";
import { bitsScene, exam3Scene } from "./scene-bits.js";
import { regionScene } from "./scene-region.js";
import { examScene } from "./scene-exam.js";

export const PAGES = [
  { id: "tf", kind: "big", name: "Đúng, Sai", line: "Dữ liệu lôgic chỉ có hai giá trị: True và False.",
    sub: "Ghi là 1 và 0. Cầu dao đóng là 1, mở là 0.", state: 0, scene: truthScene,
    why: { text: "Mạch trong máy chỉ cần phân biệt có điện hay không, nên 1 và 0 là đủ.", view: { yaw: -0.45, pitch: 0.32 } } },
  { id: "and", kind: "formula", name: "AND", line: "Cả hai cùng đúng thì mới đúng.", sub: "p AND q (p và q): nối tiếp, hở một cái là tắt.",
    formula: { op: "AND", init: [1, 0], fn: (p, q) => p & q }, scene: andScene,
    why: { text: "Điện phải qua lần lượt cả hai chỗ. Trên hình vùng, đó là phần chung của p và q.", view: { yaw: -0.5, pitch: 0.32 } } },
  { id: "or", kind: "big", name: "OR", line: "Một cái đúng là đủ. Chỉ sai khi cả hai cùng sai.",
    sub: "p OR q (p hoặc q): hai làn song song. Chạm bịt, mở.", state: [0, 0], scene: orScene,
    why: { text: "Điện chỉ cần một lối để tới đèn. Trên hình vùng, p OR q là hai vùng gộp lại.", view: { yaw: 0.42, pitch: 0.7 } } },
  { id: "not", kind: "formula", name: "NOT", line: "Phủ định: đúng thành sai, sai thành đúng.", sub: "Đèn hiên: nắng p = 1 thì đèn 0.",
    formula: { op: "NOT", unary: true, init: [1], fn: (p) => 1 - p }, scene: notScene,
    why: { text: "Chỉ có hai giá trị: không phải cái này thì là cái kia. Trên hình vùng, NOT p là ngoài vùng p.", view: { yaw: 0.45, pitch: 0.28 } } },
  { id: "xor", kind: "steps", name: "XOR", toggle: true, sub: "XOR (hoặc loại trừ): p, q khác nhau thì đúng. Gạt đầu nào đèn cũng đổi.",
    scene: xorScene,
    steps: [
      { line: "p = 0, q = 0: giống nhau, tắt.", state: [0, 0] },
      { line: "p = 1, q = 0: khác nhau, sáng.", state: [1, 0] },
      { line: "p = 1, q = 1: giống nhau, tắt.", state: [1, 1] },
      { line: "p = 0, q = 1: khác nhau, sáng.", state: [0, 1] },
    ],
    why: { text: "Gạt một đầu là hai cầu dao từ giống thành lệch, hoặc ngược lại.", view: { yaw: -0.55, pitch: 0.34 } } },
  { id: "table", kind: "compare", name: "Bảng chân trị", line: "Ghi kết quả cho mọi trường hợp của p, q.", sub: "2 × 2 = 4 trường hợp. Chạm một cổng.",
    noRow: true, keepName: true, scene: tableScene,
    items: [
      { id: "AND", name: "AND", line: "Chỉ 1 ô sáng: cả p và q là 1." },
      { id: "OR", name: "OR", line: "Sáng 3 ô: một cái là 1 cũng đủ." },
      { id: "XOR", name: "XOR", line: "Sáng 2 ô: p và q khác nhau." },
      { id: "NOT", name: "NOT p", line: "Phủ định: đảo p, không cần q." },
    ],
    why: { text: "Mỗi biến có 2 giá trị, hai biến thì 2 × 2 = 4. Ba biến là 8.", view: { yaw: 0.4, pitch: 0.2 } } },
  { id: "expr", kind: "big", name: "Biểu thức", line: "Ghép các phép toán, trong ngoặc tính trước.",
    sub: "(A AND B) OR C. Mỗi phép là một cổng. Gạt A, B, C.", state: [1, 0, 0], scene: exprScene,
    why: { text: "Chip nối rất nhiều cổng như vậy. p AND NOT p luôn sai: p không thể vừa đúng vừa sai.", view: { yaw: -0.45, pitch: 0.24 } } },
  { id: "bits", kind: "compare", name: "Dãy bit", keepName: true, line: "Làm từng cặp bit cùng cột.", sub: "1100 và 1010. Chọn một phép.",
    scene: bitsScene,
    items: ["AND", "OR", "XOR"].map((op) => ({ id: op, name: op, line: `${op}: chạy từng cột một.` })),
    why: { text: "Các cột không ảnh hưởng nhau: mỗi cột là một phép lôgic riêng.", view: { yaw: 0.45, pitch: 0.2 } } },
  { id: "region", kind: "compare", name: "Vùng p, q", keepName: true, line: "Vẽ p và q thành hai vùng.", sub: "Chọn phép để tô. Chạm một chỗ để thử.",
    scene: regionScene,
    items: [
      { id: "AND", name: "AND", line: "AND là phần chung của hai vùng." },
      { id: "OR", name: "OR", line: "OR là gộp cả hai vùng." },
      { id: "XOR", name: "XOR", line: "XOR là gộp lại, bỏ phần chung." },
      { id: "NOT", name: "NOT p", short: "NOT", line: "NOT p là phần ngoài vùng p." },
    ] },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề 1", q: "p = True, q = False. Vậy (p OR q) AND NOT q là?", scene: exam1Scene,
    options: ["True", "False"], answer: 0, after: "NOT q = 1, nên 1 AND 1 = 1." },
  { id: "quiz2", kind: "quiz", name: "Gặp trong đề 2", q: "Đèn sáng khi (A AND B) OR C. A đóng, B mở, C mở.", scene: examScene,
    options: ["Đèn sáng", "Đèn tắt"], answer: 1, after: "A AND B = 0, rồi 0 OR 0 = 0." },
  { id: "quiz3", kind: "quiz", name: "Gặp trong đề 3", q: "1100 XOR 1010 ra dãy bit nào?", scene: exam3Scene, wait: "Máy đang chạy từng cột…",
    options: ["1000", "1110", "0110"], answer: 2, after: "Cột nào hai bit khác nhau thì ra 1." },
];

const C = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const D = (d) => `<path d="${d}"/>`;
const ASK = D("M9 8.5a3 3 0 115 2.2c-1.3.9-2 1.6-2 3.3M12 19h.01");
export const ENTRIES = [
  { label: "Đúng, Sai", id: "tf", key: "true false 1 0 dữ liệu lôgic", icon: D("M5 8l3-2v12M16 6a4 4 0 014 4v4a4 4 0 01-8 0v-4a4 4 0 014-4z") },
  { label: "AND", id: "and", key: "và nối tiếp", icon: D("M6 5h6a7 7 0 010 14H6zM2 9h4M2 15h4M19 12h3") },
  { label: "OR", id: "or", key: "hoặc song song", icon: D("M2 12h3c4 0 3-6 7-6s3 6 7 6h3M5 12c4 0 3 6 7 6s3-6 7-6") },
  { label: "NOT", id: "not", key: "phủ định đảo trăng mặt trời", icon: C(7, 12, 4) + D("M21 6a7 7 0 100 12 8 8 0 010-12z") },
  { label: "XOR", id: "xor", key: "loại trừ cầu thang", icon: D("M3 20h5v-5h5v-5h5V5h3") },
  { label: "Bảng chân trị", id: "table", key: "p q and or xor not", icon: D("M4 4h16v16H4zM4 12h16M12 4v16") },
  { label: "Biểu thức", id: "expr", key: "ngoặc cổng mạch", icon: D("M7 4c-4 4-4 12 0 16M17 4c4 4 4 12 0 16M9 12h6M12 9v6") },
  { label: "Dãy bit", id: "bits", key: "byte 1100 1010", icon: D("M4 5v5M9 5h3v5H9zM16 5v5M4 14h3v5H4zM11 14v5M15 14h3v5h-3z") },
  { label: "Vùng p, q", id: "region", key: "miền hình tròn giao hợp", icon: C(9, 12, 6) + C(15, 12, 6) },
  { label: "Đề 1", id: "quiz1", key: "gặp trong đề true false", icon: ASK },
  { label: "Đề 2", id: "quiz2", key: "gặp trong đề đèn", icon: ASK },
  { label: "Đề 3", id: "quiz3", key: "gặp trong đề dãy bit", icon: ASK },
];
