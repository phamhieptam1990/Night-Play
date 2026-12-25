/* Tám việc của vườn while (bài 21): mã Python hiện trong cảnh, chỗ em chỉnh được.
   Không dính three.js để robot kiểm chạy bằng node. {tên} trong mã = chỗ chỉnh; { btn, text, tip } = dòng bấm được. */
export const view = { short: false };
export const GOAL = 24, FULL = 10;

/* ba khối của đường đua: a = tuần tự, b = rẽ nhánh, c = lặp */
export const BLOCKS = {
  a: { name: "Tuần tự", color: "#ff8a1f", lines: ["o = o + 1"] },
  b: { name: "Rẽ nhánh", color: "#8a5cf6", lines: ["if o > 0:", "    o = o + 2"] },
  c: { name: "Lặp", color: "#1f9cf0", lines: ["while o < 6:", "    o = o + 1"] },
};
export const ORDERS = ["abc", "acb", "bac", "bca", "cab", "cba"];

const WATER = (p) => [`nuoc = ${p}`, "while nuoc < 10:"];

export const LEVELS = [
  {
    id: "hand", title: "Tưới tới khi đầy", sky: "morning", manual: true,
    params: { g: 3 }, ctl: { g: { options: [3, 2, 4, 1] } },
    code: () => [...WATER(0), "    nuoc = nuoc + {g}", "print(nuoc)"],
    intro: "Tưới tới vạch 10. Cần mấy gáo?",
  },
  {
    id: "ask", title: "Hỏi trước mỗi gáo", sky: "sunny",
    params: { g: 3 }, ctl: { g: { options: [3, 2, 4, 5] } },
    code: () => [...WATER(0), "    nuoc = nuoc + {g}", "print(nuoc)"],
    intro: "Robot hỏi trước mỗi gáo. Chạy đi!",
  },
  {
    id: "zero", title: "Không tưới lần nào", sky: "cloudy",
    params: { n: 15 }, ctl: { n: { options: [15, 10, 7, 0] } },
    code: () => [...WATER("{n}"), "    nuoc = nuoc + 3", "print(nuoc)"],
    intro: "Bồn đã có 15. Robot có tưới không?",
  },
  {
    id: "flood", title: "Lặp mãi", sky: "evening", errors: true, manual: true,
    params: { off: 0 }, ctl: {},
    code: (p) => [...WATER(0), '    print("tưới")',
      { btn: "off", text: p.off ? "    # nuoc = nuoc + 3" : "    nuoc = nuoc + 3", tip: p.off ? "gắn lại" : "gỡ ra" },
      "print(nuoc)"],
    intro: "Thử gỡ dòng cộng nước rồi chạy.",
  },
  {
    id: "break", title: "Thấy chìa khoá thì thôi", sky: "morning",
    params: { k: 4, no: 0 }, ctl: { k: { options: [1, 2, 3, 4, 5, 6] } },
    code: (p) => ["o = 1", "while o <= 6:", "    if o == {k}:",
      { btn: "no", text: p.no ? "        pass" : "        break", tip: p.no ? "gắn break" : "bỏ break" },
      "    o = o + 1", "print(o)"],
    intro: "Chạm một ô để giấu khoá, rồi đào.",
  },
  {
    id: "goal", title: "Đủ 24 quả", sky: "sunny",
    params: { w: 0, b: 5, n: 5 }, ctl: { b: { options: [5, 7, 4, 3, 6] }, n: { options: [5, 6, 7, 8, 4] } },
    code: (p) => ["qua = 0", p.w ? "for k in range({n}):" : "while qua < 24:", "    qua = qua + {b}", "print(qua)"],
    intro: "Gom đúng 24 quả. Chọn bước nhảy!",
  },
  {
    id: "chr", title: "Trồng chữ A đến Z", sky: "morning",
    params: { m: 10 }, ctl: { m: { options: [10, 13, 7] } },
    /* máy dọc thấp: hai lệnh gán đầu viết gọn thành một (vẫn là Python đúng) */
    code: () => [...(view.short ? ["i, k = 0, 65"] : ["i = 0", "k = 65"]), "while k <= 90:", "    i = i + 1",
      "    if i % {m} == 0:", "        print(chr(k))", "    else:", '        print(chr(k), end=" ")', "    k = k + 1"],
    intro: "chr(65) là chữ A. Trồng cả bảng!",
  },
  {
    id: "race", title: "Đường đua của em", sky: "cloudy", manual: true,
    params: { ord: "" }, ctl: {},
    code: (p) => ["o = 0", ...(p.ord ? [...p.ord].flatMap((k) => BLOCKS[k].lines) : ["# chạm 3 khối bên dưới"]), "print(o)"],
    intro: "Xếp 3 khối thành đường đua.",
  },
];

/* dòng hiển thị + giá trị đang chọn -> mã chạy được */
export function source(lv, p) {
  return lv.code(p).map((l) => (typeof l === "string" ? l : l.text).replace(/\{(\w+)\}/g, (m, k) => p[k])).join("\n");
}
export const HOST = {};
