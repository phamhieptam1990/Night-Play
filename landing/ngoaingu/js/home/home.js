/* Trang chủ cá nhân hoá: khối "Tiếp tục hôm nay" cho người đã có tiến độ. Người mới: khối vẫn ẩn, trang giới thiệu như cũ. */
import { h } from "../retention/dom.js";
import { mountGoalRing } from "../retention/goal.js";
import { mountWeekStats } from "../retention/stats.js";
import { mountXpTree } from "../retention/xp-tree.js";
import { mountSyncBadge } from "../retention/sync.js";
import { mountRemindToggle } from "../retention/remind-ui.js";
import { mountDailyWord, mountWeeklySit } from "../retention/daily.js";
import { planCard, dueCard, nextCard } from "./cards.js";
import { hasProgress, currentLang } from "./state.js";
import { mountStrip } from "./m-progress.js";
import { mountExtras } from "./m-extras.js";
const sitList = (lang) =>
  fetch("/ngoaingu/data/situations/" + lang + ".json")
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => (j && j.list) || null)
    .catch(() => null);
export async function mountHome(sec, T, ui) {
  if (matchMedia("(max-width: 600px)").matches) mountExtras(T, ui); /* điện thoại cao: thẻ gọn dưới lưới, kể cả người mới */
  if (!sec || !hasProgress()) return;
  const t = (k, v) => {
      let s = T[k] != null ? T[k] : k;
      if (v) for (const n in v) s = s.split("{" + n + "}").join(v[n]);
      return s;
    },
    lang = currentLang(),
    P = { plan: sec.dataset.plan, vocab: sec.dataset.vocab, sit: sec.dataset.sit },
    wrap = sec.querySelector(".wrap");
  wrap.replaceChildren(h("h2", "", t("home.title")), h("p", "center ng-sub", t("home.sub")));
  if (matchMedia("(max-width: 600px)").matches) {
    mountStrip(wrap, ui); /* điện thoại: chỉ dải tiến độ gọn, bấm mở màn "Tiến độ" (đủ khối, js/home/m-progress.js) */
    sec.hidden = false;
    return;
  }
  const grid = h("div", "hm-grid"),
    mk = (cls) => {
      const d = h("div", cls);
      grid.appendChild(d);
      return d;
    };
  mountGoalRing(mk("rt-card hm-goal"), T);
  mountXpTree(mk("rt-card hm-tree"), T);
  grid.append(planCard(P, lang, t), dueCard(P, t));
  const nextHost = mk("hm-nexthost");
  mountWeekStats(mk("rt-card hm-week"), T);
  const dw = mk("hm-daily"),
    ws = mk("hm-weekly"),
    opt = { lang, t, ui };
  mountDailyWord(dw, opt);
  mountWeeklySit(ws, opt);
  const tools = h("div", "hm-tools");
  mountSyncBadge(tools, { t, ui });
  mountRemindToggle(tools, { t, ui });
  wrap.append(grid, tools);
  sec.hidden = false;
  const list = await sitList(lang); /* tải sau để không chặn khung hình đầu */
  nextHost.replaceWith(nextCard(P, lang, ui, list, t));
}
