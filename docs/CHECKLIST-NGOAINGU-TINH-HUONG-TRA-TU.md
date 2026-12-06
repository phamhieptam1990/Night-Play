# Checklist: nâng số câu, tra từ 3 ngôn ngữ, dạy cách viết (2026-12-06)
Chủ site đã chốt (hỏi 1 lần): luyện câu 3→6, kho tình huống 8→12 dòng, cả 3 tiếng; 1 ô tìm duy nhất hiện Anh+Nhật+Hàn+Việt, dịch chéo có nhãn, không dùng AI; cách viết pha 1 (xem hoạt hình nét Nhật KanjiVG + Hàn jamo; Anh đánh vần); thứ tự A→B→C.

## A. Số câu
- [x] Luyện câu: 10 tình huống × 6 câu (data/lessons.{en,ja,ko}.json); số sao/ngưỡng/chấm bước tính theo `items.length` (js/learn/ui.js, i18n doneText/doneStars).
- [x] Kho tình huống: 50 × 12 dòng (sit-src-{en,ja,ko}.txt → build-situations.js), test-roleplay-scenes/rp-fast/roleplay/rp-intents đạt.
- [ ] JA/KO chờ người bản ngữ duyệt (như cũ).
## B. Tra chéo 3 tiếng
- [x] scripts/ngoaingu/build-pivot.js → data/dict/pv-*.json (chạy SAU build-dict.js); js/vocab/pivot.js gắn `tr` cho kết quả từ điển; nhãn "v.pivot".
- [ ] Chất lượng ghép chưa đều (ví dụ "water"→水分): cân nhắc lọc theo tần suất hoặc người duyệt.
## C. Cách viết
- [x] scripts/ngoaingu/build-strokes.js (KanjiVG r20260714 → data/strokes/, 2815 ký tự); js/vocab/write.js, strokes-ko.js; css/vocab-write.css; nút "Cách viết" trong thẻ; thẻ chuyển Anh/Nhật/Hàn.
- [x] Ghi nguồn KanjiVG (trang Nguồn dữ liệu VI/EN + LICENSES.txt).
- [ ] Pha 2: tập viết bằng tay (vẽ theo, kiểm thứ tự nét) — chưa làm.
- [ ] Thứ tự nét jamo tự soạn, cần người Hàn xem lại (ㅓ/ㅕ/ㄹ).
## Chưa làm / chờ chủ site
- [ ] Chưa commit/deploy (cần bump sw.js khi deploy).
