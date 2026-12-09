# KẾ HOẠCH: Trung tâm Ngoại Ngữ — lấp khoảng trống luyện thi & ôn tập (2026-12-09)
Nguồn: bản so sánh với đối thủ (xem PLAN-NGOAINGU-SO-SANH-FORUMFLASH.md). Cách làm: Claude chính = người chốt/duyệt; giao Agent theo làn, không trùng tệp. Không commit/push khi chưa được bảo. Mỗi agent giao diện phải chạy scripts/check-contrast.js ra "✓ tương phản đạt" + tự nhìn ảnh Chrome thật (390 & 1280, sáng/tối).

## Làn việc (thứ tự quan trọng)
- **A. Chấm bài viết IELTS bằng AI** (khoảng cách lớn nhất): tái dùng server/ng-exam-llm.js (gradeOpen) + callClaude. Task 2 (essay) + Task 1 (kèm ảnh biểu đồ/bảng/quy trình/bản đồ — sinh SVG từ dữ liệu bằng bộ sinh scripts/, đề Task 1 tự soạn). Chấm 4 tiêu chí IELTS (TA/CC/LR/GRA) ra band 0–9 + nhận xét từng câu + bản sửa mẫu; hạn mức theo tài khoản (dùng cơ chế phút/lượt AI sẵn có), chống prompt-injection, không cấp chứng chỉ.
- **B. Ôn tập (SRS) mở rộng**: kiểm trước cái gì đã có (sổ từ, vocab/srs.js, notebook.js); làm phần thiếu: tự tạo bộ thẻ, dán hàng loạt từ bảng tính (tab/CSV), nút "+ Ôn tập" ở mọi nơi có từ (tra từ, bài học, tình huống, kết quả AI), nhập/xuất CSV.
- **C. Lớp tra từ cho người thi**: lỗi hay gặp (Vietnamese learner errors), collocation, câu mẫu band cao — hiện trong thẻ tra từ. (đợt 2, cần nút "+ Ôn tập" của B)
- **D. Nội dung**: D1 EN C1 (10 chương + thi), D2 EN C2 (đợt 2), D3 từ vựng theo CEFR có cấu trúc (mốc 5.000 từ) + 25 chủ đề IELTS, D4 bộ tra ngữ pháp độc lập (đợt 2).
- **E. Nhỏ**: hiện hạn mức còn lại ở mọi công cụ AI; cây XP tuỳ chọn (đợt 2, sau A vì chạm cùng giao diện).

## Đợt
- Đợt 1 (song song, tệp rời nhau): A, B, D1, D3.
- Đợt 2 (sau khi duyệt đợt 1): C, D2, D4, E.
Theo dõi tại docs/CHECKLIST-NGOAINGU-LUYEN-THI-MO-RONG.md.
