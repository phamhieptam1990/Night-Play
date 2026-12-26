# D. Vườn robot (b16, b17, b18, b19, b21; b20 đã xong)
Cảnh chung: vườn và khối mã b20 (chip số, dòng đang chạy sáng). Cần nới `py.js`: while, break, input, int, float, type, and/or.

## b16 · Ngôn ngữ bậc cao và Python
Ý: ngôn ngữ máy, hợp ngữ, bậc cao; thông dịch/biên dịch; Python 1991; print; / ra số thực; chú thích; SyntaxError.
Móc: "Nói 'tưới đi', robot đứng hình."
1. Chạm gõ bảng 8 công tắc 0/1 ra một lệnh → robot nhích một ô, mỏi tay → máy chỉ hiểu ngôn ngữ máy.
2. Gạt cần đổi ba loa: 0/1, `ADD`, Python → cùng việc, câu ngắn dần → ba mức ngôn ngữ.
3. Kéo người phiên dịch vào giữa mã và robot → từng dòng được đọc, robot làm ngay → thông dịch.
4. Chạm chip trong `print(5 + 2*7)` → robot hô 19; đổi `print(5/2)` → hô 2.5 → nhân trước, / ra số thực.
5. Rút một mảnh khỏi câu lệnh (`print(3 +* 5)`) → robot chỉ đúng dòng, kêu SyntaxError → lắp lại là chạy.
6. Chạm dấu # trước một dòng → robot bỏ qua dòng đó → chú thích.
7. Soạn bài chào của robot bằng chip.
Gửi bạn: clip robot chào tên bạn.
Sổ: Ba mức; Thông dịch, biên dịch; Python; print và phép tính; Số nguyên, số thực; Lỗi cú pháp; Chú thích.

## b17 · Biến và lệnh gán
Ý: biến; vế phải tính trước; gán lại; đổi chỗ; đặt tên; // và %; phép **; xâu cộng và nhân.
Móc: "x = x + 1. Toán khóc."
1. Kéo củ cải thả vào giỏ dán nhãn x → nhãn hiện x = 5; thả cái mới, cái cũ văng ra → biến, gán lại.
2. Chạm chạy `x = x + 1` chậm → robot lấy ra, cộng, rồi bỏ lại → vế phải trước.
3. Đổi chỗ hai giỏ: thử gán lần lượt thì mất một củ; chạm `x, y = y, x` → đổi gọn.
4. Viết bảng tên cho giỏ bằng cách ghép khối chữ: `12abc`, `for`, `My country` rơi khỏi móc → luật đặt tên.
5. Xoay đồng hồ 684500 giây, máy chia ngày/giờ/phút → `//` lấy nguyên, `%` lấy dư.
6. Kéo số vào `"123" * 3` và `"Hà Nội" + " Việt Nam"`, `4 ** 2` → xâu lặp, nối, mũ.
7. Đặt ba biến "tuổi, tên, điểm" cho robot làm thẻ.
Gửi bạn: thẻ "em sống được bao nhiêu giây" với phép tính kèm.
Sổ: Biến; Lệnh gán; Gán lại, đổi chỗ; Tên biến; // và %; Phép mũ và xâu.

## b18 · Lệnh vào ra
Ý: input trả xâu; lời nhắc; int, float, str; ValueError; type; bốn kiểu; print nhiều giá trị.
Móc: "5 cộng 5 bằng 55?"
1. Robot hỏi, em chạm chọn câu trả lời → bong bóng lời nhắc, câu đáp bay vào giỏ → input.
2. Trả lời "5" và "5", chạm cộng → robot trồng 55 cây → nhập vào là xâu.
3. Kéo giỏ qua máy ép `int()` → cộng lại ra 10 → đổi kiểu.
4. Cho "10.35" vào `int()` → máy kẹt kêu ValueError; đổi phễu `float()` chạy; 7.9 qua int còn 7.
5. Giơ đèn soi `type()` lên từng món → int, float, str, bool hiện màu.
6. Kéo nhiều giỏ vào `print()` rồi xem bảng → dấu phẩy chèn một dấu cách.
7. Soạn robot lễ tân: hỏi tên, tuổi, chào lại.
Gửi bạn: link robot hỏi bạn hai câu rồi chào.
Sổ: input; Đổi kiểu; ValueError; type và bốn kiểu; print.

## b19 · Câu lệnh if
Ý: điều kiện True/False; and, or, not; so sánh, %; if, elif, else; thụt lề; nhuận, giá điện.
Móc: "Trời đang mưa. Robot vẫn tưới."
1. Vặn thời tiết và độ ẩm đất → đèn điều kiện True/False đổi → biểu thức lôgic.
2. Ghép hai đèn bằng chip and / or / not → robot chỉ đi khi đèn tổng xanh.
3. Lắp `if dat < 50: tuoi()` → luống khô được tưới, luống ướt bị bỏ qua → if.
4. Kéo dòng lệnh thụt vào, lùi ra → lệnh lùi ra chạy ở mọi luống → thụt lề.
5. Đặt ba cổng `if / elif / else`, đảo thứ tự hai cổng → luống rất khô lọt nhầm cổng → thử từ trên xuống.
6. Vặn đồng hồ điện của trạm sạc robot (80, 120 kWh) → bi chạy nhánh, tiền 136, 211 nghìn → tính theo bậc.
7. Đặt luật chăm vườn của em, thả một tuần thời tiết.
Gửi bạn: vườn sau 7 ngày theo luật của em, thách bạn làm tốt hơn.
Sổ: Biểu thức lôgic; if; if-else; elif; Thụt lề.

Mã chính:
```python
dat = 20
if dat < 30:
    print("tưới nhiều")
elif dat < 50:
    print("tưới ít")
else:
    print("nghỉ")
```

## b21 · Vòng lặp while
Ý: lặp khi còn đúng; kiểm tra trước; lặp vô hạn; break; ba cấu trúc; chr.
Móc: "Tưới tới khi đầy. Đầy là khi nào?"
1. Giữ vòi tưới tay tới vạch 10 → không biết trước mấy lần → cần while.
2. Chạm chạy `while nuoc < 10: nuoc = nuoc + 3` → robot hỏi trước mỗi gáo, dừng ở 12 → kiểm tra trước.
3. Chỉnh mức đầu là 15 → robot không đi bước nào → sai ngay thì không lặp.
4. Gỡ dòng cộng nước → robot tưới mãi, vườn thành ao; chạm phanh → lặp vô hạn.
5. Đặt `break` khi gặp chìa khoá chôn trong luống → robot thoát ngay.
6. Kéo ba khối tuần tự, rẽ nhánh, lặp thành đường đua vườn.
7. Thử thách mở: gom đủ đúng 24 quả bằng bước nhảy tự chọn; in chữ A–Z bằng `chr` lên luống.
Gửi bạn: đường đua của em, bạn đoán robot dừng đâu.
Sổ: while; Kiểm tra trước; Lặp vô hạn; break; Ba cấu trúc; chr.

Mã chính:
```python
S = 0
k = 1
while k < 20:
    S = S + k
    k = k + 7
print(S)   # 24
```

## Ý gốc → cảnh / sổ
| Bài | Ý bài gốc | Cảnh | Trang sổ |
|---|---|---|---|
| b16 | Ba mức ngôn ngữ | 1, 2 | Ba mức |
| b16 | Thông dịch, biên dịch | 3 | Thông dịch |
| b16 | Python 1991, gọn, dễ đọc | 2 | Python |
| b16 | print, nhân trước, / ra thực, int/float | 4 | print; Số |
| b16 | SyntaxError, chỉ dòng; nháy lồng | 5 | Lỗi cú pháp ("Vì sao?": nháy lồng) |
| b16 | Chú thích # | 6 | Chú thích |
| b17 | Biến, gán, gán lại, x cũ | 1, 2 | Biến; Lệnh gán |
| b17 | x, y = y, x | 3 | Đổi chỗ |
| b17 | Luật tên, từ khoá | 4 | Tên biến |
| b17 | //, %, đổi giây | 5 | // và % |
| b17 | **, xâu * và +, thiếu dấu * | 6 | Mũ và xâu ("Vì sao?": quên *) |
| b18 | input, lời nhắc, luôn là xâu | 1, 2 | input |
| b18 | int, float, str | 3 | Đổi kiểu |
| b18 | ValueError, "12+45"; int bỏ phần lẻ | 4 | ValueError |
| b18 | type, int/float/str/bool | 5 | Bốn kiểu |
| b18 | print nhiều giá trị | 6 | print |
| b19 | True/False, so sánh, %, and/or/not | 1, 2 | Biểu thức lôgic |
| b19 | if, else | 3 | if |
| b19 | elif, thứ tự | 5 | elif |
| b19 | Thụt lề 4 dấu cách | 4 | Thụt lề |
| b19 | Giá điện theo bậc (giá sách); năm nhuận, chẵn lẻ | 6 | elif, "Vì sao?" |
| b21 | while, số vòng chưa biết | 1, 2 | while |
| b21 | Kiểm tra trước | 3 | Kiểm tra trước |
| b21 | Vô hạn | 4 | Lặp vô hạn |
| b21 | break | 5 | break |
| b21 | Tuần tự, rẽ nhánh, lặp | 6 | Ba cấu trúc |
| b21 | Lưu đồ lặp | sổ | while (dùng lại `b20/flow.js`) |
| b21 | chr, end=" " | 7 | chr |
