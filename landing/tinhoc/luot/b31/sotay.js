/* Ý bài 31 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D. */
import { openSheet } from "../core/sheet.js";

const pre = (s) => `<pre>${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</pre>`;
export const FACTOR = `def tach(n):
    k, NT = 2, []
    while n > 1:
        if n % k == 0:
            NT.append(k)
            n = n // k
        else:
            k = k + 1
    return NT
print(tach(100))   # [2, 2, 5, 5]`;
export const RETRY = `a = -2
while a <= 0:
    a = a + 5
print(a)   # 3`;
export const EUCLID = `def ucln(a, b):
    while b != 0:
        a, b = b, a % b
    return a
print(ucln(48, 18))   # 6`;

export const PRINT = `<h1>Tin học 10 · Bài 31: Thực hành viết chương trình</h1>
<h2>Phân tích thừa số</h2><p>Thử chia m cho k. Chia hết thì ghi k vào danh sách rồi chia m; không chia hết thì tăng k. Dừng khi m = 1. Danh sách chỉ có một phần tử là n: n là số
nguyên tố.</p>${pre(FACTOR)}
<h2>Xét đủ trường hợp</h2><p>ax² + bx + c = 0. Khi a = 0: nếu b khác 0 có một nghiệm; b = 0 và c = 0 thì vô số nghiệm; còn lại vô nghiệm. Khi a khác 0, delta = b*b - 4*a*c: lớn
hơn 0 có hai nghiệm, bằng 0 nghiệm kép, nhỏ hơn 0 vô nghiệm.</p>
<h2>Nhập lại</h2><p>while hỏi lại tới khi dữ liệu hợp lệ. if chỉ hỏi lại một lần nên số sai vẫn lọt.</p>${pre(`a = float(input("Nhập a > 0: "))
while a <= 0:
    a = float(input("Nhập lại: "))`)}
<h2>Euclid</h2><p>Thay cặp (a, b) bằng (b, a chia lấy dư b) tới khi b bằng 0; a là ước chung lớn nhất. Trên sàn: cắt hình vuông lớn nhất cho tới hết.</p>${pre(EUCLID)}`;

export const openText = () => openSheet("Sổ tay bài 31", (body) => { body.innerHTML = PRINT.replace(/<h1>.*<\/h1>/, "").replace(/h2/g, "h3"); });
