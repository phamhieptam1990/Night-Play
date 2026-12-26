/* Nội dung SGK bài 16 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D. */
import { openSheet } from "../core/sheet.js";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const PAGES = [
  ["Ba mức ngôn ngữ", `<p>Máy chỉ hiểu <b>ngôn ngữ máy</b> (0 và 1). <b>Hợp ngữ</b> dùng từ viết tắt như ADD. <b>Ngôn ngữ bậc cao</b>
(Python, Java, C/C++) gần lời nói nhất.</p>`],
  ["Thông dịch, biên dịch", `<p>Chương trình viết bằng ngôn ngữ bậc cao phải được <b>thông dịch</b> hoặc <b>biên dịch</b> sang lệnh máy mới chạy được.
Thông dịch đọc từng dòng, dịch rồi chạy ngay. Biên dịch dịch cả chương trình trước rồi mới chạy. Python dùng cách thông dịch.</p>`],
  ["Python", `<p>Ra đời năm 1991, cú pháp ngắn gọn, dễ đọc, hợp với người mới học.</p>`],
  ["print() và số", `<p><code>print()</code> đưa kết quả ra màn hình; nhân tính trước cộng. 5 là số nguyên, 2.5 là số thực. Phép <code>/</code> luôn cho số thực.</p>
<pre>print(5 + 2*7)    # 19\nprint(4/2)        # 2.0\nprint("3 + 7 =", 3+7)</pre>`],
  ["Lỗi cú pháp", `<p>Viết sai quy tắc thì máy báo <b>SyntaxError</b> và chỉ ra dòng lỗi, chẳng hạn <code>print(3 +* 5)</code>.
Xâu có nháy kép bên trong thì bao ngoài bằng nháy đơn.</p><pre>print('Tôi tên là "Hoa"')</pre>`],
  ["Chú thích", `<p>Dòng mở đầu bằng <code>#</code> là chú thích: Python bỏ qua khi chạy.</p>`],
];
const QUIZ = [
  ["In ra gì?", "print(5 + 2*7)", "19", "Nhân trước, cộng sau."],
  ["In ra gì?", "print(4/2)", "2.0", "Phép / cho kết quả số thực."],
  ["Dòng này chạy thì sao?", "print(3 +* 5)", "Báo SyntaxError", "Viết +* liền nhau là sai cú pháp."],
];

export const PRINT = `<h1>Tin học 10 · Bài 16: Ngôn ngữ lập trình bậc cao và Python</h1>
${PAGES.map(([t, html]) => `<h2>${t}</h2>${html}`).join("")}`;

export function openText() {
  openSheet("Sổ tay bài 16", (body) => {
    PAGES.forEach(([t, html]) => body.insertAdjacentHTML("beforeend", `<h3>${t}</h3>${html}`));
    QUIZ.forEach(([q, code, answer, after], i) => body.insertAdjacentHTML("beforeend",
      `<h3>Gặp trong đề ${i + 1}</h3><p>${q}</p><pre>${esc(code)}</pre><details><summary>Xem lời giải</summary><p>${answer}. ${after}</p></details>`));
  });
}
