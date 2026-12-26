/* Nội dung bài 22 dạng chữ: bản in một trang và bản đọc khi máy không vẽ được 3D. */
import { openSheet } from "../core/sheet.js";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const pre = (s) => `<pre>${esc(s)}</pre>`;
const BASIC = `A = [3, 2, 1, 5]
print(A[0], A[-1], len(A))   # 3 5 4
B = [1, 2] + [3, 4]
C = [0] * 3
print(B, C)   # [1, 2, 3, 4] [0, 0, 0]`;
const EDIT = `A = [3, 2, 1, 5]
A[1] = 7
A.append(6)
del A[0]
print(A)   # [7, 1, 5, 6]`;
const SUM = `A = [-2, 3, 0, 4]
S = 0
for i in range(len(A)):
    if A[i] > 0:
        S = S + A[i]
print(S)   # 7`;
const MAX = `A = [3, 9, 1, 12, 5]
m = A[0]
k = 0
for i in range(1, len(A)):
    if A[i] > m:
        m = A[i]
        k = i
print(m, k)   # 12 3`;
const PART = `A = [3, 2, 1, 5, 6]
for i in range(2, 5):
    print(A[i], end=" ")   # 1 5 6`;

const PAGES = [
  ["Danh sách", `<p>Danh sách (list) chứa nhiều giá trị theo thứ tự, viết trong ngoặc vuông. <code>[]</code> là danh sách rỗng, <code>len(A)</code> là số phần tử.</p>${pre(BASIC)}`],
  ["Chỉ số", `<p>Chỉ số đếm từ 0 đến <code>len(A) - 1</code>. Chỉ số âm đếm từ cuối: <code>A[-1]</code> là phần tử cuối.</p>`],
  ["IndexError", `<p>Gọi chỉ số ngoài phạm vi, như <code>A[len(A)]</code>, thì báo lỗi <code>IndexError</code>.</p>`],
  ["Sửa, append, del", `<p><code>A[i] = x</code> sửa, <code>A.append(x)</code> thêm vào cuối, <code>del A[i]</code> xoá.</p>${pre(EDIT)}`],
  ["Duyệt", `<p>Dùng <code>for i in range(len(A))</code> để đi qua từng phần tử.</p>${pre(SUM)}`],
  ["Lớn nhất, nhỏ nhất", `<p>Lấy phần tử đầu làm kỉ lục, gặp số hơn thì đổi. Tìm nhỏ nhất thì đổi dấu thành <code>&lt;</code>.</p>${pre(MAX)}`],
  ["Một đoạn", `<p>Đổi <code>range</code> để chỉ đi một đoạn.</p>${pre(PART)}`],
];

export const PRINT = `<h1>Tin học 10 · Bài 22: Kiểu dữ liệu danh sách</h1>${PAGES.map(([t, h]) => `<h2>${t}</h2>${h}`).join("")}`;

export function openText() {
  openSheet("Sổ tay bài 22", (body) => PAGES.forEach(([t, h]) => body.insertAdjacentHTML("beforeend", `<h3>${t}</h3>${h}`)));
}
