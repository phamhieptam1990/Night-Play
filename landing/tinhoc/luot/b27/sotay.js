/* Ý bài 27 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D. */
import { openSheet } from "../core/sheet.js";

const pre = (s) => `<pre>${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</pre>`;
export const FSUM = `def f_sum(A, b):
    s = 0
    for x in A:
        if b == 0 or x > 0:
            s = s + x
    return s
A = [1, -2, 3, -4]
print(f_sum(A, 0), f_sum(A, 1))   # -2 4`;
export const MERGE = `def tron(s1, s2):
    S = ""
    m = min(len(s1), len(s2))
    for i in range(m):
        S = S + s1[i] + s2[i]
    return S + s1[m:] + s2[m:]
print(tron("12", "abcd"))   # 1a2bcd`;
export const CHIA = `def chia(a, b):
    return a / b
print(chia(12, 4))   # 3.0
print(chia(4, 12))   # 0.3333333333333333`;

export const PRINT = `<h1>Tin học 10 · Bài 27: Tham số của hàm</h1>
<h2>Tham số và đối số</h2><p>Tham số là tên khai báo trong dòng def. Đối số là giá trị truyền vào khi gọi hàm.</p>
<h2>Thứ tự</h2><p>Đối số vào tham số theo vị trí. Đổi chỗ thì kết quả đổi.</p>${pre(CHIA)}
<h2>Đủ đối số</h2><p>Số đối số phải bằng số tham số. Thiếu hay thừa đều báo TypeError.</p>
<h2>Đối số là biểu thức</h2><p>Đối số có thể là số, biến hay phép tính; Python tính xong rồi mới đưa vào.</p>
<h2>f_sum</h2><p>b = 0 cộng tất cả; b khác 0 chỉ cộng số dương.</p>${pre(FSUM)}
<h2>Gộp hai xâu</h2><p>Lấy xen kẽ từng kí tự, phần dư nối vào cuối.</p>${pre(MERGE)}`;

export const openText = () => openSheet("Sổ tay bài 27", (body) => { body.innerHTML = PRINT.replace(/<h1>.*<\/h1>/, "").replace(/h2/g, "h3"); });
