/* Bảy cảnh của bài 25 (lệnh với xâu). Không dính three.js để robot kiểm chạy bằng node. */
export const TEXT = "ab bc 123";
export const SPACED = "Lê  Văn An";
export const LIST = "gà,vịt,chó";
export const FULL = "Lê Văn An";
export const LONG = "Nguyễn Thị Thu Hà";
export const DATA = "1 2.5 3";
export const NAMES = ["Lê Văn An", "Trần Thị Mai", "Phạm Gia Huy", "Nguyễn Thị Thu Hà"];
export const STYLES = ['last + " " + " ".join(w)', 'last + "." + w[0]', 'last + "_" + "_".join(w)'];
const Q = (s) => `"${s}"`;

export const nick = (p) => {
  const w = NAMES[p.n].split(" "), last = w.pop();
  return [last + " " + w.join(" "), last + "." + w[0], last + "_" + w.join("_")][p.k];
};
/* ba đáp án cho câu đố: tên đúng, tên bị xáo, một tên khác */
export const guesses = (n) => {
  const w = NAMES[n].split(" "), mixed = [w[1], w[0], ...w.slice(2)].join(" "), other = NAMES[(n + 1) % NAMES.length];
  const list = [NAMES[n], mixed, other];
  return [0, 1, 2].map((i) => list[(i + n + 1) % 3]);
};

export const LEVELS = [
  { id: "find", title: "Kính lúp", manual: true, params: { q: Q("12") }, ctl: { q: { options: [Q("12"), Q("AB"), Q("b"), Q("ab")] } },
    code: () => [`s = ${Q(TEXT)}`, "print(s.find({q}))"], intro: "Tên em bị máy đảo lộn! Trước hết tập tìm: bấm ▶." },
  { id: "chop", title: "Chém dấu cách", noRun: true, manual: true, params: {}, ctl: {},
    code: () => [`s = ${Q(SPACED)}`, "ds = s.split()", "print(ds)"], intro: "Vuốt chém ở dấu cách để tách từ." },
  { id: "sep", title: "Đổi kéo", params: { sep: Q(" ") }, ctl: { sep: { options: [Q(" "), Q(",")] } },
    code: () => [`s = ${Q(LIST)}`, "ds = s.split({sep})", "print(ds)"], intro: "Xâu này cắt bằng kéo nào? Đổi chỗ vàng." },
  { id: "join", title: "Quàng nối", params: { j: Q(" ") }, ctl: { j: { options: [Q(" "), Q("-"), Q("+"), '""'] } },
    code: () => [`s = ${Q(FULL)}`, "ds = s.split()", "print({j}.join(ds))"], intro: "Chọn hạt nối, quàng các đoạn lại." },
  { id: "pop", title: "Nhấc tên", manual: true, params: { ten: Q(FULL) }, ctl: { ten: { options: [Q(FULL), Q(LONG)] } },
    code: () => ["ten = {ten}", "sline = ten.split()", "last = sline.pop()", 'hodem = " ".join(sline)', 'print(last, "|", hodem)'],
    intro: "Toa cuối là Tên. Bấm ▶ để nhấc nó lên." },
  { id: "money", title: "Máy đếm tiền", noRun: true, manual: true, params: { way: "str" }, ctl: {},
    code: (p) => [`s = ${Q(DATA)}`, p.way === "str" ? 'T = ""' : "T = 0", "for x in s.split():",
      p.way === "str" ? "    T = T + x" : "    T = T + float(x)", "print(T)"],
    intro: "Đổ tiền vào máy đếm. Chọn cách cộng." },
  { id: "nick", title: "Bảng tên đảo", noRun: true, params: { n: 0, k: 0 }, ctl: {},
    code: (p) => [`ten = ${Q(NAMES[p.n])}`, "w = ten.split()", "last = w.pop()", `print(${STYLES[p.k]})`],
    intro: "Làm biệt danh từ họ tên.", dareIntro: "Đố: bảng tên đảo này là của ai?" },
];
