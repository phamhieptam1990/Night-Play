/* Nội dung SGK bài 19 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D (đối chiếu: docs/STATE-TINHOC-DOT1-D.md). */
import { openSheet } from "../core/sheet.js";

const DIEN = `k = float(input("Số kWh: "))
if k <= 50:
    t = k * 1.678
elif k <= 100:
    t = 50 * 1.678 + (k - 50) * 1.734
else:
    t = 50 * 1.678 + 50 * 1.734 + (k - 100) * 2.014
print("Tiền điện:", round(t), "nghìn đồng")`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export const PRINT = `<h1>Tin học 10 · Bài 19: Câu lệnh rẽ nhánh if</h1>
<h2>Biểu thức lôgic</h2><p>Chỉ cho True hoặc False. So sánh: == != &lt; &lt;= &gt; &gt;=. Ghép: and (cả hai đúng), or (một đúng), not (đảo).</p>
<h2>Cú pháp</h2><pre>if điều_kiện:\n    khối lệnh 1\nelif điều_kiện_khác:\n    khối lệnh 2\nelse:\n    khối lệnh 3</pre>
<p>Thử từ trên xuống, chạy nhánh đúng đầu tiên. Khối lệnh thụt lề 4 dấu cách, sau dấu hai chấm.</p>
<h2>Chẵn lẻ</h2><pre>if n % 2 == 0:\n    print("Số chẵn.")\nelse:\n    print("Số lẻ.")</pre>
<h2>Năm nhuận</h2><pre>if n % 400 == 0 or (n % 4 == 0 and n % 100 != 0):\n    print(n, "là năm nhuận")</pre>
<h2>Tiền điện theo bậc (giá trong sách)</h2><pre>${esc(DIEN)}</pre><p>80 kWh: 136 nghìn đồng. 120 kWh: 211 nghìn đồng.</p>`;

const PAGES = [
  ["Rẽ nhánh", `<p>Chương trình <b>chọn một trong các đường</b> tuỳ điều kiện đúng hay sai, như: trời mưa thì nghỉ, không mưa thì tưới.</p>`],
  ["True và False", `<p><b>Biểu thức lôgic</b> chỉ cho True hoặc False: <code>100 % 4 == 0</code> là True, <code>5 == "number"</code> là False.</p>
<p>== hỏi bằng nhau, = để gán. <code>17 % 2 == 0</code> là False vì 17 chia 2 dư 1.</p>`],
  ["and, or, not", `<p><code>5 > 3 and 2 > 4</code> là False; <code>5 > 3 or 2 > 4</code> là True; <code>not (2 > 4)</code> là True.</p>`],
  ["Lệnh if", `<p>Điều kiện True thì khối lệnh thụt lề bên dưới được chạy, False thì bỏ qua.</p><pre>if dat < 50:\n    tuoi()</pre>`],
  ["if - else", `<p>True đi nhánh if, False đi nhánh else.</p><pre>if kg < 5:\n    tien = kg * 12000\nelse:\n    tien = kg * 10000\nprint("Phải trả:", round(tien), "đồng")</pre>`],
  ["if - elif - else", `<p>Python thử <b>từ trên xuống</b> và dừng ở nhánh đúng đầu tiên, nên điều kiện hẹp hơn đặt trước. else là đường còn lại.</p>`],
  ["Thụt lề", `<p>Python dùng thụt lề (4 dấu cách) để biết lệnh nào thuộc nhánh nào.</p>`],
  ["Lưu đồ", `<p>Hình thoi là câu hỏi, hình chữ nhật là việc làm. Sai ở câu đầu thì hỏi tiếp câu sau; chỉ đi một đường.</p>`],
  ["Tiền điện", `<p>Giá chia bậc: 50 số đầu 1,678; 50 số tiếp 1,734; còn lại 2,014 nghìn đồng một số. Bảng giá theo sách, không phải giá hiện hành.</p>`],
  ["Năm nhuận", `<p>Năm chia hết cho 400, hoặc chia hết cho 4 mà không chia hết cho 100. 1900 không nhuận, 2000 và 2024 nhuận.</p>`],
];
const QUIZ = [
  ["Hai dòng này in ra gì?", "print(5 > 3 and 2 > 4)\nprint(not (2 > 4))", "False rồi True", "and cần cả hai đúng; not đảo False thành True."],
  ["k = 80 thì in gì?", 'k = 80\nif k <= 50:\n    print("bậc 1")\nelif k <= 100:\n    print("bậc 2")\nelse:\n    print("bậc 3")', "bậc 2", "80 lớn hơn 50 nhưng không quá 100."],
  ["Đoạn này in gì?", 'x = 17\nif x % 2 == 0:\n    print("Số chẵn.")\nelse:\n    print("Số lẻ.")', "Số lẻ.", "17 chia 2 dư 1."],
];

export function openText() {
  openSheet("Sổ tay bài 19", (body) => {
    PAGES.forEach(([t, html]) => body.insertAdjacentHTML("beforeend", `<h3>${t}</h3>${html}`));
    QUIZ.forEach(([q, code, answer, after], i) => body.insertAdjacentHTML("beforeend",
      `<h3>Gặp trong đề ${i + 1}</h3><p>${q}</p><pre>${esc(code)}</pre><details><summary>Xem lời giải</summary><p>${answer}. ${after}</p></details>`));
  });
}
