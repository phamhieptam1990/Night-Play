/* Dạng chia động từ tiếng Hàn (해요 / 았어요 / ㄹ 거예요 / 합니다 / -고 싶어요 / -지 않아요) từ dạng từ điển -다.
   Chỉ trả kết quả khi gốc chắc chắn chia đều: 하다, gốc mở (không patchim) trừ 르, gốc có patchim trừ ㅂ ㄷ ㅅ ㅎ (có thể bất quy tắc). Còn lại null. */
const L = ["ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
const V = ["ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ", "ㅗ", "ㅘ", "ㅙ", "ㅚ", "ㅛ", "ㅜ", "ㅝ", "ㅞ", "ㅟ", "ㅠ", "ㅡ", "ㅢ", "ㅣ"];
const T = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
const dec = (ch) => {
  const n = ch.charCodeAt(0) - 0xac00;
  return n < 0 || n > 11171 ? null : { l: Math.floor(n / 588), v: Math.floor((n % 588) / 28), t: n % 28 };
};
const enc = (l, v, t) => String.fromCharCode(0xac00 + (l * 21 + v) * 28 + t);
const withJong = (ch, jong) => { const d = dec(ch); return enc(d.l, d.v, T.indexOf(jong)); };
const setV = (ch, vowel) => { const d = dec(ch); return enc(d.l, V.indexOf(vowel), d.t); };
/* "해요" dạng: trả chuỗi KHÔNG có 요 (ví dụ 가, 봐, 마셔, 먹어) hoặc null */
function base(stem) {
  const last = stem.slice(-1), d = dec(last), head = stem.slice(0, -1);
  if (!d) return null;
  const v = V[d.v];
  if (d.t) {
    if (["ㅂ", "ㄷ", "ㅅ", "ㅎ"].indexOf(T[d.t]) >= 0) return null;
    return stem + (v === "ㅏ" || v === "ㅗ" ? "아" : "어");
  }
  if (last === "르") return null;
  if (v === "ㅏ" || v === "ㅓ" || v === "ㅐ" || v === "ㅔ" || v === "ㅕ" || v === "ㅒ" || v === "ㅖ") return stem;
  if (v === "ㅗ") return head + setV(last, "ㅘ");
  if (v === "ㅜ") return head + setV(last, "ㅝ");
  if (v === "ㅣ") return head + setV(last, "ㅕ");
  if (v === "ㅡ") {
    const pd = head ? dec(head.slice(-1)) : null, vow = pd && (V[pd.v] === "ㅏ" || V[pd.v] === "ㅗ") ? "ㅏ" : "ㅓ";
    return head + setV(last, vow);
  }
  return null;
}
export function koVerbForms(w) {
  w = String(w || "").trim();
  if (!/^[가-힣]+다$/.test(w)) return null;
  const stem = w.slice(0, -1);
  if (!stem) return null;
  const last = stem.slice(-1), d = dec(last);
  if (stem.endsWith("하")) {
    const p = stem.slice(0, -1);
    return { haeyo: p + "해요", past: p + "했어요", future: p + "할 거예요", formal: p + "합니다", want: stem + "고 싶어요", neg: stem + "지 않아요" };
  }
  const b = base(stem);
  if (!b) return null;
  const lastB = b.slice(-1);
  const past = b.slice(0, -1) + withJong(lastB, "ㅆ") + "어요";
  const jong = T[d.t];
  const future = !d.t ? stem.slice(0, -1) + withJong(last, "ㄹ") + " 거예요" : jong === "ㄹ" ? stem + " 거예요" : stem + "을 거예요";
  const formal = !d.t ? stem.slice(0, -1) + withJong(last, "ㅂ") + "니다" : jong === "ㄹ" ? stem.slice(0, -1) + withJong(last, "ㅂ") + "니다" : stem + "습니다";
  return { haeyo: b + "요", past, future, formal, want: stem + "고 싶어요", neg: stem + "지 않아요" };
}
