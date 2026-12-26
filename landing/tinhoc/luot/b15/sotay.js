/* Bản chữ của sổ bài 15 (để in và khi máy không vẽ được 3D). Đúng nội dung bài gốc. */
import { openSheet } from "../core/sheet.js";

export const PRINT = `<h1>Tin học 10 · Bài 15: Hoàn thiện hình ảnh đồ hoạ</h1>
<h2>Dàn trang</h2><p>Sắp tiêu đề, hình và chữ vào đúng chỗ cho dễ đọc. Khối quan trọng nhất to nhất, nằm ở đầu trang. Tờ rơi nên chia thành các nhóm nhỏ: nền,
dây cờ, sách, chữ, bong bóng, nét đứt.</p>
<h2>Union và Difference</h2><p>Union gộp nhiều hình thành một. Difference lấy hình dưới rồi cắt đi phần bị hình trên chồng vào. Dùng để tạo răng cưa của dây cờ và bong bóng.</p>
<h2>Group và lớp</h2><p>Group gom nhiều đối tượng để di chuyển, co giãn cùng lúc; Ungroup để tách lại. Hình vẽ sau nằm ở lớp trên, nên nền vẽ trước.</p>
<h2>Xuất PNG</h2><p>Vùng xuất Selection chỉ xuất đối tượng đang chọn. PNG là ảnh bitmap. Rộng × cao là số điểm ảnh: 300 × 200 = 60 000. Càng nhiều điểm ảnh tệp càng nặng.</p>
<h2>dpi và px</h2><p>dpi là số điểm ảnh trên mỗi inch khi in (thường 72 đến 600). Tờ 4 × 6 inch in 300 dpi cần 1200 × 1800 điểm ảnh.</p>
<h2>Vectơ so với PNG</h2><p>Tệp vectơ phóng to vẫn nét và thường nhỏ. Ảnh PNG phóng to thì vỡ hạt.</p>`;

export const openText = () => openSheet("Sổ tay bài 15", (body) => { body.innerHTML = PRINT; });
