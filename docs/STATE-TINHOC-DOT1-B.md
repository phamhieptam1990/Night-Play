# Đợt 1-B: bản lướt Tin học 10. TẠM GÁC b11/b08/b10 (người dùng muốn làm từ bài 20 tới cuối trước). Chưa commit/push/deploy.

## b01 làm sáng (xong phần sửa)
- luot/b01/{world.js,b01.css,index.html}: tường cam ấm, dây bóng đèn vàng, cửa sổ nắng; thanh chuyển cảnh và nút loa nền nâu.
- Ảnh chụp lại: /Users/lap60775/a4b/luu-phien-24-12/anh/b01-du.jpg. Kết quả kiểm: xem mục "Kiểm b01" cuối tệp.

## b11 XONG (26/12), chưa commit
- Đã chạy: walk-phone 375/390/414/768/844/1440, sotay 6 cỡ, extra-b11, inclusive P1:0 P2:0, gate 10 cỡ x fs1/fs4 sáng + tối: đạt
  (768..1440 chạy trước lần sửa cuối chỉ chạm máy <= 480px và chữ trong cảnh 3D của sổ). Ảnh: luu-phien-24-12/anh/b11-du.jpg.
- Sửa gốc: core/sheet.css `.end` -> `.sheet .end` (nút ✓ cuối bài lệch 12 / 14.4px -> 0).
- Core mới cho b08/b10/b02/b07: core/phone-cast.js (nhân vật, bảng tên, bong bóng ♥ ✕ ! ?, dùng person() của career-people.js);
  core/phone-kit.js base(ctx, { cast }) ba bố cục tall/mid/wide, board(); trạm phải trả `tick: s.tick`, đạo cụ đặt bằng b11/prop.js (putProp).
- Chưa: thử máy thật (iPhone 11); b08, b10 chưa làm.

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
