# Sổ tay mới (phần học) — trạng thái

## b03, LÀM TIẾP TỪ ĐÂY (25/12)
- [x] D1 b03/so/ 12 trang + mục lục kho hàng, main.js chuyển sổ (?flat=1 giữ sổ cũ)
- [x] D2 b20 sửa: trang mã máy dọc thấp nút lật thành cột phải (.dock, core/so/so.js + code.css); bình cộng dồn hàng k có k quả
- [x] D3 extra-b03.js, extra-b09.js theo sổ mới, chạy thật (fail rỗng)
- [x] D4 cổng XONG (25/12): 10 cỡ x fs1/fs4 b03+b20 (chỉ còn hộp tên trang chạm hộp nút loa, chữ không bị che); tương phản điểm ảnh đạt; inclusive P1:0 P2:0; fs-squeeze đạt; sotay.js b03/b20/b05/b09 fail rỗng; walk b03, b20 3 cỡ fail rỗng; âm đo bằng số, CHƯA nghe tai
- [x] D5 ảnh anh/sotay-b03-du.jpg + báo cáo. CHƯA commit, chờ Opus duyệt.

| Ý SGK (b03/sotay.js) | Trang mới (b03/so) |
|---|---|
| Kiểu quyết định cách lưu và phép xử lí; 2+2=4, "22"; "12"+"3"="123", 12+3=15; số cộng chữ báo lỗi | type (hai máy) + Vì sao |
| Bốn nhóm số, văn bản, lôgic, đa phương tiện; điểm 8,5, tên bạn; ảnh/âm thanh cũng là dãy bit, đọc như chữ ra kí tự lạ | groups (bốn máy) + Vì sao |
| Số nguyên 36 bạn; số thực 1,52; lưu khác nhau; int(1.52)=1; dấu chấm | num (bạn thợ) + Vì sao |
| Văn bản là dãy kí tự; chữ, số, dấu câu, dấu cách; "Chào 10A!" 9 kí tự; "10" là hai kí tự | chars (chém khối) + Vì sao |
| ASCII; A 65, a 97, 0 48, cách 32; hoa/thường lệch 32; C 67, G 71, K 75; hoa trước thường | ascii (máy dập, cần gạt) + Vì sao |
| 7 bit 128, 8 bit 256; A=1000001; thêm bit gấp đôi | bits (đèn) + Vì sao |
| ASCII thiếu chữ Việt; Unicode bảng chung; gửi tin vẫn đọc đúng | unicode (ống gửi tin) + Vì sao |
| UTF-8: A 1; đ ă ê 2; ở ế ệ 3; một số biểu tượng 4; ASCII giữ 1 | utf8 (cân byte) + Vì sao |
| Thẻ: ảnh, họ tên, tuổi, còn hạn; số hiệu giấy phép | card (chạm ô) + Vì sao |
| 3 câu gặp trong đề + lời giải | quiz1, quiz2, quiz3 |
| Bản in một trang | PRINT (xuất từ sotay.js) |


## b20, b09 (đợt áp mẫu cho hai bài)
### LÀM TIẾP TỪ ĐÂY
- [x] C1 core/so thêm tham số (kinds, ambient, toc.words, audio.fx, kind-code.js + code.css) — b05 chạy lại ở C5
- [x] C2 b20/so/ 13 trang + mục lục vườn, main.js đã chuyển (đã chụp 390x844, 375x553 fs1/fs4, 1024x768, 844x390: không tràn/đè)
- [x] C3 cổng b20 XONG: tương phản đạt (đã sửa trang cuối 375x553), inclusive P1:0 P2:0 (trang 1,2,7,10), fs-squeeze, sotay.js, walk 3 cỡ, 60 fps,
  ảnh anh/sotay-b20-du.jpg. Âm thanh đo bằng số, CHƯA nghe bằng tai. 
  Quét thêm b20 đủ 10 cỡ x fs1/fs4: không tràn/đè (đã sửa trang mã ở 844x390 fs4, core/so/code.css).
- [x] C4 b09/so/ 14 trang + mục lục màn hình điện thoại, main.js đã chuyển (bản ?flat=1 giữ sổ cũ)
- [x] C5 cổng b09 XONG (24/12 23h): 10 cỡ x fs1/fs4 không tràn/đè; tương phản điểm ảnh đạt (5 cỡ); inclusive P1:0 P2:0 (trang 0,2,6,10,12);
  fs-squeeze đạt; sotay.js b09 + b05 (390x844, 1024x768) fail rỗng; walk-b09 3 cỡ fail rỗng; 60 fps (CPU chậm 4x); PDF 1 trang; ?flat=1 giữ sổ cũ.
  Ảnh anh/sotay-b09-du.jpg. Âm đo bằng số, CHƯA nghe bằng tai. CHƯA commit, chờ duyệt.
- PHIÊN SAU: C1-C5 đã xong, KHÔNG chạy lại cổng; chỉ còn chờ Opus duyệt 2 ảnh rồi commit.
- Công cụ: th-kiem/so-du/shot2.js <bài> WxH [fs]; kiem5.js <bài> [tp|snd|kb]
- Luật: không commit/push/deploy/bump sw.js/git stash; không sửa b03/, core/sotay.*, core/sound.js, core/py*, b05/, docs/STATE-TINHOC-V3.md.

| Ý SGK (b20/sotay.js) | Trang mới (b20/so) |
|---|---|
| for: lặp khối lệnh với số lần biết trước; 2 dòng thay 12; sửa một chỗ, 1000 cây đổi một số | for (mã sống) + Vì sao |
| range(n) = 0..n-1, n số, từ 0; n không có mặt; n <= 0 rỗng | range (mã sống, đá bước) |
| Biến đếm i nhận giá trị kế tiếp rồi chạy thân; i khác i+1; sau vòng giữ giá trị cuối; gán lại i không đổi dãy | ivar (so sánh, ống nước) |
| range(a,b) dừng trước b; a >= b rỗng; số lần b-a; thêm: range(a,b,c) | range2 (mã sống, thang số) |
| Thụt lề sau dấu : mới thuộc thân; 4 dấu cách | indent (mã sống, dời dòng) |
| Cộng dồn S=0 trước vòng, S=S+i, in sau vòng; S=0 đặt trong vòng | sum (từng bước, bình quả) |
| Tích bắt đầu 1; tổng nghịch đảo S=S+1/k | prod (so sánh, tháp khối) |
| for + if, dem += 1, i % k == 0 là chia hết | ifs (mã sống, vườn) |
| Liệt kê ước một dòng end=" " | divs (mã sống, chậu xếp hàng) |
| Lưu đồ: hình thoi hỏi, chữ nhật thân, mũi tên quay lại, hết thì ra | flow (từng bước, lưu đồ 3D) |
| 3 câu gặp trong đề + lời giải | quiz1, quiz2, quiz3 |

| Ý SGK (b09/sotay.js) | Trang mới (b09/so) |
|---|---|
| Mã độc: phá hoại, ăn cắp thông tin, chiếm quyền; máy chậm, quảng cáo lạ, mất tệp; 3 loại | mal (từng bước, điện thoại lớn) |
| Virus / worm / trojan khác nhau cách lây, tự đứng được không | kinds (so sánh) |
| Virus là đoạn mã, phải gắn phần mềm khác; ổ rời mang theo | virus |
| Worm hoàn chỉnh, tự lây qua mạng, lỗ hổng, lan nhanh | worm |
| Trojan giả dạng; keylogger, spyware; ngựa thành Troy | trojan |
| Lừa đảo: thư lạ, link quà, tài khoản mới; kiểm người gửi, hỏi lại cách khác; không cho số, không gõ mật khẩu | phish (so sánh) |
| Bắt nạt: không đáp trả, lưu bằng chứng, chặn, kể người lớn, báo công an | bully (so sánh) |
| Wi-Fi công cộng không mã hoá, tránh nhập mật khẩu; mã hoá là gì | wifi (so sánh) |
| Phòng chống: bẻ khoá, link lạ, quét ổ rời, mật khẩu, phần mềm diệt | shield (từng bước) |
| Quick / Full (hơn 1 giờ) / Custom scan | scan (so sánh, ba vùng sáng) |
| Melissa 1999, Code Red 2001, WannaCry 2017 | famous (từng bước) |
| 3 câu gặp trong đề + lời giải | quiz1, quiz2, quiz3 |

## ĐỢT "ĐỦ BÀI" (mẫu đã duyệt hướng; Opus chê 8 điểm) — đang làm
Thiết kế đã chốt trong đợt này: mọi cảnh dựng "cao" (khung ~4 x 5) + phòng tràn ngang (tường 48 rộng) nên một bố cục dùng cho mọi cỡ;
nút "Vì sao?" nằm trong thanh đáy; >8 trang thì đếm "3/12" thay chấm; OR nhìn từ trên xuống hai làn đua; XOR chạm công tắc = tiến bước.
- [x] B1 core/so/ (so.js, so.css, kinds.js, scene.js, toc.js, audio.js)
- [x] B2 b05/so/ 12 trang + mục lục (bảng đối chiếu SGK ở dưới)
- [x] B3 flat/openText, main.js PAGE, scripts sotay.js/walk.js, docs/TINHOC-SO-TAY-MOI.md
- [x] B4 chụp 9 cỡ x fs1/fs4, tương phản, inclusive, fs-squeeze, walk, fps, âm thanh, PDF
- [x] B5 ảnh /Users/lap60775/a4b/luu-phien-24-12/anh/sotay-b05-du.jpg, báo cáo (ĐANG CHỜ Opus duyệt)
Chụp: th-kiem/so-du/shot.js (`node shot.js WxH[,..] [fs]`), ghép xem nhanh: sheet.js (cả hai trong /Users/lap60775/a4b/luu-phien-24-12/).

| Ý SGK (b05/sotay.js) | Trang mới (b05/so/pages.js) |
|---|---|
| Chỉ 2 giá trị True/False, ghi 1/0; cầu dao đóng 1 mở 0; vì sao 2 trạng thái | tf (line, sub, chạm, why) |
| p AND q, cả hai; nối tiếp, hở là tắt; phần chung | and (line, sub, why) |
| p OR q, ít nhất một, sai khi cả hai sai; song song; hai vùng gộp | or (line, sub, why) |
| NOT đảo; đèn hiên nắng 1 đèn 0; ngoài vùng p | not (line, sub, công thức, why) |
| XOR khác nhau; đèn cầu thang gạt đầu nào cũng đổi; giống/lệch | xor (bước, sub, why) |
| Bảng chân trị mọi trường hợp; 4 ô; 2x2=4, ba biến 8 | table (line, sub, 4 cổng, why) |
| Biểu thức, ngoặc trước, cổng, công tắc A B C; p AND NOT p luôn sai; chip | expr (line, sub, 3 công tắc, why) |
| Dãy bit từng cột; 1000 / 1110 / 0110; cột độc lập | bits (3 nút, đọc từng cột, why) |
| Vùng: AND chung, OR gộp, XOR bỏ chung, NOT ngoài; chạm điểm đọc p,q | region (4 nút, 4 chỗ chạm) |
| 3 câu gặp trong đề + lời giải | quiz1, quiz2, quiz3 |

## LÀM TIẾP TỪ ĐÂY
- b05 đã đủ 12 trang + mục lục, chờ duyệt. Chưa commit/deploy. Chạy thử: http://127.0.0.1:8124/tinhoc/luot/b05/ rồi bấm nút sổ.
- Bài khác dùng bộ này: xem docs/TINHOC-SO-TAY-MOI.md, mục cuối.
- Luật: không commit/push/deploy/bump sw.js/git stash; không sửa core/sotay.*, core/sound.js, b03/, b09/, b20/, core/py*, docs/STATE-TINHOC-V3.md.

## Thiết kế Opus chốt (11 điểm)
1. Bỏ tấm giấy: cảnh 3D tràn màn, chữ lớn đặt thẳng lên cảnh, nền chữ chỉ là chuyển sắc tối, không hộp/viền/thẻ.
2. Mỗi trang là một áp phích sống: tên khái niệm rất lớn, một câu chính lớn, một câu phụ nhỏ; không mảng trống vô nghĩa.
3. Bốn kiểu trang: a vật lớn; b công thức sống (chạm số để đổi); c so sánh 2–4 thứ; d từng bước.
4. Chỗ chạm nằm trên vật trong cảnh (nhịp sáng), không chip vàng giữa câu.
5. "Vì sao?" là lật cảnh: đổi góc máy/cắt lớp kèm một hai câu.
6. Lật trang vuốt DỌC, cùng nút + chấm như phần chơi; hết trang có điểm dừng.
7. Mục lục là hình của thế giới: b05 mặt cắt toà nhà đêm, ô cửa = ý, xem rồi sáng đèn; có tìm.
8. Gặp trong đề: tình huống trên cảnh, lựa chọn chữ lớn, chọn xong cảnh chạy. Không "Sai", đỏ, điểm, nút Kiểm tra.
9. Đủ kiến thức SGK, đúng thuật ngữ, bản in một trang; tối đa khoảng 30 từ một lúc.
10. Chuyển trang máy quay mượt; 60 fps; giảm chuyển động; bàn phím + trình đọc.
11. Điện thoại dọc/ngang, iPad dọc/ngang, máy tính; màn rộng chữ một bên cảnh một bên; fs1–fs4 không cắt, không đè vật chính.

## Âm thanh (người dùng yêu cầu)
Tiếng riêng khớp lúc hình chuyển (cạch, rì rì, tinh, tắt lịm, mèo, ô mục lục từng nốt); nền phố đêm rất nhỏ, tự hạ; lật trang lướt nhẹ;
0/1 khác cao độ, kết quả 1/0 khác nhau. Chỉ sau chạm đầu, theo nút loa #snd (nhớ), dừng khi ẩn trang/đóng sổ, không chồng, không đỉnh vọt,
không tiếng "sai", không giọng đọc. Tổng hợp WebAudio (core/so/audio.js). Kiểm bằng số; CHƯA nghe bằng tai.

## Tệp (đợt đủ bài: thêm b05/so/{pages,decor,scene-basic,scene-wire,scene-bits,scene-region,scene-exam}.js, scripts/ngoaingu/luot/sotay-so.js)
- core/so/: so.js (điều khiển), kinds.js (4 kiểu + đề), toc.js, scene.js (cảnh trên lớp vẽ 1), audio.js, so.css
- b05/so/: index.js (dữ liệu trang + ô mục lục), room.js, scene-gates.js (AND, OR), scene-xor.js (XOR, đề), scene-table.js, scene-toc.js
- b05/main.js (bỏ cơ chế mượn cảnh cũ, mở sổ theo id), b05/index.html (nạp so.css)

Kết quả cổng (24/12 20:30): 9 cỡ fs1+fs4 và fs2/fs3 (375x553, 1440x900) không tràn/đè; tương phản điểm ảnh đạt; check-inclusive P1:0 P2:0;
check-fs-squeeze đạt; walk b05 3 cỡ fail rỗng; sotay.js b05 (2 cỡ) + b20 đạt; 60 fps (CPU chậm 4x); PDF 1 trang; âm đo bằng số, CHƯA nghe tai.
