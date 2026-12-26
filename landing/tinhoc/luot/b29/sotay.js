/* Ý bài 29 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D. */
import { openSheet } from "../core/sheet.js";

const pre = (s) => `<pre>${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</pre>`;
export const LOGIC = `s = 0
for i in range(3):
    s = s + i
print(s)   # 3, muốn 6 thì dùng range(1, 4)`;

export const PRINT = `<h1>Tin học 10 · Bài 29: Nhận biết lỗi chương trình</h1>
<h2>Ba loại lỗi</h2><p>Cú pháp: viết sai quy tắc, máy không chạy. Ngoại lệ: đang chạy thì dừng và báo mã lỗi. Logic: chạy hết nhưng kết quả sai.</p>
<h2>Lỗi cú pháp</h2><p>Ví dụ thiếu dấu ngoặc đóng: máy báo SyntaxError, chưa chạy dòng nào.</p>
<h2>Mã lỗi</h2><p>ZeroDivisionError: chia cho 0. IndexError: chỉ số ngoài phạm vi. NameError: tên chưa được gán. TypeError: sai kiểu. ValueError: đúng kiểu nhưng giá trị không đổi được.</p>
<p>IndentationError: thụt lề sai. Bài học liệt kê nó chung với các mã lỗi; Python thật chặn nó trước khi chạy, như lỗi cú pháp.</p>
<h2>Lỗi logic</h2><p>Không có thông báo nào, phải so kết quả với điều mong đợi.</p>${pre(LOGIC)}
<h2>Đọc thông báo</h2><p>Xem tên lỗi và dòng gây lỗi trước khi sửa.</p>`;

export const openText = () => openSheet("Sổ tay bài 29", (body) => { body.innerHTML = PRINT.replace(/<h1>.*<\/h1>/, "").replace(/h2/g, "h3"); });
