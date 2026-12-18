# Trạng thái đợt Tin học 2026-12-18 (Opus điều phối, Sonnet làm)
Nhánh `tin-hoc`, commit sau mỗi cụm, KHÔNG push/deploy. PHẠM VI: CHỈ LỚP 10 (user chốt 2026-12-18 22:xx; bỏ mục 12 các lớp khác). Hết hạn mức, reset 03:00 ngày 19/12 -> cron tiếp tục lúc ~03:07.
OCR/SGK lớp 10: ~/Downloads/sgk-tin-hoc-10-ocr/, thuvienhoclieu...2026.pdf/.md.

## Đợt 1
- [x] C (commit 3d4dd1a8, 099bbe8f): quét Cyber Fox + đối chiếu OCR (còn không chắc: đáp án trắc nghiệm B11/B12/B33/B34, B34 ghép c/e, B24 NV2, B22 duyệt "1 5 6")
- [ ] A: widget sortmatch, quiz-pick, keyboard, mouse, maze (tệp chưa commit: engine/css/th-w-input|maze|sort.css, widgets/*, _wtest/ là thư mục thử tạm -> xoá trước commit)
- [ ] B: pyrun + trace (tệp chưa commit: engine/js/th-py-*.js, widgets/pyrun|trace.js, test scripts/ngoaingu/test-th-py.js)
Nếu A/B dừng giữa chừng do hạn mức: xem git status, SendMessage agent cũ (hoặc giao agent mới brief ngắn) hoàn thiện, duyệt ảnh + check phạm vi rồi commit.
## Đợt 2: widget lớp 10 cần (dựa ghi chú: net, search, safety, flow, doc/slides/sheet nếu bài dùng, html nếu có) — đếm lại nhu cầu từ docs/tinhoc-notes/lop10 trước, chỉ làm cái dùng thật; mẫu bài + bộ kiểm tự động (mục 4); sửa hero (6); cải thiện nhỏ (11)
## Đợt 3–7: soạn 31 bài lớp 10 (3 agent Sonnet/đợt; Đợt 2=B2,3,5,6,7; Đợt 3=B12,14,15; ... Đợt 6=B33–34+ôn tập)
## Cuối: chạy check-persona-diff, check-inclusive (#b01,#b13), check-mobile; báo user. Không push/deploy.
