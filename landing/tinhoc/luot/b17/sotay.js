/* Nội dung SGK bài 17 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D (đối chiếu: docs/STATE-TINHOC-DOT1-D.md). */
import { openSheet } from "../core/sheet.js";

const GIAY = `ss = 684500
ngay = ss // 86400
ss = ss % 86400
gio = ss // 3600
ss = ss % 3600
phut = ss // 60
giay = ss % 60
print(684500, "giây =", ngay, "ngày", gio, "giờ", phut, "phút", giay, "giây")`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export const PRINT = `<h1>Tin học 10 · Bài 17: Biến và lệnh gán</h1>
<h2>Biến</h2><p>Biến là tên đặt cho một chỗ chứa giá trị. Gọi tên biến là lấy được giá trị bên trong.</p>
<h2>Lệnh gán</h2><pre>biến = biểu_thức</pre><p>Tính vế phải trước, rồi cất vào biến ở vế trái. Dấu = là gán, không phải bằng nhau.
Gán giá trị mới thì giá trị cũ mất đi.</p><pre>x = 10\ny = x**2 - 1\nx = x/2 + y\nprint(x, y)   # 104.0 99</pre>
<h2>Gán đồng thời, đổi chỗ</h2><pre>x, y = 10, 7\nx, y = y, x\nprint(x, y)   # 7 10</pre>
<h2>Đặt tên biến</h2><p>Chỉ dùng chữ cái, chữ số và dấu _; không bắt đầu bằng chữ số; không có dấu cách; không trùng từ khoá.
Hoa thường khác nhau. Dùng được: _name, xyzABC, true. Không dùng được: 12abc, My country, for.</p>
<h2>// và %</h2><pre>${esc(GIAY)}</pre><p>In ra: 684500 giây = 7 ngày 22 giờ 8 phút 20 giây.</p>
<h2>Luỹ thừa và xâu</h2><pre>print(4**2**3)     # 65536\nprint((4**2)**3)   # 4096\nprint("123" * 3)   # 123123123
print("Hà Nội" + " Việt Nam")</pre><p>Thiếu dấu *: <code>print((13 + 45**2)(30//12 - 5/2))</code> báo TypeError.</p>`;

const PAGES = [
  ["Biến", `<p><b>Biến</b> giống chiếc giỏ có tên để chứa một giá trị. <code>x = 5</code> nghĩa là giỏ x đang giữ số 5.</p>`],
  ["Lệnh gán", `<p>Máy tính <b>vế phải</b> bằng giá trị hiện có rồi mới ghi vào biến ở vế trái. <code>y = x + 1</code> lấy x cộng 1 rồi cất vào y.</p>
<pre>x = 10\ny = x**2 - 1\nx = x/2 + y\nprint(x, y)</pre><p>In ra 104.0 99.</p>`],
  ["Gán lại, đổi chỗ", `<p>Gán giá trị mới thì giá trị cũ mất đi. <code>x = y</code> rồi <code>y = x</code> không đổi chỗ được. 
Viết <code>x, y = y, x</code>.</p>`],
  ["Tên biến", `<p>Chữ cái, chữ số, dấu _; không bắt đầu bằng số; không dấu cách; không trùng từ khoá như for, if. true khác True.</p>`],
  ["// và %", `<p><code>//</code> cho thương nguyên, <code>%</code> cho số dư. Cặp này tách 684500 giây thành 7 ngày 22 giờ 8 phút 20 giây.</p>`],
  ["Mũ và xâu", `<p><code>**</code> là luỹ thừa, tính từ phải sang trái. Xâu * số thì lặp, xâu + xâu thì nối. Nhớ viết đủ dấu *.</p>`],
];
const QUIZ = [
  ["Dòng này chạy thì sao?", "print((13 + 45**2)(30//12 - 5/2))", "Báo lỗi TypeError", "Thiếu dấu *: Python tưởng con số đằng trước là một hàm."],
  ["In ra gì?", "x, y = 10, 7\nx, y = y, x\nprint(x, y)", "7 10", "Hai giá trị đổi chỗ cùng lúc."],
  ["y bằng bao nhiêu?", "x = 10\ny = x**2 - 1\nprint(y)", "99", "x mũ 2 là 100, trừ 1 còn 99."],
];

export function openText() {
  openSheet("Sổ tay bài 17", (body) => {
    PAGES.forEach(([t, html]) => body.insertAdjacentHTML("beforeend", `<h3>${t}</h3>${html}`));
    QUIZ.forEach(([q, code, answer, after], i) => body.insertAdjacentHTML("beforeend",
      `<h3>Gặp trong đề ${i + 1}</h3><p>${q}</p><pre>${esc(code)}</pre><details><summary>Xem lời giải</summary><p>${answer}. ${after}</p></details>`));
  });
}
