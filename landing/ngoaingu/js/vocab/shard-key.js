/* Khoá mảnh từ điển — NGUỒN DUY NHẤT, dùng ở trình duyệt và ở bộ sinh (scripts/ngoaingu/build-dict.js đọc tệp này).
   en: chữ cái đầu a-z; ja: kana (katakana->hiragana) = chính nó, chữ Hán = nhóm "k"+mã/512; ko: phụ âm đầu của âm tiết đầu; còn lại "_". */
const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
export function shardKey(lang, w) {
  w = String(w || "")
    .normalize("NFKC")
    .toLowerCase();
  const c = Array.from(w)[0] || "_",
    cp = c.codePointAt(0);
  if (lang === "ja") {
    if (cp >= 0x30a1 && cp <= 0x30f6) return String.fromCharCode(cp - 0x60);
    if (cp >= 0x3041 && cp <= 0x3096) return c;
    return cp >= 0x3400 ? "k" + (cp >> 9).toString(16) : "_";
  }
  if (lang === "ko") {
    const n = cp - 0xac00;
    return n >= 0 && n <= 11171 ? CHO[Math.floor(n / 588)] : "_";
  }
  return /[a-z]/.test(c) ? c : "_";
}
/* tên tệp mảnh: mọi ký tự của khoá viết bằng mã hex nối "-" (khoá "k4c" khác "k4d", không đè nhau) */
export function shardFile(lang, key) {
  return (
    lang +
    "-" +
    Array.from(key)
      .map((c) => c.codePointAt(0).toString(16))
      .join("-") +
    ".json"
  );
}
