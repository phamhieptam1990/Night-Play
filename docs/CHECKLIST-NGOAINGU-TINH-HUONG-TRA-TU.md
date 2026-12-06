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

## D. Đổi ngôn ngữ luyện ngay trong phiên chat AI (trang Học thử)
- [x] Server: `lang` nhận en|ja|ko (roleplay-lang.js: khối prompt ghi đè, lọc đầu ra kiểu "vi" cho chữ không Latin); bối cảnh dựng từ kho ja/ko (roleplay-scenes.js); báo cáo biết tiếng đang luyện. test-roleplay.js thêm ca ja/ko.
- [x] Client: menu ⋯ → "Ngôn ngữ đang luyện" (rp-langrow.js); try-main.js chạy lại cùng tình huống bằng tiếng mới, nhớ lựa chọn (ng-rp-lang); STT/Whisper theo tiếng đích; đường nhanh/ý định chỉ bật cho tiếng Anh.
- [ ] Chưa thử với AI thật (chỉ thử chế độ cơ bản trên Chrome + bài thử có mock). Bộ lọc từ cấm cho đầu ra ja/ko còn yếu (chỉ có từ Anh/Việt) — cần danh sách từ cấm Nhật/Hàn trước khi mở cho trẻ <13.
- [ ] Bộ nhớ người học + giọng Kokoro chỉ có cho tiếng Anh; ja/ko dùng giọng trình duyệt.

## E. Whisper nặng / máy hết bộ nhớ (stt/models.js, stt/engine.js)
- [x] Thêm bộ nghe "Tai Nhẹ" (Whisper base, ~77 MB WASM / ~110 MB WebGPU ước tính); điện thoại, iPad, ≤4 GB RAM, ≤4 nhân mặc định dùng bản này.
- [x] Tự hạ: cờ ng-stt-boot đặt lúc bắt đầu tải mô hình, xoá khi sẵn sàng; còn cờ ở lần vào sau (tab bị tắt giữa chừng) → tự chuyển Tai Nhẹ.
- [x] Nhả bộ nhớ: 4 phút không chép chữ thì tắt worker; lần nói kế tự tải lại từ bộ nhớ đệm.
- [ ] Chưa đo trên iPhone/Android thật; cân nhắc thêm Web Speech làm mặc định trên máy rất yếu.

## F. Bớt gọi AI (rp-kb.js, giữa ý định quen thuộc và AI)
- [x] Dạy từ lấy từ bộ từ vựng/từ điển (dict.lookup); 3 từ theo chủ đề từ topics.json; "luyện X" chuyển tình huống trong Kho (r.switch); liệt kê tình huống.
- [x] Câu hỏi hay gặp: AI trả lời lần đầu thì lưu (localStorage ng-rp-faq, 200 câu × 3 biến thể), lần sau lấy lên. Chỉ câu hỏi độc lập, không thông tin riêng, không có tên linh vật.
- [x] test-rp-kb.js (18 kiểm). Chỉ chạy được khi AI bật (chế độ cơ bản đã dùng kịch bản).
- [x] Kho FAQ DÙNG CHUNG trên server (server/rp-faq.js, migration 015_rp_faq.sql): trả lời đã qua bộ lọc đầu ra mới được lưu; tách khoá 13+ / dưới 13; TTL 30 ngày; thiếu bảng thì tự bỏ qua. Cần CHẠY MIGRATION 015 khi deploy.
- [x] Ngữ pháp ("difference between much and many", 20 mục tay soạn ở data/roleplay/grammar.json) và cụm hữu ích của tình huống ("what can I say?") trả ngay.
- [ ] Chưa thử với AI thật + DB thật (bài thử dùng kho giả).
