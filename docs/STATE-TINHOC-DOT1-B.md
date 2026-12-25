# Đợt 1-B: bản lướt Tin học 10. TẠM GÁC b11/b08/b10 (người dùng muốn làm từ bài 20 tới cuối trước). Chưa commit/push/deploy.

## b01 làm sáng (xong phần sửa)
- luot/b01/{world.js,b01.css,index.html}: tường cam ấm, dây bóng đèn vàng, cửa sổ nắng; thanh chuyển cảnh và nút loa nền nâu.
- Ảnh chụp lại: /Users/lap60775/a4b/luu-phien-24-12/anh/b01-du.jpg. Kết quả kiểm: xem mục "Kiểm b01" cuối tệp.

## b11 DỞ: đã viết mã, CHƯA CHẠY TRÌNH DUYỆT LẦN NÀO (mới qua node --check)
- Cảnh đã viết đủ mã nhưng chưa cảnh nào được xác nhận chạy/nhìn: 1 tin giật gân, 2 luật/đạo đức (ảnh ngủ gật + khoe điểm), 3 con dấu tên,
  4 bản sao đi đâu, 5 một mã hai máy, 6 xin phép Vy + giấy phép bài của em (ảnh 9:16, link đố #t=l-110). Sổ: 5 trang + 3 đề + mục lục.
- Tệp: luot/b11/{index.html,b11.css,world.js,draw.js,st1.js,st2.js,share.js,main.js,sotay.js,so/{index.js,pages.js,so.css}}.
- Dùng khung core/factory.js + sổ core/so (như b01), KHÔNG dùng core/story.js của b09; "máy giả" là tấm điện thoại vẽ canvas trong cảnh 3D.
- Core mới (chỉ b11 dùng, không sửa core cũ):
  - phone-kit.js: máy giả 3D, chữ xuống dòng, bong bóng chat, khuôn mặt, base() bố cục trạm (máy + tấm báo).
  - phone-room.js: phòng sáng (tường, sàn, dây đèn), mỗi bài thêm decor riêng.
  - phone-book.js: trang sổ/đề/mục lục vẽ bằng máy giả, gọi createSo (mục lục đúng 8 ô).
  - phone-share.js: ảnh 9:16 + link đố bạn. phone-audio.js: tiếng (WebAudio). phone.css: chữ dẫn, thanh chuyển cảnh trên nền sáng.
- Robot: scripts/ngoaingu/luot/walk-phone.js + walk-steps-b11.js (chưa chạy). Chưa có extra-b11.

## Bước kế khi làm lại b11
1. Server 8124; NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules; trong scripts/ngoaingu/luot: node walk-phone.js b11 390 844 1 tall
2. Nhìn ảnh, sửa; sotay.js b11 đủ 6 cỡ; viết extra-b11; gate.js b11 (chia theo cỡ); inclusive; fs-squeeze; ảnh anh/b11-du.jpg; bảng đối chiếu ý gốc.
3. b08, b10: chưa làm gì (kịch bản tinhoc-v3/b-dien-thoai.md).

## Hỏi người dùng (b11)
- Kịch bản ghi ảnh bạn ngủ gật là "hợp luật vẫn có thể sai", nhưng dùng hình ảnh người khác thường phải được đồng ý (Bộ luật Dân sự điều 32).
  Mã đang cho chuyện này sai cả luật lẫn đạo đức, và thêm chuyện "khoe điểm lúc bạn buồn" làm ví dụ hợp luật vẫn sai. Đối chiếu SGK.
- Quyền nhân thân trong luật còn có quyền công bố tác phẩm; bài gốc chỉ nêu đặt tên, đứng tên, toàn vẹn (mã theo bài gốc).

## Kiểm b01 (25/12 đêm, sau khi làm sáng)
- walk-b01: 390x844, 375x553, 844x390, 768x1024, 1024x768, 1440x900: fail [], errs [].
- sotay.js b01: cùng 6 cỡ: fail [], errs [].
- gate.js b01: 10 cỡ (320x568 .. 1440x900) x fs1/fs4: 0 lỗi, errs [].
- Chưa chạy lại extra-b01, inclusive, fs-squeeze (chỉ đổi màu, đèn, nền nút). Chưa thử máy thật.

## Đã chốt nội dung (25/12, user: "bạn cứ sửa nếu thấy hợp lý")
- b11: đăng ảnh bạn ngủ gật khi chưa được đồng ý = sai cả luật lẫn cách cư xử. Ví dụ "đúng luật mà vẫn không nên" = khoe điểm lúc bạn đang buồn.
- b11: cảnh chơi giữ ba quyền nhân thân theo bài gốc; sổ tay thêm một dòng: luật còn có quyền công bố tác phẩm.
- b01: giữ mức ngủ 8-10 giờ (mức thường khuyên cho tuổi 13-18).
- b06: giữ "MP3 nhỏ hơn WAV khoảng 10 lần" (CD 1411 kbps so với MP3 128 kbps là khoảng 11 lần) và 44,1 kHz.
- b04: không thêm nhân nhị phân, số có dấu, vì bài gốc không có. Có SGK thì đối chiếu lại.
