/* Trang Luyện nghe (/ngoaingu/luyen-nghe/, /en/ngoaingu/listening/): chọn cấp A1–B2 + chủ đề → danh sách bài (✓ + điểm) → màn bài (điện thoại: toàn màn hình mFs; máy tính: thay tại chỗ).
   Dữ liệu data/practice/en/listen-<cấp>.json (plan docs/PLAN-NGOAINGU-NGHE-DOC-XEP-LOP.md mục 1). Tiến độ: ng-practice-v1. Mô-đun: js/listen/*. */
import { tr, topicName } from "./listen/l-i18n.js";
import { el, svg } from "./listen/l-ui.js";
import { lessonEl } from "./listen/l-play.js";
import * as Store from "./listen/l-store.js";
import * as A from "./listen/l-audio.js";
import { pickSelect } from "./ui/pick-select.js";
const ui = document.body.getAttribute("data-lang") === "en" ? "en" : "vi", t = tr(ui), root = document.getElementById("listenApp");
const LEVELS = ["A1", "A2", "B1", "B2"], cache = {};
let level = "A1", topic = "all";
try { const s = localStorage.getItem("ng-listen-lv"); if (LEVELS.includes(s)) level = s; } catch (e) {}
const load = (lv) => cache[lv] || (cache[lv] = fetch("/ngoaingu/data/practice/en/listen-" + lv.toLowerCase() + ".json").then((r) => (r.ok ? r.json() : [])).catch(() => null));
const mob = () => window.mFs && window.mFs.isMobile();
function row(L, k, list) {
  const p = Store.get(L.id), b = el("button", "tc-card lp-row" + (p ? " done" : "")), ic = el("span", "tc-ic lp-ic"), tx = el("span", "tc-tx"), hd = el("span", "tc-hd");
  b.type = "button";
  ic.innerHTML = svg(p ? "check" : "head", 26);
  hd.append(el("b", "", L.title[ui] || L.title.en));
  const sub = [topicName(L.topic, ui), L.secs >= 60 ? t("mins", { n: Math.max(1, Math.round(L.secs / 60)) }) : t("secs", { n: Math.round(L.secs / 5) * 5 })].join(" · ");
  tx.append(hd, el("span", "tc-d", sub));
  if (p) { const bd = el("span", "tc-bd lp-done", "✓ " + t("pts", { n: p.score || 0 })); bd.setAttribute("aria-label", t("doneMark") + ", " + t("pts", { n: p.score || 0 })); hd.append(bd); }
  b.append(ic, tx);
  b.onclick = () => open(L, list);
  return b;
}
async function home() {
  A.stop();
  const bar = el("div", "lp-filter"), seg = el("div", "lp-lv"), sum = el("p", "lp-sum"), box = el("div", "tc-list lp-list");
  seg.setAttribute("role", "group"); seg.setAttribute("aria-label", t("level"));
  LEVELS.forEach((lv) => {
    const b = el("button", "lp-lvb", lv);
    b.type = "button"; b.setAttribute("aria-pressed", String(lv === level));
    b.onclick = () => { level = lv; topic = "all"; try { localStorage.setItem("ng-listen-lv", lv); } catch (e) {} home(); };
    seg.append(b);
  });
  bar.append(seg);
  root.replaceChildren(bar, sum, box);
  box.append(el("p", "lp-load", "…"));
  const data = await load(level);
  if (data === null) { delete cache[level]; const r = el("button", "lp-b pri", t("retry")); r.type = "button"; r.onclick = home; box.replaceChildren(el("p", "lp-empty", t("loadErr")), r);
    return; }
  const topics = [...new Set(data.map((x) => x.topic))];
  if (topics.length > 1) {
    const ps = pickSelect({ id: "lpTopic", label: t("topic"), items: [{ v: "all", t: t("allTopics") }, ...topics.map((x) => ({ v: x, t: topicName(x, ui) }))], value: topic,
      onChange: (v) => { topic = v; paint(); } });
    ps.root.classList.add("lp-topic");
    bar.append(ps.root);
  }
  function paint() {
    const list = data.filter((x) => topic === "all" || x.topic === topic), prog = Store.all();
    const done = data.filter((x) => prog[x.id]).length, sc = data.filter((x) => prog[x.id]).map((x) => prog[x.id].score || 0);
    sum.textContent = data.length ? t("done", { n: done, m: data.length }) + (sc.length ? " · " + t("avg", { n: Math.round(sc.reduce((a, b) => a + b, 0) / sc.length) }) : "") : "";
    if (!list.length) return box.replaceChildren(el("p", "lp-empty", data.length ? t("noneTopic") : t("none")));
    box.replaceChildren(...list.map((L, k) => row(L, k, list)));
  }
  paint();
}
function open(L, list) {
  const k = list.indexOf(L), nx = list[k + 1] || null;
  const fin = () => { A.stop(); if (mob() && window.mFs.isOpen()) window.mFs.close(); else home(); };
  const view = lessonEl(L, { ui, t, next: nx ? () => { fin(); setTimeout(() => open(nx, list), mob() ? 260 : 0); } : null, toList: fin });
  history.replaceState(null, "", "#" + L.id);
  const clear = () => { A.stop(); history.replaceState(null, "", location.pathname); home(); };
  if (mob()) { window.mFs.open(view, { title: L.title[ui] || L.title.en, onClose: clear }); return; }
  const back = el("button", "tc-back", "← " + t("back")), h = el("h2", "tc-h", L.title[ui] || L.title.en), boxo = el("div", "tc-open lp-open");
  back.type = "button"; back.onclick = clear;
  boxo.append(back, h, view);
  root.replaceChildren(boxo); window.scrollTo(0, 0);
}
(async () => {
  home();
  const id = location.hash.slice(1), m = /^en-listen-(a1|a2|b1|b2)-\d+$/.exec(id);
  if (m) { level = m[1].toUpperCase(); const d = await load(level), L = d && d.find((x) => x.id === id); if (L) open(L, d); }
})();
