/* Tám luống việc: mã Python hiện trong cảnh, số/chữ em chỉnh được, vườn của từng cảnh và điều kiện đạt. */
export const CELLS = 12;
const range = (n) => Array.from({ length: n }, (_, i) => i);
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const wet = (o) => Object.keys(o.water).map(Number).filter((k) => o.water[k] > 0).sort((a, b) => a - b);
const fill = (kinds) => range(CELLS).map((i) => kinds(i));

/* {tên} trong mã = chỗ em chỉnh: số (min..max) hoặc danh sách lựa chọn */
export const LEVELS = [
  {
    title: "Viết 12 lần?", sky: "dawn",
    params: { k: 0, loop: 0 }, ctl: {},
    code: (p) => (p.loop ? ["for i in range(12):", "    toi(i)", "    tuoi()"]
      : p.k ? range(p.k).map((i) => `toi(${i}); tuoi()`) : ["# chạm cây để tưới"]),
    garden: () => fill(() => "bud"),
    intro: "12 cây đang khát. Chạm từng cây đi!",
    judge: (o, p) => (p.loop ? { ok: true, cap: "Hai dòng thay cả mớ. Đó là for!" }
      : { ok: false, cap: p.k < 3 ? "Ngon, tưới tiếp đi." : "Mỏi tay chưa? Gom lại thử coi." }),
  },
  {
    title: "Đúng ngần ấy ô", sky: "morning",
    params: { n: 3 }, ctl: { n: { min: 0, max: 9 } },
    code: () => ["for i in range({n}):", "    toi(i)", "    tuoi()"],
    garden: () => fill((i) => (i < 6 ? "bud" : "pond")),
    intro: "Kéo số cho robot tưới đủ 6 cây.",
    judge: (o) => {
      if (o.visit.some((v) => v >= 6)) return { ok: false, cap: "Dư ô: robot ướt chân rồi!" };
      if (same(wet(o), range(6))) return { ok: true, cap: "Vừa khít! range(6) là 0 tới 5." };
      return { ok: false, cap: o.visit.length ? "Còn cây khát kìa." : "range(0) rỗng: không chạy vòng nào." };
    },
  },
  {
    title: "Ủa, cây đầu?", sky: "morning",
    params: { x: "i" }, ctl: { x: { options: ["i", "i + 1"] } },
    code: () => ["for i in range(5):", "    toi(i)", "    tuoi({x})"],
    garden: () => fill((i) => (i < 5 ? "bud" : "grass")),
    intro: "Mỗi ô tưới i lít. Cây nào khô?",
    judge: (o, p) => (p.x === "i + 1" ? { ok: true, cap: "i đổi mỗi vòng: 0, 1, 2, 3, 4." }
      : { ok: false, cap: "Vòng đầu i = 0: tưới 0 lít!" }),
  },
  {
    title: "Từ a tới trước b", sky: "noon",
    params: { a: 0, b: 4 }, ctl: { a: { min: 0, max: 9 }, b: { min: 0, max: 12 } },
    code: () => ["for i in range({a}, {b}):", "    toi(i)", "    tuoi()"],
    garden: () => fill((i) => (i >= 3 && i <= 6 ? "bud" : "cactus")),
    intro: "Chỉ tưới hoa ô 3 tới 6. Né xương rồng!",
    judge: (o, p) => {
      if (p.a >= p.b) return { ok: false, cap: `range(${p.a}, ${p.b}) rỗng: robot ngồi chơi.` };
      const w = wet(o);
      if (same(w, [3, 4, 5, 6])) return { ok: true, cap: "Dừng TRƯỚC 7: ô 7 không tưới." };
      return { ok: false, cap: w.some((v) => v < 3 || v > 6) ? "Xương rồng sặc nước rồi!" : "Còn hoa khát kìa." };
    },
  },
  {
    title: "Ai hát hoài?", sky: "noon",
    params: { in: 1 }, ctl: {}, indent: "in",
    code: (p) => ["for i in range(4):", "    toi(i)", "    tuoi()", `${p.in ? "    " : ""}hat()`],
    garden: () => fill((i) => (i < 4 ? "bud" : "grass")),
    intro: "Robot hát nhiều quá. Chạm dòng hat()!",
    judge: (o, p) => (p.in ? { ok: false, cap: "Thụt vào: vòng nào cũng hát!" } : { ok: true, cap: "Lùi ra ngoài: hát đúng một lần." }),
  },
  {
    title: "Giỏ cộng dồn", sky: "afternoon",
    params: { n: 3, z: 0 }, ctl: { n: { min: 1, max: 6 } }, move: "z",
    code: (p) => [...(p.z ? [] : ["S = 0"]), "for i in range(1, {n} + 1):", ...(p.z ? ["    S = 0"] : []), "    toi(i)", "    S = S + i", "print(S)"],
    garden: () => fill((i) => (i >= 1 && i <= 6 ? "tree" : "grass")),
    intro: "Ô i có i quả. Hái đủ 15 quả!",
    judge: (o, p) => {
      if (p.z) return { ok: false, cap: "S = 0 trong vòng: giỏ đổ hoài!" };
      const s = o.vars.S;
      return s === 15 ? { ok: true, cap: "1+2+3+4+5 = 15. Cộng dồn đó!" } : { ok: false, cap: `Giỏ có ${s}, cần 15.` };
    },
  },
  {
    title: "Chỉ ô chia hết", sky: "sunset",
    params: { n: 6, k: 3 }, ctl: { n: { min: 1, max: 12 }, k: { min: 1, max: 6 } },
    code: () => ["dem = 0", "for i in range({n}):", "    if i % {k} == 0:", "        toi(i)", "        tuoi()", "        dem += 1", "print(dem)"],
    garden: () => fill((i) => (i % 4 === 0 ? "bud" : "cactus")),
    intro: "Trùm: chỉ 3 bông hoa được uống!",
    judge: (o) => {
      const w = wet(o);
      if (same(w, [0, 4, 8])) return { ok: true, cap: "Đỉnh! 0 cũng chia hết cho 4." };
      return { ok: false, cap: w.some((v) => v % 4) ? "Xương rồng sặc nước rồi!" : "Còn hoa khát, ô xa hơn nữa." };
    },
  },
  {
    title: "Vườn của em", sky: "evening",
    params: { a: 0, b: 12, s: 2, f: 0 }, ctl: { a: { min: 0, max: 12 }, b: { min: -1, max: 12 }, s: { min: -3, max: 4 } },
    code: () => ["for i in range({a}, {b}, {s}):", "    toi(i)", "    trong()"],
    garden: () => fill(() => "soil"),
    intro: "Vườn trống. Trồng gì tuỳ em!",
    judge: (o) => ({ ok: o.visit.length > 0, cap: o.visit.length ? `Em trồng ${Object.keys(o.planted).length} bông.` : "range rỗng: chưa trồng gì." }),
  },
];

export const CELL_OK = (v) => Number.isInteger(v) && v >= 0 && v < CELLS;
export const source = (lv, p) => lv.code(p).map((l) => l.replace(/\{(\w+)\}/g, (_, k) => p[k])).join("\n");
