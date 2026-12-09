/* Lớp "dành cho người luyện thi" dưới thẻ từ tiếng Anh: lỗi hay gặp, collocation, câu mẫu band cao.
   Dữ liệu data/vocab/exam-layer/<chữ cái>.json (sinh bởi scripts/ngoaingu/build-word-exam.js, bản nháp chờ rà), tải lười theo mảnh.
   Từ không có dữ liệu → không hiện gì. Ẩn ở chế độ trẻ em. */
import { isKid } from "./youglish.js";
import { shardKey } from "./shard-key.js";
const cache = new Map();
function shard(k) {
  if (!cache.has(k))
    cache.set(k, fetch("/ngoaingu/data/vocab/exam-layer/" + k + ".json").then((r) => (r.ok ? r.json() : null)).catch(() => null));
  return cache.get(k);
}
const mk = (tag, cls, txt) => {
  const x = document.createElement(tag);
  if (cls) x.className = cls;
  if (txt != null) x.textContent = txt;
  return x;
};
function section(h, body) {
  const s = mk("div", "vc-exm-sec");
  s.append(mk("h4", "vc-exm-h", h), body);
  return s;
}
function panel(d, t, ui) {
  const box = mk("div", "vc-exm-box");
  if (d.m) box.appendChild(section(t("v.exam.mistake"), mk("p", "vc-exm-p", d.m[ui] || d.m.en)));
  const ul = mk("ul", "vc-exm-tags");
  d.c.forEach((c) => ul.appendChild(mk("li", "", c)));
  box.appendChild(section(t("v.exam.colloc"), ul));
  const q = mk("div", "vc-exm-q");
  q.append(mk("p", "vc-exm-p vc-exm-en", d.s.en));
  if (ui === "vi") q.appendChild(mk("p", "vc-exm-p vc-exm-vi", d.s.vi));
  box.appendChild(section(t("v.exam.sample"), q));
  box.appendChild(mk("p", "vc-exm-src", t("v.exam.src")));
  return box;
}
export function examRow(e, t, ui) {
  if (e.lang !== "en" || isKid()) return null;
  const w = String(e.w || "").trim().toLowerCase();
  if (!w || w.length > 40) return null;
  const row = mk("div", "vc-exm");
  row.hidden = true;
  shard(shardKey("en", w)).then((j) => {
    const d = j && j.words && j.words[w];
    if (!d) return;
    const b = mk("button", "vc-exm-btn", t("v.exam.btn")),
      box = panel(d, t, ui);
    box.hidden = true;
    b.type = "button";
    b.setAttribute("aria-expanded", "false");
    b.onclick = () => {
      box.hidden = !box.hidden;
      b.setAttribute("aria-expanded", String(!box.hidden));
    };
    row.append(b, box);
    row.hidden = false;
  });
  return row;
}
