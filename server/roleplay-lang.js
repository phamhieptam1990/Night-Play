"use strict";
/* NGÔN NGỮ ĐANG LUYỆN của AI nhập vai: en (mặc định) | ja | ko. Nhật/Hàn dùng cùng khung với tiếng Anh nhưng ghi đè luật "chỉ tiếng Anh" bằng một khối prompt thêm
   (overlay), bối cảnh dựng từ kho tình huống đúng ngôn ngữ (roleplay-scenes.js). Lọc đầu ra cho ja/ko dùng bộ lọc kiểu "vi" (cho phép chữ không Latin). */
const NAME = { ja: "Japanese", ko: "Korean" };
const LV = {
  ja: { A1: "JLPT N5: very simple polite desu/masu sentences, mostly hiragana-friendly words", A2: "JLPT N5-N4: simple polite sentences", B1: "JLPT N4-N3: natural everyday polite Japanese", B2: "JLPT N3: fluent natural Japanese" },
  ko: { A1: "TOPIK 1: very simple polite -yo sentences", A2: "TOPIK 1-2: simple polite sentences", B1: "TOPIK 3: natural everyday Korean", B2: "TOPIK 4: fluent natural Korean" },
};
const CHARS = { A1: 25, A2: 40, B1: 70, B2: 90 };
const norm = (l) => (l === "ja" || l === "ko" ? l : "en");
/* ngôn ngữ dùng cho bộ lọc đầu ra: tiếng đang luyện không phải Anh → cho phép chữ không Latin */
const outLang = (tl, ui) => (tl === "en" ? ui : "vi");
function overlay(tl, ui, level) {
  const N = NAME[tl];
  const base = `The learner is practising ${N}, NOT English. THIS BLOCK OVERRIDES every earlier rule that says English, every word limit and the sentence-count limits. Speak ONLY ${N} in "reply" (${LV[tl][level] || LV[tl].A2}), at most ${CHARS[level] || 40} characters, and end with a short question. Write ${N} in its normal script. In "tip_better" give a more natural ${N} version of THEIR sentence. Keep all the safety rules.`;
  if (ui !== "vi") return base + " No language tags.";
  const beg = level === "A1" || level === "A2";
  return `${base}
The app is in Vietnamese and the learner is Vietnamese. ${beg ? `BEGINNER MODE: speak MOSTLY VIETNAMESE (warm, simple, short) and in EVERY reply include exactly ONE short easy ${N} sentence to say or repeat, introduced in Vietnamese ("Bạn thử nói nhé." then the ${N} sentence). Whole reply under 35 words.` : `Speak ${N} as the main language; when a word is hard or the learner seems lost, add a SHORT Vietnamese explanation as its own sentence.`}
VOICE MARKUP: wrap EVERY Vietnamese part of "reply" in {vi}...{/vi}; the ${N} text stays unwrapped; NEVER use {en} tags. Put each closing tag after the final punctuation. Put the ${N} practice sentence as its own sentence ending with punctuation, plainly after the Vietnamese sentence (no quotation marks). Example: "{vi}Bạn thử nói nhé.{/vi} ${tl === "ja" ? "コーヒーを ください。" : "커피 주세요."}"`;
}
const reportNote = (tl) => `The learner practised ${NAME[tl]}. Their lines, "said", "better", "word" and "betterVersion" are in ${NAME[tl]} (write "better" and "betterVersion" in ${NAME[tl]}); Vietnamese fields stay Vietnamese. Judge ${NAME[tl]} grammar and vocabulary.`;
module.exports = { norm, outLang, overlay, reportNote };
