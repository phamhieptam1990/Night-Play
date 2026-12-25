/* Bảy cảnh của bài 24 (xâu kí tự). Không dính three.js để robot kiểm chạy bằng node. */
export const WORD = "Python";
export const DIGITS = "81723";
export const NAMES = ["Minh", "An", "Bình", "Chi", "Hà", "Dũng"];
export const WORDS = ["vui", "thân", "giỏi", "kẹo", "sao", "mến"];

export const bracelet = (p) => {
  const ten = NAMES[p.n], tu = WORDS[p.w], k = Math.max(1, Math.min(ten.length - 1, p.k));
  return { ten, tu, k, s: ten.slice(0, k) + tu + ten.slice(k) };
};
const Q = (s) => `"${s}"`;

export const LEVELS = [
  { id: "read", title: "Chạm hạt", noRun: true, params: { i: "0" }, ctl: {},
    code: (p) => [`s = ${Q(WORD)}`, `print(s[${p.i}], len(s))`], intro: "Tên là một chuỗi hạt chữ. Chạm một hạt." },
  { id: "pull", title: "Giật hạt", noRun: true, manual: true, params: { c: Q("J") }, ctl: { c: { options: [Q("J"), Q("M"), Q("X")] } },
    code: () => [`s = ${Q(WORD)}`, "s[0] = {c}", "print(s)"], intro: "Đổi một chữ trong tên? Thử giật hạt đầu!" },
  { id: "cut", title: "Hai cái kéo", params: { a: 0, b: 2 }, ctl: { a: { min: 0, max: 6 }, b: { min: 0, max: 6 } },
    code: () => [`s = ${Q(WORD)}`, "t = s[{a}:{b}]", "print(t)"], intro: "Kéo hai cái kéo. Cắt ra chữ \"tho\"." },
  { id: "make", title: "Xâu mới", noRun: true, params: { m: "cut" }, ctl: {},
    code: (p) => (p.m === "cut" ? [`s = ${Q(WORD)}`, 't = s[2:5] + "XY"', "print(t, s)"]
      : [`s = ${Q(WORD)}`, "m = len(s) // 2", 't = s[:m] + "XY" + s[m:]', "print(t, s)"]),
    intro: "Muốn đổi thì xâu một chuỗi mới." },
  { id: "sieve", title: "Rây số", params: { way: "ch", c: "!=" }, ctl: { c: { options: ["!=", "=="] } }, manual: true,
    code: (p) => [`s = ${Q(DIGITS)}`, 'skq = ""', ...(p.way === "ch" ? ["for ch in s:"] : ["for i in range(len(s)):", "    ch = s[i]"]),
      "    if int(ch) % 2 {c} 0:", "        skq = skq + ch", "print(skq)"],
    intro: "Số lẻ lọt vào tô. Bấm ▶ để rây." },
  { id: "scan", title: "Dò xâu con", params: { S: Q("0101"), q: Q("10") }, manual: true,
    ctl: { S: { options: [Q("0101"), Q("111"), Q("ba")] }, q: { options: [Q("10"), Q("ab")] } },
    code: () => ["S = {S}", "kq = False", "for i in range(len(S) - 1):", "    if S[i:i + 2] == {q}:", "        kq = True", "print(kq, {q} in S)"],
    intro: "Khung hai hạt trượt đi dò. Bấm ▶." },
  { id: "wrist", title: "Vòng tay mật mã", noRun: true, params: { n: 0, w: 0, k: 1, a: 0, b: 2 }, ctl: { a: { min: 0, max: 8 }, b: { min: 0, max: 8 } },
    code: (p) => {
      const v = bracelet(p);
      return p.dare ? [`s = ${Q(v.s)}`, "t = s[{a}:{b}]", "print(t)"]
        : [`ten = ${Q(v.ten)}`, `tu = ${Q(v.tu)}`, `s = ten[:${v.k}] + tu + ten[${v.k}:]`, "print(s)"];
    },
    intro: "Giấu một từ vào tên, làm vòng tay.", dareIntro: "Đố: vòng tay giấu một từ. Cắt nó ra!" },
];
