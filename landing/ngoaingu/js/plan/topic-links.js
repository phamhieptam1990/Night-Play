/* Ngày lộ trình → chủ đề từ vựng cùng chủ đề: nút "Học từ vựng chủ đề này" mở trang Từ vựng đúng chủ đề + ngôn ngữ đang học. Không có chủ đề tương ứng thì không hiện. */
const MAP = { directions: "city", health: "medical", hotel: "travel" },
  IDS = "food family body home school work travel shopping weather time feelings city animals colors numbers clothes verbs adjectives medical tech nature jobs hobbies money".split(" ");
export const vocabTopic = (ic) => {
  const k = MAP[ic] || ic;
  return IDS.indexOf(k) >= 0 ? k : null;
};
export function vocabLink(d, lang, ui, t) {
  const k = vocabTopic(d.ic);
  if (!k) return null;
  const a = document.createElement("a");
  a.className = "ng-btn pk-vocab";
  a.href = (ui === "en" ? "/en/ngoaingu/vocab/" : "/ngoaingu/tu-vung/") + "?topic=" + k + "&lang=" + lang;
  a.textContent = t("k.vocabLink");
  return a;
}
