# CHECKLIST — Làm lại các landing page theo phong cách trang chủ mới

Ngày: 2026-12-23 · User: "sau khi xong trang chủ layout lại page Học, các trang landing page theo phong cách trang chủ" · Opus điều phối, Sonnet làm (≤2 agent, mỗi agent tệp riêng).
**Chỉ bắt đầu khi trang chủ (menu, layout mobile, icon, ảnh/nội dung mới) đã xong và Opus duyệt.**

## Nguyên tắc
- Sửa ở GỐC: tách các thành phần trang chủ mobile thành CSS/JS dùng chung (vd `landing/lp/np-ui-*.css`: hero gọn, lưới ô squircle + tên dưới, kệ 2 lớp tiêu đề+Xem / dải ảnh scroll-snap, hàng ứng dụng, inset grouped list, CTA 1 nút chính) rồi các trang nạp lại, không chép CSS từng trang.
- Menu chung `shared-nav` (thanh đỉnh + tab đáy phone, thanh trên iPad) + footer chung (logo Bộ Công Thương luôn hiện) + 3 theme sáng/tối/kính mờ + bộ icon mới.
- Không mũi tên →; ảnh thật chụp mới, cắt cận chủ thể; nội dung đúng sự thật, giữ trong DOM cho SEO (đóng/mở).
- Cổng: MOBILE-AGENT-GATE mục D (375×553, 390×664, sáng/tối/kính, fs1+fs4), check-contrast, check-mobile-layout --real, 820 + 1280 không vỡ; vi + en.

## Trang (thứ tự)
| # | Trang | Hiện trạng (390) | Việc | Xong |
|---|---|---|---|---|
| 1 | /hoc/ (Học Vui) + /en/ tương ứng | 8.506px, header riêng, không menu chung | menu chung, hero gọn, lưới 3 linh vật/môn, kệ lớp, grouped list bố mẹ/FAQ | [x] 2026-12-23 (390: 8.506 -> ~2.4k px) |
| 2 | /hoc/toan/, /hoc/tieng-viet/, /hoc/tieng-anh/ | toan 12.913px | dùng chung khuôn trang môn (1 mẫu cho 3 môn) | [x] 2026-12-23 (390: toan 12.913 -> 3.748px; 3 môn x vi+en sinh bởi scripts/hoc/build-hoc-subject.js; thêm bố cục web >=1200 + dải 3 thế giới) |
| 3 | /hoc/phu-huynh/, /hoc/video/ | chưa đo | theo khuôn | [x] 2026-12-23 phu-huynh vi+en (390: 5.224 -> 3.389 gồm chân trang; /hoc/video/ không có trang, chỉ mp4 nên bỏ qua). Sinh bởi scripts/hoc/build-hoc-parent.js (dùng scripts/hoc/ui-head.js chung + landing/lp/np-ui-rows.css), CSS riêng hoc/hoc-parent*.css; gen-landing.js không còn ghi trang phụ huynh |
| 4 | /san-pham/ | 7.321px, có menu chung | kệ sản phẩm + grouped list | [x] 2026-12-23 (390: 6.515 -> 7.7k vì 8 sản phẩm; nội dung viết lại, số liệu đọc từ repo; layout lớp lp/page-app.css) |
| 5 | /bai-viet/ (+ trang bài, seo-content) | chưa đo | danh sách bài kiểu app, trang bài đọc gọn | [x] 2026-12-23 hub Tìm hiểu /bai-viet/ + /en/learn/ (390: 4.190 -> 5.3k vì gom thêm Vũ Trụ/Titanic/Rubik/Học Vui; bài đọc 5.288 -> 4.597); hreflang bài + hub |
| 6 | /gop-y/, /moi/, 404 | chưa đo | theo khuôn | [x] 2026-12-23 gop-y vi+en (2.031 -> 1.804), 404 (900 -> 1.515 gồm chân trang); /moi/ CHƯA có trang index (chỉ launches.json + img) nên chưa làm |
| 7 | Trang SEO sinh tự động (vu-tru 470 trang, titanic 11 trang) | | chỉ sửa mẫu ở bộ sinh, chạy lại | [x] 2026-12-23 css lớp app landing/vu-tru/css/vt-seo-app.css + breadcrumb Tìm hiểu (titanic 390: 8.644 -> 6.955); rubik seo chưa thêm breadcrumb |

Không thuộc phạm vi: app một màn (/ngoaingu/, /tinhoc/, /vu-tru/, /titanic/, /rubik/, game).

## Component chung đã tách (2026-12-23)
- `landing/lp/np-ui-base.css` (token --h-*, nền, .wrap/.btn/.sec; trang chủ cũng nạp), `np-ui-glass.css` (token kính mờ, trước là home-glass.css), `np-ui-home.css` (.ui-wrap .ui-home .ui-hero .ui-tiles/.ui-tile, từ 700px hero trái + 3 ô phải),
  `np-ui-shelf.css` (.ui-shelf/.ui-rail/.ui-card, .ui-glist cho kệ 3 hàng/cột), `np-ui-list.css` (.ui-list/.ui-group/.ui-row inset grouped list, .ui-cta), `np-ui-boot.js` (theme+cỡ chữ trong head).
- Trang /hoc/ + /en/hoc/: sinh bởi `node scripts/hoc/build-hoc-home.js` (chữ: scripts/hoc/hoc-home-data.js; CSS riêng: landing/hoc/hoc-home.css) rồi `node scripts/build-footer.js` (đã thêm hoc vào TARGETS). Menu chung data-active="hoc", meta np-glass.
- Khuôn để làm /hoc/toan/, /tieng-viet/, /tieng-anh/: màn Home (h1 + hero + ô lớp 1–5) + kệ chủ đề (.ui-rail) + .ui-list + .ui-cta, copy build-hoc-home.js thành bộ sinh trang môn.
- Chưa làm: trang chủ vẫn dùng CSS cũ (.worlds/.vt-sec/.m-info) cho kệ/danh sách; chỉ token/nền/kính dùng chung np-ui. Việc chuyển sang class .ui-* để sau (nguy cơ lệch pixel).

## Trang môn + bố cục web + thế giới (2026-12-23, mục #2)
- Sinh: `node scripts/hoc/build-hoc-home.js && node scripts/hoc/build-hoc-subject.js && node scripts/build-footer.js` (footer: 8 trang /hoc/ trong TARGETS). `scripts/learn/gen-landing.js` KHÔNG còn ghi /hoc/ và trang môn (chỉ trang phụ huynh).
- Chữ dài trang môn lấy từ scripts/learn/gen-landing-subjects.js + gen-landing-text.js (đúng trang cũ); riêng môn: scripts/hoc/subject-data/<môn>.js (màu, hình chủ đề từng lớp, dòng phụ lớp); thẻ lớp khác nhau từng ô: scripts/hoc/grade-card.js + landing/hoc/hoc-grade.css.
- Bố cục web >=1200: landing/hoc/hoc-web.css (nạp media), khối HTML scripts/hoc/web-blocks.js (cảnh hero, 3 thẻ môn, 3 bước, dải phụ huynh). Ảnh chụp thật màn học: landing/hoc/shots/ (chụp bằng puppeteer từ app, trang phụ huynh dùng dữ liệu mẫu seed).
- 3 thế giới (Khu Vườn/Vườn Thú/Khu Chợ): scripts/hoc/worlds-data.js + worlds-block.js + landing/hoc/hoc-worlds.css; ảnh chụp: `node scripts/hoc/shoot-worlds.js` (cần `python3 -m http.server 3412` ở gốc repo) -> landing/lp/img/hoc/*.webp.

### #2 cập nhật 2026-12-23 (web >=1200 dùng chính lớp trang chủ)
- Web (>=1200) của /hoc/ và 3 trang môn dựng bằng lp/home-base|worlds|sections|hover.css (nạp media >=1200) + home.js + home-hover.js: .hero, .sec/.kick, .worlds/.world, .vt-sec/.vt-shot, .games/.gcard, .pgrid/.pcard, .feat/.pic, .endcta, hiện dần .rv. HTML: scripts/hoc/web-blocks.js (khối .dk); điện thoại/iPad giữ khối .mb. CSS riêng trang: landing/hoc/hoc-web.css (~90 dòng).
