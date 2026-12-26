/* Dữ liệu 9 trang sổ bài 1 và 9 ô mục lục. */
import { dataScene, infoScene, procScene, ctxScene, bitScene, unitScene, quizKB, quizMB, quizCtx } from "./scenes.js";

export const PAGES = [
  { id: "data", kind: "compare", name: "Dữ liệu", keepName: true, line: "Số, chữ, âm, hình còn rời rạc.", sub: "Chọn một kiểu.", scene: dataScene,
    items: [
      { id: "so", name: "Số", line: "39: một con số." },
      { id: "chu", name: "Chữ", line: "h: một chữ cái." },
      { id: "am", name: "Âm", line: "Một tiếng nhạc." },
      { id: "hinh", name: "Hình", line: "Một tấm ảnh." },
    ],
    why: { text: "Dữ liệu tự nó chưa cho biết điều gì. Kí hiệu, dấu câu cũng là dữ liệu.", view: { yaw: 0.35, pitch: 0.22 } } },
  { id: "info", kind: "compare", name: "Thông tin", keepName: true, line: "Thông tin là ý nghĩa rút ra từ dữ liệu.", sub: "Đổi phông thử.",
    scene: infoScene,
    items: [
      { id: "troi", name: "Thời tiết", line: "39°C: trời nắng gắt." },
      { id: "kham", name: "Phòng khám", line: "39°C: đang sốt." },
    ],
    why: { text: "Cùng con số 39, đặt vào bối cảnh khác thì cho thông tin khác.", view: { yaw: -0.35, pitch: 0.2 } } },
  { id: "proc", kind: "steps", name: "Xử lí", sub: "Tiếp nhận, xử lí, đưa ra.", scene: procScene,
    steps: [
      { line: "Tiếp nhận: bốn điểm vào máy.", state: 0 },
      { line: "Xử lí: cộng rồi chia 4.", state: 1 },
      { line: "Đưa ra: 7,5, học khá.", state: 2 },
    ],
    why: { text: "Xử lí là tính toán, so sánh, sắp xếp để dữ liệu thành thông tin.", view: { yaw: 0.35, pitch: 0.22 } } },
  { id: "ctx", kind: "compare", name: "Đủ dữ liệu", keepName: true, line: "Thiếu dữ liệu thì dễ kết luận sai.", sub: "Thử bớt điểm.", scene: ctxScene,
    items: [
      { id: "du", name: "Đủ", line: "7, 9, 6, 8: trung bình 7,5." },
      { id: "thieu", name: "Bớt 9", line: "Còn 7, 6, 8: trung bình 7,0." },
      { id: "het", name: "Hết", line: "Không còn điểm: không xác định." },
    ],
    why: { text: "Máy vẫn ra số khi thiếu dữ liệu, nhưng số đó không nói đúng về em.", view: { yaw: -0.3, pitch: 0.2 } } },
  { id: "bit", kind: "compare", name: "Bit, byte", keepName: true, line: "Máy giữ mọi dữ liệu bằng bit 0 và 1.", sub: "Chọn một phím.", scene: bitScene,
    items: [
      { id: "h", name: "h", line: "h là 01101000." },
      { id: "i", name: "i", line: "i là 01101001." },
      { id: "A", name: "A", line: "A là 01000001." },
    ],
    why: { text: "8 bit là 1 byte. Ba chữ này mỗi chữ chiếm 1 byte; nhiều chữ có dấu cần hơn 1 byte.", view: { yaw: 0.3, pitch: 0.2 } } },
  { id: "unit", kind: "steps", name: "Đơn vị", sub: "Từ byte trở lên, mỗi bậc gấp 1024.", scene: unitScene,
    steps: [
      { line: "bit: nhỏ nhất, 0 hoặc 1.", state: 0 },
      { line: "1 byte = 8 bit.", state: 1 },
      { line: "1 KB = 1024 byte.", state: 2 },
      { line: "1 MB = 1024 KB.", state: 3 },
      { line: "1 GB = 1024 MB, rồi tới TB.", state: 4 },
    ],
    why: { text: "1024 = 2 mũ 10. Máy đếm theo hai nên bậc đơn vị là luỹ thừa của 2.", view: { yaw: -0.35, pitch: 0.22 } } },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề 1", q: "1 KB bằng bao nhiêu byte?", scene: quizKB,
    options: ["1000", "1024", "8"], answer: 1, wait: "Đếm thùng…", after: "1 KB = 1024 byte." },
  { id: "quiz2", kind: "quiz", name: "Gặp trong đề 2", q: "2 MB bằng bao nhiêu KB?", scene: quizMB,
    options: ["2048", "2000", "1026"], answer: 0, wait: "Nhân lên…", after: "2 × 1024 = 2048 KB." },
  { id: "quiz3", kind: "quiz", name: "Gặp trong đề 3", q: "Con số 39 đứng một mình là gì?", scene: quizCtx,
    options: ["Thông tin", "Dữ liệu", "Đơn vị"], answer: 1, wait: "Gạt phông…", after: "Chưa có bối cảnh nên mới là dữ liệu." },
];

const I = {
  data: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>', info: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3 11v1h6v-1a6 6 0 00-3-11z"/>',
  proc: '<path d="M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2"/>', ctx: '<path d="M4 6h16v12H4zM4 15l5-5 4 4 3-3 4 4"/>',
  bit: '<path d="M8 7a3 3 0 016 0v10a3 3 0 01-6 0zM17 7h3v10"/>', unit: '<path d="M4 20h3v-4h3v-4h3V8h3V4h4"/>',
  q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["data", "Dữ liệu", I.data, "số chữ âm hình kí hiệu"], ["info", "Thông tin", I.info, "ý nghĩa bối cảnh 39"],
  ["proc", "Xử lí", I.proc, "tiếp nhận xử lí đưa ra 7,5"], ["ctx", "Thiếu", I.ctx, "đủ dữ liệu sai không xác định"],
  ["bit", "Bit", I.bit, "byte kí tự 01101000"], ["unit", "Đơn vị", I.unit, "KB MB GB TB 1024"],
  ["quiz1", "Đề 1", I.q, "gặp trong đề KB"], ["quiz2", "Đề 2", I.q, "gặp trong đề MB"], ["quiz3", "Đề 3", I.q, "gặp trong đề 39 dữ liệu"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
