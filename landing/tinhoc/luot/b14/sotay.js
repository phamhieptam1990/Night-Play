/* Bản chữ của sổ bài 14 (để in và khi máy không vẽ được 3D). Đúng nội dung bài gốc, nút điểm theo Inkscape thật. */
import { openSheet } from "../core/sheet.js";

const tr = (a, b) => `<tr><th>${a}</th><td>${b}</td></tr>`;
export const PRINT = `<h1>Tin học 10 · Bài 14: Làm việc với đối tượng đường và văn bản</h1>
<h2>Điểm neo</h2><p>Đường được dựng từ các điểm neo nối nhau. Dời điểm neo thì đường đổi hình.
Thêm điểm neo thì hình chưa đổi, chỉ có thêm chỗ để chỉnh.</p>
<table>${tr("Điểm trơn", "Hai tay cầm thẳng hàng, đường cong liền")}${tr("Điểm góc", "Hai tay cầm độc lập, đường gấp được")}</table>
<p>Trong Inkscape: điểm trơn và đối xứng vẽ ô vuông, điểm tự làm trơn vẽ tròn, điểm góc vẽ hình thoi.</p>
<h2>Đường Bézier</h2><p>Mỗi đoạn cong xác định bởi 4 điểm: 2 điểm mút và 2 điểm điều khiển (đầu hai tay cầm).</p>
<h2>Object to Path</h2><p>Đổi hình khối thành đối tượng đường để chỉnh từng điểm neo.</p>
<h2>Chữ theo đường</h2><p>Text, Put on Path: đặt chữ lên đường đã chọn, dịch được dọc đường. Remove from Path: gỡ ra.
Chữ trên đường vẫn là chữ: đổi được nội dung, cỡ, màu.</p>`;

export const openText = () => openSheet("Sổ tay bài 14", (body) => { body.innerHTML = PRINT; });
