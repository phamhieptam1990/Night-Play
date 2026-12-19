# Checklist: bước "Học" (lý thuyết) + hình minh hoạ cho bài Tin học (làm thử b01 lớp 10)

Lý do (user 2026-12-19): bài chỉ có chữ/nút/widget, không hình minh hoạ, không có phần giảng lý thuyết.
Quyết định: thêm bước "Học" đầu mỗi bài + hình minh hoạ 3 lớp; làm thử b01 lớp 10, user duyệt ảnh rồi mới nhân ra các bài/lớp khác.

- [x] 1. Định dạng `learn: [...]` trong bài (TINHOC-FORMAT.md cập nhật) + module engine `th-learn.js`/`th-learn.css` (tệp riêng, ≤400 dòng)
- [x] 2. Nạp tệp mới qua bộ sinh `scripts/ngoaingu/build-tinhoc.js` + sinh lại các trang
- [x] 3. Bước "Học": 3–5 thẻ vuốt ngang, hình lớn + ý chính + ví dụ đời thường, nút đọc to, "Thử ngay", "Bỏ qua", mở lại được từ thanh đầu bài
- [x] 4. Nội dung + 4 hình SVG tự vẽ cho b01 (lop-10/img/learn/)
- [x] 5. Icon trên nút chọn ví dụ (Điểm thi/Thời tiết/Bệnh án/Gõ phím) + hình vật thật trong widget ống xử lí
- [x] 6. Ảnh chụp mobile 375×553, iPad 820×1180, web 1280×800; sáng/tối; fs1/fs4
- [x] 7. Cổng kiểm (MOBILE-AGENT-GATE mục D, check-tinhoc-config/lessons, check-inclusive, contrast) đạt
- [ ] 8. User duyệt ảnh → nhân ra bài/lớp khác

## Giai đoạn 2 (user chọn 2026-12-19: "làm thêm widget mới thật sự khác")
Vấn đề: lớp 10 có 22/34 bài dùng sortmatch, 19 pyrun, 14 trace, 12 quiz-pick → cùng một kiểu "chữ + nút". Chờ agent giai đoạn 1 xong (đang sửa chung engine) rồi mới giao để khỏi ghi đè nhau.
- [ ] 9. Đọc lại 34 bài lớp 10, lập bảng bài → kiểu tương tác đề xuất (mỗi bài một kiểu hợp nội dung, không mặc định sortmatch)
- [ ] 10. Widget mới mỗi cái 1 tệp trong engine/widgets/ + css/th-w-*.css, có hình/cảnh riêng, chơi được bằng chạm trên phone: nối dây (cặp khái niệm), bắt thả/lọc vật rơi, lắp ghép mô hình (kéo linh kiện vào máy), mô phỏng thiết bị/màn hình, kéo thanh trượt xem hiệu ứng, kể chuyện từng bước có cảnh
- [ ] 11. Làm lại sortmatch/quiz-pick có thẻ icon + nhóm thành cảnh theo chủ đề (vd Virus/Worm/Trojan là 3 nhân vật khác nhau)
- [ ] 12. Chuyển các bài lớp 10 sang kiểu mới đã chọn; chụp ảnh duyệt; luật TINHOC-WIDGETS.md đầy đủ

## Quyết định của user (2026-12-19)
- Opus/Claude tự duyệt, làm liên tục tới khi xong, không hỏi lại.
- Phạm vi: CẢ LỚP 10 (34 bài) — bước Học + hình + widget mới; xong lớp 10 thì dừng báo.
- Kết thúc: commit + push + deploy (bump sw.js), kiểm cổng trước khi deploy.

## Luật nhấn (user 2026-12-19): "đừng để chữ 1 màu, mình cần focus"
Mọi nội dung bài/thẻ/Học/widget mới: thứ bậc chữ rõ (tiêu đề đậm to; 1–2 từ khoá/thẻ tô màu nhấn hoặc nền highlight mềm; chữ phụ màu muted; ví dụ trong chip/khung riêng). Chỉ dùng token theme, sáng+tối đạt tương phản.
