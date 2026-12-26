/* Ý bài 28 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D. */
import { openSheet } from "../core/sheet.js";

const pre = (s) => `<pre>${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</pre>`;
export const SHADOW = `t = 10
def f(n):
    t = n + 1
    return t
print(f(5), t)   # 6 10`;
export const GLOB = `t = 10
def f(n):
    global t
    t = 2 * n + 1
    return t
print(f(1), t)   # 3 3`;
export const NAME = `def h(a):
    b = a * 2
    return b
print(h(3))   # 6
print(b)      # NameError`;

export const PRINT = `<h1>Tin học 10 · Bài 28: Phạm vi của biến</h1>
<h2>Biến cục bộ</h2><p>Biến tạo trong hàm, kể cả tham số, chỉ dùng được trong hàm. Hàm chạy xong thì biến đó biến mất.</p>
<h2>Biến toàn cục</h2><p>Biến ở ngoài mọi hàm là toàn cục. Trong hàm vẫn đọc được giá trị của nó.</p>
<h2>NameError</h2><p>Ở ngoài hàm mà gọi tên biến cục bộ thì báo NameError.</p>${pre(NAME)}
<h2>Cùng tên, khác biến</h2><p>Gán t trong hàm mà không có global thì tạo một t cục bộ, che t ngoài hàm. t ngoài giữ nguyên.</p>${pre(SHADOW)}
<h2>global</h2><p>Viết global t trong hàm thì phép gán t sửa biến t ở ngoài hàm, không tạo biến mới.</p>${pre(GLOB)}`;

export const openText = () => openSheet("Sổ tay bài 28", (body) => { body.innerHTML = PRINT.replace(/<h1>.*<\/h1>/, "").replace(/h2/g, "h3"); });
