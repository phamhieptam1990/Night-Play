/* Ô lọc trang Từ vựng: khi cấp hiện tại không có kết quả → nút "Tìm trong mọi cấp" (nạp mọi mảnh của bộ, chỉ khi bấm). Dùng bởi cefr-list.js và level-pack.js. */
import { strip } from "./normalize.js";
const TX = { vi: { all: "Tìm trong mọi cấp", busy: "Đang tìm…" }, en: { all: "Search all levels", busy: "Searching…" } };
/* khớp nghĩa Việt không phân biệt dấu ("truong hoc" ra "trường học") */
export const viHas = (vi, q) => strip(vi).indexOf(strip(q)) >= 0;
export async function loadAll(get, pack) {
  const idx = await get(pack.dir + "/index.json");
  return (await Promise.all(Object.values(idx.levels).flatMap((l) => l.shards.map((s) => get(pack.dir + "/" + s.file))))).flat();
}
/* p: phần tử chứa nút; onAll(): async, nạp dữ liệu mọi cấp rồi vẽ lại */
export function allBtn(ui, onAll) {
  const t = TX[ui === "vi" ? "vi" : "en"], b = document.createElement("button");
  b.type = "button";
  b.className = "vs-chip vcf-all";
  b.textContent = t.all;
  b.onclick = async () => { b.disabled = true; b.textContent = t.busy; await onAll(); };
  return b;
}
