/* Bản chữ của sổ bài 33 (để in và khi máy không vẽ được 3D). Đúng nội dung bài gốc. */
import { openSheet } from "../core/sheet.js";

const tr = (a, b) => `<tr><th>${a}</th><td>${b}</td></tr>`;
export const PRINT = `<h1>Tin học 10 · Bài 33: Nghề thiết kế đồ hoạ máy tính</h1>
<h2>Thiết kế đồ hoạ</h2><p>Chọn, tạo và sắp xếp hình, chữ, màu để truyền một thông điệp.</p>
<h2>Sản phẩm</h2><p>Logo, áp phích, tờ rơi, bìa sách, trang web.</p>
<h2>Bố cục</h2><p>Hình lớn hút mắt, tiêu đề rõ, chữ ngắn, logo nhỏ. Trang trí to quá sẽ che mất chữ.</p>
<h2>Vectơ, bitmap và phần mềm</h2><p>Vectơ phóng to vẫn nét; bitmap là lưới điểm ảnh, phóng to thì vỡ.</p>
<table>${tr("Illustrator", "Vẽ vectơ")}${tr("Photoshop", "Sửa ảnh")}${tr("InDesign", "Dàn trang")}${tr("AutoCAD", "Bản vẽ kĩ thuật")}</table>
<h2>Tố chất</h2><p>Sáng tạo, cảm nhận cái đẹp, kiên nhẫn nghe khách. Nghề gần: kiến trúc sư cũng làm bản vẽ thiết kế.</p>
<h2>Học và tìm việc</h2><p>Trung tâm, trường nghề, đại học và cao đẳng về mĩ thuật, kiến trúc, thiết kế, công nghệ thông tin; tự học.
Tìm việc qua công cụ tìm kiếm, trang việc làm. Thông tin đổi theo thời gian nên cần xem lại.</p>`;

export const openText = () => openSheet("Sổ tay bài 33", (body) => { body.innerHTML = PRINT; });
