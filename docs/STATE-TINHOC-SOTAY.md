# Sổ tay mới (phần học) — trạng thái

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
