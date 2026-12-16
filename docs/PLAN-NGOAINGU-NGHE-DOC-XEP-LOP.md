# Kế hoạch: Luyện Nghe · Luyện Đọc · Kiểm tra trình độ (Ngoại Ngữ)
Chủ site giao 2026-12-16: "lên kế hoạch rồi thực hiện". Điều chỉnh sau khi rà repo: khoá học đã có bài nghe (js/course/lesson-listen.js) và đề thi thử IELTS/TOEIC (exam-*.js) → KHÔNG làm lại. Thiếu thật: (1) luyện nghe độc lập, (2) luyện đọc độc lập có bấm từ tra, (3) kiểm tra trình độ đầu vào.
Phạm vi đợt này: tiếng Anh, cấp A1–B2. JA/KO làm sau khi khuôn chạy ổn.

## 1. Dữ liệu dùng chung (hợp đồng — mọi agent theo đúng)
`landing/ngoaingu/data/practice/en/{listen,read}-<level>.json` (level = a1|a2|b1|b2), sinh/đặt bằng scripts/ngoaingu/practice/src/en/*.js + gen.js (bắt chước scripts/ngoaingu/course/gen.js), có test-practice.js.
- Bài: `{id:"en-listen-a1-01", level:"A1", topic:"shopping", title:{vi,en}, secs:~60, text:[{who?:"A"|"B", t}] (nghe: hội thoại/độc thoại, 60–140 từ; đọc: đoạn văn 80–250 từ, chia đoạn), gloss:{từ:"nghĩa Việt"} (đọc: ≥8 từ khó), quiz:[Item×4–5]}`
- Item (dùng lại khuôn khoá học): `{kind:"mc"|"tf"|"fill", q:{vi,en}|chuỗi, choices?:[..], a:chỉ số|chuỗi, why:{vi,en}}`; câu hỏi nghe/đọc PHẢI trả lời được từ nội dung, có 1–2 câu chi tiết + 1 câu ý chính; tiếng Anh dễ hơn hoặc bằng cấp bài.
- Chủ đề trải đều: gia đình, mua sắm, đi lại, ăn uống, sức khoẻ, công việc, học tập, du lịch, công nghệ, thời tiết…
- Số lượng đợt 1: nghe 8 bài/cấp, đọc 8 bài/cấp (×4 cấp = 64 bài). Chất lượng > số lượng; tiếng Anh tự nhiên, không sai ngữ pháp; không nội dung nhạy cảm.
- Kiểm tra trình độ: `data/practice/en/placement.json` = 36 câu `{id, level:"A1".."B2", skill:"vocab|grammar|read|listen", ...Item}`, mỗi cấp 9 câu; listen dùng `t` để phát bằng giọng đọc.

## 2. Giao diện
- Trang mới /ngoaingu/luyen-nghe/, /ngoaingu/luyen-doc/, /ngoaingu/kiem-tra-trinh-do/ (vi + en/ như mọi trang; làm theo mẫu trang Công cụ: tpl + trang sinh, xem docs/STATE-NGOAINGU-UI-2026-12-11.md và checklist; KHÔNG chạy build.js toàn site vì mất link pn-glass-extra.css — sinh/sửa tay đúng trang mới, thêm vào sitemap + shell.json + menu).
- Mobile theo docs/MOBILE-STYLE-V3.md (1 màn, thanh đáy, vùng ngón cái), theme linh vật, Inclusive §6, mù màu (css/colorblind.css đã có: dùng --cb-ok/--cb-bad + dấu ✓/✗).
- Luyện nghe: chọn cấp + chủ đề → danh sách bài → màn bài: nút ▶ lớn, tốc độ 0.7/1/1.2, nghe lại từng câu, ẩn/hiện lời thoại (mặc định ẩn), làm quiz, kết quả + xem lời thoại có tô câu liên quan; chế độ Chép chính tả (nghe từng câu, gõ lại, so khớp từng từ). Giọng đọc dùng js/learn/speech.js (giọng thật nếu có, không bắt buộc). Không autoplay.
- Luyện đọc: bài đọc, bấm từ → popup nghĩa (gloss, rồi dict qua js/vocab/dict.js) + nút lưu vào sổ từ (js/vocab/notebook.js) + nghe từ; quiz; đếm thời gian đọc (WPM) tuỳ chọn.
- Kiểm tra trình độ: 36 câu, tiến từ dễ đến khó, dừng sớm nếu sai liên tiếp ≥4 ở một cấp; kết quả CEFR ước lượng (A1–B2) + điểm từng kỹ năng + nút "Bắt đầu từ cấp này" mở /ngoaingu/hoc/ đúng khoá (lưu ng-placement-v1).
- Tiến độ: localStorage `ng-practice-v1` = {<bài id>:{score, at}}, đồng bộ theo cơ chế sẵn có nếu đơn giản (js/course/sync.js) — nếu phức tạp bỏ qua đợt này.
- Điểm vào: thẻ trên trang chủ Ngoại Ngữ/Trung tâm + mục menu ☰ + tab mobile theo mẫu hiện có; chuỗi i18n vi/en.

## 3. Phân công (Sonnet code; Opus/Claude duyệt ảnh)
- Agent N1 (nội dung): bài nghe + đọc + placement theo §1.
- Agent N2 (nghe): trang + JS + CSS Luyện nghe, dùng bài mẫu tạm 2 bài đến khi N1 xong.
- Sau đó: Agent N3 (đọc), Agent N4 (kiểm tra trình độ).
## 4. Kiểm tra bắt buộc
check-mobile-layout --real, check-contrast, check-inclusive (P1:0 P2:0), check-i18n, test-practice.js; ảnh 375×553 sáng/tối fs 1 & 4; tự xem. sw.js + shell.json (gen-shell.js) bump khi deploy. Không commit/deploy khi chưa được yêu cầu.

## 5. QUY TẮC CHỦ SITE (2026-12-16): trang mới KHÔNG viết tay
- Mọi trang HTML trong landing/ngoaingu và landing/en/ngoaingu chỉ được SINH từ scripts/ngoaingu/tpl-*.html bằng build.js; không sửa tay tệp đã sinh. Giao diện nằm trong JS/CSS riêng. Phải tuân docs/MOBILE-LAYOUT-RULES.md + MOBILE-STYLE-V3.md.
- N5 làm theo hướng bộ sinh: đưa pn-glass-extra.css + neon-card-light*.css vào cơ chế <!--m-end--> cho MỌI mẫu, thêm NAV/thẻ lối vào ở mẫu, rồi chạy build.js TOÀN SITE; kiểm bằng `git diff --stat landing/` chỉ còn thay đổi có chủ đích (menu/thẻ mới), không mất link kính, không đổi trang không liên quan. Các dòng chèn tay trước đó (colorblind.css/js vào 19 trang, hàng Openverse/WordNet ở trang nguồn dữ liệu) phải có mặt ở mẫu để build lại không mất.
