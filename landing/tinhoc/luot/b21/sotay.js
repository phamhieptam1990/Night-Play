/* Nội dung SGK bài 21 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D (đối chiếu: docs/STATE-TINHOC-DOT1-D.md). */
import { openSheet } from "../core/sheet.js";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const SUM = `S = 0
k = 1
while k < 20:
    S = S + k
    k = k + 7
print(S)   # 24`;
const STOP = `S = 0
k = 1
while k < 100:
    if S > 20:
        break
    S = S + k
    k = k + 7
print(S, k)   # 24 22`;
const ABC = `i = 0
k = 65
while k <= 90:
    i = i + 1
    if i % 10 == 0:
        print(chr(k))
    else:
        print(chr(k), end=" ")
    k = k + 1`;
const CHAN = `S = 0
k = 2
while k <= 100:
    S = S + k
    k = k + 2
print(S)   # 2550`;
const pre = (s) => `<pre>${esc(s)}</pre>`;

export const PRINT = `<h1>Tin học 10 · Bài 21: Câu lệnh lặp while</h1>
<h2>Câu lệnh while</h2><p>Dùng khi chưa biết trước số lần lặp: còn đúng điều kiện thì còn lặp. Cuối dòng while có dấu hai chấm, thân vòng lùi vào.</p>
<pre>while điều_kiện:
    khối_lệnh</pre>${pre(SUM)}<p>k đi 1, 8, 15 rồi thành 22: không còn nhỏ hơn 20 nên dừng, S = 24.
Đổi 20 thành 100 thì in 750.</p><p>Cộng các số chẵn từ 2 tới 100:</p>${pre(CHAN)}
<h2>Kiểm tra trước</h2><p>Điều kiện được tính trước mỗi vòng. Sai ngay từ đầu thì thân vòng không chạy lần nào.</p>
<h2>Lặp vô hạn</h2><p>Thân vòng phải có lệnh làm điều kiện có lúc sai, như k = k + 1. Quên thì chương trình chạy mãi; bấm Ctrl+C để dừng.</p>
<h2>break</h2><p>break thoát khỏi vòng lặp ngay, dù điều kiện còn đúng. Dùng được cả trong for.</p>${pre(STOP)}
<h2>for và while</h2><p>Biết trước số lần: dùng for. Chưa biết, chỉ biết điều kiện: dùng while.</p>
<h2>Ba cấu trúc</h2><p>Mọi chương trình ghép từ tuần tự, rẽ nhánh (if) và lặp (for, while).</p>
<h2>chr và end</h2><p>chr(n) cho kí tự có mã n: chr(65) là "A", chr(90) là "Z". print(..., end=" ") in xong thêm dấu cách thay vì xuống dòng.</p>${pre(ABC)}`;

const PAGES = [
  ["while", `<p><code>while điều_kiện:</code> lặp khối lùi vào khi điều kiện còn đúng. Số vòng không cần biết trước.</p>${pre(SUM)}`],
  ["Kiểm tra trước", `<p>Python hỏi điều kiện trước mỗi vòng. Sai ngay thì không chạy lần nào.</p>`],
  ["Lặp vô hạn", `<p>Biến trong điều kiện phải đổi. Không đổi thì lặp mãi, dừng bằng Ctrl+C.</p>`],
  ["break", `<p><code>break</code> thoát vòng ngay, không chờ điều kiện sai.</p>${pre(STOP)}`],
  ["for và while", `<p>Biết trước số lần thì for, chưa biết thì while.</p>`],
  ["Ba cấu trúc", `<p>Tuần tự, rẽ nhánh, lặp. Đổi thứ tự khối thì kết quả có thể khác.</p>`],
  ["chr", `<p><code>chr(65)</code> là "A". <code>end=" "</code> giữ con trỏ trên cùng hàng.</p>${pre(ABC)}`],
];
const QUIZ = [
  ["In ra gì?", "k = 1\nwhile k < 5:\n    k = k + 2\nprint(k)", "5", "k đi 1, 3, 5. Tới 5 thì 5 < 5 sai."],
  ["Đoạn này ra sao?", "k = 1\nS = 0\nwhile k < 5:\n    S = S + k", "Lặp vô hạn", "k không đổi nên k < 5 đúng mãi."],
  ["In ra gì?", "k = 0\nwhile k < 9:\n    k = k + 1\n    if k == 3:\n        break\nprint(k)", "3", "Gặp break khi k = 3 thì thoát ngay."],
];

export function openText() {
  openSheet("Sổ tay bài 21", (body) => {
    PAGES.forEach(([t, html]) => body.insertAdjacentHTML("beforeend", `<h3>${t}</h3>${html}`));
    QUIZ.forEach(([q, code, answer, after], i) => body.insertAdjacentHTML("beforeend",
      `<h3>Gặp trong đề ${i + 1}</h3><p>${q}</p><pre>${esc(code)}</pre><details><summary>Xem lời giải</summary><p>${answer}. ${after}</p></details>`));
  });
}
