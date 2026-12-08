/* Tính cách nhân vật = giao diện (linh vật + nền + gradient) của màn gọi. Người học chọn ở bảng chọn tình huống; "Tự động" = theo tình huống (groups.json).
   Lưu riêng trên máy (ng-rp-persona). applyPersona(sit) trả tình huống với sc đã đổi theo tính cách đã chọn. */
import { el } from "../learn/ui-parts.js";
import { speak } from "../learn/speech.js";
import { SPARK } from "./rp-svg.js";
const KEY = "ng-rp-persona";
/* [id, Việt, Anh, TÊN]: 9 bạn Mực Tí (họ Mực Tí), tên ngắn dễ đọc cho người học tiếng Anh. "Thân thiện" tên Bubi vì trò chuyện tự do của AI cũng xưng Bubi. */
export const PERSONAS = [
  ["buddy", "Thân thiện", "Friendly", "Bubi"],
  ["cafe-order", "Vui vẻ", "Cheerful", "Sunny"],
  ["new-friend", "Tò mò", "Curious", "Quinn"],
  ["lost-toy", "Quan tâm", "Caring", "Momo"],
  ["shop-clothes", "Sành điệu", "Stylish", "Vivi"],
  ["ask-way", "Năng động", "Energetic", "Zippy"],
  ["pet-shop", "Hài hước", "Playful", "Jojo"],
  ["school-lunch", "Ấm áp", "Warm", "Cocoa"],
  ["rainy-day", "Điềm tĩnh", "Calm", "Misty"],
];
/* câu chào ngắn của từng tính cách, đọc thành tiếng khi chạm avatar ở màn chào (cần thao tác người dùng nên không bị chặn autoplay) */
const HELLO = {
  buddy: "Hi! I'm Bubi. Let's chat!",
  "cafe-order": "Hey hey! I'm Sunny, and I'm so happy to see you!",
  "new-friend": "Oh, hi! I'm Quinn. Tell me, what are you into?",
  "lost-toy": "Hello, I'm Momo, and I'm here for you. How are you today?",
  "shop-clothes": "Hey there, I'm Vivi. Looking good today!",
  "ask-way": "Hi! I'm Zippy. Come on, let's go, let's talk!",
  "pet-shop": "Hi! I'm Jojo. Did you hear the one about the octopus?",
  "school-lunch": "Hello, dear, I'm Cocoa. Come in, make yourself at home.",
  "rainy-day": "Hello, I'm Misty. Take a breath. We have all the time.",
  "": "Hello! I'll pick a style for you.",
};
const RATE = { "cafe-order": 1.05, "ask-way": 1.05, "rainy-day": 0.8, "school-lunch": 0.85 };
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
export function personaRow(ui, t, bare, onPick) {   // bare: chỉ avatar, không chữ (màn chào); nhãn nằm ở aria-label/title
  const row = el("div", "rp-persona" + (bare ? " bare" : "")),
    list = el("div", "rp-persona-l");
  bare ? list.setAttribute("aria-label", ui === "vi" ? "Tính cách nhân vật" : "Character personality") : row.append(el("b", "rp-persona-t", ui === "vi" ? "Tính cách nhân vật" : "Character personality"));
  row.append(list);
  list.setAttribute("role", "radiogroup");
  const items = [["", ui === "vi" ? "Tự động" : "Auto", "Auto"], ...PERSONAS];
  const paint = () => {
    list.querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.id === getPersona())));
    const on = list.querySelector('[aria-checked="true"]');   // viên đang chọn luôn nằm trong tầm nhìn (hàng cuộn ngang)
    if (on) list.scrollTo({ left: on.offsetLeft - list.clientWidth / 2 + on.clientWidth / 2 });
  };
  items.forEach(([id, vi, en, name]) => {
    const b = el("button", "rp-pers"),
      av = el("i", "rp-pers-av");
    b.type = "button";
    b.dataset.id = id;
    b.setAttribute("role", "radio");
    if (id) av.style.backgroundImage = "url(/ngoaingu/assets/rp/" + id + ".svg)";
    else av.innerHTML = SPARK;   // SVG nội bộ, thay emoji
    const label = name ? name + " · " + (ui === "vi" ? vi : en) : ui === "vi" ? vi : en;   // "Sunny · Vui vẻ"
    b.setAttribute("aria-label", label);
    b.title = label;
    bare ? b.append(av) : b.append(av, el("span", "", name || (ui === "vi" ? vi : en)));
    b.onclick = () => (setPersona(id), paint(), onPick && onPick(id), bare && speak(HELLO[id], "en", { rate: RATE[id] || 0.95 }));   // màn chào: nghe thử giọng/tính cách
    list.append(b);
  });
  setTimeout(paint, 0);   // chờ gắn vào DOM mới đo được
  return row;
}
