/* Trang Tình huống mobile (≤600px): hàng chip chủ đề + cấp (.st-row) thay bằng một hàng 2 nút chọn (.sp-pick: Chủ đề ▾ | Cấp ▾).
   Bấm nút mở popup danh sách (openPop, js/vocab/more-pop.js); bấm hàng = đóng popup rồi .click() đúng chip gốc.
   Nút cập nhật theo chip đang chọn (MutationObserver). Danh sách được vẽ lại mỗi lần lọc nên theo dõi cả thân trang. CSS: css/m-sit-pick-v3.css. */
import { openPop } from "../vocab/more-pop.js";
const en = () => document.documentElement.lang === "en";
const LV = 4; /* "Mọi cấp" + A1 + A2 + B1 — luôn là 4 chip cuối của hàng */
const isOn = (c) => c.classList.contains("on") || c.getAttribute("aria-pressed") === "true";
const label = (c) => c.querySelector("span")?.textContent.trim() || c.textContent.trim();
const groups = (row) => {
  const chips = [...row.querySelectorAll(".st-chip")];
  return [
    { key: "topic", title: en() ? "Topic" : "Chủ đề", chips: chips.slice(0, chips.length - LV) },
    { key: "level", title: en() ? "Level" : "Cấp độ", chips: chips.slice(-LV) },
  ];
};
function tile(g, c) {
  const t = document.createElement("span");
  t.className = "sp-ic";
  const svg = c.querySelector("img, svg");
  if (svg) t.append(svg.cloneNode(true));
  else t.textContent = g.key === "level" ? (/^A|^B|^C/.test(label(c)) ? label(c) : "★") : "✦";
  return t;
}
function openList(g, btn) {
  const ul = document.createElement("div");
  ul.className = "sp-pick-l";
  ul.setAttribute("role", "listbox");
  let close;
  g.chips.forEach((c) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "sp-pick-r";
    row.setAttribute("role", "option");
    row.setAttribute("aria-selected", isOn(c));
    const nm = document.createElement("span");
    nm.className = "sp-pick-n";
    nm.textContent = label(c);
    const ck = document.createElement("span");
    ck.className = "sp-pick-k";
    ck.textContent = isOn(c) ? "✓" : "";
    row.append(tile(g, c), nm, ck);
    row.onclick = () => { close(); c.click(); };
    ul.append(row);
  });
  close = openPop(g.title, ul, btn);
}
function fill(box, row) {
  const gs = groups(row);
  box.querySelectorAll(".sp-pick").forEach((btn, i) => {
    const g = gs[i], c = g.chips.find(isOn) || g.chips[0];
    if (!c) return;
    const lb = document.createElement("span"), ar = document.createElement("span");
    lb.className = "sp-pick-lb"; lb.textContent = label(c);
    ar.className = "sp-pick-ar"; ar.setAttribute("aria-hidden", "true"); ar.textContent = "▾";
    btn.replaceChildren(...(g.key === "level" ? [lb, ar] : [tile(g, c), lb, ar]));
    btn.onclick = () => openList(groups(row)[i], btn);
    btn.setAttribute("aria-label", g.title + ": " + label(c));
  });
}
function sync() {
  const row = document.querySelector(".st-filters .st-row");
  const old = document.querySelector(".sp-picks");
  if (!row) { old?.remove(); return; }
  if (!old || old.nextElementSibling !== row) {
    old?.remove();
    const box = document.createElement("div");
    box.className = "sp-picks";
    for (let i = 0; i < 2; i++) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "sp-pick sp-pick-" + (i ? "lv" : "tp"); b.setAttribute("aria-haspopup", "dialog");
      box.append(b);
    }
    row.before(box);
  }
  fill(document.querySelector(".sp-picks"), row);
}
if (matchMedia("(max-width: 600px)").matches) {
  const run = (ms) => {
    if (ms && ms.every((m) => m.target.closest?.(".sp-picks, .m-pop"))) return; /* thay đổi do chính nút / popup gây ra */
    sync();
  };
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "aria-pressed"] });
  run();
}
