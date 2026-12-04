/* Tính cách nhân vật = giao diện (linh vật + nền + gradient) của màn gọi. Người học chọn ở bảng chọn tình huống; "Tự động" = theo tình huống (groups.json).
   Lưu riêng trên máy (ng-rp-persona). applyPersona(sit) trả tình huống với sc đã đổi theo tính cách đã chọn. */
import { el } from "../learn/ui-parts.js";
const KEY = "ng-rp-persona";
export const PERSONAS = [
  ["buddy", "Thân thiện", "Friendly"],
  ["cafe-order", "Vui vẻ", "Cheerful"],
  ["new-friend", "Tò mò", "Curious"],
  ["lost-toy", "Quan tâm", "Caring"],
  ["shop-clothes", "Sành điệu", "Stylish"],
  ["ask-way", "Năng động", "Energetic"],
  ["pet-shop", "Hài hước", "Playful"],
  ["school-lunch", "Ấm áp", "Warm"],
  ["rainy-day", "Điềm tĩnh", "Calm"],
];
export const getPersona = () => {
  try {
    const v = localStorage.getItem(KEY);
    return PERSONAS.some((p) => p[0] === v) ? v : "";
  } catch (e) {
    return "";
  }
};
export function setPersona(v) {
  try {
    v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY);
  } catch (e) {}
}
export const applyPersona = (sit) => (getPersona() ? { ...sit, sc: getPersona() } : sit);
/* hàng chọn tính cách: nút "Tự động" + 9 viên có avatar linh vật; cuộn ngang trên màn hẹp */
export function personaRow(ui, t) {
  const row = el("div", "rp-persona"),
    list = el("div", "rp-persona-l");
  row.append(el("b", "rp-persona-t", ui === "vi" ? "Tính cách nhân vật" : "Character personality"), list);
  list.setAttribute("role", "radiogroup");
  const items = [["", ui === "vi" ? "Tự động" : "Auto", "Auto"], ...PERSONAS];
  const paint = () => {
    list.querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.id === getPersona())));
    const on = list.querySelector('[aria-checked="true"]');   // viên đang chọn luôn nằm trong tầm nhìn (hàng cuộn ngang)
    if (on) list.scrollTo({ left: on.offsetLeft - list.clientWidth / 2 + on.clientWidth / 2 });
  };
  items.forEach(([id, vi, en]) => {
    const b = el("button", "rp-pers"),
      av = el("i", "rp-pers-av");
    b.type = "button";
    b.dataset.id = id;
    b.setAttribute("role", "radio");
    if (id) av.style.backgroundImage = "url(/ngoaingu/assets/rp/" + id + ".svg)";
    else av.textContent = "✨";
    b.append(av, el("span", "", ui === "vi" ? vi : en));
    b.onclick = () => (setPersona(id), paint());
    list.append(b);
  });
  setTimeout(paint, 0);   // chờ gắn vào DOM mới đo được
  return row;
}
