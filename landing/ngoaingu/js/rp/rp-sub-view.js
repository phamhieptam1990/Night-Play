/* Phần DOM của phụ đề karaoke (rp-sub.js). Chỉ đổi lớp CSS (opacity/transform ở rp-sub.css), đọc kích thước một lần mỗi trang, không đọc-ghi xen kẽ.
   createView(el): trang câu AI đang đọc. createLive(el, tok): chữ người học đang nói (mờ nghiêng + con trỏ, chốt từ khi có kết quả cuối). */
import { enabled, needs, get, target } from "./rp-vi-sub.js";
const mk = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
const CJKL = { ja: 1, ko: 1, zh: 1 };
const STAG = { next: 34, swap: 40, flow: 22 };   // so le mỗi từ (ms)
const RM = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function createView(el) {
  el.classList.add("rps");
  el.setAttribute("aria-live", "off");   // lịch sử đầy đủ + aria-live nằm ở ngăn kéo Hội thoại; phụ đề chỉ để nhìn
  let pg = null,
    spans = [],
    st = [],
    base = 0,
    fs = 0,
    fadeT = 0,
    vt = "",
    vs = null;
  document.addEventListener("rp-fs", () => (fs = 0));
  /* bản dịch tiếng Việt (rp-vi-sub.js) tới sau câu: điền vào ô đã giữ chỗ dưới trang đang hiện */
  const fill = () => {
    const v = vs && vt && get(vt);
    if (v && !vs.textContent) (vs.textContent = v), requestAnimationFrame(() => vs && vs.classList.add("in"));
  };
  document.addEventListener("rp-vi", fill);   // đổi cỡ chữ: tính lại số chữ mỗi trang
  function leave(how) {
    const old = pg;
    pg = null;
    spans = [];
    st = [];
    vs = null;
    if (how === "clear") {
      el.classList.add("rps-fade");
      clearTimeout(fadeT);
      fadeT = setTimeout(() => !pg && el.replaceChildren(), 360);
    }
    if (!old) return;   // clear cũng để trang cũ trượt đi + tự gỡ (trước đây trang cũ kẹt lại, chồng lên chữ lượt mới)
    if (RM()) return old.remove();   // giảm chuyển động: CSS chung tắt mọi animation (không có animationend) -> bỏ trang cũ ngay, không chồng chữ
    const top = old.offsetTop,
      w = Math.ceil(old.getBoundingClientRect().width) + 1;   // đọc trước, ghi sau: trang cũ đứng yên (tuyệt đối, giữa khung, giữ bề rộng để không xuống dòng lại)
    old.style.cssText += `;top:${top}px;left:calc(50% - ${w / 2}px);width:${w}px`;
    old.classList.add("out", how === "swap" ? "swap" : "up");
    old.setAttribute("aria-hidden", "true");
    let gone = false;
    const rm = () => gone || ((gone = true), old.remove());
    old.addEventListener("animationend", (e) => e.target === old && rm());
    setTimeout(rm, 700);
  }
  return {
    /* số ký tự tối đa một trang (~2.7 dòng) theo bề rộng khung */
    cap(lang) {
      const host = el.parentElement || el,
        w = Math.min(host.clientWidth || 340, 720) - 44;
      if (!fs) fs = parseFloat(getComputedStyle(el).fontSize) || 18;
      return Math.max(24, Math.floor((w / (fs * (CJKL[lang] ? 1.04 : 0.56))) * 2.7));
    },
    page(words, b, how, karaoke) {
      const after = pg ? (how === "swap" ? 220 : 120) : 0;   // có trang cũ: chờ nó trượt đi một nhịp rồi chữ mới mới vào, không chồng nhau
      if (pg) leave(how === "swap" ? "swap" : "up");
      clearTimeout(fadeT);
      el.classList.remove("rps-fade");
      const p = mk("span", "rps-pg" + (karaoke ? " rps-k" : "")),
        step = STAG[how] || 34;
      spans = [];
      st = [];
      base = b;
      words.forEach((w, i) => {
        const o = mk("span", "rps-w"),
          t = mk("span", "rps-t", w.t);
        o.style.setProperty("--d", after + Math.min(i * step, 460) + "ms");
        t.dataset.t = w.t;
        if (w.hl) t.classList.add("hl");
        o.appendChild(t);
        p.appendChild(o);
        if (w.sp && i < words.length - 1) p.appendChild(document.createTextNode(" "));
        spans.push(t);
        st.push(0);
      });
      if (how === "swap") p.classList.add("in-swap");
      el.appendChild(p);
      pg = p;
    },
    /* trang vừa hiện thuộc câu `text`: giữ chỗ một dòng dịch (nếu bật + câu đáng dịch) rồi điền khi có bản dịch */
    vi(text) {
      vs = null;
      vt = text;
      if (!pg || !enabled() || !needs(text)) return;
      pg.appendChild((vs = mk("span", "rps-vi")));
      const dst = target();
      vs.setAttribute("lang", dst);
      fill();
    },
    /* i = chỉ số từ trong cả câu: < i đã đọc, = i đang đọc, > i chưa đọc. Chỉ đổi lớp những từ đổi trạng thái. */
    mark(i) {
      const loc = i - base;
      for (let j = 0; j < spans.length; j++) {
        const s = j < loc ? 2 : j === loc ? 1 : 0;
        if (s === st[j]) continue;
        st[j] = s;
        spans[j].classList.toggle("on", s === 1);
        spans[j].classList.toggle("rd", s === 2);
      }
    },
    rest() {
      if (pg) pg.classList.add("rps-rest");
    },
    leave,
  };
}

/* Chữ nhận dạng trực tiếp. set(text, finLen, live): giữ nguyên các từ đầu không đổi, chỉ thay phần đuôi (máy hay sửa từ cuối);
   từ nằm trong finLen ký tự đầu là kết quả cuối -> chốt (sáng hẳn); live=true -> con trỏ nhấp nháy ở cuối. */
export function createLive(el, tok) {
  el.classList.add("rps-me");
  let inner = null,
    items = [],
    caret = null;
  return {
    set(text, finLen, live) {
      text = String(text || "");
      if (!text.trim()) {
        el.replaceChildren();
        inner = caret = null;
        items = [];
        return;
      }
      if (!inner) {
        inner = mk("span", "rps-in");
        el.replaceChildren(inner);
      }
      const ws = tok(text);
      let k = 0;
      while (k < items.length && k < ws.length && items[k].w === ws[k].t) k++;
      items.splice(k).forEach((x) => (x.s.remove(), x.sp && x.sp.remove()));
      if (items.length) {
        const last = items[items.length - 1];
        if (!last.sp && k < ws.length) inner.insertBefore((last.sp = document.createTextNode(" ")), last.s.nextSibling);
      }
      for (let i = k; i < ws.length; i++) {
        const s = mk("span", "rps-lw", ws[i].t),
          sp = i < ws.length - 1 && ws[i].sp ? document.createTextNode(" ") : null;
        inner.insertBefore(s, caret);
        if (sp) inner.insertBefore(sp, caret);
        items.push({ w: ws[i].t, s, sp });
      }
      const fl = finLen == null ? text.length : finLen;
      items.forEach((x, i) => x.s.classList.toggle("fin", ws[i].e <= fl));
      if (live && !caret) inner.appendChild((caret = mk("span", "rps-caret")));
      else if (!live && caret) (caret.remove(), (caret = null));
      if (caret) caret.setAttribute("aria-hidden", "true");
    },
  };
}
