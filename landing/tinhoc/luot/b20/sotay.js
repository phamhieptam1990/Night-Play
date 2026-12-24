/* Sổ tay sống của bài 20 (đối chiếu SGK: docs/STATE-TINHOC-V3.md). */
import { createBook } from "../core/sotay.js";

const kw = (text, key, run) => `<button type="button" class="kw" data-hot="${key}"${run ? ` data-run="${run}"` : ""}>${text}</button>`;
const pre = (src) => `<pre class="src">${src.replace(/</g, "&lt;")}</pre>`;

export function lessonBook(api) {
  const mine = (page) => ({ ...page, live: api.live });
  const PAGES = [
    { t: "Vòng lặp for", key: "lặp số lần biết trước", floor: 0, params: { loop: 1 },
      html: `<p><span class="term">for</span> lặp lại một khối lệnh với <span class="term">số lần biết trước</span>.</p>
<p>${kw("Hai dòng lùi vào", "run")} thay cho 12 lần viết tay. Bấm Chạy để xem.</p>`,
      why: "<p>Viết một lần thì sửa cũng một chỗ. Muốn 1000 cây chỉ cần đổi một con số.</p>" },
    { t: "range(n)", key: "dãy số từ 0", floor: 1,
      html: `<p><code>range(n)</code> cho dãy <code>0, 1, …, n-1</code>: đúng n số, <span class="term">bắt đầu từ 0</span>.</p>
<p>Đổi ${kw("số n", "ctl-n")} rồi xem robot đi tới ô nào.</p>`,
      why: "<p>n không có mặt trong dãy. Nhờ bắt đầu từ 0 mà dãy vẫn đủ n số. n bằng 0 hoặc âm: dãy rỗng, không lặp lần nào.</p>" },
    { t: "Biến đếm i", key: "biến vòng lặp giá trị", floor: 2,
      html: `<p>Mỗi vòng, <span class="term">biến đếm</span> <code>i</code> nhận giá trị kế tiếp trong dãy rồi mới chạy thân vòng lặp.</p>
<p>Đổi ${kw("i thành i + 1", "ctl-x")} để thấy khác biệt.</p>`,
      why: "<p>Sau vòng lặp, i còn giữ giá trị cuối cùng. Gán lại i ở trong thân không đổi được dãy đã tạo.</p>" },
    { t: "range(a, b)", key: "bắt đầu kết thúc bước rỗng", floor: 3,
      html: `<p><code>range(a, b)</code> cho <code>a, a+1, …, b-1</code>: <span class="term">dừng trước b</span>.</p>
<p>Thử ${kw("a", "ctl-a")} lớn hơn hoặc bằng ${kw("b", "ctl-b")}: dãy rỗng.</p>`,
      why: "<p>Số lần lặp là b - a (khi b lớn hơn a).</p>" +
        "<p>Thêm ngoài bài: <code>range(a, b, c)</code> nhảy mỗi lần c bước, c âm thì đếm lùi, c bằng 0 thì báo lỗi.</p>" },
    { t: "Thụt lề", key: "khối lệnh dấu hai chấm", floor: 4,
      html: `<p>Sau dấu <code>:</code>, chỉ những lệnh <span class="term">thụt lề vào</span> mới thuộc thân vòng lặp.</p>
<p>Chạm ${kw("dòng hat()", "line-in")} rồi Chạy lại.</p>`,
      why: "<p>Python không dùng dấu ngoặc để gói khối lệnh mà dùng thụt lề, thường là 4 dấu cách.</p>" },
    { t: "Cộng dồn", key: "tổng biến S tích", floor: 5,
      html: `<p><span class="term">Cộng dồn</span>: gán <code>S = 0</code> trước vòng lặp, mỗi vòng <code>S = S + i</code>, in S sau vòng lặp.</p>
<p>Thử ${kw("dời S = 0", "line-z")} vào trong vòng.</p>`,
      why: `<p>Tích thì bắt đầu bằng 1:</p>${pre("tich = 1\nfor k in range(1, n + 1):\n    tich = tich * k")}
<p>Tổng nghịch đảo: <code>S = S + 1 / k</code> (dấu / cho số thực).</p>` },
    { t: "for kết hợp if", key: "đếm ước số bội chia hết print end", floor: 6,
      html: `<p>Đặt <code>if</code> trong <code>for</code> để chỉ làm khi đúng điều kiện. <code>dem += 1</code> để <span class="term">đếm</span>.</p>
<p><code>i % ${kw("k", "ctl-k")} == 0</code> nghĩa là i chia hết cho k.</p>`,
      why: `<p>Liệt kê ước của n trên một dòng nhờ <code>end=" "</code>:</p>${pre('for k in range(1, n + 1):\n    if n % k == 0:\n        print(k, end=" ")')}` },
    { t: "Lưu đồ vòng lặp", key: "sơ đồ khối điều kiện", floor: 1, params: { n: 3 },
      html: `<p>Máy làm theo vòng: <span class="term">còn số trong dãy?</span> Còn thì gán cho i, chạy thân, quay lại hỏi. Hết thì đi tiếp.</p>
<p>Xem ${kw("từng bước", "run", "flow")}.</p>`,
      why: "<p>Lưu đồ: hình thoi là câu hỏi, hình chữ nhật là thân vòng lặp, mũi tên quay ngược là lần lặp sau.</p>",
      acts: { async flow(say, alive) {
        const steps = ["Còn số? Có: i = 0", "Chạy thân: tới ô 0, tưới", "Còn số? Có: i = 1", "Chạy thân: tới ô 1, tưới", "Còn số? Có: i = 2",
          "Chạy thân: tới ô 2, tưới", "Còn số? Hết: ra khỏi vòng"];
        api.play();
        for (const s of steps) {
          if (!alive()) return;
          say(s);
          await new Promise((r) => setTimeout(r, 520));
        }
      } } },
  ].map(mine);

  /* "Gặp trong đề": mã đúng dạng đề; khi chạy, robot đi theo và đánh dấu từng số */
  const quiz = (q, code, robot, options, answer, result, after) => ({
    floor: 7, live: api.live, q: `<p>${q}</p>${pre(code)}`, options, answer, after,
    async run(say) {
      api.setCode(robot);
      const o = await api.play(robot, true);
      return o ? result(o) : "";
    },
  });
  const QUIZ = [
    quiz("Đoạn mã này in ra gì?", 'for i in range(2, 6):\n    print(i, end=" ")',
      'for i in range(2, 6):\n    toi(i)\n    trong()\n    print(i, end=" ")',
      ["2 3 4 5", "2 3 4 5 6", "0 1 2 3 4 5"], 0, (o) => o.printed.trim(), "Dãy bắt đầu từ 2 và dừng trước 6."),
    quiz("Giá trị S in ra là bao nhiêu?", "S = 0\nfor k in range(1, 5):\n    S = S + k\nprint(S)",
      "S = 0\nfor k in range(1, 5):\n    toi(k)\n    trong()\n    S = S + k\nprint(S)",
      ["10", "15", "4"], 0, (o) => `S = ${o.vars.S}`, "1 + 2 + 3 + 4, không có 5."),
    quiz("Với n = 10, count bằng bao nhiêu?", "n = 10\ncount = 0\nfor k in range(1, n):\n    if n % k == 0:\n        count = count + 1\nprint(count)",
      "n = 10\ncount = 0\nfor k in range(1, n):\n    if n % k == 0:\n        toi(k)\n        trong()\n        count = count + 1\nprint(count)",
      ["3", "4", "2"], 0, (o) => `count = ${o.vars.count}`, "Ô được trồng là 1, 2, 5: các ước nhỏ hơn 10."),
  ];

  const PRINT = `<h1>Tin học 10 · Bài 20: Câu lệnh lặp for</h1>
<h2>Cú pháp</h2><pre>for i in range(n):\n    khối lệnh</pre><p>Lặp số lần biết trước. Khối lệnh phải thụt lề sau dấu hai chấm.</p>
<h2>range</h2><table><tr><th>range(5)</th><td>0 1 2 3 4</td></tr><tr><th>range(2, 6)</th><td>2 3 4 5</td></tr>
<tr><th>range(5, 3)</th><td>rỗng</td></tr></table><p>range(a, b) không gồm b. Số lần lặp: b - a.</p>
<h2>Cộng dồn</h2><pre>S = 0\nfor k in range(1, n + 1):\n    S = S + k\nprint(S)</pre><p>Tích: bắt đầu tich = 1.</p>
<h2>Đếm ước</h2><pre>dem = 0\nfor k in range(1, n + 1):\n    if n % k == 0:\n        dem = dem + 1\nprint(dem)</pre>
<h2>In trên một dòng</h2><pre>print(k, end=" ")</pre>
<h2>Lưu đồ</h2><p>Còn số trong dãy? Có: gán i, chạy thân, quay lại. Không: ra khỏi vòng.</p>`;

  return createBook({ title: "Bài 20 · Vòng lặp for", pages: PAGES, quiz: QUIZ, show: api.show, hide: api.hide, print: PRINT });
}
