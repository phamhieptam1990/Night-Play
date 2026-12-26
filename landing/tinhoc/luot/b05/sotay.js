/* Nội dung Sổ tay sống của bài 5 (đối chiếu SGK: docs/STATE-TINHOC-V3.md). */
import { createBook } from "../core/sotay.js";
import { openSheet } from "../core/sheet.js";
import { link, emptyNet } from "./net.js";
import { regionFig } from "./region.js";

const kw = (text, hot, run) => `<button type="button" class="kw" data-hot="${hot}"${run ? ` data-run="${run}"` : ""}>${text}</button>`;
const WALL = { box: [-2.85, 0.7, -2.55, 2.75, 3.25, -1.7], view: { yaw: 0.2, pitch: 0.3, lift: 0 } };
const make = (t1, t2, pairs) => {
  const n = { ...emptyNet(), t1, t2 };
  pairs.forEach(([o, p]) => link(n, o, p));
  return n;
};
const SAMPLE = make("AND", "OR", [["A", "g1a"], ["B", "g1b"], ["G1", "g2a"], ["C", "g2b"], ["G2", "L"]]);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let board = null;
const BOARD = { floor: 7, setup: (f) => { board = f[7].api; if (board.empty()) board.show(SAMPLE, [0, 0, 0]); } };

/* dãy bit: làm từng cột, đèn cho ra từng bit kết quả */
async function bits(op, a, b, say, alive = () => true) {
  let out = "";
  const net = make(op, "OR", [["A", "g1a"], ["B", "g1b"], ["G1", "L"]]);
  for (let i = 0; i < a.length && alive(); i++) {
    const v = board.show(net, [+a[i], +b[i], 0]);
    out += v;
    say(`Cột ${i + 1}: ${a[i]} ${op} ${b[i]} = ${v} → ${out}`);
    await wait(750);
  }
  return out;
}

const PAGES = [
  { t: "Đúng và Sai", key: "true false 1 0 dữ liệu lôgic", floor: 0, ...WALL,
    html: `<p><span class="term">Dữ liệu lôgic</span> chỉ có hai giá trị: <code>True</code> (đúng) và <code>False</code> (sai).</p>
<p>Có thể ghi là <code>1</code> và <code>0</code>. ${kw("Cầu dao đóng", "s1")} là 1, mở là 0.</p>`,
    why: "<p>Mạch điện trong máy tính chỉ cần phân biệt hai trạng thái, có điện hay không, nên 1 và 0 là đủ.</p>" },
  { t: "Phép AND", key: "và nối tiếp", floor: 1, ...WALL,
    html: `<p><code>p AND q</code> (p và q) chỉ đúng khi <span class="term">cả hai</span> cùng đúng.</p>
<p>Giống ${kw("hai cầu dao nối tiếp", "s2a,s2b")}: hở một cái là tắt.</p>`,
    why: "<p>Dòng điện phải đi qua lần lượt cả hai chỗ. Nếu vẽ hai vùng p và q, p AND q là phần chung của chúng.</p>" },
  { t: "Phép OR", key: "hoặc song song", floor: 2, ...WALL,
    html: `<p><code>p OR q</code> (p hoặc q) đúng khi <span class="term">ít nhất một</span> cái đúng. Chỉ sai khi cả hai cùng sai.</p>
<p>Giống ${kw("hai cầu dao song song", "s3a,s3b")}: còn một đường là sáng.</p>`,
    why: "<p>Điện chỉ cần một lối để tới đèn. Trên hình hai vùng p và q, p OR q là cả hai vùng gộp lại.</p>" },
  { t: "Phép NOT", key: "phủ định đảo", floor: 3, box: [-2.9, 0.6, -2.6, 2.9, 3.6, -1.6], view: { yaw: 0.15, pitch: 0.25, lift: 0 },
    html: `<p><code>NOT p</code> (phủ định p) <span class="term">đảo</span> giá trị: đúng thành sai, sai thành đúng.</p>
<p>Đèn hiên: ${kw("kéo trăng, mặt trời", "s4")} thấy cảm biến 1 thì đèn 0.</p>`,
    why: "<p>Vì chỉ có hai giá trị, không phải cái này thì là cái kia. Trên hình vùng, NOT p là phần nằm ngoài vùng p.</p>" },
  { t: "Phép XOR", key: "hoặc loại trừ cầu thang", floor: 4, box: [-2.8, 0.9, -2.55, 2.8, 3.8, -1.6], view: { yaw: 0.2, pitch: 0.32, lift: 0 },
    html: `<p><code>p XOR q</code> (hoặc loại trừ) đúng khi p và q <span class="term">khác nhau</span>.</p>
<p>Đèn cầu thang: gạt ${kw("đầu nào", "s5a,s5b")} cũng đổi được đèn.</p>`,
    why: "<p>Mỗi lần gạt một đầu, hai cầu dao từ giống thành lệch hoặc ngược lại, nên đèn luôn đổi.</p>" },
  { t: "Bảng chân trị", key: "bảng giá trị p q", floor: 5,
    html: `<p><span class="term">Bảng chân trị</span> ghi kết quả của phép toán cho mọi trường hợp của p, q.</p>
<p>Hai biến có 4 trường hợp. Chạm biển ${kw("AND", "op-AND")} ${kw("OR", "op-OR")} ${kw("XOR", "op-XOR")} ${kw("NOT", "op-NOT")} để so.</p>`,
    why: "<p>Mỗi biến có 2 giá trị, hai biến thì 2 × 2 = 4. Ba biến (như cửa hầm) thì 8.</p>" },
  { t: "Biểu thức lôgic", key: "cổng mạch ngoặc ghép", ...BOARD,
    html: `<p><span class="term">Biểu thức lôgic</span> ghép các phép toán, trong ngoặc tính trước: <code>(A AND B) OR C</code>.</p>
<p>Mỗi phép là một ${kw("cổng", "s8-gate-G1,s8-gate-G2,s8-gate-N")}. Bấm ${kw("công tắc A B C", "s8a,s8b,s8c")} để tính thử.</p>`,
    why: "<p>Máy tính làm mọi việc bằng cách nối rất nhiều cổng như vậy trong con chip.</p><p><code>p AND NOT p</code> luôn sai: p không thể vừa đúng vừa sai.</p>" },
  { t: "Phép toán trên dãy bit", key: "byte 1100 1010 bit", ...BOARD,
    html: `<p>Với hai dãy bit, làm <span class="term">từng cặp bit cùng cột</span>.</p>
<p>Xem máy chạy: ${kw("1100 AND 1010", "s8-gate-G1", "and")} ${kw("1100 OR 1010", "s8-gate-G1", "or")} ${kw("1100 XOR 1010", "s8-gate-G1", "xor")}</p>`,
    why: "<p>Các cột không ảnh hưởng nhau nên mỗi cột là một phép lôgic riêng. Kết quả: 1000, 1110, 0110.</p>",
    acts: Object.fromEntries(["AND", "OR", "XOR"].map((op) => [op.toLowerCase(), (say, alive) => bits(op, "1100", "1010", say, alive)])) },
  { t: "Vùng trên mặt phẳng", key: "miền hình tròn p q giao hợp", floor: 5, fig: regionFig,
    html: `<p>Vẽ p và q thành <span class="term">hai vùng</span>: AND là phần chung, OR là gộp cả hai, XOR bỏ phần chung, NOT p là ngoài p.</p>` },
];

const QUIZ = [
  { ...BOARD, q: "<p>Cho <code>p = True</code>, <code>q = False</code>. Giá trị của <code>(p OR q) AND NOT q</code> là?</p><p>A là p, B là q.</p>",
    options: ["True", "False"], answer: 0, after: "NOT q = 1, nên 1 AND 1 = 1.",
    async run(say) {
      board.show(make("OR", "AND", [["A", "g1a"], ["B", "g1b"], ["B", "n"], ["G1", "g2a"], ["N", "g2b"], ["G2", "L"]]), [1, 0, 0]);
      say("p OR q = 1…");
      await wait(900);
      return "True, đèn sáng";
    } },
  { ...BOARD, q: "<p>Đèn sáng khi <code>(A AND B) OR C</code>. Biết A đóng, B mở, C mở. Đèn thế nào?</p>",
    options: ["Sáng", "Tắt"], answer: 1, after: "A AND B = 0, lại 0 OR 0 = 0.",
    async run(say) {
      board.show(SAMPLE, [1, 0, 0]);
      say("A AND B = 0…");
      await wait(900);
      return "đèn tắt";
    } },
  { ...BOARD, q: "<p>Kết quả của <code>1100 XOR 1010</code> là dãy bit nào?</p>",
    options: ["1000", "1110", "0110"], answer: 2, after: "Cột nào hai bit khác nhau thì ra 1.",
    run: (say, alive) => bits("XOR", "1100", "1010", say, alive) },
];

const tr = (h, ...c) => `<tr><th>${h}</th>${c.map((v) => `<td>${v}</td>`).join("")}</tr>`;
export const PRINT = `<h1>Tin học 10 · Bài 5: Dữ liệu lôgic</h1>
<p>Dữ liệu lôgic chỉ có hai giá trị: True (đúng, 1) và False (sai, 0).</p>
<h2>Bảng chân trị</h2><table>${tr("p", 0, 0, 1, 1)}${tr("q", 0, 1, 0, 1)}${tr("p AND q", 0, 0, 0, 1)}${tr("p OR q", 0, 1, 1, 1)}
${tr("p XOR q", 0, 1, 1, 0)}${tr("NOT p", 1, 1, 0, 0)}</table>
<h2>Nhớ nhanh</h2><p>AND: đúng khi cả hai đúng (mạch nối tiếp).<br>OR: đúng khi ít nhất một đúng (mạch song song).<br>
XOR: đúng khi hai giá trị khác nhau (đèn cầu thang).<br>NOT: đảo giá trị.</p>
<h2>Vùng p, q</h2><p>AND là phần chung, OR là gộp cả hai, XOR bỏ phần chung, NOT p là ngoài vùng p.</p>
<h2>Biểu thức lôgic</h2><p>Ghép các phép toán, trong ngoặc tính trước. p AND NOT p luôn sai.</p>
<h2>Dãy bit</h2><p>Làm từng cặp bit cùng cột:<br>1100 AND 1010 = 1000<br>1100 OR 1010 = 1110<br>1100 XOR 1010 = 0110</p>`;

export const lessonBook = ({ show, hide }) => createBook({ title: "Bài 5 · Dữ liệu lôgic", pages: PAGES, quiz: QUIZ, show, hide, print: PRINT });

/* máy không có 3D: đọc cả sổ dạng chữ (đủ ý, "Vì sao?" và ba câu gặp trong đề kèm lời giải) */
export function openText() {
  const bare = (h) => h.replace(/<button[^>]*>|<\/button>/g, "");
  openSheet("Sổ tay bài 5", (body) => {
    PAGES.forEach((p) => body.insertAdjacentHTML("beforeend", `<h3>${p.t}</h3>${bare(p.html)}${p.why ? `<p><b>Vì sao?</b></p>${p.why}` : ""}`));
    QUIZ.forEach((q, i) => body.insertAdjacentHTML("beforeend",
      `<h3>Gặp trong đề ${i + 1}</h3>${q.q}<details><summary>Xem lời giải</summary><p>${q.options[q.answer]}. ${q.after}</p></details>`));
  });
}
