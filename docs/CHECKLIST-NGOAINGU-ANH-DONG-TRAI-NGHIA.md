# Ngoại Ngữ: ảnh minh hoạ từ + đồng nghĩa / trái nghĩa
Chủ site chốt (2026-12-16): ảnh thật miễn phí (Openverse/Wikimedia, CC0/CC-BY, ghi nguồn); đồng/trái nghĩa từ WordNet (offline). Phạm vi đầu: tiếng Anh.

- [x] A. (xong 2026-12-16: 20874 từ, 1.2MB, js/vocab/synant.js; chưa kèm nghĩa Việt, UI lấy từ dict) Dữ liệu đồng/trái nghĩa: scripts/ngoaingu/build-synant.js (hoặc .py) → data/synant/*.json theo mảnh (shard-key), chỉ từ có trong topics/CEFR/IELTS/dict thông dụng; kèm nghĩa Việt nếu từ có trong dict
- [ ] B. Ảnh: scripts/ngoaingu/build-images.js tìm Openverse/Wikimedia cho danh từ cụ thể → assets/words/<slug>.webp (≤ 400px, ~25KB) + data/images.json (từ → tệp, tác giả, giấy phép, link); trang Nguồn dữ liệu ghi công
- [ ] C. UI thẻ từ: ảnh trong thẻ (bấm phóng to), hàng Đồng nghĩa / Trái nghĩa dạng chip bấm tra từ đó; mobile tuân MOBILE-STYLE-V3, 1 màn; dùng ⋯ Thêm nếu chật
- [ ] D. SW/shell.json (gen-shell), i18n 3 ngôn ngữ UI, check-mobile-layout + check-card-layout + check-contrast ✓, ảnh chụp tự xem
