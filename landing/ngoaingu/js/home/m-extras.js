/* Điện thoại cao (≤600px): thẻ gọn dưới lưới tình huống ở trang chủ khi còn chỗ trống: Từ của ngày · Ôn hôm nay · Tình huống của tuần.
   Màn thấp thì tự ẩn từng thẻ (từ dưới lên) cho đến khi lưới không phải cuộn thêm. Người mới cũng thấy Từ của ngày + Tình huống của tuần. CSS: css/m-progress-v3.css */
import { h } from "../retention/dom.js";
import { mountDailyWord, mountWeeklySit } from "../retention/daily.js";
import { dueCount } from "../retention/due.js";
import { dueCard } from "./cards.js";
import { hasProgress, currentLang } from "./state.js";
const PATH = { vi: { vocab: "/ngoaingu/tu-vung/" }, en: { vocab: "/en/ngoaingu/vocab/" } };
export function mountExtras(T, ui) {
  const luyen = document.getElementById("luyen");
  if (!luyen || luyen.querySelector(".mp-extra")) return;
  const t = (k, v) => {
      let s = T[k] != null ? T[k] : k;
      if (v) for (const n in v) s = s.split("{" + n + "}").join(v[n]);
      return s;
    },
    lang = currentLang(),
    opt = { lang, t, ui },
    box = h("div", "mp-extra"),
    cards = [],
    add = (cls) => {
      const c = h("div", "mp-x " + cls);
      cards.push(c);
      box.appendChild(c);
      return c;
    };
  mountDailyWord(add("mp-x-dw"), opt);
  if (hasProgress() && dueCount(lang)) add("mp-x-due").appendChild(dueCard(PATH[ui], t));
  mountWeeklySit(add("mp-x-ws"), opt);
  luyen.appendChild(box);
  const fit = () => {
    const grid = luyen.querySelector(".ng-sitgrid");
    if (!grid || !matchMedia("(max-width: 600px)").matches) return;
    const live = cards.filter((c) => c.firstChild);
    live.forEach((c) => (c.hidden = false));
    luyen.classList.add("mp-has-x");
    let n = live.length;
    while (n > 0 && grid.scrollHeight - grid.clientHeight > 1) live[--n].hidden = true;
    if (!n) luyen.classList.remove("mp-has-x");
  };
  [400, 1200, 2500].forEach((ms) => setTimeout(fit, ms));
  window.addEventListener("resize", fit);
  window.addEventListener("ng:activity", () => setTimeout(fit, 50));
}
