/* Bản chữ của sổ bài 34 (dùng để in và khi máy không vẽ được 3D). Đúng nội dung bài gốc. */
import { openSheet } from "../core/sheet.js";

const tr = (a, b) => `<tr><th>${a}</th><td>${b}</td></tr>`;
export const PRINT = `<h1>Tin học 10 · Bài 34: Nghề phát triển phần mềm</h1>
<p>Phát triển phần mềm gồm nhiều việc, không chỉ lập trình, và có thể lặp lại.</p>
<h2>Bảy công đoạn</h2><table>
${tr("1. Khảo sát", "Gặp khách hàng, tìm hiểu nghiệp vụ, lập hồ sơ yêu cầu")}
${tr("2. Phân tích", "Viết tài liệu mô tả đầy đủ yêu cầu của phần mềm")}
${tr("3. Thiết kế", "Thiết kế tổng thể, dữ liệu, chức năng và giao diện")}
${tr("4. Lập trình", "Viết mã lệnh thực hiện từng chức năng đã thiết kế")}
${tr("5. Kiểm thử", "Phát hiện và loại bỏ lỗi, đối chiếu với thiết kế")}
${tr("6. Chuyển giao", "Cài đặt, khởi tạo dữ liệu, hướng dẫn người dùng")}
${tr("7. Bảo trì", "Sửa sai sót, nâng cấp; có thể mở vòng phát triển mới")}</table>
<h2>Vai trò</h2><table>${tr("Lập trình viên", "Viết mã lệnh")}
${tr("Kĩ sư phần mềm", "Phân tích, thiết kế; không nhất thiết viết mã nhưng cần hiểu lập trình")}

${tr("Quản trị dự án", "Lập kế hoạch, điều phối nguồn lực, theo suốt cả quá trình")}</table>
<h2>Tố chất</h2><table>${tr("Lập trình viên", "Cẩn thận, tỉ mỉ, làm chủ ngôn ngữ lập trình")}
${tr("Quản trị dự án", "Có tầm nhìn, biết lập kế hoạch, điều phối")}</table>
<h2>Cơ hội nghề</h2><p>Lập trình ứng dụng, web, di động, game, trí tuệ nhân tạo, quản trị hệ thống.
Nhu cầu nhân lực thay đổi theo thời gian, nên cần cập nhật.</p>`;

export const openText = () => openSheet("Sổ tay bài 34", (body) => { body.innerHTML = PRINT; });
