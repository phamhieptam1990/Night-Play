/* Giấy khen "Làm quen máy tính": bản HTML cho màn hình và bản in gọn một trang. Không hỏi tên: chừa dòng trống để viết tay. */
import { el } from "../../luot/core/ui.js";

const sao = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#ffd23f"/>'
  + '<path d="M50 16l9.5 21.5 23.5 2.3-17.700 15.600 5.200 23L50 66.500 29.500 78.400l5.200-23L17 39.800l23.500-2.300z" fill="#fff"/></svg>';

export function certificate() {
  const box = el("div", { class: "giay-to" });
  box.innerHTML = `${sao}
    <p class="g-ten">Giấy khen</p>
    <p class="g-viec">Làm quen máy tính</p>
    <p class="g-tang">Khen tặng bạn</p>
    <p class="g-dong" aria-label="Dòng trống để viết tên"></p>
    <p class="g-loi">đã làm quen máy tính trong Nhà của Bit</p>
    <p class="g-ngay">Ngày ....... tháng ....... năm ..........</p>
    <p class="g-nguon">Chương trình làm quen do Học Vui biên soạn</p>`;
  return box;
}
/* bản chỉ để in, nằm sẵn trong trang, ẩn trên màn */
export function printCopy() {
  const wrap = el("div", { id: "giay-in", "aria-hidden": "true" });
  wrap.append(certificate());
  document.body.append(wrap);
}
