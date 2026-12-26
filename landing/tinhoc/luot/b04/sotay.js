/* Bản ghi một trang của bài 4 (in ra hoặc đọc khi máy không vẽ được 3D). */
export const PRINT = `<h1>Tin học 10 · Bài 4: Hệ nhị phân và dữ liệu số nguyên</h1>
<h2>Bit và byte</h2><p>Máy tính chỉ dùng hai chữ số 0 và 1, mỗi chữ số là một bit. 8 bit là 1 byte.</p>
<h2>Giá trị vị trí</h2><p>Từ phải sang trái các bit có giá trị 1, 2, 4, 8, 16… Số là tổng giá trị các bit bằng 1.</p>
<p>10011 = 16 + 2 + 1 = 19.</p>
<h2>Một byte</h2><p>8 bit cho 256 số, từ 0 đến 255. 11111111 = 255 = 2<sup>8</sup> − 1. Cộng thêm 1 thì tràn, 8 bit còn lại là 00000000.</p>
<h2>Đổi thập phân sang nhị phân</h2><p>Chia liên tiếp cho 2, ghi số dư, dừng khi thương bằng 0, đọc số dư từ dưới lên.</p>
<table><tr><th>19 : 2</th><th>9 : 2</th><th>4 : 2</th><th>2 : 2</th><th>1 : 2</th></tr>
<tr><td>9 dư 1</td><td>4 dư 1</td><td>2 dư 0</td><td>1 dư 0</td><td>0 dư 1</td></tr></table>
<p>19 = 10011. Tương tự 13 = 1101.</p>
<h2>Cộng nhị phân</h2><p>0 + 0 = 0; 0 + 1 = 1; 1 + 0 = 1; 1 + 1 = 10 (viết 0, nhớ 1). Cộng từng cột từ phải sang trái.</p>
<p>1011 + 110 = 10001 (11 + 6 = 17). 11011 + 11010 = 110101 (27 + 26 = 53).</p>`;
