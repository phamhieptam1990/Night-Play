/* Nội dung bài 24 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D. */
import { openSheet } from "../core/sheet.js";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const pre = (s) => `<pre>${esc(s)}</pre>`;
const BASIC = `s = "Tây Nguyên"
print(len(s))              # 10
print(s[0], s[-1])         # T n
print("Nguyên" in s)       # True`;
const LOI = `s = "abc"
s[0] = "A"                 # TypeError`;
const CUT = `s = "Python"
print(s[2:5])              # tho
print(s[:2] + "XY" + s[2:])   # PyXYthon`;
const LE = `s = "81723"
skq = ""
for ch in s:
    if int(ch) % 2 != 0:
        skq = skq + ch
print(skq)                 # 173`;
const INDEX = `s = "81723"
for i in range(len(s)):
    print(s[i], end=" ")   # 8 1 7 2 3`;
const DO = `S = "0101"
kq = False
for i in range(len(S) - 1):
    if S[i:i + 2] == "10":
        kq = True
print(kq, "10" in S)       # True True`;

const PAGES = [
  ["Xâu", `<p>Xâu là dãy kí tự. <code>len(s)</code> là số kí tự, dấu cách cũng tính.</p>${pre(BASIC)}`],
  ["Chỉ số", `<p>Chỉ số đếm từ 0 đến <code>len(s) - 1</code>, <code>s[-1]</code> là kí tự cuối. Gọi ngoài phạm vi thì báo <code>IndexError</code>.</p>`],
  ["Không sửa được", `<p>Không gán được từng kí tự của xâu, sẽ báo <code>TypeError</code>. Muốn đổi thì tạo xâu mới.</p>${pre(LOI)}`],
  ["Cắt xâu", `<p><code>s[a:b]</code> lấy từ chỉ số a đến b - 1. Nối xâu bằng dấu <code>+</code>.</p>${pre(CUT)}`],
  ["Duyệt", `<p>Lấy thẳng từng kí tự bằng <code>for ch in s</code>.</p>${pre(LE)}<p>Hoặc đi theo chỉ số:</p>${pre(INDEX)}`],
  ["Xâu con", `<p><code>x in s</code> đúng khi các kí tự của x đứng liền nhau, đúng thứ tự trong s.</p>${pre(DO)}`],
];

export const PRINT = `<h1>Tin học 10 · Bài 24: Xâu kí tự</h1>${PAGES.map(([t, h]) => `<h2>${t}</h2>${h}`).join("")}`;

export function openText() {
  openSheet("Sổ tay bài 24", (body) => PAGES.forEach(([t, h]) => body.insertAdjacentHTML("beforeend", `<h3>${t}</h3>${h}`)));
}
