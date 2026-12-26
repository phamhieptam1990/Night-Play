/* Bản chữ của sổ bài 12 (để in và khi máy không vẽ được 3D). Đúng nội dung bài gốc. */
import { openSheet } from "../core/sheet.js";

const tr = (a, b) => `<tr><th>${a}</th><td>${b}</td></tr>`;
export const PRINT = `<h1>Tin học 10 · Bài 12: Phần mềm thiết kế đồ hoạ</h1>
<h2>Bitmap và vectơ</h2><p>Ảnh bitmap là lưới điểm ảnh, mỗi điểm một màu; phóng to thì vỡ ô vuông. Đồ hoạ vectơ lưu bằng công thức của hình và đường; phóng to vẫn nét.</p>
<h2>Phần mềm</h2><table>${tr("Inkscape", "Vẽ đồ hoạ vectơ, miễn phí")}${tr("GIMP", "Chỉnh ảnh bitmap, miễn phí")}</table>
<h2>Công cụ vẽ</h2><table>${tr("Chọn", "Dời, co giãn, xoay đối tượng")}${tr("Chữ nhật, Tròn, Sao", "Vẽ hình; giữ Ctrl để ra hình vuông, hình tròn đều")}
${tr("Nút (N)", "Kéo điểm neo để sửa đường")}</table>
<p>Hoa 8 cánh đều: mỗi cánh xoay thêm 360 : 8 = 45 độ. Cờ tỉ lệ 2 : 3 rộng 200 thì dài 300.</p>
<h2>Lớp</h2><p>Hình vẽ sau nằm lớp trên, che hình vẽ trước. Có thể đổi thứ tự hoặc ẩn từng lớp.</p>
<h2>Tô và viền</h2><p>Fill là màu ruột, Stroke là màu viền. Trong Inkscape, chạm màu để tô; giữ Shift rồi chạm để đặt màu viền.</p>
<h2>Tệp SVG</h2><p>Inkscape lưu hình vẽ thành tệp SVG (vectơ), mở lại vẫn sửa được từng đối tượng.</p>`;

export const openText = () => openSheet("Sổ tay bài 12", (body) => { body.innerHTML = PRINT; });
