# CHECKLIST: Trung tâm Học Vui Ngoại Ngữ — xem docs/PLAN-NGOAINGU-TRUNG-TAM.md
Xong mục nào tích mục đó. Bắt đầu: 2026-12-08 (chờ chủ site duyệt kế hoạch).

## GĐ0 Khung + trang Trung tâm
- [ ] Schema khoá `data/course/<lang>/<level>.json` + bộ sinh `scripts/ngoaingu/course/`
- [x] Trang `/ngoaingu/hoc/` + `/en/ngoaingu/learn/` (tpl + build.js): chọn tiếng, bản đồ A1–B2, chương, tiến độ, "Học tiếp"
- [x] Giao diện trẻ em / người lớn (chọn tuổi như Học thử)
- [ ] Tiến độ localStorage (xong, `ng-course-v1`) + đồng bộ ng-sync khi đăng nhập (CHƯA)
- [ ] Lối vào: trang Ngoại Ngữ + menu Ngoại Ngữ + sitemap (xong); trang chủ site/Học Vui (CHƯA)
- [x] Ảnh thật VI/EN × sáng/tối × 390/844x390/1280 + trẻ em (scratchpad/hub/shots2)

## GĐ1 Tiếng Anh A1
- [ ] Khung 10 chương A1 (can-do, từ, mẫu câu, ngữ pháp, tình huống)
- [x] Trình phát bài: từ vựng · ngữ pháp · nghe-đọc · AI · nhiệm vụ nói/viết
- [x] Kiểm tra chương (≥70% mở chương sau; bài ôn = làm lại bài)
- [ ] Chương 1–2 đủ → chủ site duyệt → chương 3–10

## GĐ2 Giáo viên AI
- [x] Chế độ "bài học" cho màn gọi (hoc-thu/?lesson=<id>: mở thẳng đúng ngôn ngữ/nhân vật/tình huống, linh vật nói opener, thanh mục tiêu + chip tích ✓; server nhận lesson:{goal,mustUse}; test-rp-lesson.js) — 2026-12-08
- [x] Chấm rubric cuối buổi (phrases đo thật; sentences/fluency lấy từ báo cáo AI, không có thì ước lượng, có nhãn) + ghi ng-course-v1 (≥3 lượt) + nút Quay lại bài học — 2026-12-08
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
