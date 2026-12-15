/* Thẻ từ: (1) nút "⋯" mở bảng tối đa 10 câu ví dụ có dịch tiếng Việt (mảnh data/dict/mx-*.json, nạp lười khi có từ);
   (2) phiên âm IPA bổ sung từ API khi gói offline chưa có (tiếng Anh). Không bao giờ ném lỗi. */
import { openPop } from "./more-pop.js";
import * as Speech from "../learn/speech.js";
import { icon } from "../icons.js";
import { shardKey, shardFile } from "./shard-key.js";
import { hlWord, hlViet } from "./hl.js";
const D = "/ngoaingu/data/dict/",
  cache = new Map();
const jget = (u) => {
  if (!cache.has(u))
    cache.set(
      u,
      fetch(u)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    );
  return cache.get(u);
};
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
function ensureCss() {   /* kiểu popup Ví dụ: css/m-pop-ex.css */
  if (document.querySelector("link[data-pop-ex]")) return;
  const l = document.createElement("link");
  l.rel = "stylesheet"; l.href = "/ngoaingu/css/m-pop-ex.css"; l.dataset.popEx = "";
  document.head.append(l);
}
/* danh sách [câu, bản dịch Việt] hoặc null */
export async function sentencesOf(lang, w) {
  const m = await jget(D + "meta.json"),
    k = shardKey(lang, w);
  if (!m || !m.mx || !m.mx[lang] || !m.mx[lang][k]) return null;
  const sh = await jget(D + "mx-" + shardFile(lang, k));
  return (sh && sh[lang === "en" ? String(w).toLowerCase() : w]) || null;
}
export async function ipaOf(w) {
  const k = "ng-ipa|" + w;
  try {
    const c = localStorage.getItem(k);
    if (c != null) return c;
  } catch (e) {}
  const ctl = new AbortController(),
    tm = setTimeout(() => ctl.abort(), 3000);
  let out = "";
  try {
    const j = await (await fetch("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(w), { signal: ctl.signal })).json();
    if (Array.isArray(j)) out = j[0].phonetic || ((j[0].phonetics || []).find((p) => p.text) || {}).text || "";
    try {
      localStorage.setItem(k, out);
    } catch (e) {}
  } catch (e) {
  } finally {
    clearTimeout(tm);
  }
  return out;
}
/* nút ⋯ (ẩn tới khi biết có câu) + bảng câu; host = hàng nút trên cùng; trả về bảng câu để thẻ chèn vào đúng chỗ */
export function attachMore(e, host, t) {
  const btn = el("button", "vc-round vc-more");
  btn.type = "button";
  btn.hidden = true;
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-label", t("v.more"));
  btn.title = t("v.more");
  btn.innerHTML =
    '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>';
  host.insertBefore(btn, host.lastElementChild); /* đứng trước nút Lưu */
  const box = el("div", "vc-more-box");
  box.hidden = true;
  let list = null;
  sentencesOf(e.lang, e.w).then((l) => {
    if (l && l.length > 1) {
      list = l;
      btn.dataset.n = l.length;
      btn.hidden = false;
    }
  });
  btn.onclick = () => {   /* mọi cỡ màn: mở popup (máy tính = hộp giữa màn hình), không xổ trong thẻ */
    if (!box.childNodes.length) fill();
    const ol = box.querySelector(".vc-more-l");
    btn.setAttribute("aria-expanded", "true");
    ensureCss();
    ol.classList.add("m-pop-ex");
    const back = () => { box.appendChild(ol); btn.setAttribute("aria-expanded", "false"); };
    openPop(t("v.exTitle") + " · " + e.w, ol, btn, back, t("v.exCount", { n: list.length }));
  };
  function fill() {
    {
      box.appendChild(el("div", "vc-more-h", t("v.moreH", { n: list.length })));
      const ol = el("ol", "vc-more-l");
      list.forEach((p) => {
        const li = el("li"),
          s = el("button", "vc-more-s");
        s.type = "button";
        s.appendChild(icon("speaker", 20));
        const tx = el("span", "vc-more-t", p[0]);
        tx.lang = e.lang;
        hlWord(tx, e.w, e.lang);
        s.appendChild(tx);
        s.onclick = () => Speech.speak(p[0], e.lang);
        const vi = el("span", "vc-more-v", p[1]);
        vi.lang = "vi";
        hlViet(vi, e.vi);
        li.append(s, vi);
        ol.appendChild(li);
      });
      box.appendChild(ol);
    }
  }
  return box;
}
