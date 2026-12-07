/* Liên kết từ thẻ chủ đề từ vựng sang các tình huống cùng chủ đề trong Kho tình huống (?topic=<icon chủ đề tình huống>). */
const MAP = { medical: "health", jobs: "work", money: "shopping", family: "smalltalk", feelings: "smalltalk", hobbies: "smalltalk", time: "smalltalk", weather: "travel" };
const SIT = ["city", "directions", "food", "health", "home", "hotel", "school", "shopping", "smalltalk", "tech", "travel", "work"];
export function sitTopic(id) {
  const k = MAP[id] || id;
  return SIT.indexOf(k) >= 0 ? k : null;
}
export function sitLink(id, ui, t) {
  const k = sitTopic(id),
    p = document.createElement("p");
  p.className = "vs-sitlink";
  if (!k) return p;
  const a = document.createElement("a");
  a.href = (ui === "en" ? "/en/ngoaingu/situations/" : "/ngoaingu/tinh-huong/") + "?topic=" + k;
  a.textContent = t("home.sitLink") + " →";
  p.appendChild(a);
  return p;
}
