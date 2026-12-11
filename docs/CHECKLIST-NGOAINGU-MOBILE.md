# Checklist — Layout lại Ngoại Ngữ trên mobile (2026-12-10)

Đặc tả: [AUDIT-NGOAINGU-MOBILE.md](AUDIT-NGOAINGU-MOBILE.md). `[x]` xong + đã kiểm ảnh · `[~]` đang làm · `[?]` chờ duyệt.

- [x] Khảo sát 10 trang 390px sáng/tối + 3 bạn đồng hành, viết đặc tả
- [x] P1 Nền tảng & khung chung (token, nút feedback, header, chân trang, vùng chạm, persona)
- [x] P2 Trang chủ /ngoaingu/ (hero gọn, khung luyện, thẻ ngôn ngữ, giảm chiều cao, tối)
- [x] P3 Từ vựng + trang tĩnh (tu-vung, nguon-du-lieu, sap-ra-mat, chung-chi)
- [x] P4 Lộ trình, tình huống, trung tâm, học thử, gói AI
- [x] Duyệt tổng: build, tương phản 4 bạn × 2 theme × 10 trang, ảnh 390 + 1280
- [x] Siết khoảng trống mobile theo góp ý chủ site (mục 4 đặc tả): section 20px, thẻ 12–14px, bỏ min-height 100vh
- [x] Mở nội dung = toàn màn hình trên mobile (mục 5 đặc tả)
- [x] Hạn chế cuộn dọc (mục 6 đặc tả): vuốt ngang, tab, thu gọn, mục tiêu ≤ ~3 màn hình/trang
- [x] 1 màn hình kiểu app trên mobile (mục 7 đặc tả): panel/tab/vuốt ngang, chân trang vào menu
- [x] Nút nổi góp ý → nút Tra từ điển (mở toàn màn hình); góp ý thành icon 💬 trong màn tra từ (P1, mục 8 đặc tả)
- [x] THIẾT KẾ V2 (mục 10): tab bar dưới 5 tab, bỏ ☰ và tab panel trang chủ, sheet "Tôi", phong cách phẳng một màu nhấn

## Trạng thái (cập nhật 2026-12-10 khuya)
- XONG v2: 11 trang (VI + EN trang chủ) vừa 1 màn ở 390×844 và 375×667, không tràn ngang; tương phản ✓ 11 trang × sáng/tối × mặc định/cafe-order/rainy-day/shop-clothes; desktop 1280 không đổi.
- Ảnh duyệt: scratchpad final/S-*.png (tạm). Chưa commit/deploy.
- Còn nhỏ: nút VI ở goi-ai còn gradient; vài dòng CSS/JS > 200 ký tự trong tệp m-*; m-menu.js có thể thừa sau khi bỏ ☰ (dọn khi commit).
- [x] Bỏ tab bar dưới → menu xổ ra từ nút linh vật (mục 11 đặc tả, P1)
- [x] Header gọn → thanh trang 44px (mục 12); ẩn nút linh vật ở màn tập trung (js/m-focus.js); Học thử có ← về trang chủ; Gói AI bỏ tiêu đề lặp

## Thiết kế v3 (2026-12-11 đêm) — Claude TỰ thiết kế theo bản mẫu, KHÔNG giao Agent vá
Bản mẫu đã duyệt ("ổn hơn rồi đó"): /private/tmp/claude-501/s/508709064730/scratchpad/mock/ (mock.html + build.js). Cách làm: mỗi màn 1 tệp CSS nạp SAU CÙNG
bằng `<!--m-last:tệp.css-->` trong tpl (build.js), bộ chọn có #id để thắng lớp vá cũ. Kiểm: check-mobile-layout (--real) + check-contrast (3 persona) + TỰ NHÌN ảnh 375×553.
- [x] Lộ trình: css/m-plan-v3.css + keep.js (bấm việc → mở đúng bước). Đạt layout + contrast.
- [x] Thẻ từ: m-vocab-card.css (lưới 60 cột; đầu: từ + ♡ + 🔊; hàng cuối: Cách viết · Luyện nói · Ví dụ · Người thật/YouGlish), m-vocab-card-bar.css (thanh trên ← chủ đề · 8/20 · 🌐 · ⋯, ‹ › nổi mép). 20 từ × 3 cỡ không tràn.
- [x] Sửa theo góp ý: bài học trên trang chủ ẩn 🌐 trong thanh, nút "Cách đọc" thành viên thuốc có nhãn (m-lesson-v3.css); đổi bạn đồng hành ngay trong tấm "Tôi" (m-me.js + m-tabbar.css); "⋯ Ví dụ" trên mobile mở popup đáy (more-pop.js + m-pop.css) thay vì xổ trong thẻ, ở cả Tra từ điển và thẻ Từ vựng.
- [x] Tra từ điển: thẻ kết quả dùng bố cục thẻ Từ vựng (m-vocab-card.css mở rộng cho .m-dict-view), các kết quả là băng vuốt ngang + bộ đếm ‹ 1/5 › trên thanh trên (m-dict-v3.css, js/vocab/deck-pager.js); động từ bỏ "Nguyên thể", 3 dạng 1 hàng; vừa 1 màn 375×553 không cuộn. "Cách viết" / "Luyện nói" trên mobile mở popup (js/vocab/card-pop.js); Esc chỉ đóng popup. Lộ trình: nút nhắc học + hàng "Nghe tất cả · Đọc chậm · Hiện nghĩa" hết tràn chữ; đáp án ngữ pháp dài xuống dòng ở khoảng trắng.
- [x] Sheet "Tôi": Cài đặt đổi tại chỗ (Sáng|Tối, VI|EN, A− % A+, Trẻ em|Người lớn; js/m-me-set.js), đổi ngôn ngữ/độ tuổi tự mở lại sheet; Hỏi đáp mở toàn màn hình (trước dẫn tới khu bị ẩn). Gói AI: nút ‹ (js/pay/pay-back.js), sửa bước 2 không hiện (bước 1 [hidden] bị CSS ép flex), ẩn hàng "← Đổi gói". check-contrast bỏ qua nội dung <details> đóng.
- [x] Màn ngày của Lộ trình: css/m-plan-day-v3.css + js/plan/day-nav.js (thanh 5 bước dính, thẻ rõ, thẻ Tình huống giữ nền kính tối, chân chỉ nút Hoàn thành). check-mobile-layout: sticky = lớp che, chữ ellipsis cắt theo hộp.
- [x] Trung tâm học (màn chính sau chọn tuổi): css/m-hoc-v3.css. - [x] Tình huống mở: css/m-sit-v3.css (bối cảnh hiện lại, cụm thẻ cân giữa, rp-hear 40px).
- [x] Gọi AI: css/m-goiai-v3.css (nút Thanh toán cố định đáy). - [x] Học thử: css/m-try-v3.css (vòng nhỏ, 1 hàng bạn đồng hành có nhãn, nút Bắt đầu luôn thấy).
- [x] Từ vựng / Chứng chỉ / Sắp ra mắt / Nguồn dữ liệu: đã ổn sau đợt Agent B (tự xem ảnh 375×553).
- [ ] (cũ, đã xử lý phần lớn) Trung tâm học (chọn tuổi: 2 thẻ xếp dọc căn giữa, thẻ chọn bị cắt viền trái), Tình huống mở (khoảng trống giữa), Gọi AI (thẻ gói bị cắt 2 bên),
      Từ vựng (bỏ hàng lọc Tất cả/EN/日本語/한국어), Chứng chỉ + Sắp ra mắt (căn giữa dọc), Nguồn dữ liệu (danh sách ô icon màu thay tường chữ).
      Mỗi trang: vẽ mẫu trong scratchpad/mock trước → tự duyệt ảnh → code tệp m-*-v3.css.
- [x] Cuối (2026-12-11): check-mobile.js --all ✓ đạt 11 trang × 6 cỡ × sáng/tối. Còn: chủ site duyệt ảnh; chưa commit. Trước đây: chạy NODE_PATH=… node scripts/ngoaingu/check-mobile.js --all, ảnh tổng 375×553, báo chủ site. Không commit/push.

## Hàng đợi góp ý 2026-12-11 (làm lần lượt, xong tích)
- [x] Tờ đăng nhập theo theme (css/rp-login.css tự đủ kiểu, sheet đáy trên mobile)
- [x] Lộ trình 30 ngày (en): "0/30 days passed" bị 🌐 che, nút "Continue day 1 · 3/5 steps left" 2 dòng, chip mốc 4 ô rớt chữ, nhắc học bị linh vật đè
- [x] Tình huống (en): thẻ "Real situation" nhạt (chữ trắng trên nền sáng)
- [x] Màn đang tải: phủ giữa màn, linh vật theo bạn đồng hành trong vòng nhịp, ẩn nút nổi (css/m-loader.css, js/loader.js)
- [ ] Trang từ điển làm lại
- [x] Trang Ngữ pháp làm lại: mỗi thì một thẻ vuốt ngang, công thức 3 dòng ＋ − ？, bộ đếm trên thanh trên (css/m-grammar-v3.css, js/vocab/deck-pager.js)
- [x] Thẻ từ trong chủ đề kiểu thẻ học lấp đầy màn (css/m-word-card-v3.css); ‹ tiến độ › một hàng dưới thẻ
- [x] Thanh trên v3 cho mọi màn toàn màn hình (css/m-fs-bar-v3.css) + bộ đếm viên thuốc (css/m-deck-pager.css)
- [x] Tra ngữ pháp, Sổ từ, CEFR, IELTS làm lại (css/m-gfinder-v3.css, m-vocab-tabs-content-v3.css); Sổ từ/CEFR/IELTS/JLPT/TOPIK mở toàn màn có ‹ (fs-detail.js)
- [x] Hàng tab Từ vựng → nút mở danh sách popup (js/vocab/tab-pick.js); Tình huống cũng vậy (js/sit/sit-pick.js)
- [x] Tổng quan, Ôn thẻ, Ôn nhanh v3; thẻ cao theo nội dung, không giãn bên trong (m-vocab-home-v3.css, m-vocab-review-v3.css)
- [x] Màn tải: linh vật đúng bạn đồng hành, nhún, bỏ vòng tròn
- [ ] (Agent) Dò + sửa nút bấm hỏng mọi trang
- [ ] (Agent) Thống nhất menu ⋯
- [ ] (Agent) Tiến độ (cây, mục tiêu, biểu đồ) lên mobile
- [x] Nút Practice (Luyện nói): popup không tự nghe (mất cú chạm sau import → iOS chặn), chạm mic mới nghe; desktop mic bật lại sau mỗi lần
- [x] Menu ⋯ xổ xuống (màn chủ đề): danh sách ô icon màu + ↗ (fs-detail.js, m-vocab-card-bar.css); 2 nút đáy tiếng Anh hết tràn

