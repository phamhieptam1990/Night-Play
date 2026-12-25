/* Bảy việc của ga tàu (bài 23). Không dính three.js để robot kiểm chạy bằng node. */
export const BASE = [1, 2, 6, 10];
export const SMALL = [2, 5, 6];
export const GOODS = ["cam", "táo", "cam", "nho"];
export const HALL = ["cam", "táo", "nho"];
export const SEEK = [5, 8, 3, 8];
export const DIRTY = [0, 1, -3, -10, 5];
export const TARGET = [2, 5, 6, 10, 7];
/* lệnh cho cảnh điều độ: khoá -> mã */
export const MOVES = {
  r1: "A.remove(1)", r6: "A.remove(6)", i15: "A.insert(1, 5)", i07: "A.insert(0, 7)", a7: "A.append(7)",
};

export const pyList = (a) => "[" + a.map((v) => (typeof v === "string" ? `"${v}"` : v)).join(", ") + "]";

export const LEVELS = [
  { id: "chen", title: "Chen ngang", noRun: true, params: { k: null }, ctl: {},
    code: (p) => [`A = ${pyList(BASE)}`, p.k === null ? "# chạm một khe để chen" : `A.insert(${p.k}, 5)`, "print(A)"],
    intro: "Chen ngang hợp pháp! Chạm một khe giữa hai toa." },
  { id: "far", title: "Tít ngoài rìa", noRun: true, params: { ops: [] }, ctl: {},
    code: (p) => [`A = ${pyList(SMALL)}`, ...p.ops, "print(A)"], intro: "Thả toa ở chỗ -10 và 100. Có lỗi không?" },
  { id: "remove", title: "Tháo hàng", noRun: true, params: { ops: [] }, ctl: {},
    code: (p) => [`A = ${pyList(GOODS)}`, ...p.ops, "print(A)"], intro: "Hai toa chở cam. Hô tên hàng cần tháo!" },
  { id: "horn", title: "Loa ga", noRun: true, params: { ops: [] }, ctl: {},
    code: (p) => [`A = ${pyList(HALL)}`, ...p.ops, "print(A)"], intro: "Thử tháo thứ không có trên tàu xem." },
  { id: "seek", title: "Đèn pin", noRun: true, params: { x: null }, ctl: {},
    code: (p) => [`A = ${pyList(SEEK)}`, ...(p.x === null ? ["# chọn số cần tìm"] : [`print(${p.x} in A)`, `if ${p.x} in A:`, `    print(A.index(${p.x}))`])],
    intro: "Rọi đèn pin dọc tàu. Chọn số cần tìm!" },
  { id: "clean", title: "Dọn toa âm", manual: true, params: { fix: 0 }, ctl: {},
    code: (p) => [`A = ${pyList(DIRTY)}`, "i = 0", "while i < len(A):", "    if A[i] < 0:", "        A.remove(A[i])",
      { btn: "fix", text: p.fix ? "    else:" : "    # luôn bước", tip: p.fix ? "bỏ else" : "thêm else" },
      p.fix ? "        i = i + 1" : "    i = i + 1", "print(A)"],
    intro: "Robot dọn toa âm. Bấm ▶ xem có sót không." },
  { id: "plan", title: "Điều độ", noRun: true, params: { ops: [] }, ctl: {},
    code: (p) => [`A = ${pyList(BASE)}`, ...p.ops, "print(A)"],
    intro: "Biến đoàn A thành đoàn trên biển, ít lệnh nhất!", dareIntro: "Bạn thách em xếp ít lệnh hơn. Làm thử!" },
];
