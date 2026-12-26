/* Bảy việc "tưới đi, robot" (bài 16, ngôn ngữ bậc cao và Python). Không dính three.js để robot kiểm chạy bằng node. */
/* mã 8 bit là MÃ MINH HOẠ tự đặt cho bài, không phải mã máy thật của robot */
export const CODE = "10110010";
export const BITS = ["01010101 00000010", "00000011 11000001"];
export const EXPR = ["5 + 2*7", "5/2", "4/2", "12 + 1.5", '"3 + 7 =", 3+7'];
export const NAMES = ['"An"', '"Linh"', '"Nam"'];
export const HELLO = ['"Chào"', '"Xin chào"', '"Hello"'];

export const LEVELS = [
  {
    id: "switch", title: "Nói tưới đi, robot đứng hình", sky: "morning", norun: true,
    params: {}, ctl: {}, code: () => [],
    intro: 'Nói "tưới đi", robot đứng hình.',
  },
  {
    id: "speak", title: "Ba loa, một việc", sky: "sunny",
    params: { m: 0 }, ctl: {}, skip: (p) => p.m !== 2,
    /* mã máy, hợp ngữ không phải Python: không chạy bằng py.js, chỉ ghi loại ngôn ngữ */
    note: (p) => ["máy hiểu ngay", "máy vẫn cần dịch", ""][p.m],
    code: (p) => [["# mã minh hoạ", ...BITS], ["# hợp ngữ (minh hoạ)", "ADD 2, 3"], ["# cộng 2 và 3", "print(2 + 3)"]][p.m],
    intro: "Cùng một việc, ba cách nói. Chạy thử!", ready: "Đổi loa rồi. Bấm chạy.",
  },
  {
    id: "interp", title: "Người phiên dịch", sky: "cloudy",
    params: { d: 0 }, ctl: {},
    code: () => ['print("Tưới luống 1")', 'print("Tưới luống 2")', 'print("Hái quả")'],
    intro: "Ai đọc Python cho robot?", ready: "Sẵn sàng. Bấm chạy.",
  },
  {
    id: "math", title: "Robot hô đáp số", sky: "morning", auto: true,
    params: { e: "5 + 2*7" }, ctl: { e: { options: EXPR } },
    code: () => ["print({e})"],
    intro: "Đoán xem robot trồng mấy cây.",
  },
  {
    id: "error", title: "Mảnh đặt sai", sky: "evening",
    params: { ok: 0, q: 1 }, ctl: {},
    code: (p) => ['print("Chào bạn")',
      { btn: "ok", text: p.ok ? "print(3 + 5)" : "print(3 +* 5)", tip: p.ok ? "nhét *" : "rút *" },
      { btn: "q", text: p.q ? "print('Tớ là \"Bíp\"')" : 'print("Tớ là "Bíp"")', tip: "đổi nháy" }],
    intro: "Có mảnh đặt sai. Chạy thử!", ready: "Sửa rồi. Chạy lại đi.",
  },
  {
    id: "comment", title: "Dấu # trước dòng", sky: "sunny",
    params: { c0: 0, c1: 0, c2: 0 }, ctl: {},
    code: (p) => [0, 1, 2].map((i) => ({ btn: "c" + i, text: `${p["c" + i] ? "# " : ""}print("Tưới luống ${i + 1}")`, tip: p["c" + i] ? "bỏ #" : "thêm #" })),
    intro: "Đặt # trước một dòng rồi chạy.", ready: "Đổi rồi. Bấm chạy.",
  },
  {
    id: "hello", title: "Bài chào của robot", sky: "morning",
    params: { ten: '"An"', loi: '"Chào"' }, ctl: { ten: { options: NAMES }, loi: { options: HELLO } },
    code: () => ["ten = {ten}", "print({loi}, ten)", 'print("Tớ là Bíp!")'],
    intro: "Soạn bài chào rồi cho chạy.", ready: "Đổi rồi. Bấm chạy.",
  },
];
export function source(lv, p) {
  return lv.code(p).map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => p[k]) : l.text)).join("\n");
}
