# Plan: làm lại trang Mới (/moi/, /en/moi/, trang riêng từng mục)
User 2026-12-24: chỉnh layout cùng phong cách trang chủ hoặc xịn hơn. Trạng thái: USER DUYỆT 24/12, đang làm M1+M2 (worktree game-moi, nhánh trang-moi; mốc docs/STATE-TRANG-MOI.md ở đó).

## Hiện trạng (nightplay.vn/moi/, 24/12)
- Còn dùng lp/landing.css + lp/moi.css cũ: menu riêng 4 mục, tên "Play Hub", nút cam, chân trang cũ; trang chủ đã là Night Play, menu kính chung, footer chung.
- Mục mới nhất là khối chữ dài + ảnh dọc 480×624 nhỏ, không có cảm giác "ra mắt".
- Thẻ dày: 3 nhãn + ngày + 2 nút mỗi thẻ; ứng dụng lớn và giao diện nhỏ trông như nhau.
- Tiêu đề/mô tả chỉ nói game + Night Pass, trong khi mục mới chủ yếu là ứng dụng khám phá/học.
- Mobile 3.154 px, mục đầu chiếm hơn một màn, tiêu đề trang lặp ý.

## Bố cục mới
Desktop ≥1200:
1. HERO toàn chiều ngang: cảnh thật của mục mới nhất chạy chậm (video câm 6–8 s, hoặc ảnh lớn lướt nhẹ), tên lớn, một câu, "Khám phá ngay" + "Xem chi tiết", ngày. Dải nhỏ dưới chọn 3–4 mục mới nhất, đổi cảnh hero khi chọn.
2. MỚI RA MẮT: lưới bento như "Chọn thế giới của bạn" (1 thẻ lớn + thẻ vừa), ảnh ngang phủ kín, chữ trên ảnh, bấm cả thẻ.
3. DÒNG THỜI GIAN: gộp theo tháng, cột tháng dính bên trái, bên phải là hàng gọn (ảnh nhỏ, tên, một câu, ngày). Lọc: Tất cả / Khám phá / Học / Game / Giao diện.
4. Footer chung.
Mobile (375×553): hero ảnh gọn một thẻ → kệ ngang "Mới ra mắt" → danh sách nhóm theo tháng kiểu iOS → footer. Màn đầu thấy hero + mép kệ. Thanh đáy chung.
Trang riêng /moi/<id>/: hero cùng cảnh, 3 ý chính có ảnh, thông số từ `facts`, nút vào, 3 mục liên quan.

## Hơn trang chủ ở đâu
- Đổi cảnh hero mượt (View Transitions, có bản lùi); bấm thẻ thì ảnh nở thành hero trang riêng.
- "Mới từ lần bạn ghé trước": chấm nhỏ trên mục mới, lưu trên máy người dùng, không cookie.
- Tôn trọng giảm chuyển động, tiết kiệm dữ liệu: chỉ ảnh tĩnh.

## Kỹ thuật
- Làm ở worktree tách từ main, sửa bộ sinh scripts/build-moi.js (tách module ≤400 dòng: data, list, detail, seo); dùng lp/np-ui-*.css, home-*.css, shared-nav, build-footer; bỏ moi.css/landing.css khỏi trang này. CSS riêng: moi-hero.css, moi-timeline.css.
- launches.json giữ cấu trúc; thêm tuỳ chọn `wide` (ảnh 1600×900 + 800×450, webp) và `clip` (mp4 ≤1,5 MB, poster); thiếu thì dùng ảnh og. Ảnh/clip chụp thật từ app đang chạy, mở rộng shots-moi.js.
- Giữ URL, hreflang, JSON-LD, sitemap; nội dung đủ trong HTML không cần JS; sửa title/description cho đúng nội dung, tên thương hiệu Night Play.
- Không nói Night Pass quá đà: chỉ nhãn nhỏ ở mục giao diện.

## Các bước
- [ ] M1. Bộ sinh + khung chung + dữ liệu ảnh ngang (ảnh tĩnh)
- [ ] M2. Hero, bento, dòng thời gian, bộ lọc: desktop + tablet + mobile, 3 theme, vi + en → USER XEM
- [ ] M3. Trang riêng từng mục
- [ ] M4. Clip hero, chuyển cảnh, "mới từ lần ghé trước"
- [ ] M5. Kiểm: check-moi, MOBILE-AGENT-GATE D, contrast, SEO, trọng lượng (mobile đầu trang ≤600 KB, LCP là ảnh hero); deploy khi user bảo
