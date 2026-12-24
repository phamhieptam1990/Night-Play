/* Dữ liệu 12 trang sổ bài 3 (đúng nội dung SGK trong ../sotay.js) và 12 ngăn mục lục. */
import { typeScene, groupScene, numScene } from "./scene-machine.js";
import { charScene, asciiScene, quizAscii } from "./scene-text.js";
import { bitScene, quizBits } from "./scene-bits.js";
import { pipeScene, byteScene, quizByte } from "./scene-send.js";
import { cardScene } from "./scene-card.js";

export const PAGES = [
  { id: "type", kind: "compare", name: "Kiểu dữ liệu", keepName: true, noRow: true, line: "Cùng là 2, khác máy thì khác đáp án.",
    sub: "Chạm một máy. Kiểu quyết định cách lưu và phép xử lí.", scene: typeScene,
    items: [
      { id: "so", name: "Máy số", line: "Máy số cộng thật: 2 + 2 ra 4." },
      { id: "chu", name: "Máy chữ", line: 'Máy chữ dán lại: "2" + "2" ra "22".' },
    ],
    why: { text: '"12" + "3" ra "123", còn 12 + 3 ra 15. Lấy số cộng chữ thì máy báo lỗi.', view: { yaw: 0.45, pitch: 0.35 } } },
  { id: "groups", kind: "compare", name: "Bốn nhóm", keepName: true, noRow: true, line: "Số, văn bản, lôgic và đa phương tiện.",
    sub: "Chạm một máy để thả đồ vào.", scene: groupScene,
    items: [
      { id: "so", name: "Số", line: "Số: điểm 8,5, lớp 36 bạn." },
      { id: "vb", name: "Văn bản", line: "Văn bản: tên bạn, câu chào." },
      { id: "lg", name: "Lôgic", line: "Lôgic: chỉ Đúng hoặc Sai." },
      { id: "dpt", name: "Đa phương tiện", line: "Đa phương tiện: ảnh, âm thanh." },
    ],
    why: { text: "Ảnh và âm thanh cũng mã hoá thành dãy bit. Đem dãy đó đọc như chữ chỉ ra kí tự lạ.", view: { yaw: -0.4, pitch: 0.3 } } },
  { id: "num", kind: "compare", name: "Số nguyên, số thực", keepName: true, line: "Có phần lẻ hay không?",
    sub: "Chạm bạn thợ để đổi chiều cao.", scene: numScene,
    items: [
      { id: "int", name: "Số nguyên", line: "Số nguyên không có phần lẻ: lớp 36 bạn." },
      { id: "float", name: "Số thực", line: "Số thực có phần thập phân: cao 1,52 m." },
    ],
    why: { text: "Máy lưu hai loại khác nhau. int(1.52) bỏ phần lẻ, còn 1. Python viết số thực bằng dấu chấm.", view: { yaw: 0.5, pitch: 0.3 } } },
  { id: "chars", kind: "big", name: "Dãy kí tự", line: "Văn bản là một dãy kí tự.", sub: "Chạm từng khối để đếm, hoặc chạm cưa.",
    scene: charScene,
    why: { text: "Số 10 trong câu chỉ là hai kí tự 1 và 0, không đem cộng được.", view: { yaw: 0.45, pitch: 0.2 } } },
  { id: "ascii", kind: "compare", name: "Mã ASCII", keepName: true, line: "Mỗi kí tự được lưu bằng một mã số.",
    sub: "Chọn kí tự, hoặc gạt cần hoa / thường.", scene: asciiScene,
    items: [
      { id: "A", name: "A", line: "A = 65 trong bảng mã ASCII." },
      { id: "a", name: "a", line: "a = 97: lệch A đúng 32." },
      { id: "0", name: "0", line: "Kí tự 0 có mã 48." },
      { id: " ", name: "Dấu cách", short: "␣", line: "Dấu cách cũng có mã: 32." },
    ],
    why: { text: "Chữ liền nhau thì mã liền nhau: C 67, G 71, K 75. Chữ hoa đứng trước chữ thường.", view: { yaw: -0.35, pitch: 0.25 } } },
  { id: "bits", kind: "big", name: "7 bit, 8 bit", line: "ASCII gốc 7 bit: 128 kí tự. Mở rộng 8 bit: 256.", sub: "Bật đèn 64 và 1 để ghép A.",
    scene: bitScene,
    why: { text: "Mỗi đèn là một bit: bật là 1, tắt là 0. Thêm một bit thì số cách xếp gấp đôi.", view: { yaw: 0.5, pitch: 0.2 } } },
  { id: "unicode", kind: "compare", name: "Unicode", keepName: true, line: "ASCII không đủ chỗ cho chữ Việt có dấu.",
    sub: "Chọn bảng mã rồi xem máy bạn đọc gì.", scene: pipeScene,
    items: [
      { id: "ascii", name: "ASCII", line: "ASCII chỉ 128 kí tự: chữ có dấu bị mất." },
      { id: "uni", name: "Unicode", line: "Unicode: bảng mã chung cho mọi ngôn ngữ." },
    ],
    why: { text: "Dùng chung bảng mã thì tin nhắn có dấu gửi sang máy bạn vẫn đọc đúng.", view: { yaw: 0.45, pitch: 0.3 } } },
  { id: "utf8", kind: "compare", name: "UTF-8", keepName: true, line: "UTF-8 ghi mã Unicode thành byte.", sub: "Chọn một chữ để đặt lên cân.",
    scene: byteScene,
    items: [
      { id: "A", name: "A", line: "A, chữ không dấu: 1 byte." },
      { id: "đ", name: "đ", line: "đ (và ă): 2 byte." },
      { id: "ê", name: "ê", line: "ê: 2 byte." },
      { id: "ở", name: "ở", line: "ở (và ế, ệ): 3 byte." },
    ],
    why: { text: "Chữ càng về sau trong bảng càng cần nhiều byte, vài biểu tượng cần 4. ASCII vẫn 1 byte.", view: { yaw: -0.45, pitch: 0.4 } } },
  { id: "card", kind: "big", name: "Thẻ nhiều kiểu", line: "Một tấm thẻ chứa nhiều kiểu dữ liệu.", sub: "Chạm từng ô trên thẻ.", scene: cardScene,
    why: { text: "Số hiệu giấy phép thường là kiểu số. Chỉ để so khớp, không tính, thì lưu như văn bản cũng được.",
      view: { yaw: 0.4, pitch: 0.2 } } },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề 1", q: "A có mã 65. Mã thập phân của G là bao nhiêu?", scene: quizAscii,
    options: ["71", "72", "70"], answer: 0, wait: "Đếm từng chữ nha…", after: "Đếm B, C, D, E, F, G từ 65. Tương tự K = 75." },
  { id: "quiz2", kind: "quiz", name: "Gặp trong đề 2", q: "ASCII gốc dùng 7 bit, biểu diễn được mấy kí tự?", scene: quizBits,
    options: ["128", "256", "127"], answer: 0, wait: "Bật hết đèn xem…", after: "Đánh số từ 0 tới 127 là 128 mã." },
  { id: "quiz3", kind: "quiz", name: "Gặp trong đề 3", q: "Trong UTF-8, chữ Đ chiếm mấy byte?", scene: quizByte,
    options: ["1", "2", "4"], answer: 1, wait: "Đặt Đ lên cân…", after: "Chữ A không dấu chỉ 1 byte." },
];

const I = {
  type: '<path d="M4 7h16M4 12h10M4 17h13"/>', four: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  num: '<path d="M7 4v16M3 8l4-4 4 4M14 12h7M14 17h7M17.5 6h.1"/>', text: '<path d="M5 6h14M12 6v13M9 19h6"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 5l-4 14"/>', bit: '<path d="M9 18h6M10 21h4M8 14a6 6 0 118 0l-1 2H9z"/>',
  globe: '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  scale: '<path d="M5 20h14M12 4v16M5 8h14M5 8l-2 5h4zM19 8l-2 5h4z"/>', card: '<path d="M3 5h18v14H3zM7 10h4M7 14h4M15 9h3v5h-3z"/>',
  q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["type", "Kiểu", I.type, "kiểu dữ liệu phép xử lí máy số máy chữ"], ["groups", "4 nhóm", I.four, "số văn bản lôgic đa phương tiện ảnh âm thanh"],
  ["num", "Số", I.num, "nguyên thực phần lẻ thập phân int float"], ["chars", "Kí tự", I.text, "văn bản dãy dấu cách chữ số"],
  ["ascii", "ASCII", I.code, "bảng mã 65 97 48 32 hoa thường"], ["bits", "Bit", I.bit, "7 bit 8 bit nhị phân 128 256"],
  ["unicode", "Unicode", I.globe, "bảng mã chung tiếng Việt có dấu"], ["utf8", "UTF-8", I.scale, "byte mã hoá"],
  ["card", "Thẻ", I.card, "giấy phép ảnh số hiệu họ tên còn hạn"], ["quiz1", "Đề 1", I.q, "gặp trong đề mã G 71"],
  ["quiz2", "Đề 2", I.q, "gặp trong đề 7 bit 128"], ["quiz3", "Đề 3", I.q, "gặp trong đề byte Đ"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
