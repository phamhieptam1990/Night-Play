/* Bước 5 của ngày lộ trình: nhiệm vụ nói (thu âm + tiêu chí tự chấm). Tách khỏi plan-ui.js. */
import { record } from "./recorder.js";
import * as Store from "./store.js";
export function taskCard(x, d, st) {
  const { t, L, el, icon, lang, plan, card, refresh, rec: R } = x;
  const c = card(5, t("p.s5"), "k", st);
  c.dataset.step = "k";
  c.appendChild(el("p", "pl-task", L(d, "k", "ke")));
  const rec = el("button", "ng-btn"),
    au = el("audio", "pl-audio"),
    msg = el("p", "ng-note");
  rec.type = "button";
  rec.append(icon("mic", 24), el("span", "", t("p.task.rec")));
  au.controls = true;
  au.hidden = true;
  rec.onclick = async () => {
    if (R.stop) {
      R.stop();
      return;
    }
    R.stop = await record({
      lang,
      text: L(d, "k", "ke"),
      onStart: () => (rec.lastChild.textContent = t("p.task.stop")),
      onStop: (url) => {
        R.stop = null;
        au.src = url;
        au.hidden = false;
        rec.lastChild.textContent = t("p.task.re");
      },
      onError: () => (msg.textContent = t("p.task.nomic")),
    });
  };
  const cr = el("div", "pl-crit"),
    saved = Store.getDay(lang, plan, d.n).crit;
  cr.appendChild(el("h4", "", t("p.task.crit")));
  L(d, "c", "ce").forEach((txt, i) => {
    const lb = el("label", "pl-ck"),
      cb = el("input");
    cb.type = "checkbox";
    cb.checked = !!saved[i];
    cb.onchange = () => {
      Store.patchDay(lang, plan, d.n, (v) => {
        v.crit[i] = cb.checked;
        v.st.k = d.c.every((_, j) => v.crit[j]) ? 1 : 0;
      });
      refresh(d);
    };
    lb.append(cb, el("span", "", txt));
    cr.appendChild(lb);
  });
  c.append(rec, au, msg, cr);
  return c;
}
