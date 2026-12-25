/* Nội dung SGK bài 18 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D. */
import { openSheet } from "../core/sheet.js";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const PAGES = [
  ["input()", `<p><code>input()</code> chờ người dùng nhập rồi trả về một <b>xâu</b>. Chữ trong ngoặc là lời nhắc hiện lên màn hình.</p>
<pre>ten = input("Tên: ")</pre>`],
  ["Đổi kiểu", `<p>Muốn tính toán, đổi xâu thành số bằng <code>int()</code> hoặc <code>float()</code>; <code>str()</code> đổi giá trị thành xâu.</p>
<pre>n = int(input())\nx = float(input())</pre>`],
  ["ValueError", `<p><code>int("10.35")</code> và <code>int("12+45")</code> báo <b>ValueError</b>. Số thực thì dùng <code>float("10.35")</code>.
<code>int()</code> với số thực bỏ phần lẻ: <code>int(12.6)</code> là 12.</p>`],
  ["Bốn kiểu", `<p><code>int</code> số nguyên, <code>float</code> số thực, <code>str</code> xâu kí tự, <code>bool</code> chỉ True hoặc False. Hỏi kiểu bằng <code>type()</code>.</p>`],
  ["print()", `<p>In nhiều giá trị cách nhau bằng dấu phẩy, giữa chúng có một dấu cách.</p><pre>print("Tổng ba số là", 9)</pre>`],
];
const QUIZ = [
  ["Nhập 2 rồi 3, in ra gì?", "a = input()\nb = input()\nprint(a + b)", "23", "input() trả xâu nên + là nối xâu."],
  ["In ra gì?", "print(int(12.6), float(8))", "12 8.0", "int bỏ phần lẻ; float(8) là số thực."],
  ["Dòng này chạy thì sao?", 'print(int("10.35"))', "Báo ValueError", "Xâu có dấu chấm không đổi thẳng thành số nguyên được."],
];

export const PRINT = `<h1>Tin học 10 · Bài 18: Các lệnh vào ra đơn giản</h1>
${PAGES.map(([t, html]) => `<h2>${t}</h2>${html}`).join("")}`;

export function openText() {
  openSheet("Sổ tay bài 18", (body) => {
    PAGES.forEach(([t, html]) => body.insertAdjacentHTML("beforeend", `<h3>${t}</h3>${html}`));
    QUIZ.forEach(([q, code, answer, after], i) => body.insertAdjacentHTML("beforeend",
      `<h3>Gặp trong đề ${i + 1}</h3><p>${q}</p><pre>${esc(code)}</pre><details><summary>Xem lời giải</summary><p>${answer}. ${after}</p></details>`));
  });
}
