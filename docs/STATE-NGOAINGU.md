# TRẠNG THÁI: Landing Học Vui Ngoại Ngữ — đọc FILE NÀY ĐẦU TIÊN khi tiếp tục
Cập nhật: 2026-12-03. Flow gốc: docs/FLOW-LANDING-NGOAINGU.md · checklist: docs/CHECKLIST-NGOAINGU.md

## Đã viết, đã chụp ảnh + chạy thử phiên gõ chữ 3 tiếng (CHƯA commit; css/polish.css = hover/layout)
- Build: `node scripts/ngoaingu/build.js` (tpl.html + scripts/ngoaingu/i18n/{vi,en}.json -> landing/ngoaingu/index.html, landing/en/ngoaingu/index.html); `node scripts/ngoaingu/check-i18n.js` (đã ✓).
- Trang tĩnh đủ section mục 4 (từ vựng đang là chỗ "Sắp có"), linh vật `landing/ngoaingu/assets/mascot.svg` (Mực Tí, nháp theo Night style, CHỜ duyệt).
- Khu học: landing/ngoaingu/js/{main.js,theme-lang.js,learn/{engine,ui,scoring,speech,progress,lessons}.js,learn/lang-rules/{en,ja,ko}.js}, js/i18n/{vi,en}.json, css/{ngoaingu,learn}.css.
- Dữ liệu: data/situations.json + data/lessons.{en,ja,ko}.json (10 tình huống × 3 câu mỗi tiếng). JA/KO CẦN người bản ngữ duyệt.
- Đã kiểm bằng node: scoring chấm đúng 90/90 câu mẫu (≥95), romaji kana chạy; chưa xử lý は→wa trong romaji (nhỏ).

## Việc kế tiếp (theo thứ tự)
1. Chụp ảnh thật (VI/EN × sáng/tối × 390/1280) và tự xem; sửa lỗi bố cục. Máy chủ tĩnh: gốc là landing/ rồi tới thư mục repo (cho /shared). puppeteer-core đã cài ở thư mục scratchpad phiên trước (có thể mất, cài lại `npm i puppeteer-core@23`).
2. Chạy thử một phiên mỗi tiếng bằng gõ chữ (có IME) + micro; tải lại còn tiến độ.
3. Thêm sitemap/hreflang cho /ngoaingu/ vào landing/sitemap.xml, liên kết từ landing chính (nếu chủ site muốn); sw.js bump nếu deploy.
4. GĐ4b từ vựng: topics.json + build-dict.js (kaikki, JMdict, Tatoeba, CMUdict) + lookup/search/card + trang Nguồn dữ liệu — cần tải nguồn lớn, chưa làm.
5. GĐ5–6: Lighthouse, quét chuỗi cấm (Hala…), kiểm số dòng tệp.

## Lưu ý phiên này
- Hệ thống từ chối chạy máy chủ tĩnh + Chrome (puppeteer) nên chưa chụp ảnh được; cần chủ site cho phép hoặc tự chạy.

## Cập nhật cuối phiên (2026-12-03)
- Đã chụp ảnh VI/EN × sáng/tối × 390/1280, sửa tràn ngang + layout, thêm css/polish.css (hover/focus/nhấn). Đã chạy phiên gõ chữ EN/JA/KO + tải lại còn tiến độ: không lỗi JS.
- Từ vựng: data/vocab/topics.json (EN 12×20), scripts/ngoaingu/build-dict.js, js/vocab/shard-key.js (dùng chung trình duyệt + bộ sinh). data/dict/ đã có ja (~115 mảnh) + ko (20 mảnh), ~4,9MB chưa nén (~1,7MB nén).
- Nguồn tải tạm ở scratchpad (có thể mất): jmdict-eng-common (github scriptin/jmdict-simplified), kaikki.org Korean jsonl, google-10000-english freq.txt. Gói EN: `curl -s https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl | node scripts/ngoaingu/build-dict.js --en - --freq freq.txt` (3,4GB stream).
- Còn: lookup.js/search.js/normalize.js/card.js + giao diện mục Từ vựng, trang Nguồn dữ liệu (LICENSES.txt đã sinh), nghĩa VI ngoài chủ đề (Tatoeba/MyMemory), bộ thử 300 từ, sitemap, Lighthouse, quét chuỗi cấm.

## Cập nhật 2 (cùng ngày): làm lại khu học + mục Từ vựng (người dùng chê "quá đơn giản")
- Khu học (learn/ui.js + ui-parts.js, css/learn.css + feedback.css): chat có linh vật, vòng điểm + sao + XP + chuỗi ngày (progress.js), tô màu từ đúng/thiếu, pháo giấy ≥90, nút mic to có xung nhịp, chọn tình huống có icon/sao/thanh tiến độ.
- Từ vựng (js/vocab/*, css/vocab.css + vocab-card.css): ô tìm có gợi ý (bàn phím + IME compositionend), lọc EN/JA/KO, tra ngược nghĩa VI/romaji, đưa dạng chia về gốc (EN/JA/KO), 12 chủ đề × 20 từ có bản tương đương EN/JA/KO (data/vocab/topics.json + topics-ja-ko.json, JA/KO chờ người bản ngữ duyệt), thẻ từ (nghe, luyện nói chấm điểm, lưu), Sổ từ, thẻ ghi nhớ, API dự phòng (dictionaryapi.dev, Wiktionary REST), báo thiếu từ.
- Sửa lỗi bộ sinh: tên tệp mảnh dùng cả khoá (shardFile trong js/vocab/shard-key.js). Đã sinh lại JA/KO.
- GÓI EN (data/dict/en-*.json) đang sinh nền từ kaikki 3,4GB; nếu chưa có `en-*.json` thì chạy lại lệnh ở mục trước. Thiếu thì tiếng Anh vẫn tra được qua chủ đề + API.
- Đã kiểm trình duyệt: ảnh VI/EN × sáng/tối × 390/1280 không tràn ngang; phiên gõ chữ 3 tiếng; tra 10 từ mẫu. CHƯA: micro thật/IME thật, bộ thử 300 từ, trang Nguồn dữ liệu riêng, sitemap, Lighthouse, quét chuỗi cấm, commit.

## Cập nhật 3 (cùng ngày)
- TRANG TỪ VỰNG RIÊNG: VI /ngoaingu/tu-vung/, EN /en/ngoaingu/vocab/ (scripts/ngoaingu/tpl-vocab.html, js/vocab-main.js, css/vocab-page.css; mountVocab(..., {page:true}) có thanh bên chủ đề, thống kê, ?q= ?lang= ?topic=). Landing chỉ còn thẻ giới thiệu + ô tìm chuyển sang trang riêng. build.js sinh 4 trang; sitemap đã thêm.
- ICON: bỏ emoji, dùng SVG 3D mềm sinh bởi scripts/ngoaingu/gen-icons.js -> assets/icons/ (30 icon; js/icons.js). Sửa icon thì sửa bộ sinh, không sửa tay.
- Card luyện tập làm lại: hàng tiêu đề 1 dòng, khung chat, thanh soạn tin (ô gõ + micro tròn + gửi), ô gợi ý (css/chat.css). Hero landing làm lại (nhãn + linh vật, nút CTA, 3 ý có tick). Bỏ hết gạch chân (đã quét hover 4 trang).
- Đã kiểm: ảnh VI/EN × sáng/tối × 390/1280, phiên gõ chữ 3 tiếng, trang từ vựng (tra, chủ đề, thẻ ghi nhớ), quét hover. CHƯA: micro/IME thật, bộ thử 300 từ, Lighthouse, quét chuỗi cấm, commit.
- Gói EN data/dict/en-*.json vẫn đang sinh nền (lệnh ở trên); xong thì cập nhật meta.count.en tự động.

## Cập nhật 4
- Gói EN ĐÃ sinh: data/dict/en-*.json (26 mảnh, 8.789 từ thông dụng, IPA + nghĩa Anh); meta.count = ja 22.671 / ko 35.457 / en 8.789. Tổng data/dict ~2,7MB nén.
- Giao diện: bỏ màu xanh/tím ở menu (trung tính: chữ mực, mục đang chọn nền xám/viên đậm), hover mới (nhấc nhẹ, icon nghiêng, thanh chỉ mục ở thanh bên), GIẢM BO GÓC (nút/chip 10-12px, thẻ 14-16px; không còn viên thuốc 99px).

## Cập nhật 5 — các mục còn dở đã xong (2026-12-03)
- Bộ thử: `NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-vocab.js` (chạy offline, chặn API): EN 310 từ 100%, JA 300 từ 98%, KO 300 từ 100%, 0 lỗi, độ trễ trung vị <1ms.
- Tra KO bằng romanization (gomapseumnida -> 고맙습니다) + nghĩa Việt dịch máy MyMemory cho từ ngoài chủ đề (nhãn "dịch tự động") + ví dụ có bản dịch Việt từ Tatoeba (scripts/ngoaingu/build-examples.js; EN 4.199 từ, JA 4.728, KO 358; nguồn tải ở scratchpad, tệp .tsv giải nén).
- Trang Nguồn dữ liệu: /ngoaingu/nguon-du-lieu/ và /en/ngoaingu/sources/ (tpl-sources.html), link ở chân trang, có sitemap.
- Lighthouse (mobile giả lập): hiệu năng 96-99, trợ năng 100, thực hành tốt 100, SEO 100 cho 5 trang. Sửa CLS bằng giữ chỗ vùng dựng JS; sửa aria-required-children; sửa canonical trang nguồn.
- Quét chuỗi cấm = 0. Tệp dài: polish.css đã tách (polish-hero.css, polish-cards.css); còn vocab-ui.js 425, vocab-page.css ~500, vocab-card.css ~450 (trong mức cho phép ≤600).
- VIỆC CÒN LẠI (không tự làm được): micro thật + IME thật trên máy người dùng; người bản ngữ duyệt chủ đề/bài JA, KO; commit/deploy (chưa được yêu cầu).

## Cập nhật 6
- Card từ vựng làm lại theo NIGHT PASS (css/nightcard.css, token lấy từ shared/nightpass-ui.css): kính mờ viền tím, vầng sáng, nhãn vàng, nút gradient tím->cam; sáng/tối đều có.
- Màn chủ đề: tab ngôn ngữ (English/日本語/한국어) + công tắc Slide/Danh sách (nhớ lựa chọn ở localStorage "ng-tview") + slide trượt (js/vocab/vocab-slider.js: vuốt, nút trước/sau, phím ←/→, thanh tiến độ). Lưới thẻ tự co (min 300px) nên không còn ngắt giữa chữ.
- Lighthouse sau thay đổi: từ vựng VI 94 / EN 95, trợ năng 100.

## Cập nhật 7 — mở rộng bộ từ vựng (2026-12-03)
- Chủ đề: 12 -> 24 chủ đề, 540 từ (data/vocab/topics.json + topics-ja-ko.json), thêm 12 icon (gen-icons.js, 42 icon). Số chủ đề/số từ trên trang tự lấy từ dữ liệu (build.js: n.topics, n.words).
- Gói EN: 8.789 -> 57.925 từ (build-dict.js --cmu cmudict.dict --freq freq.txt, lọc kaikki theo CMUdict); ví dụ Tatoeba EN 6.698 từ. Gói data/dict ~5,2MB nén, 15MB trên đĩa.
- Bộ thử 300 từ vẫn đạt (EN 100%, JA 98,3%, KO 100%).
- JA/KO vẫn dùng JMdict common 22.671 + Wiktionary KO 35.457; chưa mở rộng.

## Cập nhật 8 — Lộ trình 7 và 30 ngày (2026-12-03, CHƯA commit)
- Trang: /ngoaingu/lo-trinh/ (VI) và /en/ngoaingu/plans/ (EN); thẻ giới thiệu ở landing + mục "Lộ trình" trên menu mọi trang. Tiến độ ở localStorage "ng-plan"; hoàn thành ngày +25 XP (7 ngày) / +20 XP (30 ngày), dùng chung XP/chuỗi ngày với khu luyện tập.
- Mỗi ngày 5 bước: (1) câu ngắn cần nhớ (nghe, đọc chậm, nghĩa Việt) (2) xây câu: chạm từ theo thứ tự (3) điền từ còn thiếu (4) tình huống thực tế nhập vai (đối tác nói, bạn nói/gõ, chấm ước lượng) (5) nhiệm vụ nói: thu âm + tiêu chí tự chấm. Hoàn thành ngày khi đủ 5 bước.
- Dữ liệu: scripts/ngoaingu/plans-src-seven.txt, plans-src-thirty.txt (VI) + plans-meta-en.txt (tiêu đề/mục tiêu/nhiệm vụ/tiêu chí tiếng Anh) -> `node scripts/ngoaingu/build-plans.js` sinh data/plans/en.json (có kiểm: đủ trường, đáp án điền từ, ≥2 lượt B). Nguồn nằm ở scripts, không sửa tay data/plans/en.json.
- Mới CHỈ có tiếng Anh; JA/KO hiện "Sắp có" (cần soạn plans-src cho JA/KO + người bản ngữ duyệt; khung đã sẵn: tab ngôn ngữ ở plan-ui.js).
- Đã kiểm: Chrome thật chạy hết một ngày bằng tự động (xây câu, điền từ, nhập vai, tiêu chí, hoàn thành, tải lại còn tiến độ), mobile 390 không tràn, Lighthouse lộ trình VI 97/100/100/100, EN 95/100/100/100.
- Bài học: KHÔNG đặt class `plan` cho body (trùng .plan thẻ gói giá của landing.css).

## Cập nhật 9 — Lộ trình JA + KO, bỏ gradient ở trang Lộ trình (2026-12-03, CHƯA commit)
- Lộ trình 7 và 30 ngày có đủ EN, JA, KO (tab ngôn ngữ ở đầu trang; tiến độ riêng từng ngôn ngữ; hash #ja-7-3, #ko-30-12).
- Nguồn JA/KO: scripts/ngoaingu/plans-src-{ja,ko}-{seven,thirty}.txt là bản dịch TỪNG DÒNG của bản Anh (cùng số S/F/D, cùng vai A/B); nghĩa Việt, tiêu đề, mục tiêu lấy từ bản Anh trừ khi dòng có nghĩa Việt thay thế; khối "@@ n" cuối file ghi đè nhiệm vụ/tiêu chí (K/KE/C/CE) cho ngày bản Anh nhắc từ tiếng Anh. `node scripts/ngoaingu/build-plans.js` sinh data/plans/{en,ja,ko}.json và kiểm khớp từng dòng.
- JA: cụm (dấu cách trong nguồn) để xếp câu, cách đọc hiragana + romaji (chỉ ghi khi câu có chữ Hán); KO: romanization viết tay. Cần người bản ngữ duyệt cả JA lẫn KO.
- Trang Lộ trình: bong bóng người học, ô ngày đang chọn, thanh bước dùng MỘT màu tím đặc (không gradient tím-cam). Gradient còn ở nút .btn của landing.css và tab ở trang từ vựng.
- Đã kiểm: Chrome thật chạy hết 5 ngày mẫu (JA 7/30, KO 7/30) không lỗi; Lighthouse lộ trình VI 94, EN 97, trợ năng 100.

## Cập nhật 10 — Kho tình huống (2026-12-03, CHƯA commit)
- Trang: /ngoaingu/tinh-huong/ (VI), /en/ngoaingu/situations/ (EN); mục "Kho tình huống" trên menu mọi trang + thẻ thứ ba ở landing; có trong sitemap.
- 26 tình huống × 3 ngôn ngữ (EN/JA/KO), mỗi tình huống 8–9 lượt thoại, 2 cụm hữu ích, trình độ A1/A2/B1, 12 chủ đề (Ăn uống, Mua sắm, Đi lại, Khách sạn, Du lịch, Sức khoẻ, Công việc, Công nghệ, Thành phố, Làm quen, Nhà ở, Học tập). Lọc theo chủ đề/trình độ/từ khoá, nút Ngẫu nhiên (ưu tiên tình huống chưa luyện), điểm cao nhất lưu ở localStorage "ng-sit" riêng từng ngôn ngữ.
- ĐỔI VAI (bạn đóng bên A, đối tác nói câu của B) và CHẾ ĐỘ KHÓ (ẩn nghĩa tiếng Việt) = tùy chọn opts của js/plan/roleplay.js: nhân đôi giá trị mỗi tình huống không cần soạn thêm.
- Nguồn: scripts/ngoaingu/sit-src-{en,ja,ko}.txt (JA/KO dịch từng dòng của EN, JA viết hoàn toàn bằng kana nên không cần cách đọc) -> `node scripts/ngoaingu/build-situations.js` sinh data/situations/{en,ja,ko}.json và kiểm khớp từng dòng/vai. THÊM TÌNH HUỐNG MỚI: thêm khối "== id|..." vào cả 3 tệp nguồn rồi chạy bộ sinh.
- practice.css: bài tập dùng chung (xây câu, điền từ, nhập vai) tách khỏi plan.css. sit.css: trang kho tình huống.
- Đã kiểm: Chrome thật chạy đủ EN thường + đổi vai + chế độ khó + JA (bank, interview) + KO (doctor), lọc, lưu tiến độ; mobile 390 không tràn; Lighthouse tình huống VI 96, EN 95, trợ năng 100.
- Chưa: gắn gợi ý "tình huống cùng chủ đề" ở bước 4 của Lộ trình; nội dung JA/KO cần người bản ngữ duyệt.

## Cập nhật 11 — Menu gọn + màn tải (2026-12-03, CHƯA commit/deploy)
- Menu: dưới 1240px các liên kết gom vào nút ☰ (theme-lang.js tạo nút; Esc/bấm ngoài để đóng) nên không tràn; cụm nút phải luôn nằm bên phải. Đã đo 4 trang × 7 độ rộng: không tràn, đúng một trong hai (menu ngang/nút ☰) hiện.
- Khối đầu danh sách tình huống có khoảng cách (nút Ngẫu nhiên không còn dính).
- Màn tải: khối .ng-loader có sẵn trong HTML (linh vật nhún + chấm) cho khu luyện tập, từ vựng, lộ trình, tình huống; js/loader.js dùng lại khi đổi ngôn ngữ/tra từ; lỗi mạng hiện thông báo + nút "Thử lại"; lần nạp thất bại KHÔNG bị lưu cache (đã sửa lỗi bấm thử lại vẫn lỗi). css/loader.css.
- Đã kiểm: giả lập tải chậm 1,8s (loader hiện, biến mất khi xong), chặn mạng rồi Thử lại (nạp lại được 26 thẻ); Lighthouse 94-99, trợ năng 100.

## Cập nhật 12 (2026-12-03)
- Menu header: đo chỗ thật (`fit()` trong theme-lang.js) thay vì breakpoint cố định; sửa tràn ngang 360px (.ng-vt). Chưa commit.
- Kho tình huống 26 → 50 (EN/JA/KO, cùng id/thứ tự); số "50" đã sửa trong i18n (sp.desc, sp.lead, vocab.sitd).
- Lộ trình bước 4: chỉ tính xong khi điểm TB ≥ 40, thấp hơn có nút "Làm lại tình huống"; luôn có link "Luyện thêm tình huống cùng chủ đề" (map day.ic → chủ đề kho tình huống, plan-ui.js `mountRp`).
- Chưa deploy (sw.js vẫn v822; khi deploy bump v823).
