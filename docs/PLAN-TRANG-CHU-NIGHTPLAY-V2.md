# PLAN — Nâng cấp trang chủ nightplay.vn (v2, sau khi có Khám Phá Vũ Trụ)

Ngày: 2026-12-20 · Trạng thái: **chờ user duyệt** · Opus điều phối, Sonnet làm · Tuân docs/LANDING-PAGE-BRIEF.md, MOBILE-AGENT-GATE.md, GEO (CHECKLIST-GEO.md, viết đúng sự thật).

## 1. Vấn đề hiện tại
- Hero định vị "Game ngắn, một màn hình, không quảng cáo" → chỉ nói về game, trong khi site đã có 5 mảng: **Game** (Pop/Cozy), **Học Vui** (lớp 1–5), **Ngoại Ngữ** (AI nói chuyện), **Tin học** (lớp 3–12), **Khám Phá Vũ Trụ** (3D, miễn phí).
- "Chọn thế giới của bạn" chưa có Vũ Trụ và Tin học; Vũ Trụ chỉ có link ở chân trang.
- 12 section dài, thứ tự đặt Night Pass/riêng tư trước khi người xem thấy hết sản phẩm; chưa có "điểm wow" bằng hình ảnh động.

## 2. Định vị mới
- Một câu: **"Night Play — chơi, học và khám phá. Miễn phí, không quảng cáo."** (giữ ý "không quảng cáo", mở rộng ra học + khám phá).
- Phụ đề nói rõ 3 nhóm người: bé lớp 1–5 · người học ngoại ngữ · ai cũng thích vũ trụ & game.

## 3. Bố cục mới (thứ tự section)
1. **Hero điện ảnh**: nền là **video ngắn câm lặp 6–8 s** quay từ cảnh mở màn /vu-tru (Trái Đất ngược sáng → Hệ Mặt Trời) — WebM/MP4 ≤ 1,2 MB, poster WebP; giảm chuyển động/tiết kiệm dữ liệu → chỉ poster. Tiêu đề + 2 nút: "Khám phá vũ trụ" (chính) · "Chơi game ngay". KHÔNG nạp Three.js ở trang chủ.
2. **Chọn thế giới** (5 thẻ lớn, ảnh thật, mỗi thẻ 1 dòng giá trị + nhãn Miễn phí/AI): Khám Phá Vũ Trụ · Học Vui · Ngoại Ngữ · Tin học · Game. Mobile: lưới 2 cột cuộn ngang mượt, thẻ Vũ Trụ rộng gấp đôi.
3. **Khám Phá Vũ Trụ nổi bật**: dải 4 ảnh chụp thật (Trái Đất, đặt chân Sao Hỏa, Hạ Long 3D, nhật thực/cực quang) + số liệu đúng sự thật (17 thiên thể, 207 nước & vùng lãnh thổ, 23 nước đặt chân 360°, 21 hiện tượng thật/mô phỏng, giọng đọc Việt/Anh) + link sâu (#sao-hoa, #country-VNM, #walk-halong).
4. Học Vui · 5. Ngoại Ngữ · 6. Tin học (mới, ngắn) · 7. Game (giữ, gọn lại).
8. **Bố mẹ & riêng tư** gộp 1 section (khoá, hẹn giờ, dữ liệu).
9. Night Pass (sau khi đã thấy hết sản phẩm; nói rõ: nội dung chính miễn phí, gói chỉ mở giao diện).
10. FAQ (thêm 3 câu về Vũ Trụ: miễn phí? cần cài gì? số liệu lấy từ đâu?) · CTA cuối.

## 4. Hiệu ứng xuất hiện (nhẹ, không giật)
- Thẻ/ảnh hiện so le khi cuộn (IntersectionObserver, transform/opacity), số liệu đếm lên 1 lần, ảnh Vũ Trụ parallax nhẹ; tất cả tắt khi prefers-reduced-motion.
- Mục tiêu hiệu năng: LCP < 2,5 s trên 4G, JS trang chủ < 40 KB, ảnh WebP lazy.

## 5. SEO / GEO
- Title/description mới theo định vị; JSON-LD Organization + WebSite + ItemList 5 sản phẩm; liên kết nội bộ tới /vu-tru/, /vu-tru/quoc-gia/, trang tĩnh thiên thể; bản /en/ song song.
- Nội dung đúng sự thật, không hứa thứ chưa có (vd chưa có app cài đặt).

## 6. Kỹ thuật & tệp
- Sửa `landing/index.html` + `landing/en/index.html` (≤300 dòng, tách section ra partial/CSS/JS riêng nếu dài), CSS/JS mới trong `landing/lp/`.
- Video hero: script `scripts/vutru/hero-video.js` (puppeteer chụp chuỗi khung → ghép; máy KHÔNG có ffmpeg → cần cài ffmpeg hoặc dùng WebM qua MediaRecorder trong Chrome).
- Ảnh thẻ: chụp thật bằng puppeteer từ các trang (không vẽ minh hoạ giả).

## 7. Các bước (Sonnet, ≤2 agent)
| Bước | Việc | Cổng |
|---|---|---|
| H1 | Video hero + 5 ảnh thẻ + 4 ảnh Vũ Trụ (chụp thật) | user xem ảnh/video |
| H2 | Dựng lại trang chủ vi + en theo §3–§5 | check-contrast, check-mobile-layout --real (375/390/1200, sáng/tối, fs1/fs4), Lighthouse mobile ≥ 90 Performance |
| H3 | Rà link, sitemap, sw.js bump, smoke trang chủ | user duyệt → commit/push/deploy theo lệnh |

## 8. Cần user quyết
1. Hero lấy **Vũ Trụ làm mặt tiền** (đề xuất) hay giữ Game làm chính?
2. Cho phép cài **ffmpeg** trên máy để làm video hero (hoặc chấp nhận WebM ghi bằng Chrome, chất lượng thấp hơn)?
