/* core/so/kind-code.js chỉ tô for, in, if: bài rẽ nhánh cần thêm elif, else, and, or, not, True, False.
   Tô thêm ngay trên khối mã đã dựng, mỗi lần khối mã vẽ lại. */
import { code } from "../../core/so/kind-code.js";
import { qcode } from "./qcode.js";

const WORDS = /\b(elif|else|and|or|not|True|False|cam_co|round)\b/;
function paint(box) {
  const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), found = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) if (WORDS.test(n.data) && !n.parentElement.closest(".c-st, .c-kw, .c-fn, b")) found.push(n);
  for (const n of found) {
    const parts = n.data.split(new RegExp(WORDS, "g"));
    n.replaceWith(...parts.map((t, i) => {
      if (!(i % 2)) return document.createTextNode(t);
      const s = document.createElement("span");
      s.className = /cam_co|round/.test(t) ? "c-fn" : "c-kw";
      s.textContent = t;
      return s;
    }));
  }
}
const tinted = (kind) => (h, p) => {
  const api = kind(h, p), box = h.foot.querySelector(".so-code:not(.so-qsrc)") || h.head.querySelector(".so-code");
  if (box) {
    const watch = new MutationObserver(() => { watch.disconnect(); paint(box); watch.observe(box, { childList: true }); });
    paint(box);
    watch.observe(box, { childList: true });
  }
  return api;
};
export const kinds = { code: tinted(code), qcode: tinted(qcode) };
