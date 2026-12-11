/* Trang Công cụ (/ngoaingu/cong-cu/, /en/ngoaingu/tools/): danh sách thẻ công cụ; bấm mở công cụ (điện thoại: toàn màn hình mFs; máy tính: thay danh sách tại chỗ).
   Địa chỉ #kiem-loi · #task2 · #task1 · #ipa mở thẳng công cụ. Mô-đun: js/tools/*. */
import { tools, el } from "./tools/t-i18n.js";
import { writeView } from "./tools/t-write.js";
import { ipaView } from "./tools/t-ipa.js";
const ui = document.body.getAttribute("data-lang") === "en" ? "en" : "vi", tt = tools(ui);
const VOCAB = ui === "en" ? "/en/ngoaingu/vocab/" : "/ngoaingu/tu-vung/";
const root = document.getElementById("toolsApp");
const ICON = {
  grammar: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>', t2: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
  t1: '<path d="M4 20V5M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>', dict: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  ipa: '<path d="M12 4a4 4 0 0 0-4 4v4a4 4 0 0 0 8 0V8a4 4 0 0 0-4-4z"/><path d="M5 12a7 7 0 0 0 14 0M12 19v2"/>',
};
const TOOLS = [
  { id: "grammar", hash: "kiem-loi", t: "grammarT", d: "grammarD", b: "free", kind: "check" },
  { id: "t2", hash: "task2", t: "t2T", d: "t2D", b: "login", kind: "t2" },
  { id: "t1", hash: "task1", t: "t1T", d: "t1D", b: "login", kind: "t1" },
  { id: "dict", hash: "tra-tu", t: "dictT", d: "dictD", b: "free" },
  { id: "ipa", hash: "ipa", t: "ipaT", d: "ipaD", b: "free" },
];
let T = {};
const svg = (p) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>";
function card(t) {
  const a = el("button", "tc-card tc-" + t.id), ic = el("span", "tc-ic"), tx = el("span", "tc-tx"), hd = el("span", "tc-hd");
  a.type = "button"; ic.innerHTML = svg(ICON[t.id]);
  hd.append(el("b", "", tt(t.t)));
  if (t.b === "login") hd.append(el("span", "tc-bd", tt("login")));   // chỉ đánh dấu công cụ cần tài khoản (còn lại miễn phí, không cần đăng nhập)
  tx.append(hd, el("span", "tc-d", tt(t.d)));
  a.append(ic, tx, el("i", "tc-chev"));
  a.onclick = () => open(t);
  return a;
}
async function build(t) {
  if (t.kind) return writeView({ kind: t.kind, tt, T, ui });
  return ipaView({ tt, ui });
}
async function open(t) {
  if (t.id === "dict") {
    if (window.mDict && window.mFs && window.mFs.isMobile()) return window.mDict.open();
    location.href = VOCAB; return;
  }
  const view = await build(t), mob = window.mFs && window.mFs.isMobile();
  history.replaceState(null, "", "#" + t.hash);
  if (mob) { window.mFs.open(view, { title: tt(t.t), onClose: () => history.replaceState(null, "", location.pathname) }); return; }
  const back = el("button", "tc-back", "← " + tt("backTools")), h = el("h2", "tc-h", tt(t.t)), box = el("div", "tc-open");
  back.type = "button";
  back.onclick = () => { history.replaceState(null, "", location.pathname); home(); };
  box.append(back, h, view);
  root.replaceChildren(box);
  window.scrollTo(0, 0);
}
function home() {
  const ul = el("div", "tc-list");
  ul.append(...TOOLS.map(card));
  root.replaceChildren(ul);
}
(async () => {
  try { T = await fetch("/ngoaingu/js/i18n/" + ui + ".json").then((r) => r.json()); } catch (e) { T = {}; }
  home();
  const h = location.hash.slice(1), t = TOOLS.find((x) => x.hash === h);
  if (t) open(t);
})();
