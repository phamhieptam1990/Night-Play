/* "Rạn san hô" của người học: lớn dần theo tổng XP (6 giai đoạn), hiện ở khối "Tiếp tục hôm nay" cùng thẻ mục tiêu ngày/chuỗi.
   XP lấy từ learn/progress.js stats(); tự vẽ lại khi có hoạt động mới (sự kiện "ng:activity"). Hình ở xp-tree-art.js; chữ theo khoá i18n xt.* */
import { h, tr } from "./dom.js";
import * as Progress from "../learn/progress.js";
import { art } from "./xp-tree-art.js";
export const STAGES = [0, 30, 100, 250, 500, 1000];   // XP bắt đầu của mỗi giai đoạn
export function stageOf(xp) {
  let k = 0;
  for (let i = 0; i < STAGES.length; i++) if (xp >= STAGES[i]) k = i;
  return k;
}
export function progressOf(xp) {
  const k = stageOf(xp), last = k === STAGES.length - 1, from = STAGES[k], to = last ? from : STAGES[k + 1];
  return { stage: k, xp, last, next: last ? 0 : to - xp, pct: last ? 1 : Math.max(0, Math.min(1, (xp - from) / (to - from))) };
}
export function mountXpTree(el, T) {
  const paint = () => {
    const p = progressOf(Progress.stats().xp), t = (k, v) => tr(T, k, v);
    const bar = h("div", "xt-bar"), fill = h("i");
    fill.style.width = Math.round(p.pct * 100) + "%";
    bar.append(fill);
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.setAttribute("aria-valuenow", String(Math.round(p.pct * 100)));
    bar.setAttribute("aria-label", t("xt.title"));
    const pic = h("div", "xt-pic");
    pic.innerHTML = art(p.stage);
    const info = h("div", "xt-info");
    info.append(h("h3", "", t("xt.title")), h("p", "xt-stage", t("xt.s" + p.stage)), bar, h("p", "xt-hint", p.last ? t("xt.max", { xp: p.xp }) : t("xt.next", { n: p.next, s: t("xt.s" + (p.stage + 1)) })));
    el.replaceChildren(pic, info);
    el.setAttribute("aria-label", t("xt.title") + ": " + t("xt.s" + p.stage) + ", " + p.xp + " XP");
  };
  el.classList.add("xt-card");
  paint();
  window.addEventListener("ng:activity", paint);
}
