/* Màn Trung tâm: chọn tiếng, bản đồ cấp A1-C2, "Học tiếp", danh sách chương (vòng tiến độ + khoá), khu chứng chỉ. */
import { el, guide, lockIcon } from "./parts.js";
import { LANGS, LEVELS, loc } from "./data.js";
import * as Store from "./store.js";
import { ring } from "../learn/ui-parts.js";
import { stats } from "../learn/progress.js";
import { icon } from "../icons.js";
import { examCard } from "./exam-card.js";
import { prepSection } from "./prep.js";
const NAME = { en: "English", ja: "日本語", ko: "한국어" };
export function renderHub(root, S) {
  const { t, ui, kid, index, lang, level, course } = S,
    w = el("div", "cs-hub" + (kid ? " kid" : ""));
  w.append(head(S), langTabs(S));
  const langs = (index && index.langs) || {},
    lv = (langs[lang] && langs[lang].levels) || {};
  if (!kid && Object.keys((langs[lang] && langs[lang].prep) || {}).length) w.append(prepJump(t));   // lối tắt xuống mục Luyện thi
  if (kid) w.append(guide(t(course ? "c.guideHub" : "c.guideSoon")));
  if (course) w.append(continueCard(S));
  w.append(levelMap(S, lv));
  if (course) w.append(unitList(S));
  else w.append(soon(S));
  if (course) w.append(examCard(S));
  w.append(certs(S, lv));
  if (!kid) w.append(prepSection(S));   /* luyện thi: chỉ người lớn */
  root.replaceChildren(w);
}
function prepJump(t) {
  const b = el("button", "cs-prepjump");
  b.type = "button";
  b.append(icon("pencil", 18), el("span", "", t("c.prepJump")), el("span", "cs-arr", "↓"));
  b.onclick = () => {
    const sec = document.getElementById("csPrep");
    if (!sec) return;
    sec.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    const h = sec.querySelector("h3");
    h && (h.tabIndex = -1, h.focus({ preventScroll: true }));
  };
  return b;
}
function head(S) {
  const { t, kid } = S,
    h = el("div", "cs-head"),
    s = stats(),
    right = el("div", "cs-stats");
  h.append(el("p", "cs-hint", t(kid ? "c.hintKid" : "c.hintAdult")));
  const chip = (ic, v, lab) => {
    const c = el("span", "cs-stat");
    c.title = lab;
    c.append(icon(ic, 20), el("b", "", String(v)));
    c.setAttribute("aria-label", lab + ": " + v);
    return c;
  };
  right.append(chip("bolt", s.xp, "XP"), chip("fire", s.streak, t("c.streak")));
  const sw = el("button", "cs-agebtn", t(kid ? "c.modeKid" : "c.modeAdult"));
  sw.type = "button";
  sw.setAttribute("aria-label", t("c.switchMode"));
  sw.onclick = S.toggleMode;
  right.append(sw);
  h.append(right);
  if (!kid) h.append(placeLine(t));
  return h;
}
/* 1 dòng gợi ý cấp: đã có kết quả (ng-placement-v1) thì nêu cấp + link làm lại; chưa có thì mời làm bài kiểm tra trình độ */
function placeLine(t) {
  let pl = null;
  try { pl = JSON.parse(localStorage.getItem("ng-placement-v1") || "null"); } catch (e) {}
  const en = /^\/en\//.test(location.pathname), a = el("a", "cs-placeln");
  a.href = en ? "/en/ngoaingu/placement-test/" : "/ngoaingu/kiem-tra-trinh-do/";
  if (pl && typeof pl.level === "string") a.append(el("span", "", t("c.placeLv")), el("b", "", pl.level), el("span", "cs-placere", "· " + t("c.placeRe")));
  else a.append(el("span", "", t("c.placeAsk")), el("b", "", t("c.placeGo")));
  return a;
}
function langTabs(S) {
  const bar = el("div", "cs-langs");
  bar.setAttribute("role", "tablist");
  LANGS.forEach((l) => {
    const b = el("button", "cs-lang" + (l === S.lang ? " on" : ""), NAME[l]);
    b.type = "button";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", String(l === S.lang));
    b.lang = l;
    b.onclick = () => S.pick(l, null);
    bar.append(b);
  });
  return bar;
}
function continueCard(S) {
  const { t, ui, kid, course } = S,
    nx = Store.next(course, kid),
    c = el("div", "cs-cont");
  const pct = Store.levelPct(course, kid);
  if (!nx) {
    c.classList.add("all");
    c.append(el("b", "", t(pct >= 100 ? "c.levelDone" : "c.keepLocked")));
    return c;
  }
  const txt = nx.test ? t("c.unitTest") : loc(nx.lesson.title, ui);
  const b = el("button", "ng-btn go cs-go"),
    lab = el("span", "cs-golab");
  lab.append(el("small", "", t("c.continue")), el("b", "", txt));
  b.type = "button";
  b.append(icon("bolt", 26), lab);
  b.onclick = () => S.open(nx.unit.id, nx.test ? "test" : nx.lesson.id);
  c.append(b, el("span", "cs-cu", t("c.unitN", { n: nx.unit.n }) + " · " + loc(nx.unit.title, ui)));
  return c;
}
function levelMap(S, lv) {
  const { t, level, course } = S,
    ol = el("ol", "cs-levels");
  ol.setAttribute("aria-label", t("c.levels"));
  LEVELS.forEach((L, i) => {
    const e = lv[L] || { soon: true },
      ready = !e.soon && e.file,
      li = el("li", ""),
      b = el("button", "cs-lv" + (L === level ? " on" : "") + (ready ? "" : " soon"));
    b.type = "button";
    b.disabled = !ready;
    b.setAttribute("aria-current", String(L === level));
    b.append(el("b", "", L), el("small", ready ? "cs-lvn" : "", ready ? t("c.nUnits", { n: e.units || 0 }) : t("c.soon")));
    if (ready && L === level && course) {
      const bar = el("i", "cs-lvbar");
      bar.style.setProperty("--p", Store.levelPct(course, S.kid) + "%");
      b.append(bar);
    }
    b.onclick = () => S.pick(S.lang, L);
    li.append(b);
    ol.append(li);
  });
  return ol;
}
function unitList(S) {
  const { t, ui, kid, course } = S,
    list = el("ol", "cs-units");
  if (course.review !== "ok") list.dataset.draft = "1";
  const firstLock = course.units.findIndex((_, k) => !Store.unlocked(course, k, kid));
  course.units.forEach((u, i) => {
    const open = Store.unlocked(course, i, kid),
      inf = Store.unitInfo(u, kid),
      li = el("li", ""),
      b = el("button", "cs-unit" + (open ? "" : " lock") + (inf.passed ? " done" : ""));
    b.type = "button";
    b.disabled = !open;
    const r = ring(inf.pct, "%");
    const tx = el("span", "cs-utx");
    tx.append(el("small", "", t("c.unitN", { n: u.n })), el("b", "", loc(u.title, ui)));
    const can = ((u.cando && (u.cando[ui] || u.cando.vi)) || [])[0];
    if (can && !kid) tx.append(el("span", "cs-can", can));
    const prog = t("c.lessonsDone", { a: inf.done, b: inf.total }) + (inf.test != null ? " · " + t("c.testScore", { n: inf.test }) : "");
    if (open || i === firstLock) tx.append(el("span", "cs-umeta", open ? prog : i === firstLock ? t("c.locked", { p: Store.passOf(course.units[i - 1]) }) : ""));
    b.append(r, tx, open ? icon(inf.passed ? "check" : "star", 24) : lockIcon());
    b.onclick = () => S.open(u.id);
    li.append(b);
    list.append(li);
  });
  return list;
}
function soon(S) {
  const { t } = S,
    s = el("div", "cs-soonbox");
  s.append(el("b", "", t("c.soonTitle")), el("p", "", t(S.index ? "c.soonText" : "c.noIndex")));
  const a = el("a", "ng-btn go", t("c.tryNow"));
  a.href = S.tryPath;
  s.append(a);
  return s;
}
function certs(S, lv) {
  const { t } = S,
    sec = el("section", "cs-certs");
  sec.append(el("h3", "", t("c.certsH")), el("p", "", t("c.certsP")));
  const row = el("ul", "cs-certrow");
  LEVELS.forEach((L) => {
    const li = el("li", "cs-cert lock");
    li.append(icon("trophy", 28), el("b", "", L), el("small", "", t("c.certLocked")));
    row.append(li);
  });
  sec.append(row);
  return sec;
}
