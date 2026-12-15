/* Thanh trang cho CEFR: dùng chung thanh chuyển slide "‹ 2/12 ›" (js/ui/slide-pager.js), dính đáy vùng ngón cái, tắt nút ở hai đầu. CSS: css/m-cefr.css */
import { slidePager } from "../ui/slide-pager.js";
export function pagerBar(host, cur, pages, T, go) {
  host.className = "cf-pager";
  host.setAttribute("aria-label", T.page);
  host.replaceChildren();
  host.hidden = pages <= 1;
  if (pages <= 1) return;
  const pg = slidePager({ prev: T.prev, next: T.next, onPrev: () => go(cur - 1), onNext: () => go(cur + 1) });
  pg.set(cur, pages);
  host.append(pg.el);
}
