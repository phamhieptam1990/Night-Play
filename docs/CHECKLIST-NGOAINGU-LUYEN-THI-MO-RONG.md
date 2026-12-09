# CHECKLIST: Trung tâm — luyện thi & ôn tập mở rộng (kế hoạch: PLAN-NGOAINGU-TRUNG-TAM-LUYEN-THI-MO-RONG.md)
## Đợt 1
- [x] A. Chấm IELTS Writing (Task 2 + Task 1 có ảnh biểu đồ) — xong 2026-12-09, chưa commit/deploy. Server `server/ng-ielts-writing.js` (POST /api/ng/ielts/writing; 1 dòng đăng ký ở app.js; roleplay-llm.js thêm tham số maxTokens). Đề: `landing/ngoaingu/data/prep/ielts-writing/task{1,2}.json` (12 Task 2, 8 Task 1) + SVG do `node scripts/ngoaingu/gen-ielts-charts.js` sinh ra `assets/ielts/`. UI: `js/course/ielts-writing*.js` + `css/ielts-writing.css` (tự nạp CSS, chữ tự chứa), nối ở prep.js (chỉ khoá IELTS, ẩn với trẻ em). Test: `node scripts/ngoaingu/test-ielts-writing.js`. Còn: bump sw.js khi deploy; chạy thật với ANTHROPIC_API_KEY để xem chất lượng chấm.
- [x] B. Ôn tập: bộ thẻ tự tạo, dán hàng loạt, "+ Ôn tập" mọi nơi, CSV nhập/xuất (xong 2026-12-09, xem docs/AUDIT-NGOAINGU-ON-TAP.md; còn: chọn bộ ở thẻ tra từ, "+ Ôn tập" ở kết quả AI)
- [x] D1. EN C1 10 chương + thi (xong 2026-12-09: src/en/c1, server/ng-exam/en-c1.js; hub chưa hiện thẻ C1 vì data.js LEVELS còn A1–B2)
- [x] D3. Từ vựng CEFR có cấu trúc (→5.000 từ) + 25 chủ đề IELTS (2026-12-09: 5.000 từ + 25 chủ đề/1.154 mục, bản nháp chờ rà; xem docs/AUDIT-NGOAINGU-TU-VUNG-CEFR.md)
## Đợt 2
- [ ] C. Tra từ cho người thi (lỗi hay gặp, collocation, câu mẫu band cao)
- [ ] D2. EN C2 + thi
- [ ] D4. Bộ tra ngữ pháp độc lập
- [ ] E. Hạn mức còn lại ở mọi công cụ AI; cây XP (tuỳ chọn)
