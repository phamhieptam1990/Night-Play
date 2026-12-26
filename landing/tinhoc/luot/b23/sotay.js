/* Nội dung bài 23 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D. */
import { openSheet } from "../core/sheet.js";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const pre = (s) => `<pre>${esc(s)}</pre>`;
const BASIC = `A = [1, 2, 6, 10]
A.insert(2, 5)
A.remove(1)
print(2 in A)   # True
print(A)        # [2, 5, 6, 10]`;
const FAR = `B = [2, 3]
B.insert(-10, 1)
B.insert(100, 4)
B.insert(-1, 9)
print(B)   # [1, 2, 3, 9, 4]`;
const FIND = `A = [5, 8, 3, 8]
print(8 in A, 7 in A)   # True False
print(A.index(8))       # 1`;
const EACH = `A = [1, 2, 3, 4, 5]
for k in A:
    print(k * k, end=" ")   # 1 4 9 16 25`;
const CLEAN = `A = [0, 1, -3, -10, 5]
i = 0
while i < len(A):
    if A[i] < 0:
        A.remove(A[i])
    else:
        i = i + 1
print(A)   # [0, 1, 5]`;
const FIB = `n = int(input("Nhập n: "))   # thử n = 8
F = [0, 1]
for i in range(2, n):
    F.append(F[i - 1] + F[i - 2])
print(F)`;

const PAGES = [
  ["append, insert, remove", `<p><code>A.append(x)</code> thêm vào cuối. <code>A.insert(k, x)</code> chen vào chỗ k. 
<code>A.remove(x)</code> xoá x đầu tiên, không có thì báo <code>ValueError</code>.</p>${pre(BASIC)}`],
  ["insert ngoài phạm vi", `<p>Không báo lỗi. k âm đếm từ cuối; k ≤ -len(A) thì vào đầu, k ≥ len(A) thì vào đuôi.</p>${pre(FAR)}`],
  ["in và index", `<p><code>x in A</code> cho True hoặc False. <code>A.index(x)</code> cho chỉ số của x đầu tiên.</p>${pre(FIND)}`],
  ["for k in A", `<p>Duyệt thẳng từng phần tử.</p>${pre(EACH)}`],
  ["Xoá khi duyệt", `<p>Xoá xong, phần tử sau dồn lên chỗ i, nên chỉ tăng i khi không xoá.</p>${pre(CLEAN)}`],
  ["Dãy Fibonacci", pre(FIB)],
];

export const PRINT = `<h1>Tin học 10 · Bài 23: Một số lệnh làm việc với danh sách</h1>${PAGES.map(([t, h]) => `<h2>${t}</h2>${h}`).join("")}`;

export function openText() {
  openSheet("Sổ tay bài 23", (body) => PAGES.forEach(([t, h]) => body.insertAdjacentHTML("beforeend", `<h3>${t}</h3>${h}`)));
}
