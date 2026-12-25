/* Ý bài 30 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D. */
import { openSheet } from "../core/sheet.js";

const pre = (s) => `<pre>${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</pre>`;
export const LOAI = `def loai(diem):
    if diem >= 8:
        return "Giỏi"
    return "Chưa giỏi"
print(loai(8), loai(7.5))`;

export const PRINT = `<h1>Tin học 10 · Bài 30: Kiểm thử và gỡ lỗi chương trình</h1>
<h2>Kiểm thử</h2><p>Chạy chương trình với nhiều bộ dữ liệu, mỗi bộ có đầu vào và kết quả mong đợi. Qua hết test chưa chắc đã hết lỗi.</p>
<h2>Test biên</h2><p>Thử giá trị nhỏ nhất, lớn nhất, đúng ranh giới và cả giá trị ngoài miền.</p>${pre(LOAI)}
<h2>Gỡ lỗi</h2><p>Đặt điểm dừng, chạy từng bước hoặc in giá trị trung gian để soi biến.</p>
<h2>Test lại</h2><p>Sửa xong, chạy lại cả bộ test cũ.</p>
<h2>Vài con bọ hay gặp</h2><p>Sắp xếp chèn viết j &gt; 1 thì phần tử đầu không được so: sửa thành j &gt; 0. input() trả về xâu, "3" + "5" ra "35": dùng int().</p>`;

export const openText = () => openSheet("Sổ tay bài 30", (body) => { body.innerHTML = PRINT.replace(/<h1>.*<\/h1>/, "").replace(/h2/g, "h3"); });
