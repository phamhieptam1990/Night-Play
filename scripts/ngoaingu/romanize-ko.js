/* Phiên âm Hàn -> Latin theo Romanja chuẩn 2000 (Revised Romanization), phiên theo CÁCH ĐỌC: có liên âm, biến âm, đồng hoá.
   Sinh bằng thuật toán (không để AI viết). Không xử lý ngoại lệ từ vựng (ghép từ, chèn ㄴ); ghi chú ở test-romanize-ko.js. */
const L = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ".split(""),
  V = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ".split(""),
  T = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
const RV = "a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i".split(" ");
const RI = { ㄱ: "g", ㄲ: "kk", ㄴ: "n", ㄷ: "d", ㄸ: "tt", ㄹ: "r", ㅁ: "m", ㅂ: "b", ㅃ: "pp", ㅅ: "s", ㅆ: "ss", ㅇ: "", ㅈ: "j", ㅉ: "jj", ㅊ: "ch", ㅋ: "k", ㅌ: "t", ㅍ: "p", ㅎ: "h" };
const RF = { ㄱ: "k", ㄴ: "n", ㄷ: "t", ㄹ: "l", ㅁ: "m", ㅂ: "p", ㅇ: "ng" };
/* cụm cuối -> [giữ lại khi đứng trước phụ âm/cuối từ, chuyển sang âm sau khi liên âm] */
const CL = { ㄳ: ["ㄱ", "ㅅ"], ㄵ: ["ㄴ", "ㅈ"], ㄶ: ["ㄴ", "ㅎ"], ㄺ: ["ㄱ", "ㄱ"], ㄻ: ["ㅁ", "ㅁ"], ㄼ: ["ㄹ", "ㅂ"], ㄽ: ["ㄹ", "ㅅ"], ㄾ: ["ㄹ", "ㅌ"], ㄿ: ["ㄹ", "ㅍ"], ㅀ: ["ㄹ", "ㅎ"], ㅄ: ["ㅂ", "ㅅ"] };
const NEU = { ㄲ: "ㄱ", ㅋ: "ㄱ", ㅅ: "ㄷ", ㅆ: "ㄷ", ㅈ: "ㄷ", ㅊ: "ㄷ", ㅌ: "ㄷ", ㅍ: "ㅂ" };
const ASP = { ㄱ: "ㅋ", ㄷ: "ㅌ", ㅂ: "ㅍ", ㅈ: "ㅊ" };
const isH = (c) => c >= 0xac00 && c <= 0xd7a3;
function split(s) {
  return [...s].map((ch) => {
    const c = ch.codePointAt(0);
    if (!isH(c)) return { raw: ch };
    const n = c - 0xac00;
    return { l: L[Math.floor(n / 588)], v: V[Math.floor((n % 588) / 28)], t: T[n % 28] };
  });
}
function rules(a) {
  for (let i = 0; i < a.length; i++) {
    const p = a[i],
      q = a[i + 1],
      full = p.t;
    if (!p.v || !full) continue;
    const hasH = full === "ㅎ" || full === "ㄶ" || full === "ㅀ";
    let f = full === "ㅎ" ? "" : CL[full] ? CL[full][0] : full;
    if (!q || !q.v) { p.t = f === "" ? "ㄷ" : NEU[f] || f; continue; }
    if (q.l === "ㅇ") {
      /* liên âm: âm cuối chuyển sang đầu âm tiết sau; ㅇ không chuyển, ㅎ câm */
      if (full === "ㅇ") continue;
      if (hasH) { q.l = f || "ㅇ"; p.t = ""; }
      else if (CL[full]) { q.l = CL[full][1]; p.t = f; }
      else { q.l = full; p.t = ""; }
      if (q.v === "ㅣ" && (q.l === "ㄷ" || q.l === "ㅌ")) q.l = q.l === "ㄷ" ? "ㅈ" : "ㅊ";
      continue;
    }
    if (NEU[f]) f = NEU[f];
    if (q.l === "ㅎ" && q.v === "ㅣ" && f === "ㄷ") { f = ""; q.l = "ㅊ"; }
    else if (hasH) {
      if (ASP[q.l] && q.l !== "ㅂ") q.l = ASP[q.l];
      else if (full === "ㅎ") f = "ㄷ";
    } else if (q.l === "ㅎ" && ASP[f]) { q.l = ASP[f]; f = ""; }
    if (q.l === "ㄹ") {
      if (f === "ㄴ") f = "ㄹ";
      else if (["ㄱ", "ㅂ", "ㅇ", "ㅁ", "ㄷ"].includes(f)) q.l = "ㄴ";
    } else if (q.l === "ㄴ" && f === "ㄹ") q.l = "ㄹ";
    if (q.l === "ㄴ" || q.l === "ㅁ") {
      if (f === "ㄱ") f = "ㅇ"; else if (f === "ㄷ") f = "ㄴ"; else if (f === "ㅂ") f = "ㅁ";
    }
    p.t = f;
  }
  return a;
}
function romanize(s) {
  const a = rules(split(String(s)));
  let out = "";
  a.forEach((x, i) => {
    if (x.raw !== undefined) { out += x.raw; return; }
    const prev = a[i - 1];
    out += x.l === "ㄹ" ? (prev && prev.t === "ㄹ" ? "l" : "r") : RI[x.l];
    out += RV[V.indexOf(x.v)];
    if (x.t) out += RF[x.t] || "";
  });
  return out;
}
module.exports = { romanize };
