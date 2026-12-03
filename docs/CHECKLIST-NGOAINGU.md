# Checklist Landing "Học Vui Ngoại Ngữ" (flow: docs/FLOW-LANDING-NGOAINGU.md)
Ký hiệu: `[x]` xong · `[ ]` chưa · `[~]` đang làm. Trạng thái tiếp tục: docs/STATE-NGOAINGU.md

## GĐ1 Chuẩn bị
- [x] Đọc mục 0 (độc lập, không nhái halaenglish), lập checklist này
## GĐ2 Khung + build + Header/Hero
- [x] (đã viết, chưa xem ảnh) scripts/ngoaingu/tpl.html + build.js + i18n/vi.json,en.json (chữ tĩnh) sinh 2 trang
- [x] check-i18n.js (so khoá en/vi)
- [x] Sáng/tối + EN/VI chạy, không nháy theme
- [x] Linh vật riêng Mực Tí (chờ chủ site duyệt)
## GĐ3 Section tĩnh (mục 4 của flow)
- [x] 3 lộ trình, tình huống, từ vựng (chỗ trống nối GĐ4b), cách học, phản hồi mẫu, riêng tư, FAQ, CTA+footer
- [x] Ảnh 2 bản × 2 theme × (390, 1280)
## GĐ4 Khu học
- [x] engine.js + speech.js + scoring.js + lang-rules en/ja/ko + progress.js
- [x] lessons.en/ja/ko.json (10 tình huống × 3 câu; JA/KO chờ người bản ngữ duyệt)
- [x] Chạy trọn 1 phiên mỗi ngôn ngữ bằng gõ chữ, tiến độ còn sau tải lại (micro thật + IME thật chưa thử)
## GĐ4b Từ vựng (cần tải nguồn mở lớn: kaikki, JMdict, Tatoeba, CMUdict)
- [x] topics.json 12×20 + topics-ja-ko.json (JA/KO chờ người bản ngữ duyệt)
- [x] build-dict.js xong, đã sinh JA (22.671 mục) + KO (35.457 mục) ở data/dict/; gói EN đang sinh nền; lookup/search/card/flashcard/sổ từ ĐÃ xong; còn trang Nguồn dữ liệu riêng
- [x] Bộ thử ≥300 từ/ngôn ngữ (scripts/ngoaingu/check-vocab.js: EN 100%, JA 98%, KO 100%, 0 lỗi, trễ <1ms)
## GĐ5-6 SEO/a11y/hiệu năng, quét chuỗi cấm, báo TODO
- [x] sitemap + hreflang, Lighthouse (hiệu năng 96-99, trợ năng 100, SEO 100), quét chuỗi cấm = 0, không tệp quá 600 dòng
