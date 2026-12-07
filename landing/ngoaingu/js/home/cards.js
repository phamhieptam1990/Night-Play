/* Thẻ nhỏ của khối "Tiếp tục hôm nay": lộ trình, từ cần ôn, tiếp theo cho bạn. */
import { h } from "../retention/dom.js";
import { dueCount } from "../retention/due.js";
import { planNext, nextSit } from "./state.js";
const hashLang = (lang) => (lang === "en" ? "" : lang + "-");
function card(cls, title) {
  const c = h("article", "hm-card " + cls);
  c.appendChild(h("h3", "", title));
  return c;
}
function go(label, href, ghost) {
  const a = h("a", "btn sm hm-go" + (ghost ? " ghost" : ""), label);
  a.href = href;
  return a;
}
export function planCard(P, lang, t) {
  const c = card("hm-plan", t("home.planTitle")),
    p = planNext(lang);
  if (!p) {
    c.append(h("p", "", t("home.planNone")), go(t("home.planStart"), P.plan + "#" + hashLang(lang) + "7-1"));
    return c;
  }
  const n = p.plan === "thirty" ? 30 : 7;
  c.append(h("p", "hm-big", t("home.planDay", { d: p.day, n })), h("p", "", t(p.finished ? "home.planDone" : "home.planHint", { n })));
  c.appendChild(go(t(p.finished ? "home.planAgain" : "home.planGo"), P.plan + "#" + hashLang(lang) + n + "-" + p.day));
  return c;
}
export function dueCard(P, t) {
  const n = dueCount(),
    c = card("hm-due" + (n ? " has" : ""), t("home.dueTitle"));
  c.append(h("p", "hm-big", n ? t("home.dueN", { n }) : t("home.dueNone")), h("p", "", t(n ? "home.dueHint" : "home.dueOk")));
  c.appendChild(go(t(n ? "home.dueGo" : "home.vocabGo"), P.vocab + (n ? "?tab=note" : ""), !n));
  return c;
}
/* list = danh sách tình huống của tiếng đang học (tải lười); trả thẻ rỗng-an-toàn nếu chưa có */
export function nextCard(P, lang, ui, list, t) {
  const c = card("hm-next", t("home.nextTitle")),
    r = list && nextSit(list, lang);
  if (!r) {
    c.append(h("p", "", t("home.nextNone")), go(t("home.sitGo"), P.sit, true));
    return c;
  }
  const name = ui === "vi" ? r.s.t : r.s.te,
    key = r.kind === "low" ? "home.nextLow" : r.kind === "topic" ? "home.nextTopic" : "home.nextNew";
  c.append(h("p", "hm-big", name), h("p", "", t(key, { n: r.best })));
  c.appendChild(go(t("home.nextGo"), P.sit + "#" + hashLang(lang) + r.s.id));
  return c;
}
