/* Ý bài 26 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D. */
import { openSheet } from "../core/sheet.js";

const pre = (s) => `<pre>${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</pre>`;
export const PRIME = `def prime(n):
    C = 0
    for k in range(1, n):
        if n % k == 0:
            C = C + 1
    return C == 1
for n in range(1, 21):
    if prime(n):
        print(n, end=" ")   # 2 3 5 7 11 13 17 19`;
export const HI = `def hi():
    print("Chào")
x = hi()
print(x)   # None`;
export const INC = `def inc(n):
    return n + 1
print(inc(3))   # 4`;

export const PRINT = `<h1>Tin học 10 · Bài 26: Hàm trong Python</h1>
<h2>Hàm có sẵn</h2><p>abs (giá trị tuyệt đối), round (làm tròn), len (đếm phần tử),
int (đổi thành số nguyên), ord (mã của kí tự), chr (kí tự của mã). Có hàm không cần tham số, như input().</p>
<h2>Tự viết hàm</h2><p>def đặt tên, ngoặc ghi tham số, cuối dòng có dấu hai chấm, thân hàm thụt vào. def chưa chạy thân hàm.</p>${pre(INC)}
<h2>Gọi hàm</h2><p>Gọi bằng tên kèm ngoặc. Đối số phải đủ, không thừa: sai số lượng thì TypeError.</p>
<h2>return và print</h2><p>return gửi giá trị về chỗ gọi và kết thúc hàm. print chỉ hiện chữ. Không có return thì nhận None.</p>${pre(HI)}
<h2>Dùng lại</h2><p>Viết prime một lần, gọi cho từng số.</p>${pre(PRIME)}`;

export const openText = () => openSheet("Sổ tay bài 26", (body) => { body.innerHTML = PRINT.replace(/<h1>.*<\/h1>/, "").replace(/h2/g, "h3"); });
