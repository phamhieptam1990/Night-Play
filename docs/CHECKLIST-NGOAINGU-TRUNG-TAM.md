# CHECKLIST: Trung tâm Học Vui Ngoại Ngữ — xem docs/PLAN-NGOAINGU-TRUNG-TAM.md
Xong mục nào tích mục đó. Bắt đầu: 2026-12-08 (chờ chủ site duyệt kế hoạch).

## GĐ0 Khung + trang Trung tâm
- [ ] Schema khoá `data/course/<lang>/<level>.json` + bộ sinh `scripts/ngoaingu/course/`
- [ ] Trang `/ngoaingu/hoc/` + `/en/ngoaingu/learn/` (tpl + build.js): chọn tiếng, bản đồ A1–B2, chương, tiến độ, "Học tiếp"
- [ ] Giao diện trẻ em / người lớn (chọn tuổi như Học thử)
- [ ] Tiến độ localStorage + đồng bộ ng-sync khi đăng nhập
- [ ] Lối vào: trang Ngoại Ngữ, menu chính, trang chủ
- [ ] Ảnh thật VI/EN × sáng/tối × 390/1280 + trẻ em

## GĐ1 Tiếng Anh A1
- [ ] Khung 10 chương A1 (can-do, từ, mẫu câu, ngữ pháp, tình huống)
- [ ] Trình phát bài: từ vựng · ngữ pháp · nghe-đọc · nhiệm vụ nói/viết
- [ ] Kiểm tra chương (≥70% mở chương sau, có bài ôn)
- [ ] Chương 1–2 đủ → chủ site duyệt → chương 3–10

## GĐ2 Giáo viên AI
- [ ] Chế độ "bài học" cho màn gọi (mục tiêu chương, từ/mẫu câu bắt buộc)
- [ ] Chấm rubric cuối buổi + lưu tiến độ
- [ ] Trừ phút gói AI; A1 có trần miễn phí

## GĐ3 Kiểm tra cuối cấp + chứng chỉ
- [ ] Bảng Postgres ng_course_progress / ng_exam_attempt / ng_cert
- [ ] API exam start/submit (đề + đáp án chỉ ở máy chủ), chấm nói/viết bằng LLM
- [ ] Chứng chỉ: mã, trang xác minh công khai, PDF/ảnh, chia sẻ; chữ pháp lý
- [ ] Đồng ý công khai tên; trẻ em không công khai

## GĐ4–7
- [ ] EN A2 → B2 + gói AI cho A2+
- [ ] JA, KO A1 → B2 (người bản ngữ duyệt)
- [ ] Luyện thi IELTS/TOEIC, JLPT N5→N3, TOPIK I→II (đề tự soạn)
- [ ] Trang Mới, sitemap, Lighthouse, kiểm chữ pháp lý
