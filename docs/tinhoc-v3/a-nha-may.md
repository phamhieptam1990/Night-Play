# A. Nhà máy dữ liệu (b01, b04, b06; b03 và b05 làm riêng)
Cảnh chung: xưởng 3D ban đêm của b03 (máy, băng chuyền, màn hình chữ). Mỗi cảnh một trạm.

## b01 · Thông tin và xử lí thông tin
Ý: dữ liệu rời → xử lí → thông tin; bối cảnh đổi thì thông tin đổi; đơn vị hơn nhau 1024.
Móc: "39. Rồi sao?"
1. Chạm con số 39 trôi trên băng → nó chỉ quay vòng, không máy nào sáng → một mình thì chưa nói gì.
2. Gạt tấm phông sau lưng (dự báo trời / phòng khám) → 39 hoá trời nắng gắt / bạn sốt → cùng dữ liệu, khác thông tin.
3. Vuốt bốn điểm 7, 9, 6, 8 vào cối xay → ra "7,5 · học khá" → xử lí biến dữ liệu thành thông tin.
4. Rút bớt một điểm khỏi cối → máy vẫn ra số khác, đèn lung lay → thiếu dữ liệu, thông tin có thể sai.
5. Giữ phím "h" trên bàn phím khổng lồ → 8 bóng nhả ra 01101000 → máy giữ mọi thứ bằng bit.
6. Kéo bơm phồng cái thùng: bit → byte → KB → MB → GB; thùng sau nuốt 1024 thùng trước → bậc 1024.
7. Ghép "trạm tin của em": chọn số liệu (giờ ngủ, bước chân, điểm), chọn phông → ra một câu kết luận.
Gửi bạn: ảnh "39 của tớ" hai nửa, hai nghĩa; link đố bạn đoán bối cảnh.
Sổ: Dữ liệu; Thông tin; Xử lí (tiếp nhận, xử lí, đưa ra); Bối cảnh; bit, byte; Bậc đơn vị.

## b04 · Hệ nhị phân và số nguyên
Ý: bit 0/1; giá trị 1,2,4,8; chia 2 đọc ngược; cộng có nhớ; 1 byte 0..255.
Móc: "Đếm tới 255 bằng tám ngón tay."
1. Chạm lật từng đĩa bóng (1, 2) → mặt 1 thì đúng số bi ấy rơi xuống cân → mỗi vị trí một giá trị.
2. Đơn hàng "19 viên": lật đĩa tới khi cân thăng bằng → 10011 → số là tổng các bit bật.
3. Giữ nút bật cả tám → cân 255; thêm một viên → cả dãy đổ về 0, viên nhớ bay ra → 8 bit chứa 0..255.
4. Vuốt chém đống 19 viên làm đôi, lẻ một viên thì viên đó rơi vào khay → chém tới hết; khay đọc từ dưới lên ra 10011.
5. Chạm thả hai hàng bi 1011 và 110, gõ từng cột từ phải → hai bi một cột nổ thành một bi nhảy sang trái → 1+1=10.
6. Xoay vòng số của robot khoá: mở két bằng 11011 + 11010 → két mở khi vòng ra 110101 (53).
7. Tuổi hoặc ngày sinh của em thành dãy đèn.
Gửi bạn: vòng tay đèn nhị phân mang số em chọn, link đố đọc số.
Sổ: Bit và byte; Giá trị vị trí; Đổi bằng chia 2; Cộng nhị phân; 255 = 2⁸ − 1.

## b06 · Âm thanh và hình ảnh
Ý: lấy mẫu; bit mỗi mẫu; điểm ảnh, độ phân giải; RGB, độ sâu màu; nén mất/không mất; PNG, JPEG, MP3, WAV.
Móc: "Ảnh crush của bạn toàn là số." (ảnh dùng trong cảnh: con mèo)
1. Véo một điểm trên ảnh mèo (chạm giữ) → kính lúp ra ô vuông có ba số → ảnh là lưới điểm ảnh.
2. Kéo ba cần vòi đỏ, lục, lam rót vào một điểm → màu trộn đổi theo số 0..255 → RGB, 24 bit.
3. Vặn núm độ sâu 24 → 8 → 4 → 1 → mèo bạc màu rồi còn đen trắng → số bit quyết định số màu.
4. Kéo thanh bề ngang 128 → 4 điểm, cái cân dung lượng nhẹ dần → nhiều điểm thì mịn mà nặng.
5. Gõ nhịp lên sóng âm đang chạy, mỗi gõ cắm một cọc đo → gõ thưa nghe méo, gõ dày nghe trong → lấy mẫu; núm bit đổi số nấc.
6. Ép ảnh trong máy nén: nén PNG bung ra y nguyên; nén JPEG mạnh thì vỡ khối, mở lại không về → mất và không mất.
7. Làm sticker: chọn cỡ, màu, định dạng; cân báo nặng nhẹ.
Gửi bạn: sticker pixel tự vẽ tô (PNG nền trong), kèm thông số.
Sổ: Lấy mẫu; Bit mỗi mẫu và dung lượng; Điểm ảnh; RGB và độ sâu; Nén; Định dạng.

## Ý gốc → cảnh / sổ
| Bài | Ý bài gốc | Cảnh | Trang sổ |
|---|---|---|---|
| b01 | Dữ liệu là số, chữ, kí hiệu, âm, hình rời rạc | 1 | Dữ liệu |
| b01 | Thông tin là ý nghĩa, giúp quyết định | 2, 3 | Thông tin |
| b01 | Ba bước xử lí | 3 | Xử lí |
| b01 | Cùng dữ liệu khác thông tin; thiếu thì sai/không xác định | 2, 4 | Bối cảnh |
| b01 | Kí tự gõ vào đổi thành dãy bit | 5 | bit, byte |
| b01 | 8 bit = 1 byte; KB, MB, GB gấp 1024 = 2¹⁰ | 6 | Bậc đơn vị |
| b04 | Bit, byte | 1 | Bit và byte |
| b04 | Giá trị 1, 2, 4, 8 từ phải sang | 1, 2 | Giá trị vị trí |
| b04 | 255 lớn nhất, 256 giá trị | 3 | 255 |
| b04 | Chia 2 lấy dư, đọc ngược | 4 | Đổi bằng chia 2 |
| b04 | Cộng từng cột, nhớ 1 | 5, 6 | Cộng nhị phân |
| b06 | Sóng liên tục, lấy mẫu (CD 44,1 kHz) | 5 | Lấy mẫu |
| b06 | Bit/mẫu; dung lượng = mẫu × bit × giây ÷ 8 (8000 byte) | 5 | Dung lượng âm |
| b06 | Điểm ảnh, độ phân giải (16×12 = 192) | 1, 4 | Điểm ảnh |
| b06 | RGB, 256 mức, 24 bit ≈ 16,7 triệu; 1/4/8 bit | 2, 3 | RGB và độ sâu |
| b06 | Nén có/không mất | 6 | Nén |
| b06 | PNG, JPEG, MP3, WAV | 6, 7 | Định dạng |
