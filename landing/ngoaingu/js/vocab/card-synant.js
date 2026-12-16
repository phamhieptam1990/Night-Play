/* Thẻ từ tiếng Anh: ảnh minh hoạ nhỏ (bấm phóng to, có ghi tác giả/giấy phép) + hàng Đồng nghĩa / Trái nghĩa dạng chip (bấm để tra từ đó).
   Điện thoại (≤600px): chip nằm trong popup "⋯ Thêm → Đồng / trái nghĩa" (nút .vc-sabtn, css/vc-synant.css giấu trên mobile; card-menu.js liệt kê). */
import { synAnt } from "./synant.js";
import { wordImage } from "./word-image.js";
import { openPop } from "./more-pop.js";
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
const css = () => {
  if (document.querySelector("link[data-vc-sa]")) return;
  const l = el("link");
  l.rel = "stylesheet";
  l.href = new URL("../../css/vc-synant.css", import.meta.url).href;
  l.dataset.vcSa = "";
  document.head.append(l);
};
export const lookupWord = (w) => document.dispatchEvent(new CustomEvent("ng-lookup", { detail: w }));
function chips(label, words, close) {
  const row = el("div", "vc-sa-row"),
    box = el("div", "vc-sa-chips");
  row.append(el("b", "vc-sa-l", label), box);
  words.slice(0, 4).forEach((w) => {
    const b = el("button", "vc-chip", w);
    b.type = "button";
    b.lang = "en";
    b.onclick = () => {
      if (close) close();
      lookupWord(w);
    };
    box.append(b);
  });
  return row;
}
function bigEmoji(em, t, word, btn) {   /* hình dự phòng Twemoji (CC BY 4.0): ghi công theo giấy phép */
  const box = el("figure", "vc-big vc-big-emo"),
    row = el("div", "vc-emo");
  em.srcs.forEach((s) => {
    const i = el("img");
    i.src = s;
    i.alt = "";
    i.decoding = "async";
    row.append(i);
  });
  const cap = el("figcaption", "vc-big-c", t(em.abs ? "v.emoAbs" : "v.emoLbl"));
  const cr = el("div", "vc-big-cr", t("v.emoBy"));
  const a = el("a", "", "CC BY 4.0");
  a.href = "https://creativecommons.org/licenses/by/4.0/";
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  cr.append(" · ", a);
  box.append(row, cap, cr);
  openPop(t("v.menuImg"), box, btn, null, word);
}
function bigImg(img, t, im, btn) {
  const box = el("figure", "vc-big"),
    big = el("img");
  big.src = img.src;
  big.alt = im.alt;
  
  const cap = el("figcaption", "vc-big-c", t("v.imgBy", { by: img.by || "?", lic: img.lic || "" }));
  box.append(big, cap);
  if (img.url) {
    const a = el("a", "", t("v.imgSrc"));
    a.href = img.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    cap.append(" · ", a);
  }
  openPop(t("v.menuImg"), box, btn, null, im.alt);
}
export function enrichCard(c, e, t) {
  if (e.lang !== "en" || !/^[a-z' -]+$/i.test(e.w)) return;
  css();
  const key = e.w.toLowerCase();
  const add = (cls, label, fn) => {   /* nút ẩn (CSS display:none), chỉ để menu ⋯ Thêm liệt kê rồi .click() */
    const b = el("button", cls, label);
    b.type = "button";
    b.onclick = () => fn(b);
    c.append(b);
  };
  Promise.all([wordImage(key), synAnt(key, e.pos)]).then(([img, sa]) => {
    if (img && img.emoji) add("vc-imgbtn", t("v.menuImg"), (b) => bigEmoji(img.emoji, t, e.w, b));
    else if (img) {
      const im = el("img");
      im.alt = e.w;
      im.src = img.src;
      im.onload = () => add("vc-imgbtn", t("v.menuImg"), (b) => bigImg(img, t, im, b));
    }
    const syn = sa.syn.filter((w) => w.toLowerCase() !== key),
      ant = sa.ant.filter((w) => w.toLowerCase() !== key);
    if (!syn.length && !ant.length) return;
    add("vc-sabtn", t("v.menuSa"), (btn) => {
      const box = el("div", "vc-sa-pop");
      let close = null;
      if (syn.length) box.append(chips(t("v.syn"), syn, () => close()));
      if (ant.length) box.append(chips(t("v.ant"), ant, () => close()));
      close = openPop(t("v.menuSa"), box, btn);
    });
  });
}
