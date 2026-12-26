/* Bản chữ của sổ bài 13 (để in và khi máy không vẽ được 3D). Đúng nội dung bài gốc. */
import { openSheet } from "../core/sheet.js";

const tr = (a, b) => `<tr><th>${a}</th><td>${b}</td></tr>`;
export const PRINT = `<h1>Tin học 10 · Bài 13: Bổ sung các đối tượng đồ hoạ</h1>
<h2>Ngôi sao</h2><table>${tr("Corners", "Số đỉnh (số cánh) của sao")}${tr("Tỉ lệ bán kính", "Bán kính trong so với ngoài: nhỏ thì cánh nhọn")}
${tr("Rounded", "Làm cong tròn các đỉnh")}</table>
<h2>Ghép hình (menu Path)</h2><table>${tr("Union", "Hợp: hai hình thành một hình liền")}${tr("Intersection", "Giao: chỉ giữ phần chung")}
${tr("Difference", "Hình dưới trừ đi phần hình trên che")}${tr("Exclusion", "Giữ hai phần không chung")}
${tr("Division", "Cắt hình dưới thành các mảnh theo viền hình trên")}${tr("Cut Path", "Cắt đứt nét viền của hình dưới ở chỗ giao; không còn phần tô")}</table>`;

export const openText = () => openSheet("Sổ tay bài 13", (body) => { body.innerHTML = PRINT; });
