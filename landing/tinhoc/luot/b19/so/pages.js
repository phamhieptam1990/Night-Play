/* Dữ liệu 13 trang sổ bài 19 (ý SGK đối chiếu: docs/STATE-TINHOC-DOT1-D.md) và 13 ô mục lục. */
import { SRC, QUIZ } from "./code.js";
import { forkScene, boolScene, logicScene, quizBool } from "./scene-lamps.js";
import { oneBed, flagBeds } from "./scene-beds.js";
import { elifStairs, quizStairs, chartScene } from "./scene-stairs.js";
import { evenScene, quizPairs, coinScene, calendarScene } from "./scene-things.js";

const fork = (line, sky, at) => ({ line, state: { sky, at } });
const chart = (line, k, at, path) => ({ line, state: { k, at, path } });

export const PAGES = [
  { id: "branch", kind: "steps", name: "Rẽ nhánh", sub: "Đúng hay sai quyết định đường đi.", scene: forkScene,
    steps: [
      fork("Chương trình tới ngã ba: trời mưa?", "mưa", "ask"),
      fork("True: đi đường nghỉ, trú mưa.", "mưa", "yes"),
      fork("Hôm khác trời nắng, hỏi lại.", "nắng", "ask"),
      fork("False: đi đường tưới cây.", "nắng", "no"),
    ] },
  { id: "bool", kind: "code", name: "True / False", line: "Biểu thức lôgic cho True hoặc False.", sub: "Chạm số và dấu để đổi.",
    vars: { a: { values: [3, 4, 5, 6, 7, 100], init: 4, label: "a" }, op: { values: ["==", "!=", "<", "<=", ">", ">="], init: "==", label: "dấu so sánh" } },
    src: SRC.bool, scene: boolScene,
    why: { text: "== để hỏi bằng nhau, = để gán. a % 2 == 0: a chia 2 dư 0 nên chẵn. Số 5 khác xâu \"5\".", view: { yaw: 0.45, pitch: 0.3 } } },
  { id: "logic", kind: "compare", name: "and, or, not", keepName: true, line: "Ghép điều kiện.", sub: "Chạm đèn p, q để đổi.",
    scene: logicScene,
    items: [
      { id: "and", name: "and", line: "and: cả hai True mới True." },
      { id: "or", name: "or", line: "or: một cái True là True." },
      { id: "not", name: "not", line: "not: đảo True thành False." },
    ],
    why: { text: "5 > 3 and 2 > 4 là False. 5 > 3 or 2 > 4 là True. not (2 > 4) là True.", view: { yaw: -0.45, pitch: 0.35 } } },
  { id: "if", kind: "code", name: "Lệnh if", line: "Điều kiện True thì chạy khối lùi vào.", sub: "Sau điều kiện có dấu hai chấm.",
    vars: { dat: { values: [20, 40, 50, 70], init: 20, label: "độ ẩm đất" } }, src: SRC.if, scene: oneBed,
    why: { text: "False thì khối lệnh bị bỏ qua, máy chạy tiếp lệnh sau đó.", view: { yaw: 0.45, pitch: 0.55 } } },
  { id: "else", kind: "code", name: "if - else", line: "True đi nhánh if, False đi nhánh else.", sub: "Chia 2 dư 0 là số chẵn.",
    vars: { n: { values: [4, 7, 12, 17], init: 7, label: "n" } }, src: SRC.else, scene: evenScene,
    why: { text: "Ví dụ mua cam: dưới 5 kg giá 12000 đồng một cân, còn lại (else) 10000 đồng.", view: { yaw: 0.45, pitch: 0.2 } } },
  { id: "elif", kind: "code", name: "if - elif - else", line: "Thử từ trên xuống, gặp True đầu tiên thì dừng.",
    vars: { dat: { values: [15, 40, 70], init: 40, label: "độ ẩm đất" } }, src: SRC.elif, scene: elifStairs,
    why: { text: "Đặt dat < 50 lên trước thì đất 15 lọt vào đó, không bao giờ tới dat < 30.", view: { yaw: -0.45, pitch: 0.3 } } },
  { id: "indent", kind: "code", name: "Thụt lề", line: "Lùi vào 4 dấu cách: lệnh thuộc nhánh.", sub: "Chạm dòng cam_co() để dời.",
    vars: { in: { values: [0, 1], init: 1, label: "cam_co trong if" } }, src: SRC.indent, scene: flagBeds,
    why: { text: "Python không dùng ngoặc gói khối lệnh mà nhìn chỗ thụt lề. Các lệnh cùng khối lùi bằng nhau.", view: { yaw: 0.45, pitch: 0.65 } } },
  { id: "chart", kind: "steps", name: "Lưu đồ rẽ nhánh", sub: "Thoi: hỏi. Chữ nhật: làm.", scene: chartScene,
    steps: [
      chart("Nhập k = 80 vào đầu lưu đồ.", 80, "top", []),
      chart("Hỏi k ≤ 50? Sai.", 80, "d1", [0]),
      chart("Sang hình thoi thứ hai: k ≤ 100? Đúng.", 80, "d2", [0, 2]),
      chart("Vào ô bậc 2. Không đi nhánh khác.", 80, "r2", [0, 2, 3]),
      chart("k = 120: cả hai đều sai, vào bậc 3.", 120, "r3", [0, 2, 4]),
      chart("k = 40: đúng ngay câu đầu, bậc 1.", 40, "r1", [0, 1]),
    ] },
  { id: "money", kind: "code", name: "Tiền điện", line: "Giá theo bậc: mỗi bậc một đơn giá.", sub: "Một đồng xu là 10 số điện.",
    vars: { k: { values: [40, 50, 80, 100, 120], init: 80, label: "số kWh" } }, src: SRC.money, scene: coinScene,
    why: { text: "1,678; 1,734; 2,014 nghìn một số, là giá trong sách chứ không phải giá hiện hành.", view: { yaw: 0.45, pitch: 0.3 } } },
  { id: "year", kind: "code", name: "Năm nhuận", line: "Chia hết cho 400, hoặc cho 4 mà không cho 100.",
    vars: { n: { values: [1900, 2000, 2024, 2025], init: 2024, label: "năm" } }, src: SRC.year, scene: calendarScene,
    why: { text: "1900 chia hết cho 4 nhưng cũng chia hết cho 100, lại không chia hết cho 400: không nhuận.", view: { yaw: 0.45, pitch: 0.2 } } },
  { id: "quiz1", kind: "qcode", name: "Gặp trong đề 1", q: "Hai dòng này in ra gì?", code: QUIZ.quiz1,
    scene: quizBool, options: ["False, True", "True, False", "False, False"], answer: 0,
    wait: "Xem hai đèn…", after: "and thiếu một vế đúng; not đảo False thành True." },
  { id: "quiz2", kind: "qcode", name: "Gặp trong đề 2", q: "k = 80 thì in gì?", code: QUIZ.quiz2,
    scene: quizStairs, options: ["bậc 1", "bậc 2", "bậc 3"], answer: 1,
    wait: "Xem bi rơi…", after: "80 > 50 nên qua bậc 1; 80 ≤ 100 nên dừng ở elif." },
  { id: "quiz3", kind: "qcode", name: "Gặp trong đề 3", q: "Chạy đoạn này, máy in gì?", code: QUIZ.quiz3,
    scene: quizPairs, options: ["Số lẻ.", "Số chẵn.", "Cả hai"], answer: 0,
    wait: "Xem xếp từng cặp…", after: "17 chia 2 dư 1; if-else chỉ chạy một nhánh." },
];

const I = {
  fork: '<path d="M12 21v-7M12 14L5 7M12 14l7-7M5 12V7h5M19 12V7h-5"/>',
  lamp: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10c1 1 1 2 1 2h6s0-1 1-2a6 6 0 00-4-10z"/>',
  and: '<path d="M6 4h5a8 8 0 010 16H6zM2 9h4M2 15h4M19 12h3"/>', if: '<path d="M12 3l8 9-8 9-8-9z"/>',
  two: '<path d="M12 4v5M12 9l-6 5v5M12 9l6 5v5"/>', steps: '<path d="M3 6h7v5h6v5h5"/>', tab: '<path d="M3 6h18M10 12h11M10 18h11M3 12l3 3-3 3"/>',
  chart: '<path d="M8 3h8v5H8zM12 8v4M12 12l4 4-4 4-4-4z"/>', coin: '<path d="M4 7c0-4 16-4 16 0s-16 4-16 0v10c0 4 16 4 16 0V7M4 12c0 4 16 4 16 0"/>',
  cal: '<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/>', q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["branch", "Rẽ nhánh", I.fork, "chọn đường theo điều kiện đúng sai"], ["bool", "True/False", I.lamp, "biểu thức lôgic so sánh bằng khác lớn bé chia dư"],
  ["logic", "and or not", I.and, "và hoặc phủ định"], ["if", "if", I.if, "câu lệnh điều kiện khối lệnh hai chấm"],
  ["else", "if else", I.two, "chẵn lẻ nhánh còn lại"], ["elif", "elif", I.steps, "nhiều nhánh thứ tự từ trên xuống"],
  ["indent", "Thụt lề", I.tab, "lùi vào 4 dấu cách khối lệnh"], ["chart", "Lưu đồ", I.chart, "sơ đồ khối hình thoi"],
  ["money", "Giá điện", I.coin, "tiền điện bậc kwh"], ["year", "Năm nhuận", I.cal, "400 100 4 lịch tháng 2"],
  ["quiz1", "Đề 1", I.q, "gặp trong đề and not"], ["quiz2", "Đề 2", I.q, "gặp trong đề elif"], ["quiz3", "Đề 3", I.q, "gặp trong đề chẵn lẻ"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
