/* Chuẩn hoá tiếng Nhật: bỏ khoảng trắng/dấu câu, katakana -> hiragana, toàn/nửa chiều rộng. Đơn vị so sánh là KÝ TỰ. */
export function toHira(s) {
  return s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}
export function normalize(s) {
  s = String(s || "")
    .normalize("NFKC")
    .toLowerCase();
  return toHira(s)
    .replace(/[\s、。，．,.!?！？「」『』・～〜ー-]/g, "")
    .trim();
}
export function tokens(s) {
  return Array.from(normalize(s));
}
export const unit = "char";
const R = {
  あ: "a",
  い: "i",
  う: "u",
  え: "e",
  お: "o",
  か: "ka",
  き: "ki",
  く: "ku",
  け: "ke",
  こ: "ko",
  さ: "sa",
  し: "shi",
  す: "su",
  せ: "se",
  そ: "so",
  た: "ta",
  ち: "chi",
  つ: "tsu",
  て: "te",
  と: "to",
  な: "na",
  に: "ni",
  ぬ: "nu",
  ね: "ne",
  の: "no",
  は: "ha",
  ひ: "hi",
  ふ: "fu",
  へ: "he",
  ほ: "ho",
  ま: "ma",
  み: "mi",
  む: "mu",
  め: "me",
  も: "mo",
  や: "ya",
  ゆ: "yu",
  よ: "yo",
  ら: "ra",
  り: "ri",
  る: "ru",
  れ: "re",
  ろ: "ro",
  わ: "wa",
  を: "o",
  ん: "n",
  が: "ga",
  ぎ: "gi",
  ぐ: "gu",
  げ: "ge",
  ご: "go",
  ざ: "za",
  じ: "ji",
  ず: "zu",
  ぜ: "ze",
  ぞ: "zo",
  だ: "da",
  ぢ: "ji",
  づ: "zu",
  で: "de",
  ど: "do",
  ば: "ba",
  び: "bi",
  ぶ: "bu",
  べ: "be",
  ぼ: "bo",
  ぱ: "pa",
  ぴ: "pi",
  ぷ: "pu",
  ぺ: "pe",
  ぽ: "po",
};
const Y = { ゃ: "a", ゅ: "u", ょ: "o" };
/* kana -> romaji (Hepburn đơn giản) để hiện cách đọc; chữ Hán/ký tự lạ giữ nguyên */
export function romaji(kana) {
  const a = Array.from(toHira(String(kana || "")));
  let out = "",
    sok = false;
  for (let i = 0; i < a.length; i++) {
    const c = a[i];
    if (c === "っ") {
      sok = true;
      continue;
    }
    if (c === "ー") {
      out += out.slice(-1);
      continue;
    }
    let r = R[c];
    if (r === undefined) {
      out += { "。": ". ", "、": ", ", "！": "! ", "？": "? ", " ": " " }[c] || c;
      continue;
    }
    if (Y[a[i + 1]]) {
      const b = r.replace(/i$/, "");
      r = b === "sh" || b === "ch" || b === "j" ? b + Y[a[i + 1]] : b + "y" + Y[a[i + 1]];
      i++;
    }
    if (sok) {
      out += r[0];
      sok = false;
    }
    out += r;
  }
  return out.replace(/\s+/g, " ").trim();
}
