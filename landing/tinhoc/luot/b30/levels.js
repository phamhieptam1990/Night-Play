/* Bảy việc của bài 30 (bàn thử đèn): mã Python hiện trong cảnh. Không dính three.js để robot kiểm chạy bằng node. */

/* bộ đầu vào dùng cho dãy đèn (cảnh 2, 4, 7) */
export const TESTS = [-1, 0, 5, 7.5, 8, 8.5, 10, 11];
/* kết quả mong đợi theo đề: điểm ngoài 0..10 là sai, từ 8 là Giỏi */
export const want = (d) => (d < 0 || d > 10 ? "Sai điểm" : d >= 8 ? "Giỏi" : "Chưa giỏi");

export const loai = (hi, lo = "diem < 0 or diem > 10") => ["def loai(diem):", `    if ${lo}:`, '        return "Sai điểm"',
  `    if ${hi}:`, '        return "Giỏi"', '    return "Chưa giỏi"'];
export const SHORT = ["def loai(diem):", "    if diem > 8:", '        return "Giỏi"', '    return "Chưa giỏi"'];
export const callOf = (lines, d) => [...lines, `print(loai(${d}))`].join("\n");

/* bọ bạn gài: mỗi con chỉ lộ ở đúng một đầu vào trong bộ TESTS */
export const HIDDEN = [
  { chip: "> 8", hi: "diem > 8", at: 8 },
  { chip: "<= 0", lo: "diem <= 0 or diem > 10", at: 0 },
  { chip: ">= 10", lo: "diem < 0 or diem >= 10", at: 10 },
  { chip: ">= 7", hi: "diem >= 7", at: 7.5 },
  { chip: "bỏ > 10", lo: "diem < 0", at: 11 },
];
export const hidden = (v) => loai(HIDDEN[v].hi || "diem >= 8", HIDDEN[v].lo);
/* link "bộ test của em": 8 bit, mỗi bit một đầu vào */
export const maskOf = (list) => list.reduce((m, d) => m | (1 << TESTS.indexOf(d)), 0);
export const listOf = (mask) => TESTS.filter((_, i) => mask & (1 << i));

export const FLAG_LINES = [null, { f: "f1", text: "    if diem > 8:" }, { f: "f2", text: '        return "Giỏi"' }, { f: "f3", text: '    return "Chưa giỏi"' }];
export const gcdCode = (on) => ["m, n = 20, 16", "while m != n:", on ? "    print(m, n)" : "    # chỗ gắn loa",
  "    if m < n:", "        n = n - m", "    else:", "        m = m - n", "print(m)"];
export const insertCode = (b) => ["A = [10, 1, 5, 2, 8, 0, 4]", "for i in range(len(A) - 1):", "    j = i + 1",
  `    while (j > ${b} and`, "           A[j] < A[j - 1]):", "        A[j], A[j - 1] = (", "            A[j - 1], A[j])",
  "        j = j - 1", "print(A)"];

export const LEVELS = [
  {
    id: "tests", title: "Qua 3 test, vẫn có bọ", sky: "morning", auto: true,
    params: { d: "5" }, ctl: {}, code: (p) => [...SHORT, `print(loai(${p.d}))`],
    intro: "Ném điểm vào máy. Đèn xanh là xong?",
  },
  {
    id: "edge", title: "Trượt tới biên", sky: "sunny", auto: true,
    params: { d: 5 }, ctl: {}, code: (p) => [...loai("diem > 8"), `print(loai(${p.d}))`],
    intro: "Chạm từng trạm. Thử biên và ngoài miền!",
  },
  {
    id: "flag", title: "Cắm cờ dừng", sky: "cloudy",
    params: { f1: 0, f2: 0, f3: 0 }, ctl: {}, run: ["▶", "Chạy tới cờ"],
    code: (p) => ["def loai(diem):", ...FLAG_LINES.slice(1).map((l) => ({ btn: l.f, text: l.text, tip: p[l.f] ? "có cờ" : "cắm cờ" })), "print(loai(8))"],
    intro: "Đèn đỏ ở 8. Cắm cờ vào một dòng!",
    changed: (p) => (p.f1 || p.f2 || p.f3 ? "Cờ đã cắm. Chạy!" : "Chưa có cờ. Cắm một lá đi."),
  },
  {
    id: "fix", title: "Sửa rồi test lại", sky: "morning", run: ["▶", "Chạy lại cả dãy"],
    params: { c: "> 8" }, ctl: { c: { options: ["> 8", "> 7", ">= 8"] } }, code: () => loai("diem {c}"),
    intro: "Đổi điều kiện, rồi chạy lại cả dãy.",
    changed: (p) => `Đã đổi thành diem ${p.c}. Đèn cũ tắt: chạy lại!`,
  },
  {
    id: "gcd", title: "Gắn loa vào vòng lặp", sky: "evening",
    params: { l: 0 }, ctl: {}, code: (p) => gcdCode(p.l).map((t, i) => (i === 2 ? { btn: "l", text: t, tip: p.l ? "tháo loa" : "gắn loa" } : t)),
    intro: "Máy tìm ƯCLN 20 và 16. Nó nghĩ gì?",
    changed: (p) => (p.l ? "Loa gắn rồi. Chạy!" : "Đã tháo loa."),
  },
  {
    id: "insert", title: "Lá bài không nhúc nhích", sky: "sunny", run: ["▶", "Xếp bài"],
    params: { b: "1" }, ctl: { b: { options: ["1", "0"] } }, code: () => insertCode("{b}"),
    intro: "Xếp bài kiểu chèn. Để ý lá đầu!",
    changed: (p) => `Đổi thành j > ${p.b}. Xếp lại!`,
  },
  {
    id: "own", title: "Bộ test của em", sky: "morning", run: ["▶", "Chạy bộ test"],
    params: { t: 0, v: 3, r: 0 }, ctl: {},
    code: (p) => (p.r ? hidden(p.v) : ["def loai(diem):", "    if ???:", '        return "Sai điểm"', "    if ???:", '        return "Giỏi"', '    return "Chưa giỏi"']),
    intro: "Bọ trốn đâu đó. Chọn tối đa 4 test.",
  },
];
