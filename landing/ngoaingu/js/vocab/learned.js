/* "Đã học" cho từ theo cấp CEFR và mục IELTS: một khoá localStorage ng-learned = { id: 1 }. Không DOM.
   id: "c:<cấp>:<từ>:<loại từ>" (CEFR), "i:<chủ đề>:<từ>" (IELTS). Khác Sổ từ (lưu để ôn SRS): đây chỉ là dấu tự đánh. */
const K = "ng-learned";
let m = null;
const load = () => {
  if (m) return m;
  try {
    m = JSON.parse(localStorage.getItem(K)) || {};
  } catch (e) {
    m = {};
  }
  return m;
};
const save = () => {
  try {
    localStorage.setItem(K, JSON.stringify(m));
  } catch (e) {}
};
export const has = (id) => !!load()[id];
export function set(id, on) {
  if (on) load()[id] = 1;
  else delete load()[id];
  save();
}
export function toggle(id) {
  set(id, !has(id));
  return has(id);
}
export function setMany(ids, on) {
  const o = load();
  ids.forEach((id) => (on ? (o[id] = 1) : delete o[id]));
  save();
}
export const count = (prefix) => Object.keys(load()).filter((k) => k.indexOf(prefix) === 0).length;
export const cefrId = (lvl, e) => "c:" + lvl + ":" + e.w + ":" + (e.pos || "");
export const ieltsId = (slug, w) => "i:" + slug + ":" + w.w;
