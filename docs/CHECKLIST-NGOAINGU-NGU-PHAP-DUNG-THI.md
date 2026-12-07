# Việc làm tiếp: Ngữ pháp "dùng thì" + từ vựng theo chủ đề (Học Vui Ngoại Ngữ)

Cập nhật: 2026-12-07 · Trạng thái: **ĐÃ LÀM XONG 8/8 mục (code); CHƯA xem trên trình duyệt thật; nội dung Nhật/Hàn là NHÁP chờ duyệt** · Chủ site: "ghi vào việc làm tiếp theo"

## Quyết định (2026-12-07)
- Làm "dùng thì" nhưng GỌN, gắn vào cái có sẵn (Từ vựng + bước Xây câu/Điền từ của Lộ trình); KHÔNG dựng khoá ngữ pháp riêng.
- Ba ngôn ngữ khác nhau, không dùng chung khung "12 thì": **Anh** = 6–7 thì hay dùng (hiện tại đơn/tiếp diễn, quá khứ đơn, hiện tại hoàn thành, will, be going to); **Nhật** = dạng ます/て/ない/た, quá khứ và không quá khứ; **Hàn** = đuôi 았/었, hiện tại, ㄹ 거예요, 해요 vs 합니다.
- Từ vựng hiện KHÔNG có các dạng chia của động từ (mục từ chỉ có chữ, IPA, loại từ, nghĩa; `normalize.js forms()` chỉ để tra ngược went→go).
- Từ vựng theo chủ đề: KHÔNG làm module mới, dùng lại 24 chủ đề có sẵn (`js/vocab/vocab-topics.js`, `topic-link.js`).
- Nội dung ngữ pháp Nhật/Hàn phải có người biết tiếng duyệt trước khi lên.

## Thứ tự làm
- [x] 1. (XONG 2026-12-07: `js/vocab/verb-forms.js`, `css/vocab-forms.css`, gắn vào `card.js`; bảng ~130 động từ bất quy tắc + quy tắc -ed/-ing/-s; chưa xem trên trình duyệt thật) **Anh trước**: hàng "Các dạng" (nguyên thể / quá khứ / phân từ II / V-ing) trên thẻ động từ; dùng bảng bất quy tắc `IRR` trong `js/vocab/normalize.js` + quy tắc -ed/-ing; thu gọn, không làm thẻ dài
- [x] 2. (XONG 2026-12-07: tab "Ngữ pháp" ở trang Từ vựng: `js/vocab/grammar-en.js` 7 thì + `grammar-view.js` + `css/vocab-grammar.css`; lọc Nhật/Hàn báo "sắp có"; nội dung nháp, chủ site duyệt) Thẻ "Ngữ pháp" tiếng Anh: quy tắc một dòng + khi nào dùng + 3–4 câu ví dụ có nghe
- [x] (XONG 2026-12-07: `js/plan/grammar-card.js` (thẻ tuỳ chọn mỗi ngày EN, xoay 7 thì) + `grammar-quiz*.js` 35 câu)  Đề "Xây câu / Điền từ" riêng về dạng động từ trong Lộ trình (đề kiểu "Hôm qua tôi đi chợ" → chọn đúng dạng)
- [x] (XONG 2026-12-07 NHÁP: `verb-forms-ja.js` (chỉ chia khi chắc nhóm; kana trùng bảng ngoại lệ thì bỏ) + `grammar-ja.js` 6 thẻ; CẦN người biết tiếng Nhật duyệt)  Nhật: dạng chia (ます/て/ない/た) dựa `jaForms`; **chủ site/người biết tiếng duyệt**
- [x] (XONG 2026-12-07 NHÁP: `verb-forms-ko.js` (chỉ chia khi chắc: bỏ ㅂ/ㄷ/ㅅ/ㅎ/르) + `grammar-ko.js` 7 thẻ; CẦN người biết tiếng Hàn duyệt)  Hàn: đuôi chia dựa `koForms`; **duyệt như trên**
- [x] (XONG 2026-12-07: `js/plan/topic-links.js` + nút trên mỗi ngày; `vocab-ui.js` nhận ?lang đặt cả slang)  Nối Lộ trình ↔ chủ đề từ vựng: nút "Học từ vựng chủ đề này" mở `tu-vung/?topic=...` (kiểm `topic-link.js` đã nối tới đâu)
- [x] (XONG 2026-12-07: nút "Ôn nhanh 10 từ" trong chủ đề (`topic-progress.js quickDeck`: từ đến hạn trước))  Flashcard ôn theo một chủ đề ("Ôn 10 từ chủ đề Ăn uống")
- [x] (XONG 2026-12-07: thanh tiến độ + "đã nhớ lâu" (ivl ≥ 7) trên thẻ chủ đề, `css/vocab-topicbar.css`)  Thanh tiến độ theo chủ đề trên thẻ chủ đề (đã lưu / đã thuộc N/tổng)

## Việc dở khác cần nhớ (cùng ngày)
- **Giọng Học Vui**: đang sinh lại 64 kbps cả Anh+Việt (script chạy nền, `/private/tmp/.../regen.sh`: cau→lang→speak→truyen→quankem→khucho→vuonthu→vuonthu-ghep→lop, rồi `voice-index.js`). Đã sửa `scripts/learn/voice-gen.py` (64 kbps, RMS, Anh đọc nguyên câu). Xong thì báo số clip/MB, KHÔNG commit khi chưa xong. Dung lượng dự kiến ~165 MB (cân nhắc trước khi commit).
- **Lộ trình giữ chân** (`js/plan/keep.js`, `css/plan-keep.css`, `sit-map.js`): đã làm đủ 9 mục nhưng CHƯA xem trên trình duyệt thật (Chrome headless treo); cần chủ site xem bố cục.
- Bảng 10 câu ví dụ trên thẻ từ (`css/vocab-more.css`) và nút sáng/tối trang Gói AI (`css/goi-ai-head.css`): đã sửa, chờ chủ site xem.
- Bài Lớp `lang=en` chưa có bản tiếng Anh (78 bài, ~648 câu giải thích chỉ tiếng Việt): chờ chủ site chọn hướng.
- Máy không có `puppeteer-core`; Chrome headless trực tiếp bị treo; cần chủ site cho phép / chỉ đường dẫn puppeteer.
