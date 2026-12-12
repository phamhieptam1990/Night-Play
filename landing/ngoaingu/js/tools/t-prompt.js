/* Khối "Đề bài" của màn chấm IELTS: chọn đề có sẵn (loadBank) hoặc tự nhập; Task 1 tự nhập thì thêm ảnh biểu đồ (thu nhỏ trên máy, t-image.js).
   promptBlock({tt, task, ui}) → { root, get() → {id?|text, title, image?} | null, ready() (có đủ đề chưa), onChange }. */
import { el } from "./t-i18n.js";
import { loadBank } from "../course/ielts-writing-store.js";
import { pickerBtn } from "./t-pick.js";
import { shrink, fromPaste } from "./t-image.js";
/* Xem ảnh đề cỡ lớn: lớp phủ riêng gắn vào <body> (có nền mờ), đóng bằng bấm / Esc / nút ✕ và LUÔN gỡ cả nền khi đóng; không dùng position:fixed trong khung m-fs (bị kẹt nền). */
function zoom(src, alt, back) {
  const ov = el("div", "tw-lb"), im = el("img", "tw-lb-im"), x = el("button", "tw-lb-x", "✕");
  im.src = src; im.alt = alt; x.type = "button"; x.setAttribute("aria-label", "Đóng / Close");
  ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", alt);
  const done = () => { ov.remove(); document.removeEventListener("keydown", kd, true); window.removeEventListener("pagehide", done); if (back && back.isConnected) back.focus(); };
  const kd = (e) => { if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); e.stopPropagation(); if (e.key === "Escape") done(); } };
  ov.onclick = done; x.onclick = done; ov.append(im, x); document.body.append(ov);
  document.addEventListener("keydown", kd, true); window.addEventListener("pagehide", done); x.focus();
}
const KEY = (task) => "ng-tools-prompt-" + task;
const rd = (k) => { try { return JSON.parse(localStorage.getItem(k) || "{}"); } catch (e) { return {}; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
export function promptBlock(o) {
  const { tt, task } = o, root = el("div", "tw-pb"), row = el("div", "tw-pb-r");
  const view = el("div", "tw-pv"), own = el("textarea", "tw-own"), imgRow = el("div", "tw-img"), st = rd(KEY(task));
  let bank = null, image = "", pid = st.pid || "", changed = () => {};
  const pk = pickerBtn({ id: "twSel" + task, label: tt("prompt"), ownLabel: tt("own"), onPick: (v) => { pid = v; save(); paintView(); paintImg(); changed(); } });
  own.rows = 3; own.placeholder = tt("ownPh"); own.maxLength = 700; own.value = st.own || ""; own.setAttribute("aria-label", tt("ownPh"));
  const save = () => wr(KEY(task), { pid, own: own.value, });
  const cur = () => (bank && bank.prompts.find((p) => p.id === pid)) || null;
  function paintView() {
    const p = cur(), isOwn = pid === "own";
    own.hidden = !isOwn; imgRow.hidden = !(isOwn && task === 1); view.hidden = isOwn || !p; view.replaceChildren();
    if (p && !isOwn) {
      const tx = el("p", "tw-ptx", p.prompt + (task === 2 && p.question ? " " + p.question : ""));
      tx.tabIndex = 0; tx.setAttribute("role", "button"); tx.setAttribute("aria-expanded", "false");
      const tg = () => { const on = tx.classList.toggle("open"); tx.setAttribute("aria-expanded", on); };
      tx.onclick = tg; tx.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tg(); } };
      if (task === 1 && p.img) { const im = el("img", "tw-chart"); im.src = p.img; im.alt = p.title; im.loading = "lazy"; im.tabIndex = 0; im.setAttribute("role", "button"); im.onclick = () => zoom(p.img, p.title, im);
        im.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); im.click(); } }; view.append(im); }
      view.append(tx);
    }
  }
  function paintImg() {
    imgRow.replaceChildren();
    const f = el("input", "tw-file"), add = el("button", "tw-sm", (image ? "↻ " : "＋ ") + tt("imgAdd")), msg = el("p", "tw-msg-s", tt("imgNote"));
    f.type = "file"; f.accept = "image/*"; f.hidden = true; f.setAttribute("aria-label", tt("imgAdd"));
    add.type = "button"; add.onclick = () => f.click();
    f.onchange = () => set(f.files && f.files[0]);
    imgRow.append(add, f);
    if (image) {
      const th = el("img", "tw-thumb"), del = el("button", "tw-sm", "✕ " + tt("imgDel"));
      th.src = image; th.alt = tt("img"); del.type = "button"; del.onclick = () => { image = ""; save(); paintImg(); changed(); };
      imgRow.append(th, del);
    }
    imgRow.append(msg);
  }
  async function set(file) {
    if (!file) return;
    try { image = await shrink(file); } catch (e) { image = ""; imgRow.querySelector(".tw-msg-s").textContent = tt("imgBad"); return; }
    save(); paintImg(); changed();
  }
  own.oninput = () => { save(); changed(); };
  root.addEventListener("paste", (e) => { if (pid === "own" && task === 1) { const f = fromPaste(e); if (f) { e.preventDefault(); set(f); } } });
  row.append(pk.root);
  root.append(row, view, own, imgRow);
  const done = loadBank(task).then((b) => {
    bank = b;
    const ps = (b && b.prompts) || [];
    if (!ps.some((p) => p.id === pid) && pid !== "own") pid = ps.length ? ps[0].id : "own";
    pk.set(ps.map((p) => ({ v: p.id, t: p.title })), pid); paintView(); paintImg();
  });
  return {
    root, done, onChange(f) { changed = f; },
    get() { const p = cur(); return pid === "own" ? { text: own.value.replace(/\s+/g, " ").trim(), title: tt("own"), image } : p ? { id: p.id, title: p.title, image: "" } : null; },
    own: () => pid === "own",
  };
}
