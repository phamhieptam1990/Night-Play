/* Nội dung SGK bài 20 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D (đối chiếu: docs/STATE-TINHOC-SOTAY.md). */
import { openSheet } from "../core/sheet.js";

export const PRINT = `<h1>Tin học 10 · Bài 20: Câu lệnh lặp for</h1>
<h2>Cú pháp</h2><pre>for i in range(n):\n    khối lệnh</pre><p>Lặp số lần biết trước. Khối lệnh phải thụt lề sau dấu hai chấm.</p>
<h2>range</h2><table><tr><th>range(5)</th><td>0 1 2 3 4</td></tr><tr><th>range(2, 6)</th><td>2 3 4 5</td></tr>
<tr><th>range(5, 3)</th><td>rỗng</td></tr></table><p>range(a, b) không gồm b. Số lần lặp: b - a.</p>
<h2>Cộng dồn</h2><pre>S = 0\nfor k in range(1, n + 1):\n    S = S + k\nprint(S)</pre><p>Tích: bắt đầu tich = 1.</p>
<h2>Đếm ước</h2><pre>dem = 0\nfor k in range(1, n + 1):\n    if n % k == 0:\n        dem = dem + 1\nprint(dem)</pre>
<h2>In trên một dòng</h2><pre>print(k, end=" ")</pre>
<h2>Lưu đồ vòng lặp</h2><p>Còn số trong dãy? Có: gán i, chạy thân, quay lại. Không: ra khỏi vòng.</p>`;

const PAGES = [
  ["Vòng lặp for", `<p><span class="term">for</span> lặp lại một khối lệnh với <span class="term">số lần biết trước</span>.</p>
<p>Hai dòng lùi vào thay cho 12 lần viết tay. Bấm Chạy để xem.</p>`,
    `<p>Viết một lần thì sửa cũng một chỗ. Muốn 1000 cây chỉ cần đổi một con số.</p>`],
  ["range(n)", `<p><code>range(n)</code> cho dãy <code>0, 1, …, n-1</code>: đúng n số, <span class="term">bắt đầu từ 0</span>.</p>
<p>Đổi số n rồi xem robot đi tới ô nào.</p>`,
    `<p>n không có mặt trong dãy. Nhờ bắt đầu từ 0 mà dãy vẫn đủ n số. n bằng 0 hoặc âm: dãy rỗng, không lặp lần nào.</p>`],
  ["Biến đếm i", `<p>Mỗi vòng, <span class="term">biến đếm</span> <code>i</code> nhận giá trị kế tiếp trong dãy rồi mới chạy thân vòng lặp.</p>
<p>Đổi i thành i + 1 để thấy khác biệt.</p>`,
    `<p>Sau vòng lặp, i còn giữ giá trị cuối cùng. Gán lại i ở trong thân không đổi được dãy đã tạo.</p>`],
  ["range(a, b)", `<p><code>range(a, b)</code> cho <code>a, a+1, …, b-1</code>: <span class="term">dừng trước b</span>.</p>
<p>Thử a lớn hơn hoặc bằng b: dãy rỗng.</p>`,
    `<p>Số lần lặp là b - a (khi b lớn hơn a).</p><p>Thêm ngoài bài: <code>range(a, b, c)</code> nhảy mỗi lần c bước, c âm thì đếm lùi, c bằng 0 thì báo lỗi.</p>`],
  ["Thụt lề", `<p>Sau dấu <code>:</code>, chỉ những lệnh <span class="term">thụt lề vào</span> mới thuộc thân vòng lặp.</p>
<p>Chạm dòng hat() rồi Chạy lại.</p>`,
    `<p>Python không dùng dấu ngoặc để gói khối lệnh mà dùng thụt lề, thường là 4 dấu cách.</p>`],
  ["Cộng dồn", `<p><span class="term">Cộng dồn</span>: gán <code>S = 0</code> trước vòng lặp, mỗi vòng <code>S = S + i</code>, in S sau vòng lặp.</p>
<p>Thử dời S = 0 vào trong vòng.</p>`,
    `<p>Tích thì bắt đầu bằng 1:</p><pre>tich = 1\nfor k in range(1, n + 1):\n    tich = tich * k</pre>
<p>Tổng nghịch đảo: <code>S = S + 1 / k</code> (dấu / cho số thực).</p>`],
  ["for kết hợp if", `<p>Đặt <code>if</code> trong <code>for</code> để chỉ làm khi đúng điều kiện. <code>dem += 1</code> để <span class="term">đếm</span>.</p>
<p><code>i % k == 0</code> nghĩa là i chia hết cho k.</p>`,
    `<p>Liệt kê ước của n trên một dòng nhờ <code>end=" "</code>:</p><pre>for k in range(1, n + 1):\n    if n % k == 0:\n        print(k, end=" ")</pre>`],
  ["Lưu đồ vòng lặp", `<p>Chạm khối đang sáng, hoặc xem chạy hết. Máy hỏi <span class="term">còn số trong dãy?</span> Còn thì gán cho i,
chạy thân, quay lại hỏi. Hết thì ra khỏi vòng.</p>`,
    `<p>Trong lưu đồ SGK: hình thoi là câu hỏi, hình chữ nhật là thân vòng lặp, mũi tên quay ngược là lần lặp sau.</p>`],
];
const QUIZ = [
  ['Đoạn mã này in ra gì?', 'for i in range(2, 6):\n    print(i, end=" ")', "2 3 4 5", "Dãy bắt đầu từ 2 và dừng trước 6."],
  ['Giá trị S in ra là bao nhiêu?', 'S = 0\nfor k in range(1, 5):\n    S = S + k\nprint(S)', "10", "1 + 2 + 3 + 4, không có 5."],
  ['Với n = 10, count bằng bao nhiêu?', 'n = 10\ncount = 0\nfor k in range(1, n):\n    if n % k == 0:\n        count = count + 1\nprint(count)',
    "3", "Ô được trồng là 1, 2, 5: các ước nhỏ hơn 10."],
];

export function openText() {
  openSheet("Sổ tay bài 20", (body) => {
    PAGES.forEach(([t, html, why]) => body.insertAdjacentHTML("beforeend", `<h3>${t}</h3>${html}<p><b>Vì sao?</b></p>${why}`));
    QUIZ.forEach(([q, code, answer, after], i) => body.insertAdjacentHTML("beforeend",
      `<h3>Gặp trong đề ${i + 1}</h3><p>${q}</p><pre>${code}</pre><details><summary>Xem lời giải</summary><p>${answer}. ${after}</p></details>`));
  });
}
