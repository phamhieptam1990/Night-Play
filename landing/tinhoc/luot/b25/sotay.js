/* Nội dung bài 25 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D. */
import { openSheet } from "../core/sheet.js";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const pre = (s) => `<pre>${esc(s)}</pre>`;
const FIND = `s = "ab bc 123"
print(s.find("b"))    # 1
print(s.find("12"))   # 6
print(s.find("AB"))   # -1`;
const SPLIT = `print("Lê  Văn An".split())     # ['Lê', 'Văn', 'An']
print("gà,vịt,chó".split(","))  # ['gà', 'vịt', 'chó']`;
const JOIN = `ds = ["Lê", "Văn", "An"]
print("-".join(ds))   # Lê-Văn-An`;
const NAME = `ten = "Lê Văn An"
sline = ten.split()
last = sline.pop()
hodem = " ".join(sline)
print(last, "|", hodem)   # An | Lê Văn`;
const SUM = `s = "1 2.5 3"
T = 0
for x in s.split():
    T = T + float(x)
print(T)   # 6.5`;

const PAGES = [
  ["find", `<p><code>s.find(x)</code> cho chỉ số đầu tiên của x trong s. Không thấy thì cho <code>-1</code>. Chữ hoa khác chữ thường.</p>${pre(FIND)}`],
  ["split", `<p><code>s.split()</code> tách xâu ở dấu cách thành danh sách các từ. <code>split(",")</code> tách ở dấu phẩy.</p>${pre(SPLIT)}`],
  ["join", `<p><code>x.join(ds)</code> nối các xâu trong danh sách, chèn x vào giữa. Đây là phép ngược của split.</p>${pre(JOIN)}`],
  ["Họ tên", `<p>Tách thành từ, <code>pop()</code> lấy từ cuối làm Tên, nối phần còn lại làm Họ đệm.</p>${pre(NAME)}`],
  ["Xử lí từng từ", `<p>Tách rồi dùng <code>for</code>. Từ tách ra vẫn là xâu, muốn cộng thì đổi bằng <code>float</code>.</p>${pre(SUM)}`],
];

export const PRINT = `<h1>Tin học 10 · Bài 25: Một số lệnh làm việc với xâu kí tự</h1>${PAGES.map(([t, h]) => `<h2>${t}</h2>${h}`).join("")}`;

export function openText() {
  openSheet("Sổ tay bài 25", (body) => PAGES.forEach(([t, h]) => body.insertAdjacentHTML("beforeend", `<h3>${t}</h3>${h}`)));
}
