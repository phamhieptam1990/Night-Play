# Rà Inclusive Ngoại Ngữ (giai đoạn A) — 2026-12-11

Công cụ: `scripts/ngoaingu/check-inclusive.js` (xem đầu tệp). Rà 12 trạng thái × 4 tổ hợp (VI sáng/buddy, VI tối/rainy-day, EN sáng/rainy-day, EN tối/buddy) = 48 lượt, cỡ 375×553, máy chủ dev.
Trạng thái: Luyện, Từ điển (mDict.open), Từ vựng, chủ đề Từ vựng, Học (hub, chương, bài, thi), Tình huống, Lộ trình, Chứng chỉ, Học thử. Ảnh: `/private/tmp/claude-501/s/085587375100/scratchpad/pn/M/<trạng-thái>-<vi|en>-<sáng|tối>-<linh vật>-<100|fs130|fs150|fs200|zoom200|tab|gray>.png` (dưới ghi tắt `M/`).
Phóng chữ: trang chỉ có tối đa 130% (font-size.js, zoom lên `main`); 150/200% được ép bằng `--ng-fs`. Zoom trình duyệt 200% ở 320px = viewport 160px.
Lưu ý khi đọc: tràn/chồng ở 150% và 200% có mặt ở cả 4 tổ hợp, nghĩa là KHÔNG phụ thuộc ngôn ngữ/theme/linh vật. Nút linh vật `#m-dict-btn` che nội dung đang cuộn được tính riêng (mục F-7).

## Tổng: P1 = 5, P2 = 6, P3 = 8

## Bảng lỗi (đã gộp)

| # | Ưu | Hạng mục | Trang | Mô tả | Nguyên nhân (tệp:dòng) | Gợi ý sửa | Ảnh |
|---|---|---|---|---|---|---|---|
| F-1 | P1 | I1 | Luyện `/ngoaingu/` (+ nền Từ điển) | Từ 130% chữ thẻ tình huống ("Tự giới thiệu", "0/6", ba sao) tràn ra ngoài thẻ, bị `#hoc.ng-zone` cắt, đè sang thẻ bên cạnh; 200% hỏng nặng hơn | `css/chip-pro.css:24-27` (`.ng-cp` một hàng không xuống dòng, sao+số), lưới 2 cột `css/m-home-app.css:35-37`, `css/learn.css:94-98`; phóng bằng `zoom` `css/font-size.css:3` | Khi `html[data-ng-fs="2"|"3"]` hoặc cột <150px: 1 cột (hoặc `.ng-cp{flex-wrap:wrap}`, ẩn sao giữ số), cho `b` xuống dòng | `M/home-vi-light-buddy-fs150.png`, `…-fs130.png`, `…-fs200.png` |
| F-2 | P1 | I1 | Từ vựng `/tu-vung/` | Từ 130% tên chủ đề bị `line-clamp`/cắt "Đồ ăn thức…"; ở 150% nhiều tên bị cắt, số từ lệch | `css/m-vocab-home-v3.css:11` (cỡ cố định 14.5px, ô icon rộng), `css/m-vocab.css:48` | Cho tên chủ đề tối đa 3 dòng hoặc 1 cột khi `--ng-fs`≥1.15; giảm ô icon | `M/vocab-vi-light-buddy-fs130.png`, `M/vocab-en-dark-buddy-fs150.png` |
| F-3 | P1 | I1 | Học `/hoc/` | Từ 150%: nút "Giao diện: Người lớn" (`.cs-agebtn`) chồng lên nút ngôn ngữ EN (`.m-lang-btn`), chữ nút bị cắt | `css/m-hoc-v3.css:15` (nút `white-space:nowrap`, `margin-left:auto`), `css/m-hoc-v3.css:17` (`.m-lang-btn{position:absolute;top:0;right:0}`) | Cho hàng đầu `flex-wrap`/để nút ngôn ngữ ra khỏi dòng khi phóng, nhãn nút ngắn lại | `M/hoc-vi-light-buddy-fs150.png` |
| F-4 | P1 | I1 | Chứng chỉ `/chung-chi/` | 150%: ô nhập mã và nút "Kiểm tra" rộng hơn thẻ, bị cắt bên phải (panel `.m-track` cuộn ngang, `overflow:hidden`) | `css/m-app.css:20` (`.m-track` overflow-x auto + snap), ô `#certCode` cỡ chữ monospace to không co | `input{min-width:0;max-width:100%;font-size:clamp(…)}`, nút xuống dòng riêng; kiểm lại ở 200% | `M/chung-chi-vi-light-buddy-fs150.png` |
| F-5 | P1 | I1 | Tình huống `/tinh-huong/` | 150%: ô "Tìm t…" và bộ lọc "Mọi t…" bị rút thành dấu … , không đọc được giá trị đang lọc; ở 200%/zoom tương tự | `css/m-sit-pick-v3.css:16` (`.sp-pick-lb` nowrap + ellipsis); ô tìm cùng hàng với nút xúc xắc + ngôn ngữ | Xếp ô tìm 1 hàng riêng, `sp-pick-lb` cho xuống 2 dòng khi phóng | `M/tinh-huong-vi-light-buddy-fs150.png` |
| F-6 | P2 | I1 | Luyện, Từ vựng, Chứng chỉ, Học, Lộ trình, Tình huống | 200% và zoom 200%@320: cùng nhóm F-1..F-5 vẫn cắt chữ (thẻ chủ đề, mã chứng chỉ, `.cs-lv` "A2/B2/C2" bị cắt bởi nút cha); Lộ trình: nút EN đè lên "30 ngày" | như F-1..F-5; `css/m-plan-v3.css` (thanh `.pl-plan`) + `.m-lang-btn` | Sửa theo F-1..F-5; đặt `.pl-plan` flex-wrap ở ≥200% | `M/home-vi-light-buddy-fs200.png`, `M/lo-trinh-en-dark-buddy-fs200.png`, `M/hoc-en-dark-buddy-fs200.png`, `*-zoom200.png` |
| F-7 | P2 | I1/I7 | Lộ trình (ĐÃ BIẾT), Tình huống, Từ vựng, Học (chương) | Nút linh vật nổi `#m-dict-btn` (56px, góc phải dưới) che nội dung ngay ở 100%: chip "7 ngày" (Lộ trình), thẻ cuối Tình huống, hàng cuối Từ vựng, nút bài "Ngữ pháp" trong chương. Ở phóng 130-200% còn che nhiều mục hơn (che nút "Kiểm tra" chứng chỉ ở 150%) | `css/m-fab.css:6` (fixed right/bottom 12px), `css/m-fab.css:9-10` | Chừa `padding-bottom: 72px` cho vùng cuộn/hàng cuối mọi trang có FAB; hoặc FAB tự thu khi chạm cuối trang | `M/lo-trinh-vi-light-buddy-100.png`, `M/tinh-huong-en-dark-buddy-100.png` |
| F-8 | P2 | I2 | Bài học (đáp án đúng/sai) | Lựa chọn đúng/sai chỉ khác viền + nền xanh/cam (chưa có icon ✓/✗ riêng trên lựa chọn). Hộp phản hồi `.cs-fb` thì có chữ nên tạm ổn. Lớp `pb-row.ok/bad`, `rp-score.ok` (practice.css) chưa kiểm động | `css/course-play.css:62-63` (`.cs-choice.right/.wrong`); `css/practice.css:30-33,66,93,102-105` | Thêm `::after` ✓ / ✗ (hoặc đổi nhãn) cho `.cs-choice.right/.wrong`, `.pb-row.ok/.bad` | ảnh xám `M/hoc-unit-vi-light-buddy-gray.png` (trạng thái hub/chương ổn), chưa có ảnh bài đang làm |
| F-9 | P2 | I7 | Từ vựng (chủ đề) | 18 nút "Lưu" (`.vc-round.save`) cỡ 36×36px; khoảng cách thanh trượt `.vs-track` và nút `.vs-snav` <8px | `css/m-bar-bottom.css:48` chỉ nâng `.hear`; `.vc-round.save` không có quy tắc 44px | Đặt `min-width/height:44px` (vùng chạm bằng `::after`/padding) | `M/vocab-topic-en-dark-buddy-100.png` |
| F-10 | P2 | I1 | Từ vựng, Tình huống | Chữ trong bộ chọn `.vp-pick-lb`/`.sp-pick-lb` bị … ở 200% và zoom 200%@320 | `css/m-vocab-tabs-v3.css:13`, `css/m-sit-pick-v3.css:16` | Cho `white-space: normal` khi phóng | `M/vocab-vi-light-buddy-zoom200.png` |
| F-11 | P2 | I7/tải | Luyện, Từ vựng, Học | 3G nhanh + CPU 4× (máy dev, chưa gộp tệp): 892–1511 KB, 183–304 yêu cầu, FCP 8,3–9,3s, load 20–33s (mục tiêu ≤4s). Trên production có cache/CDN nên đo lại; số yêu cầu vẫn là gốc | trang nạp hàng trăm CSS/JS rời (`landing/ngoaingu/css/*.css`, `js/*`) | Gộp/nạp trễ CSS-JS không nằm ở màn đầu; ưu tiên đo bản deploy | số đo ở §Đo tải |
| F-12 | P3 | I7 | nhiều trang | Nút 40px: `.m-lang-btn` (`css/m-fs-bar-v3.css:14`, `css/m-dict-v3.css:26`), `.m-home-back` (`css/m-nav.css:32`), `.cs-agebtn` 40×101 (`css/m-hoc-v3.css:15`), `.pl-chip` 40×40 (`css/m-plan-v3.css:27`), `.vs-mic` 40, ô tra từ dock 40 (`css/m-dict-dock.css:30`); ô tra từ và `.vs-mic` sát nhau <8px | các tệp nêu bên | Nâng lên 44px hoặc mở vùng chạm vô hình | `M/hoc-en-dark-buddy-100.png` |
| F-13 | P3 | I7 | Học hub | Nút chính "Học tiếp" (`.ng-btn.go`) ở y≈29% màn, xa ngón cái | `css/m-hoc-v3.css` (thẻ "Học tiếp" ở đầu) | Cân nhắc nút chính dính đáy hoặc cho kéo xuống | `M/hoc-vi-light-buddy-100.png` |
| F-14 | P3 | I4 | Học, Lộ trình | Heading nhảy cấp h1→h3 ("Thi cuối cấp A1", "Nhắc tôi học") | `hoc/index.html:131` (h1) và các khối h3 do JS dựng | Đổi h3→h2 | `M/hoc-en-dark-buddy-100.png` |
| F-15 | P3 | I5 | Thi (`#exam/…`) | Câu nghe chỉ phát tiếng, kể cả sau khi nộp không có chữ (cố ý theo luật, nhưng người nghe kém không làm được phần nghe) | `js/course/exam-view.js:24-26` (`speakBtn(q.audio,…,hide)`) | Sau khi nộp hiện lời thoại; cân nhắc chế độ thay thế (không tính điểm nghe) | `M/hoc-exam-vi-light-buddy-tab.png` |
| F-16 | P3 | I6 | tất cả | Đạt: thân 17px, giãn dòng 1.55, dòng ≤45 ký tự, không chữ nghiêng/hoa dài. Còn nhãn nhỏ 12-13px (`small` số từ, 0/6) | `css/chip-pro.css:25-26` | Nâng nhãn lên ≥13px ở ≥130% | — |
| F-17 | P3 | I1 | Học thử | Chữ "Loading…" đè nút `.rp-pers` lúc đang tải (thoáng qua) | `hoc-thu/index.html` (span tải) | Đặt vị trí riêng | `M/hoc-thu-en-dark-buddy-100.png` |
| F-18 | P3 | I2 | Lộ trình | Chip mốc "3/5/7 ngày" chỉ khác sáng/tối (ảnh xám: sao, tia, lửa mờ gần nhau); trạng thái khoá `.pl-chip.lock` chỉ mờ 0.75 | `css/m-plan-v3.css:29` | Thêm icon ổ khoá/chữ "đã khoá" | `M/lo-trinh-vi-light-buddy-gray.png` |

## Đã đạt (không cần sửa)
- **I3 Bàn phím**: Tab ×40 trên 48 lượt: không kẹt (trang thi chỉ có 3 mục nên chu kỳ ngắn, bình thường), mọi mục có viền focus (ô tra từ dùng viền ở khung cha `.vs-form:focus-within`, `css/pn-search.css:7`). Chưa rà: Esc đóng popup/trả focus.
- **I4**: không có nút/liên kết không tên, ảnh đều có alt, đủ 1 h1 (h1 ẩn hình bằng `clip` theo `css/m-pagebar.css:30`, vẫn đọc được), `<html lang>` có; có vùng `role=status` (vd `js/course/items.js:20`).
- **Chuyển động**: `prefers-reduced-motion: reduce` tắt hết animation lớn (0 phát hiện sau khi bật; trước đó 2-9 animation ở Luyện/Từ điển/Học thử).
- **I6** như F-16. Chưa chạy lại check-contrast.js (không thuộc phạm vi A1/A2).

## Đo tải (3G nhanh 1,6Mbps/150ms→562ms RTT, CPU 4×, bản dev)
| Trang | KB | Yêu cầu | Load | FCP | LCP |
|---|---|---|---|---|---|
| /ngoaingu/ | 936 | 183 | 20,2s | 8,3s | 8,3s |
| /ngoaingu/tu-vung/ | 1168 | 241 | 27,4s | 9,3s | 9,9s |
| /ngoaingu/hoc/ | 892 | 183 | 20,7s | 9,1s | 9,7s |
(Lượt đo đầu của /ngoaingu/: 1511 KB, 304 yêu cầu, 33,6s, LCP 8,7s.)

## Giới hạn / cần Opus xem
- Bộ dò "chữ chồng nhau" có thể bắt nhầm thẻ trượt dưới thanh/dock dính (đã loại trường hợp phần tử ngoài màn hoặc bị cắt); nhóm "FAB" tách riêng. Trạng thái trong bài đang làm (đáp đúng/sai, kết quả thi) chưa được dựng tự động nên I2 trong bài chưa có ảnh.
- Mục "Chữ dễ đọc", Esc/focus trong popup (I3), lọc xám cho bài đang làm: chưa rà, nên làm thêm ở B.
