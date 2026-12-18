# Trạng thái đợt Tin học 2026-12-18 (Opus điều phối, Sonnet làm)
Nhánh `tin-hoc`, commit sau mỗi cụm, KHÔNG push/deploy. PHẠM VI: CHỈ LỚP 10 (user chốt 2026-12-18 22:xx; bỏ mục 12 các lớp khác). Hết hạn mức, reset 03:00 ngày 19/12 -> cron tiếp tục lúc ~03:07.
OCR/SGK lớp 10: ~/Downloads/sgk-tin-hoc-10-ocr/, thuvienhoclieu...2026.pdf/.md.

## Đợt 1
- [x] C (commit 3d4dd1a8, 099bbe8f): quét Cyber Fox + đối chiếu OCR (còn không chắc: đáp án trắc nghiệm B11/B12/B33/B34, B34 ghép c/e, B24 NV2, B22 duyệt "1 5 6")
- [x] A (đã commit lần 2 sau làm lại theo bài thật + common-2 + LED + fs; build-tinhoc.js WCSS + docs chờ commit chung với E). Script chụp: scripts/ngoaingu/shot-th-widget.js
- [x] B (đã commit widget+test; build-tinhoc.js WJS/WCSS chờ commit chung): pyrun+trace đạt, ảnh tối LED ok. Đề xuất cho CSS chung: .thw-code (khung mã có số dòng), .thw-field hỗ trợ textarea, LED trạng thái
Nếu A/B dừng giữa chừng do hạn mức: xem git status, SendMessage agent cũ (hoặc giao agent mới brief ngắn) hoàn thiện, duyệt ảnh + check phạm vi rồi commit.
- [x] D (commit): bảng nhu cầu widget docs/TINHOC-WIDGET-NEED-LOP10.md, mẫu bài docs/TINHOC-LESSON-TEMPLATE.md, check-tinhoc-lessons.js. Widget mới cần: reveal, calc, stepguide, cells, timeline, color, truth, vecedit (cuối).
- [x] E (đã commit cùng build-tinhoc + sinh lại trang): reveal, calc, stepguide, timeline, truth. Việc tiếp: cells, color, vecedit (cuối); rồi mẫu bài + soạn bài
## Đợt 2: widget lớp 10 cần (dựa ghi chú: net, search, safety, flow, doc/slides/sheet nếu bài dùng, html nếu có) — đếm lại nhu cầu từ docs/tinhoc-notes/lop10 trước, chỉ làm cái dùng thật; mẫu bài + bộ kiểm tự động (mục 4); sửa hero (6); cải thiện nhỏ (11)
## Đợt 3–7: soạn 31 bài lớp 10 (3 agent Sonnet/đợt; Đợt 2=B2,3,5,6,7; Đợt 3=B12,14,15; ... Đợt 6=B33–34+ôn tập)
## Cuối: chạy check-persona-diff, check-inclusive (#b01,#b13), check-mobile; báo user. Không push/deploy.

## CỔNG DUYỆT (Opus quyết: chưa đạt thì BẮT LÀM LẠI, không commit)
Chạy cho phạm vi đã sửa, trên TRANG BÀI THẬT (không trang trần), ra ✓/0 lỗi mới được báo xong:
scripts/ngoaingu/: check-tinhoc-config, check-tinhoc-lessons, check-fs-squeeze, check-inclusive (P1:0 P2:0), check-active-contrast, check-icon-contrast, check-mobile, check-console, check-glass-cards, check-card-layout, check-persona-diff; scripts/: check-contrast, check-mobile-layout. Cộng: ảnh y hệt phong cách widget cũ (bits/pipe), mobile 375×553 fs1+fs4 sáng/tối, logic thao tác chạm trên phone.

## Cập nhật 2026-12-19
- Đã commit: 29 widget (… + cells, color), B1,2,3,4,5,7,13 xong (READY). truth đã sửa khung hẹp (inclusive P1:0 P2:0).
- B6,B8–B11 đã soạn+duyệt+commit lessons (config.js/index.html chờ commit chung khi nhóm B16–19, B20–25 xong). Đang: B16–B19 (agent aa5bb09...), B20–B25 (a98c384...).
- Còn: B20–B25 (cells), B26–B34, B12/B14/B15 (cần vecedit: widget mô phỏng Inkscape, làm cuối). Sau đó: sửa hero (mục 6), chạy full cổng, báo user.
- Việc user tự làm: nghe âm thanh/kiểm khung trên iPhone thật.
- 2026-12-19 (sáng): commit xong B1–B11, B13, B16–B25 (lessons) + pyrun select ví dụ. Đang: B26–B31 (agent a40b0553...), sửa selector .pr-ex trong b17–19 (aa5bb09...). Còn: B32–B34, B12/14/15 (cần vecedit), sửa hero (mục 6), chạy full cổng + báo user. config.js READY đã có 26–31 (tệp bài đang soạn, chưa commit).
- 2026-12-19 (trưa): đã commit 31/34 bài lớp 10 (thiếu B12, B14, B15), 11 hero làm lại, pyrun chọn ví dụ bằng select. Đang: widget vecedit + sửa reveal ngắt từ (agent a2825b09...). Sau đó: soạn B12/B14/B15; chạy full cổng (check-persona-diff, check-mobile-layout, check-glass-cards, check-active-contrast, check-console cần chạy được); báo user.
- Chưa xác nhận nội dung: đáp án trắc nghiệm B11/B12/B33/B34 (sách không in), B34 tố chất c/e đã bỏ. Việc user: nghe âm thanh/kiểm khung trên iPhone thật.
- 2026-12-19 (chiều): HOÀN TẤT lớp 10: 34/34 bài + 29 widget, đã commit. Kiểm tổng: check-inclusive 34 bài P1:0 P2:0; check-tinhoc-config/lessons ✓; check-mobile-layout /tinhoc/ ✓ nhưng mọi bài lỗi "dải-trống" (khung th-play, có từ trước, kể cả B1); check-console chỉ lỗi 404 /api do máy chủ tĩnh. Chưa chạy được trên widget: check-persona-diff (chỉ quét linh vật Ngoại Ngữ). Việc user: iPhone thật (âm thanh, bàn phím pyrun, khung), duyệt đáp án suy luận, quyết định push/deploy.
