/* Bản chữ của sổ bài 2 (để in và khi máy không vẽ được 3D). Đúng nội dung bài gốc; mốc Web viết đúng sự thật. */
import { openSheet } from "../core/sheet.js";

const tr = (a, b) => `<tr><th>${a}</th><td>${b}</td></tr>`;
export const PRINT = `<h1>Tin học 10 · Bài 2: Thiết bị thông minh và tin học với xã hội</h1>
<h2>Thiết bị thông minh</h2><p>Thiết bị có thể kết nối để trao đổi dữ liệu và tự làm một số việc mà không cần điều khiển từng bước: điện thoại thông minh,
camera nối mạng, loa Wi-Fi. Cân điện tử, lịch vạn niên chỉ làm một việc riêng lẻ.</p>
<h2>IoT</h2><p>Internet vạn vật: nhiều thiết bị nối Internet để thu thập dữ liệu và điều khiển từ xa. Thiết bị thông minh là thành phần chủ chốt.</p>
<h2>Bốn lĩnh vực</h2><table>${tr("Quản lí", "sổ ngân hàng")}${tr("Tự động hoá", "robot")}${tr("Khoa học, kĩ thuật", "dự báo bão")}
${tr("Cách làm việc, giao tiếp", "học online, mua online")}</table>
<h2>Bốn mốc</h2><table>${tr("1957", "FORTRAN, ngôn ngữ lập trình bậc cao đầu tiên được dùng rộng rãi; sau có COBOL, C, Pascal, Python")}
${tr("1964", "OS/360, đưa ra hầu hết nguyên lí của hệ điều hành hiện đại")}${tr("1983", "TCP/IP, giao thức trao đổi dữ liệu trên Internet")}
${tr("1989–1991", "World Wide Web: đề xuất năm 1989, chạy trong 1990–1991")}</table>
<p>Ghi chú: bài học trong sách của trang này ghi mốc World Wide Web là 1992.</p>
<h2>Cách mạng công nghiệp</h2><p>Qua bốn cuộc cách mạng công nghiệp (hơi nước, điện, máy tính, thiết bị thông minh), tri thức và phần mềm chiếm ngày càng nhiều giá trị
hơn nhân công và vật liệu. Với điện thoại thông minh, thiết kế và phần mềm làm nên phần lớn giá trị.</p>`;

export const openText = () => openSheet("Sổ tay bài 2", (body) => { body.innerHTML = PRINT; });
