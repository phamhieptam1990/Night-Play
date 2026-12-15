# Thống nhất thẻ từ + thanh chuyển slide (Ngoại Ngữ)

- [x] 0. Chụp TRƯỚC (scratchpad/card/b-*.png)
- [x] 1. Thanh chuyển dùng chung `js/ui/slide-pager.js` + `css/slide-pager.css` (‹ 1/7 › như ảnh mẫu)
- [x] 2. Thay: vocab-slider, deck-pager (Tra từ/Ngữ pháp), cefr-pager, flash (đếm)
- [x] 3. Nút ⋯ Thêm (`js/vocab/card-menu.js` + `css/vc-menu.css`): mobile gom Ví dụ / Cách viết / Luyện nói / Giọng thật
- [x] 4. Dock Tra từ có nút ⋯ Thêm; thẻ chủ đề/danh sách có ⋯ cạnh ♡ 🔊
- [x] 5. Chụp SAU: sáng/tối, fs 1 + 4, máy tính; bấm từng mục menu
- [x] 6. check-mobile-layout + check-contrast ✓
- [x] 7. Băng thẻ Tra từ vừa bề ngang (không lòi thẻ kế), cỡ chữ lớn cuộn trong thẻ (css/m-deck-fit.css)
- [x] 8. Popup Ví dụ 1 cột, đầu popup thống nhất (css/m-pop-ex.css)
- [x] (cũ) Còn: Giọng thật/Cách viết/Luyện nói chưa chụp ảnh popup từng mục ở fs4; chưa chụp đủ ma trận 125%/150% × 667 (chạy dở); sổ từ + IELTS chưa mở riêng
- [x] 9. Popup: focus vào khung (tabindex -1), không vào ✕; popup Ví dụ siết khoảng câu/nghĩa
- [x] 10. Ôn thẻ / Ôn nhanh 10 từ vào menu ⋯ thanh màn (mobile), bỏ hàng nút
- [x] 11. Slide: hàng thao tác cố định 🔊 ♡ ⋯ + ‹ n/N › giống Tra từ (js/vocab/slide-acts.js, css/m-act-row.css); thẻ chỉ còn nội dung, cuộn trong vùng giữa
- [x] 12. Ô JA/KO nằm trong thẻ; active khi đọc (js/vocab/say-active.js, css/vc-speaking.css)
- [x] 13. Khoảng trống đầu màn Danh sách (padding-top 44px cũ) bỏ; nút "Chưa nhớ" một dòng ở 130%+
- [ ] Bỏ: đổi tên .sp-* → .spg-* (chờ người dùng quyết); i18n chuỗi mới + tách dòng >200 ký tự đã làm một phần
- [ ] Chưa: màn Danh sách/CEFR/IELTS/level-pack ở 150% chưa rà ảnh; Tra từ chưa đo (thuộc agent khác)
