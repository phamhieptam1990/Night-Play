/* Ý bài 32 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D. */
import { openSheet } from "../core/sheet.js";

const pre = (s) => `<pre>${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</pre>`;
export const NAME = `ho_ten = "Nguyễn Thị Mai Hương"
t = ho_ten.split()
print(t[0])
print(" ".join(t[1:len(t) - 1]))
print(t[-1])`;
export const PAIR = `ten = ["Mặt Trăng", "Hỏa tinh", "Kim tinh", "Mộc tinh"]
g = [1.62, 3.711, 8.87, 24.79]
for i in range(len(ten)):
    print(ten[i], round(490 * g[i] / 9.8, 1))`;
export const LEAP = `nam = 2000
print(nam % 400 == 0 or (nam % 4 == 0 and nam % 100 != 0))   # True`;
export const PRIME = `n = 49
k = 2
while k * k <= n:
    if n % k == 0:
        break
    k = k + 1
print(k)   # 7`;

export const PRINT = `<h1>Tin học 10 · Bài 32: Ôn tập lập trình Python</h1>
<h2>Xâu và danh sách</h2><p>split() cắt xâu theo dấu cách thành danh sách; join nối danh sách thành xâu. Cắt lát danh sách cho danh sách; lấy một kí tự của xâu cho xâu. Họ là
t[0], tên là t[-1], đệm là phần ở giữa.</p>${pre(NAME)}
<h2>Hai danh sách song song</h2><p>Cùng chỉ số i là một cặp: tên và g. P = P0 × g / 9,8.</p>${pre(PAIR)}
<h2>Năm nhuận</h2><p>Chia hết cho 400, hoặc chia hết cho 4 mà không chia hết cho 100. Năm nhuận thì tháng 2 có 29 ngày.</p>${pre(LEAP)}
<h2>break và căn bậc hai</h2><p>Nếu n có ước thì có một ước không vượt quá căn bậc hai của n: chỉ thử khi k * k <= n. Gặp ước thì break ra khỏi vòng ngay.</p>${pre(PRIME)}`;

export const openText = () => openSheet("Sổ tay bài 32", (body) => { body.innerHTML = PRINT.replace(/<h1>.*<\/h1>/, "").replace(/h2/g, "h3"); });
