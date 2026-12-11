# Kế hoạch: trang Công cụ Ngoại Ngữ (/ngoaingu/cong-cu/, /en/ngoaingu/tools/)

Ngày: 2026-12-11 · Trạng thái: ĐÃ DUYỆT 2026-12-11, làm SAU khi xong inclusive (PLAN-NGOAINGU-INCLUSIVE.md B3, B5 + cỡ chữ mọi lớp) · Làm: agent Sonnet, Opus duyệt ảnh.
Ảnh tham khảo user gửi là sản phẩm của bên khác: chỉ học CHỨC NĂNG (danh sách công cụ, khung chấm 2 cột). Giao diện, tên, chữ phải là của mình
(Neon Glass, docs/NGOAINGU-PERSONA-NEON.md), không chép bố cục/chữ/thương hiệu.

## 1. Đang có sẵn (dùng lại, không viết mới)
- Chấm IELTS Writing bằng LLM: server/ng-ielts-writing.js (POST /api/ng/ielts/writing, task 1|2, 4 tiêu chí ta/cc/lr/gra, 3–5 lỗi, 3 mẹo,
  đoạn viết lại band 8; cần đăng nhập; hạn mức theo tài khoản + trần chi phí chung; lỗi thì {pending:true}, không chấm giả).
- Client: js/course/ielts-writing*.js, lesson-task-iw.js (đang nằm trong khoá học / luyện thi). Đề: data/prep/ielts-writing/task{1,2}.json.
- Tra từ: trang Từ vựng (dock tra từ một tay, dict.js, cefr-vi).
- Chưa có: bảng IPA, kiểm lỗi ngữ pháp miễn phí, Task 1 kèm ảnh biểu đồ, đề tự nhập.

## 2. LanguageTool có dùng miễn phí được không?
Được, nhưng nó chỉ là bộ KIỂM LỖI (chính tả, ngữ pháp, dấu câu, một số lỗi văn phong), KHÔNG chấm band IELTS.
- Mã nguồn mở (LGPL), tự chạy máy chủ Java (`languagetool-server.jar`, Java 17+, ~1–2 GB RAM). Tự chạy = không giới hạn lượt, không gửi bài ra ngoài.
  Bộ dữ liệu n-gram tiếng Anh (~8 GB, tuỳ chọn) giúp bắt lỗi nhầm từ (their/there, affect/effect).
- API công khai api.languagetool.org: miễn phí nhưng giới hạn theo IP (cỡ 20 lượt/phút, ~20 KB/lượt, theo tài liệu của họ — kiểm lại khi làm),
  không hợp cho cả trang dùng chung → chỉ dùng tạm lúc thử.
- Ngôn ngữ: tiếng Anh tốt; tiếng Nhật có ít luật; KHÔNG có tiếng Việt, tiếng Hàn.
- Bản Premium (luật văn phong nâng cao) không có trong bản mở.
- Đã đọc điều khoản (2026-12-11, dev.languagetool.org/public-http-api + languagetool.org/legal/terms): API công khai chỉ cho dùng CÁ NHÂN, PHI THƯƠNG MẠI;
  "không được cung cấp dịch vụ cho công chúng" nếu chưa có văn bản cho phép; cấm gửi yêu cầu tự động; 20 lượt/phút/IP, 75 KB/phút/IP, 20 KB/lượt;
  bắt buộc link về languagetool.org (không nofollow); có thể đổi/ngừng bất cứ lúc nào. Trang có gói AI trả phí → KHÔNG dùng API công khai cho người dùng.
→ Chọn: tự chạy trên Mac giống giọng đọc (launchd `vn.nightplay.lt` + tunnel sẵn có, server/app.js proxy `/api/ng/lt/check`,
  có cache + giới hạn mỗi IP). Sau này lên VPS thì chỉ đổi địa chỉ. Máy tắt → công cụ báo "tạm nghỉ", phần LLM vẫn chạy.

## 3. Cách ghép (miễn phí trước, LLM sau)
1. Người học dán bài → LanguageTool gạch chân lỗi ngay, bấm vào lỗi xem gợi ý và sửa một chạm. Miễn phí, không cần đăng nhập, không tính lượt.
2. Bấm "Chấm band" → gửi bài + danh sách lỗi LanguageTool đã bắt cho LLM (ng-ielts-writing.js thêm trường `lt`), LLM chỉ chấm 4 tiêu chí,
   mẹo và đoạn viết lại → ít token hơn, lỗi trích dẫn chính xác hơn. Cần đăng nhập, tính hạn mức như hiện tại.
3. Task 1 có ảnh biểu đồ: LLM có thị giác (callClaude gửi ảnh), ảnh thu nhỏ ≤1024px trên máy trước khi gửi, không lưu ảnh. Hạn mức riêng thấp hơn.

## 4. Danh sách công cụ trên trang (thẻ kính, 1 cột trên mobile)
| Công cụ | Miễn phí? | Ghi chú |
|---|---|---|
| Kiểm lỗi ngữ pháp tiếng Anh (LanguageTool) | Có, không giới hạn | mới; dán đoạn bất kỳ, không chỉ IELTS |
| Chấm IELTS Writing Task 2 | Lượt/tháng theo tài khoản | dùng lại server, thêm đề tự nhập |
| Chấm IELTS Writing Task 1 (kèm ảnh) | Lượt/tháng, ít hơn | mới: tải/dán ảnh |
| Tra cứu từ vựng | Có | mở dock tra từ của trang Từ vựng |
| Bảng IPA tiếng Anh | Có | mới: 44 âm, bấm nghe (giọng Kokoro trên Mac), mô tả khẩu hình bằng chữ + hình SVG đơn giản |

## 5. Màn chấm bài (mobile một tay)
- Một màn: ô đề (chọn đề có sẵn hoặc tự nhập) → ô bài viết cao, đếm từ dưới ô (mức tối thiểu 150/250) → thanh đáy: nút chính
  "Kiểm lỗi" (miễn phí) / "Chấm band" (còn x/15 lượt) ở vùng ngón cái.
- Kết quả mở toàn màn hình: band tổng lớn + 4 ô tiêu chí, lỗi dạng danh sách "Chỉ từ" bấm để mở (dùng compact-list.js), đoạn viết lại, nút sao chép.
- Desktop: 2 cột (bài viết | cách chấm/kết quả).
- Bảng tiêu chí ("Cách chấm") gập vào nút ⓘ trên mobile.
- Lưu nháp bài trên máy (localStorage) để không mất khi tải lại.

## 6. Việc làm (checklist)
- [x] C1 Dựng LanguageTool trên Mac: tải bản ổn định, launchd plist, cổng nội bộ, kiểm `curl /v2/check`. Thêm vào lệnh "start tts" (hoặc lệnh riêng).
- [x] C2 server: proxy /api/ng/lt/check (chỉ en/ja, ≤5.000 ký tự, giới hạn 30 lượt/phút/IP, cache theo băm nội dung), lỗi → {pending:true}.
- [x] C3 ng-ielts-writing.js: nhận `lt` (lỗi đã bắt) + đề tự nhập (lọc như bài viết, là DỮ LIỆU) + ảnh Task 1; hạn mức Task 1 ảnh riêng.
- [x] C4 Trang Công cụ: tpl + build.js (VI/EN), thẻ công cụ, đưa vào menu (m-nav) và trang Mới nếu cần.
- [x] C5 Màn chấm bài + màn kết quả (module tách nhỏ ≤400 dòng: tool-check.js, tool-grade.js, tool-result.js, css/m-tools.css).
- [x] C6 Bảng IPA (dữ liệu sinh bằng scripts/ngoaingu/gen-ipa.js, mp3 qua giọng Kokoro).
- [x] C7 Kiểm: check-mobile-layout --real, check-contrast, check-inclusive, sáng/tối, VI/EN; ảnh Opus duyệt.
- [x] C8 Cập nhật trang Nguồn dữ liệu (ghi công LanguageTool, LGPL).

## 7. Rủi ro
- Mac tắt → kiểm lỗi ngừng (đã có cách báo "tạm nghỉ"; giống giọng đọc).
- LanguageTool bỏ sót lỗi ý/mạch lạc → đó là phần của LLM; ghi rõ trên trang "kiểm lỗi máy, không phải chấm điểm".
- Điểm band là ước lượng AI, ghi chú dưới kết quả như hiện tại.

## 8. Nhật ký làm (2026-12-11)
- C1: Java 17 Homebrew sẵn; LanguageTool 6.6 (stable, 252 MB) ở ~/Library/Application Support/nightplay/languagetool/; launchd `vn.nightplay.lt` (java -Xmx1g, cổng 8081 chỉ localhost, KeepAlive, log lt.log). Không n-gram. `/v2/languages`: en (US/GB/AU/CA/NZ/ZA), ja-JP CÓ; ko, vi KHÔNG. Đã thêm vào ghi chú lệnh "start tts"/"tắt hết server".
- C2: server/ng-lt.js (POST /api/ng/lt/check, en|ja, ≤5000 ký tự, 30/phút/IP, cache băm 200 mục/10 phút, 8 s, lỗi → {pending:true,reason:"offline"}). Env: LT_SERVER_URL (nối thẳng) hoặc TTS_SERVER_URL+TTS_SERVER_KEY → tts-server chuyển tiếp `/lt/v2/check` (đã thêm vào tts-server/server.py, dùng chung đường hầm + khoá). Giới hạn thân POST nâng cho /api/ng/ielts/writing (400 KB) và /api/ng/lt/check (20 KB) ở server/app.js + server.js.
- C3: ng-ielts-writing.js nhận `lt` (≤15, lọc), `prompt` đề tự nhập (≥15 ký tự), `image` JPEG data URL (Task 1, ≤330 KB, không lưu, tính 1 lượt). Test: scripts/ngoaingu/test-ielts-writing.js 37 đạt.
- C4–C6: tpl-tools.html + build.js (cong-cu / tools), js/tools-main.js + js/tools/*, css/tools*.css + m-tools-v3.css, data/ipa.json (gen-ipa.js, 44 âm), menu ☰ (m-nav.js, ô "Công cụ"), nav desktop, footer mọi trang, sitemap.
- C7: check-mobile-layout --real (cả hai ngôn ngữ, sáng/tối, kể cả màn Kiểm lỗi) ✓; check-contrast ✓; check-inclusive P1:0 P2:0 (P3 chỉ nút linh vật ở 130/150%).
- C8: trang Nguồn dữ liệu có dòng LanguageTool (LGPL 2.1).
- Việc còn: khởi động lại server dev (route mới) + `launchctl kickstart -k gui/$(id -u)/vn.nightplay.tts-server` (đường chuyển tiếp /lt); thêm LT_SERVER_URL/TTS_SERVER_URL vào môi trường prod; "Chấm band" chưa thử với khoá AI thật.
