/* Dữ liệu 13 trang sổ bài 20 (đúng nội dung SGK trong ../sotay.js) và 13 luống mục lục. */
import { run, outcome } from "../../core/py.js";
import { SRC } from "./code.js";
import { forScene, ifScene, quizGarden } from "./scene-garden.js";
import { rangeScene, ladderScene } from "./scene-range.js";
import { tubeScene, indentScene } from "./scene-water.js";
import { sumScene, quizSum, towerScene, divsScene } from "./scene-sum.js";
import { flowScene } from "./scene-flow.js";

const nums = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const flow = (line, node, done) => ({ line, state: { node, done } });
const sum = (line, s, tag = `S = ${s}`) => ({ line, state: { s, tag } });
const planted = (src) => Object.keys(outcome(run(src)).planted);

const Q1 = 'for i in range(2, 6):\n    toi(i)\n    trong()\n    print(i, end=" ")';
const Q3 = "n = 10\ncount = 0\nfor k in range(1, n):\n    if n % k == 0:\n        toi(k)\n        trong()\n        count = count + 1\nprint(count)";

export const PAGES = [
  { id: "for", kind: "code", name: "Vòng lặp for", line: "Lặp một khối lệnh, số lần biết trước.",
    sub: "Hai dòng lùi vào thay cho cả chục lần viết tay.", vars: { n: { values: [3, 6, 9, 12], init: 12, label: "số lần" } },
    src: SRC.for, scene: forScene,
    why: { text: "Viết một lần thì sửa cũng một chỗ. Muốn 1000 cây chỉ cần đổi một con số.", view: { yaw: 0.45, pitch: 0.8 } } },
  { id: "range", kind: "code", name: "range(n)", line: "n số, bắt đầu từ 0: 0, 1, …, n − 1.",
    vars: { n: { values: nums(0, 9), init: 4, label: "n" } }, src: SRC.range, scene: rangeScene,
    why: { text: "n không có trong dãy. Nhờ bắt đầu từ 0 mà vẫn đủ n số. n ≤ 0 thì dãy rỗng.", view: { yaw: 0.4, pitch: 1.0 } } },
  { id: "ivar", kind: "compare", name: "Biến đếm i", keepName: true, line: "Mỗi vòng i nhận số kế tiếp, rồi mới chạy thân.",
    sub: "Chọn lượng nước mỗi ô.", scene: tubeScene,
    items: [
      { id: "same", name: "tuoi(i)", line: "tuoi(i): vòng đầu i = 0, tưới 0 lít." },
      { id: "plus", name: "tuoi(i + 1)", line: "tuoi(i + 1): cây đầu cũng được 1 lít." },
    ],
    why: { text: "Hết vòng, i còn giữ số cuối. Gán lại i trong thân không đổi được dãy đã tạo.", view: { yaw: 0.45, pitch: 0.25 } } },
  { id: "range2", kind: "code", name: "range(a, b)", line: "Từ a, dừng trước b.",
    vars: { a: { values: nums(0, 8), init: 2, label: "a" }, b: { values: nums(0, 9), init: 7, label: "b" } }, src: SRC.range2, scene: ladderScene,
    why: { text: "Lặp b − a lần. Ngoài bài: range(a, b, c) nhảy c bước, c âm đếm lùi, c = 0 báo lỗi.", view: { yaw: -0.5, pitch: 0.28 } } },
  { id: "indent", kind: "code", name: "Thụt lề", line: "Sau dấu hai chấm, lệnh lùi vào mới được lặp.", sub: "Chạm dòng hat() để dời.",
    vars: { in: { values: [0, 1], init: 1, label: "hat() trong vòng" } }, src: SRC.indent, scene: indentScene,
    why: { text: "Python không dùng ngoặc để gói khối lệnh mà dùng thụt lề, thường là 4 dấu cách.", view: { yaw: 0.45, pitch: 0.6 } } },
  { id: "sum", kind: "steps", name: "Cộng dồn", sub: "S = 0 trước vòng, mỗi vòng S = S + i.", scene: sumScene,
    steps: [
      sum("Trước vòng lặp: S = 0, bình rỗng.", 0),
      sum("i = 1: S = 0 + 1 = 1.", 1), sum("i = 2: S = 1 + 2 = 3.", 3), sum("i = 3: S = 3 + 3 = 6.", 6),
      sum("i = 4: S = 6 + 4 = 10.", 10), sum("i = 5: S = 10 + 5 = 15.", 15),
      sum("Ra khỏi vòng mới in: print(S) cho 15.", 15, "in ra: 15"),
      { line: "Đặt S = 0 trong vòng: vòng nào cũng đổ đi, chỉ còn 5.", state: { s: 5, tag: "in ra: 5", only: 5 } },
    ] },
  { id: "prod", kind: "compare", name: "Tổng, tích", keepName: true, line: "Cùng một kiểu dồn, khác phép tính.", sub: "Chọn một kiểu, với k từ 1 tới 4.",
    scene: towerScene,
    items: [
      { id: "sum", name: "Tổng", line: "S = S + k, bắt đầu từ 0." },
      { id: "prod", name: "Tích", line: "tich = tich * k, bắt đầu từ 1." },
      { id: "inv", name: "Nghịch đảo", short: "1/k", line: "S = S + 1 / k: tổng nghịch đảo, ra số thực." },
    ],
    why: { text: "Tích mà bắt đầu từ 0 thì nhân mãi vẫn là 0, nên phải đặt tich = 1.", view: { yaw: 0.45, pitch: 0.3 } } },
  { id: "ifs", kind: "code", name: "for và if", line: "if trong for: đúng điều kiện mới làm.", sub: "i % k == 0: i chia hết cho k.",
    vars: { n: { values: [6, 9, 12], init: 12, label: "n" }, k: { values: [2, 3, 4, 5], init: 4, label: "k" } }, src: SRC.ifs, scene: ifScene,
    why: { text: "dem += 1 nghĩa là dem = dem + 1: mỗi số đạt điều kiện đếm thêm một.", view: { yaw: -0.45, pitch: 1.0 } } },
  { id: "divs", kind: "code", name: "Liệt kê ước", line: "k chia hết n thì k là ước của n.", sub: 'end=" " giữ các số trên một dòng.',
    vars: { n: { values: [6, 9, 10, 12], init: 12, label: "n" } }, src: SRC.divs, scene: divsScene,
    why: { text: "Bình thường print xuống dòng sau mỗi lần in. end=\" \" thay dấu xuống dòng bằng dấu cách.", view: { yaw: 0.45, pitch: 0.24 } } },
  { id: "flow", kind: "steps", name: "Lưu đồ lặp", sub: "Thoi: hỏi. Chữ nhật: làm. Mũi tên ngược: lặp.", scene: flowScene,
    steps: [
      flow("Còn số trong dãy? Còn: i = 0.", "ask", 0), flow("Thân vòng lặp: tới ô 0, tưới.", "body", 1),
      flow("Quay lại hỏi. Còn: i = 1.", "ask", 1), flow("Thân vòng lặp: tới ô 1, tưới.", "body", 2),
      flow("Quay lại hỏi. Còn: i = 2.", "ask", 2), flow("Thân vòng lặp: tới ô 2, tưới.", "body", 3),
      flow("Quay lại hỏi. Hết số rồi!", "ask", 3), flow("Hết thì ra khỏi vòng lặp.", "out", 3),
    ] },
  { id: "quiz1", kind: "qcode", name: "Gặp trong đề 1", q: "Đoạn mã này in ra gì?", code: ["for i in range(2, 6):", '    print(i, end=" ")'],
    scene: quizGarden(Q1, (o) => o.printed.trim(), 0.34), options: ["2 3 4 5", "2 3 4 5 6", "0 1 2 3 4 5"], answer: 0,
    wait: "Xem robot chạy nha…", after: "Dãy bắt đầu từ 2 và dừng trước 6." },
  { id: "quiz2", kind: "qcode", name: "Gặp trong đề 2", q: "S in ra là bao nhiêu?", code: ["S = 0", "for k in range(1, 5):", "    S = S + k", "print(S)"],
    scene: quizSum, options: ["10", "15", "4"], answer: 0, wait: "Xem quả rơi vào bình…", after: "1 + 2 + 3 + 4, không có 5." },
  { id: "quiz3", kind: "qcode", name: "Gặp trong đề 3", q: "Với n = 10, count bằng mấy?",
    code: ["count = 0", "for k in range(1, n):", "    if n % k == 0:", "        count = count + 1", "print(count)"],
    scene: quizGarden(Q3, () => `count = ${planted(Q3).length}`, -0.3), options: ["3", "4", "2"], answer: 0,
    wait: "Xem robot thử từng số…", after: "Ô 1, 2, 5 được trồng: các ước nhỏ hơn 10." },
];

const I = {
  loop: '<path d="M17 4l3 3-3 3M20 7H8a4 4 0 00-4 4M7 20l-3-3 3-3M4 17h12a4 4 0 004-4"/>',
  steps: '<path d="M3 20h5v-5h5v-5h5V5h3"/>', count: '<path d="M6 20v-4M12 20v-9M18 20V4"/>',
  ladder: '<path d="M7 3v18M17 3v18M7 8h10M7 13h10M7 18h10"/>', tab: '<path d="M3 6h18M10 12h11M10 18h11M3 12l3 3-3 3"/>',
  jar: '<path d="M7 3h10M8 3v3a5 5 0 00-2 4v10h12V10a5 5 0 00-2-4V3M6 14h12"/>', times: '<path d="M6 6l12 12M18 6L6 18"/>',
  branch: '<path d="M12 3l8 9-8 9-8-9z"/>', div: '<path d="M5 12h14M12 6h.1M12 18h.1"/>',
  flow: '<path d="M8 3h8v5H8zM12 8v5M12 13l5 4-5 4-5-4z"/>', q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["for", "for", I.loop, "vòng lặp số lần biết trước khối lệnh"], ["range", "range(n)", I.steps, "dãy số từ 0 rỗng"],
  ["ivar", "Biến i", I.count, "biến đếm giá trị cuối"], ["range2", "a, b", I.ladder, "range bắt đầu dừng trước bước rỗng"],
  ["indent", "Thụt lề", I.tab, "dấu hai chấm khối lệnh"], ["sum", "Cộng dồn", I.jar, "tổng S gán trước vòng"],
  ["prod", "Tích, 1/k", I.times, "tich nghịch đảo nhân"], ["ifs", "for + if", I.branch, "điều kiện chia hết đếm dem"],
  ["divs", "Ước số", I.div, "liệt kê print end một dòng"], ["flow", "Lưu đồ", I.flow, "sơ đồ khối hình thoi quay lại"],
  ["quiz1", "Đề 1", I.q, "gặp trong đề in ra"], ["quiz2", "Đề 2", I.q, "gặp trong đề tổng S"], ["quiz3", "Đề 3", I.q, "gặp trong đề count ước"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
