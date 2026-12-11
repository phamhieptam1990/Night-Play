/* Thẻ từ toàn màn hình (mobile): (1) từ chính co cỡ chữ để vừa 1 dòng cạnh nút 🔊, tối thiểu 24px, không bao giờ bẻ giữa chữ
   (cụm nhiều từ hết cách mới xuống dòng ở khoảng trắng); (2) nhãn nhỏ dưới icon Lưu / Ví dụ ở hàng nút cuối (CSS đọc data-lab). */
import { enhanceCard } from "./card-enh.js";
const MIN = 24;
function fit(w) {
  if (!w.clientWidth) return;
  w.style.fontSize = w.style.whiteSpace = "";
  let fs = parseFloat(getComputedStyle(w).fontSize);
  while (fs > MIN && w.scrollWidth > w.clientWidth + 1) w.style.fontSize = (fs = Math.max(MIN, fs - 1)) + "px";
  if (w.scrollWidth > w.clientWidth + 1) w.style.whiteSpace = "normal";
}
function labels(card, vi) {
  const s = card.querySelector(".vc-round.save"), m = card.querySelector(".vc-round.vc-more");
  if (s) s.dataset.lab = s.getAttribute("aria-label") || "";
  if (m) m.dataset.lab = vi ? "Ví dụ" : "Examples";
  const mm = card.querySelector(".vc-m");
  if (mm) mm.classList.toggle("vc-mlong", mm.textContent.trim().length > 32);   /* nghĩa là câu giải thích dài: CSS cho chữ nhỏ hơn */
  const r = card.querySelector(".vc-real-a");
  if (r) r.dataset.lab = vi ? "Người thật" : "Real voices";
  enhanceCard(card, vi);   /* Từ điển + Danh sách: nghĩa Việt lên đầu, Xem thêm, ⓘ */
}
export function fitWords(root) {
  if (!window.matchMedia("(max-width: 600px)").matches) return;
  const vi = !/^en/i.test(document.documentElement.lang || "vi");
  root.querySelectorAll(".vc.slide, .vs-grid .vc, .m-dict-view .vc").forEach((c) => labels(c, vi));
  root.querySelectorAll(".vc.slide .vc-w, .vs-grid .vc .vc-w, .m-dict-view .vc-w").forEach(fit);
}
export function initFitWord(view) {
  let q = 0;
  const run = () => ((q = 0), fitWords(view));
  const sched = () => q || (q = requestAnimationFrame(run));
  new MutationObserver(sched).observe(view, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  window.addEventListener("resize", sched);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sched);
  sched(); setTimeout(sched, 500); setTimeout(sched, 1600);   /* CSS nạp động xong mới đo được nghĩa bị cắt (Xem thêm) */
}
