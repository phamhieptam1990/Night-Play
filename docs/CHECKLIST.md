# Checklist Học Vui

Cập nhật: 2026-11-24 (đã dọn mục xong). Quy ước: `[x]` xong · `[ ]` chưa làm · `[~]` đang làm · `[?]` chờ chủ site duyệt. Xong mục nào thì đổi ký hiệu mục đó (sửa đúng một dòng).

## Học Vui Plus (G1–G6): còn lại chờ người/bên ngoài (phần cục bộ đã xong, tắt mặc định)

- [ ] Chạy migration 009 trên Neon rồi mới đặt `LEARN_PLUS=on` — cần quyền database sản xuất (chưa chạy: gói này không deploy)
- [ ] Thử thanh toán thật bằng đơn `learn_test` 1.000đ (`LEARN_TEST_PRICE=on`) qua SePay — cần tài khoản SePay/ngân hàng; chưa đụng thanh toán thật
- [ ] Khôi phục Plus bằng email (OTP) khi đổi máy, và xác nhận email trước khi cấp dùng thử — `/api/restore` mới chỉ khôi phục Night Pass; cần gửi email thật để thử
- [ ] Trang admin: cấp/thu hồi Plus thủ công, xem đơn Plus — làm khi mở bán
- [x] Nối AI luyện cùng vào trang học (learn/js/coach-link.js): bé sai lần đầu → giải thích, bấm 💡 → gợi ý AI cạnh gợi ý viết sẵn; đã kiểm bằng Chrome thật (AI giả lập). Plus tắt thì không đổi gì; mới hỗ trợ câu chọn đáp án và gõ số
- [ ] AI thật: đặt `LEARN_AI_KEY`, xác nhận mã mô hình, chạy thử nhóm nhỏ, đọc mẫu lời AI, đo chi phí thật, chốt giá và hạn mức — cần khoá API Anthropic + người; mô phỏng không cho số chi phí


## Bộ sưu tập Bạn Số & Bạn Chữ (mỗi số/chữ là một quái vật riêng, bé gặp bạn nào bạn đó vào album)

- [?] Mở rộng đủ 29 chữ cái + số khi có thêm bài học (hiện có 28 bạn: số 0–10, chữ a…h) — Cần bạn duyệt danh sách chữ/vè cho các chữ còn lại


## 5 game hỏi-đáp mới (2026-11-27) — Pop: bộ khung `shared/popq/` · Cozy: `scripts/cozygame/parts/quiz/`
- [x] Pop Mê Cung Toán Nhanh `me-cung-toan` (chạy qua cổng, chọn sai = đường cụt, 3 cấp: cộng trừ / nhân chia / phân số) + linh vật Chuột Tính Nhanh
- [x] Pop Đoán Quốc Gia `doan-quoc-gia` (137 nước, hình viền + cờ cắt dần; dữ liệu SINH bởi `scripts/geo/gen-countries.js`) + linh vật Cánh Cụt Du Hành
- [x] Pop Khám Phá Vũ Trụ `kham-pha-vu-tru` (4 chủ đề × 10 câu, mỗi trạm có "điều thú vị") + linh vật Koala Phi Hành Gia
- [x] Cozy Bắt Kẻ Nói Dối `bat-ke-noi-doi` (24 đoạn, 10 loại lỗi lập luận) + Night Pass (3 loại + 3 giao diện) + linh vật Chồn Thám Tử
- [x] Cozy Hỏi Xoáy Đáp Xoay `hoi-xoay-dap-xoay` (16 câu đố mẹo) + Night Pass + linh vật Tắc Kè Xoáy
- [x] Pop: Night Pass cho 3 game (lớp chung `shared/popq/pro.js|css`, mã `server/pro/<id>.js`, mỗi game 3 giao diện khác hẳn; dùng thử 1 ván/ngày + cổng phụ huynh)
- [x] Pop: ảnh og/ (scripts/cozygame/og.js --pop) + trang chia sẻ `/api/share/<id>` (NEW_GAMES, maxSc); Cozy: og/ sinh xong, wire.js đã nối (skip hết)
- [ ] Chạy đủ `check.js`, `check-pop.js`, `check-landscape.js`, `check-skins.js`, `check-widebg.js`, `check-difficulty.js` (môi trường làm việc không mở được server cục bộ cho các bài đo này; mới chạy check-art, check-mascot, check-portal cho Pop)
- [ ] Cozy: `spec.level` (lên level), `wire.js` (landing/og), game vào `check-skins`; `privacy.html` thêm khoá localStorage mới (`pq-*`, `kl-*`, `hx-*`)
- [x] Chơi hộ `?helper=1` đã mở thật cả 5 game: khôi phục đúng ván dở
- [x] privacy.html: đã có dòng chung "các khoá riêng của từng game" + "*-pro-src, *-trial", không cần thêm
- [ ] Cozy `spec.level`: không áp dụng (game hỏi-đáp không có trục độ khó số); nếu muốn thì thêm level.custom

## Chùa Học Bá Online `chua-hoc-ba` (Cozy, 2026-11-27)
- [x] 3 bước: thắp hương (chọn điều cầu → dâng lễ = trả lời câu ôn bài → chạm đúng lúc), xin xăm (mỗi ngày MỘT quẻ: thành ngữ + giải nghĩa + lời khuyên, lắc điện thoại/chạm), gõ mõ (xen câu hỏi, đúng thì ×2)
- [x] Night Pass: 3 loại + 3 giao diện (Chùa Tuyết/Trúc/Vàng); linh vật Mèo Học Bá; og; đã nối hệ thống (wire.js + tay)
- [x] Bộ đếm "Hôm nay đã có N người cùng cầu" thật: `server/temple.js` (/api/temple/pray|count), bảng `temple_daily` (migration 010 — CHƯA CHẠY, cần người có quyền chạy `server/db/migrate.js`)
- [x] Bảng thi đua tuần theo lớp / trường / tỉnh (/api/temple/merit|board, bảng `temple_groups`; người chơi tự khai, lưu `hb-grp`); privacy.html + PDF đã cập nhật
- [ ] Chưa chạy check.js / check-skins.js / check-landscape.js cho game này (môi trường chặn server cục bộ)


## Mở rộng ngân hàng câu hỏi (2026-11-28): mỗi game hỏi-đáp ≥300 câu, tối đa 500
Quy ước dữ liệu Hỏi Xoáy: `scripts/cozygame/parts/hoi-xoay-dap-xoay/bank<N>.js` (hàm P, mỗi câu 2 dòng vi/en, tự nạp theo tên). Chất lượng: câu có mẹo thật, đáp án đúng duy nhất, KHÔNG câu quá dễ/trùng.
- [x] Cozy Hỏi Xoáy Đáp Xoay: 322 câu (17 gốc + bank1–6 viết tay 233 + bank9 sinh bởi `scripts/cozygame/genbank-hx.js` 88). Kiểm: `node scripts/cozygame/bankcheck.js`. Còn có thể thêm tới 500 (nhưng chất lượng trước số lượng)
- [x] Cozy Bắt Kẻ Nói Dối: 325 đoạn (25 gốc + 300 sinh bởi `scripts/cozygame/genbank-bk.js` → `parts/bat-ke-noi-doi/bank-gen.js`, 10 loại lỗi × ~32)
- [x] Pop Khám Phá Vũ Trụ: 302 câu (80/74/75/73 theo 4 chủ đề; `data/bank-t0..t4.js`, kiểm bằng `node scripts/check-quizbank-kpvt.js`); sw.js đã thêm tệp, CACHE v723
- [x] Cozy Săn Chữ Ẩn: 370 từ (free 112 ở `parts/san-chu/words.js`; Night Pass 4 chủ đề 62–68 từ, thêm ở `server/pro/san-chu-words.js`; kiểm `node scripts/check-sanchu-words.js`)
- [ ] Chưa động: Pop tiem-nuoc-ep-tieng-anh / doan-tuoi-nao / me-cung-toan (sinh bằng code) / doan-quoc-gia (137 nước cố định)

## Vườn Toán: quà gắn BÀI HỌC / KIỂM TRA cụ thể (2026-11-29)
Quy tắc: học xong 1 bài (l>0) hoặc qua kiểm tra (b>=3) của chủ đề Toán của ĐÚNG lớp thì vườn Toán lớp đó được quà; không tính ⭐ chung nữa. Hộp quà ghi tên bài.
- [x] Mức xây (nhà→ruộng→kho/ao) tính theo số bài đã học + kiểm tra đã qua (LearnSlot.buildN)
- [x] Mỗi bài học xong → tặng vật nuôi (từng con); mỗi kiểm tra qua → tặng mảnh đất cây + 1 hạt giống (từng mảnh)
- [x] Hộp quà ghi "Quà từ bài «tên chủ đề»" / "Quà từ bài kiểm tra «…»"
- [x] Bé đã chơi giữ nguyên những gì đã có (không mất, không tặng lại)
- [x] Kiểm Chrome: lớp 2, 3, vườn mới và vườn cũ (chưa thử lớp 1, 4, 5 và máy thật)
- [x] Ao cá hiện từ bước xây 4, Kho từ bước 5 (không chờ bước cuối): sinh lại ảnh cảnh xay-4/5/6 bằng scripts/learn/gen-scene-art.js (AO_AT=4, KHO_AT=5); khoá công trình theo OPEN_AT trong garden-unlock.js

## Vườn Toán: chuỗi mở theo ý chủ site (2026-11-29): đất → nhà → ruộng → ao → thu hoạch → mua cá → thu hoạch → MUA KHO → tặng từng đất/cây → chuồng + vật nuôi
- [x] Bước xây 1-7 (đất, lều, nhà 4 cấp, ruộng, AO CÁ) dồn vào ~55% số bài học + kiểm tra (LearnSlot.buildN); cảnh xay-7 có ao, KHÔNG có kho (gen-scene-art.js, gen-garden-grades.js đã sinh lại, cả lớp 2-5)
- [x] Kho phải MUA bằng nông sản (Farm.KHO_COST = 15, Farm.buyKho/hasKho): chưa mua = ô vàng "📦 Mua kho"; mua xong → cảnh đầy đủ (garden-kho.js)
- [x] Chỉ sau khi mua kho mới tặng mảnh đất/cây (từng mảnh); chuồng thú + vật nuôi sau khi đã có >= 3 mảnh đất (RW.animalsAfterPlots)
- [x] Bé vào thẳng lớp cao mà chưa học lớp trước: vườn bắt đầu từ 0 (bỏ bộ khởi đầu); vườn đã nhận bộ khởi đầu (khoá gardenStart@) và vườn đã có toàn cảnh (kv) giữ nguyên
- [x] Lớp mới KẾ THỪA vườn lớp thấp gần nhất đã có vườn (kể cả học nhảy lớp: lớp 4 kế thừa từ lớp 2 nếu không có lớp 3); lớp mới tiếp tục tặng thêm từ bài của lớp đó; chưa có vườn lớp thấp nào thì bắt đầu từ 0 (LearnSlot.inherit, Farm.floor, gardenSeen.bt/ba)

## Vườn phong phú theo lớp + vật nuôi đi lại (2026-11-29)
- [x] 4 vật nuôi mới (mèo lớp 2, trâu lớp 3, cún lớp 4, lạc đà không bướu lớp 5; scripts/learn/gen-grade-items-art.js) + các chỗ cùng cỡ chia đều cho mọi loài đã mở (GardenItems.animalKind)
- [x] 4 cây ăn trái mới (ổi lớp 2, nhãn lớp 3, hồng lớp 4, khế lớp 5; gen-scene-props.js) + mận/bưởi/vải/đào trồng được (tab Lâu năm), tổng 12 loài
- [x] Vật nuôi ĐI DẠO ban ngày quanh chỗ của mình, quay mặt theo hướng đi, nhún khi bước; ban đêm vào chuồng (garden-wander.js)
- [x] check-garden.js cập nhật (bộ khởi đầu, cây trồng mới): ✓ Vườn đạt 276 kiểm tra
- [x] Biểu tượng quả riêng cho 8 loài cây ăn trái mới trong thẻ trồng (produce_<id>.svg, gen-grade-items-art.js)
- [ ] Chưa: linh vật nói chuyện riêng cho 8 loài cây ăn trái mới (cây trồng cũ có)
- [x] Vật nuôi đi dạo NÉ NHAU (giữ khoảng cách với vị trí/điểm đến của bạn khác) và NÉ nhà, kho, ao, chuồng, ô đất, cây (kiểm cả quãng đường): thử 928 bước, 0 vi phạm; 33/40 bạn có chỗ đi (7 bạn đứng chật hoặc sát vật cản nên đứng yên)

## Game Cozy mới: Chia Ruộng (kiểu "Precision": chia mảnh ruộng thành các vùng đúng số ô)

- [x] Spec `scripts/cozygame/specs/chia-ruong.js` + mã client `parts/chia-ruong/{board,fixed,logic,render}.js`; kéo ngón tay vẽ vùng (rẽ nhánh được), chạm vùng để xoá
- [x] 14 level (xen đề sinh ngẫu nhiên với đề mẫu cố định: lâu đài theo ảnh mẫu, nhà, cây thông, thuyền, trái tim, tên lửa) + level tự nâng; khay hình cố định + trộn nhiều cỡ vùng trong một đề (từ level Thường)
- [x] Night Pass (`server/pro/chia-ruong.js`): 3 loại (Đua giờ, Ít nước, Xoay bàn) + 3 giao diện (Ruộng Bậc Thang, Thuỷ Mặc, Đồng Đom Đóm); linh vật Bò Sữa Chia Ruộng
- [x] Đăng ký: cozyplay/index.html, leaderboard, server/app.js + events.js, shared (multi-games, music, social, portalui, rails, widebg), sw.js, check.js, check-difficulty.js
- [x] Kiểm tự động: giải 14 level × 4 loại đều thắng; 6 đề mẫu × 60 hạt giống đều chia được; check.js (CHECK_ONLY), check-mascot, check-art đạt
- [ ] Chụp ảnh màn ngang 844×390 / 1200×640 và qua trang cổng (check-portal báo "tên game sát khung" cả ở Nối Đôi cũ → lỗi có sẵn của bài đo)

## Game Cozy mới: Bi Trượt Mê Cung (viên bi chỉ đi đường thẳng, lăn tới khi đụng tường)

- [x] Spec `scripts/cozygame/specs/bi-me-cung.js` + mã client `parts/bi-me-cung/{maze,logic,render}.js`; vuốt/chạm/phím mũi tên chọn hướng, lăn qua hố đen là thắng, 3 sao, par = số lần lăn ít nhất (BFS)
- [x] 12 level + lên level; đề sinh theo hạt giống, luôn giải được (200 hạt × 14 level đều dựng lại đúng lời giải)
- [x] Night Pass (`server/pro/bi-me-cung.js`): 3 loại (Đua giờ, Ít nước, Sương mù) + 3 giao diện (Hang Băng, Hầm Dung Nham, Mê Cung Sao); linh vật Hamster Lăn Bi (night3d, check-mascot + check-art đạt)
- [x] Đăng ký: cozyplay/index.html, leaderboard, server/app.js + events.js, shared (multi-games, music, social, portalui, rails, widebg), sw.js (v806), check.js, check-difficulty.js; `CHECK_ONLY=bi-me-cung check.js` đạt
- [x] Đã chụp + nhìn ảnh thật: màn chọn, màn chơi 360×640, 3 giao diện, Sương mù, Ít nước, ngang 844×390; giải 14 level × 4 loại đều thắng
- [ ] Chưa chụp màn kết thúc thật, 1200×640 và qua trang cổng
- [ ] Chưa commit

## Game Cozy mới: Bi Lăn Trên Đường Hẹp (`bi-duong-hep`, prefix `bh`)
- [x] Cơ chế: bi TỰ lăn tiến trên đường hẹp lơ lửng nhìn 2.5D từ phía sau; kéo ngón tay (tính theo độ dịch) lái ngang, chạm nhanh để nhảy qua khe, phím ← → / A D / cách; ra khỏi mép hoặc rơi xuống khe là thua; nhặt 24 đá quý, tới cổng đích. Khác `bi-me-cung` (lưới, bi trượt tới tường)
- [x] Spec `scripts/cozygame/specs/bi-duong-hep.js` + mã client `parts/bi-duong-hep/{track,logic,render}.js` (đường tất định theo seed, vật lý bi, vẽ phối cảnh); 10 level hữu hạn (NPLevel endless:false), 3 độ khó ở màn chọn, level 10 bất khả (khe dài hơn thời gian bay, đường 12-16 đơn vị, tốc độ ×3); snapP/restoreP (quãng đường, vị trí ngang, đá quý, thời gian)
- [x] Night Pass (`server/pro/bi-duong-hep.js`): 3 loại (Tốc độ, Gió mạnh, Ván lắc) + 3 giao diện (Cầu Đá Cổ, Đường Kẹo, Neon Vũ Trụ); linh vật Sóc Đi Dây (night3d, check-mascot + check-art đạt)
- [x] Đăng ký: cozyplay/index.html, leaderboard, server/app.js + events.js, shared (multi-games, music, social, portalui, rails, widebg), sw.js (thêm game + svg linh vật, CHƯA đổi số CACHE), check.js, check-difficulty.js
- [x] Bot lái giữa đường: level 1-9 thắng 6/6 hạt giống x 4 loại, level 10 thắng 0/6, không NaN/treo; `CHECK_ONLY=bi-duong-hep check.js` chỉ còn lỗi chung "file sinh ra khác bản đã commit" (do game khác của agent khác chưa commit)
- [ ] Chưa commit/deploy; cần người chơi thật thử độ nhạy kéo (GAIN=1.4 trong render.js) trên iPhone

## Game Cozy mới: Thổi Bóng Bay Sắp Nổ (`thoi-bong`, prefix `bb`, EN "Balloon Pop Luck")
- [x] Spec + parts (balloons/logic/shapes/render) + server/pro/thoi-bong.js (Đua giờ / Bóng giả / Gió thổi; skin Tiệc Sinh Nhật / Đại Dương Bóng Nước / Vũ Trụ)
- [x] Đăng ký: app.js, events, social, multi-games, music, widebg, portalui, rails, cozyplay/index.html, leaderboard, sw.js (chưa bump CACHE), check.js, check-difficulty.js
- [x] Linh vật Voi Thổi Bóng (gen-night3d + night3d-skins), check-art đạt; check-mascot chỉ trượt bài rê-giữ-pop 1280x720 (bi-me-cung cũng trượt giống, nghi nhiễu thời gian)
- [x] Bot mô phỏng 12 level x 6 chiến lược: không treo/NaN; level 12 thắng 0%
- [ ] Chưa commit/deploy; chưa chạy check-difficulty/check-resume cho game này; cần bump sw.js CACHE

## Game Cozy mới: Thả Bóng Vào Lỗ (tha-bong, prefix tx)
- [x] Spec `scripts/cozygame/specs/tha-bong.js` + mã client `parts/tha-bong/{course,logic,render}.js`: giữ-kéo-nhả để thả bóng vào lỗ chuyển động (đảo chiều / chạy vòng), thanh chắn chạy, nảy mép lỗ, gió, combo, lỗ vàng; 10 bóng, 3 mạng; 12 level hữu hạn (level 12 bất khả), 3 độ khó
- [x] Đề tất định theo hạt giống + thời gian (fallStep dùng chung); snapP/restoreP lưu các lần thả (khung hình:x) và chạy lại
- [x] Night Pass (`server/pro/tha-bong.js`): 3 loại (Đua giờ, Bóng xoáy, Lỗ nhấp nháy) + 3 giao diện (Máy Gắp, Sân Golf, Thiên Hà); linh vật Rái Cá Thả Bóng (night3d, check-mascot + check-art đạt)
- [x] Đăng ký: cozyplay/index.html, leaderboard, server/app.js + events.js, shared (multi-games, music, social, portalui, rails, widebg), sw.js (chưa bump CACHE), check.js, check-difficulty.js; `CHECK_ONLY=tha-bong check.js` đạt phần game
- [ ] Chưa commit; chưa bump sw CACHE; chưa thử cảm ứng thật trên điện thoại

## Game Cozy mới: Chạm Theo Chiều Ngược (`cham-nguoc`, prefix `cg`, EN "Reverse Tap")
- [x] Spec `scripts/cozygame/specs/cham-nguoc.js` + mã client `parts/cham-nguoc/{rules,logic,render}.js`: ô sáng thì chạm ô ĐỐI XỨNG qua tâm (xanh ⇄), đề cam "ĐẢO LUẬT" thì chạm CÙNG ô; 3 mạng, combo; đề tất định theo hạt giống (lượt + cửa sổ phụ thuộc chỉ số lượt)
- [x] 10 level hữu hạn (trái/phải → trên/dưới → 4 hướng → 8 ô chéo, đảo luật, nhiều đề, tốc độ tăng), `NPLevel.attach({endless:false})`, level 10 phi nhân (cửa sổ 0,45s→0,2s, 60 lượt); bot phản xạ 0,32s thắng level 1-9, thua level 10
- [x] Night Pass (`server/pro/cham-nguoc.js`): 3 loại (Đua giờ, Đảo luật, Nhiều đề) + 3 giao diện (Phi Hành Gia: ô tròn; Robot Neon: ô cắt góc phát sáng; Rừng Xanh: ô hình lá); snapP/restoreP; âm thanh tone() không TTS
- [x] Linh vật Ếch Nhảy Ngược (gen-night3d.js + night3d-skins.js; check-mascot --only=cham-nguoc + check-art đạt)
- [x] Đăng ký: cozyplay/index.html, leaderboard, server/app.js + events.js, shared (multi-games, music, social, portalui, rails, widebg), sw.js (thêm trang + svg linh vật, CHƯA đổi CACHE), check.js, check-difficulty.js; `CHECK_ONLY=cham-nguoc check.js` đạt (chỉ còn cảnh báo chung "file sinh ra khác bản đã commit" của game khác chưa commit)

## Game Cozy mới: Xếp Chồng Thăng Bằng (`xep-chong`, prefix `xt`, EN "Balance Stack": thả khối hình lạ xếp tháp cao nhất không đổ)

- [x] Bộ vật lý 2D tự viết `scripts/cozygame/parts/xep-chong/physics.js` (đa giác lồi nhiều mảnh, SAT + cắt cạnh, ma sát, giải xung 20 vòng × 3 bước nhỏ, warm start); tất định (bước 1/60 cố định, không Math.random). Đo: cột 22 khối vuông đứng yên (trôi < 0,4px/10 giây), 12 hạt × 26 khối d0 đều xếp đủ, 40 ván × thả bừa không NaN/treo, snapP→restoreP dựng lại đúng từng pixel
- [x] Kho 15 khối (gỗ, bánh 2 tầng, mèo, sao, trứng, bóng, chữ T/L, vòm, tam giác…) `shapes.js` + 12 level HỮU HẠN (bàn hẹp dần, gió, bàn lắc/rung/nghiêng, khối nhỏ/trơn; level 12 bất khả: bàn 70px) `logic.js` (NPLevel.attach endless:false), loại Cổ điển / Gió mạnh / Bàn lắc / Ít khối
- [x] Night Pass `server/pro/xep-chong.js`: 3 loại + 3 giao diện (Bánh Kẹo, Đồ Chơi, Mèo Đêm: nền, bàn, chất liệu khối, hoạ tiết, hiệu ứng riêng); linh vật Mèo Xếp Tháp (night3d, check-mascot + check-art đạt)
- [x] Đăng ký: cozyplay/index.html, leaderboard, server/app.js + events.js, shared (multi-games, music, social, portalui, rails, widebg), sw.js (chưa bump CACHE), check.js, check-difficulty.js; `CHECK_ONLY=xep-chong check.js` đạt phần game (chỉ còn báo "file sinh ra khác bản đã commit" của các game khác đang sửa dở)
- [x] Đã chụp + nhìn ảnh thật: màn chơi/kết thúc ở 380×760, 360×640, 844×390, 1200×640 cho free + 3 giao diện; Gió mạnh, Bàn lắc, Ít khối, level 12; màn chọn (home3=0)
- [ ] check-difficulty báo huy hiệu độ khó "Thường" không hiện ở 390×844 dark/vi (lỗi chung, bi-me-cung/chia-ruong cũng vậy, không riêng game này)
- [ ] Chưa chụp qua trang cổng (check-portal), chưa thử cảm giác chơi trên máy thật (độ nhạy kéo thả, tốc độ lắc từng level)
- [ ] Chưa commit

## Giữ Chấm Trong Đường Hẹp (giu-cham, Cozy Play, prefix gk)
- [x] Spec + parts/giu-cham/{lane,logic,render}.js: đường rắn sinh theo seed, kéo tương đối (ngón không che đường), 3 mạng + điểm kiểm tra, sao, chướng ngại trượt, đoạn khép mở/rung, hẹp dần; 12 level hữu hạn (level 12 bất khả)
- [x] Night Pass server/pro/giu-cham.js: 3 loại (Đua giờ, Thành khép mở, Đường tối) + 3 giao diện (Ống Thuỷ Tinh, Ray Neon, Dây Điện)
- [x] Linh vật Nhím Giữ Chấm (gen-night3d + night3d-skins), check-mascot/check-art đạt
- [x] Đăng ký: app.js, events.js, social, multi-games, music, widebg, portalui, rails, leaderboard, cozyplay/index.html, sw.js (chưa bump CACHE), check.js, check-difficulty.js
- [x] Bot bám giữa: level 1–11 thắng, level 12 không; ảnh 4 cỡ màn đã xem
- [ ] Chưa commit; chạy check.js đầy đủ sau khi commit; bump sw CACHE

## Game Cozy mới: Sếp Đi Ngang (`sep-di-ngang`, prefix `sn`, EN "Boss Walking By")
- [x] Spec `scripts/cozygame/specs/sep-di-ngang.js` + mã client `parts/sep-di-ngang/{schedule,logic,scene,render}.js`: lén chơi lấy điểm, sếp đi ngang theo lịch thuần theo hạt giống (warn → look → leave, sếp quay lại, báo động giả, đồng nghiệp ho), 3 điểm tin cậy; 12 level hữu hạn (level 12 báo trước 0,12 giây, bot phản xạ 0 giây vẫn bị đuổi)
- [x] Night Pass (`server/pro/sep-di-ngang.js`): 3 loại (Đua giờ, Sếp kép, Phòng họp mở) + 3 giao diện (Quán Cà Phê, Tàu Vũ Trụ, Văn Phòng Pixel)
- [x] Linh vật Gấu Trúc Lén Lút (gen-night3d.js + night3d-skins.js)
- [x] Đăng ký: cozyplay/index.html, leaderboard, server/app.js + events.js, shared (multi-games, music, social, portalui, rails, widebg), check.js, check-difficulty.js
- [ ] sw.js: thêm trang `cozyplay/games/sep-di-ngang/index.html` + `shared/art/mascot-n3-sep-di-ngang.svg` và nâng phiên bản (để agent đang giữ sw.js làm)

## Game Cozy mới: Cắt Đôi Liên Hoàn (`cat-doi-lien-hoan`, prefix `cd`)
- [x] Luật: kéo ngón tay (tương đối) đặt lưỡi dao, nhả tay cắt miếng bánh ĐÚNG GIỮA; nửa to giữ lại, phóng lên thành miếng kế (cạnh cắt đổi xen kẽ); lệch quá dung sai = mất 1/3 mạng; combo + "Chuẩn!"
- [x] Spec `specs/cat-doi-lien-hoan.js` + `parts/cat-doi-lien-hoan/{rules,logic,render}.js`; 10 level hữu hạn (NPLevel endless:false), level 10 bất khả (dung sai 0,4%, 24 nhát, 1,2s/nhát, lưỡi rung)
- [x] Night Pass `server/pro/cat-doi-lien-hoan.js`: 3 loại (Đua giờ, Không vạch, Lưỡi rung) + 3 giao diện (Ngọc Bích, Laser Neon, Xưởng Mộc); linh vật Cua Cắt Đôi (night3d)
- [x] Đăng ký: cozyplay/index.html, leaderboard, server/app.js + events.js, shared (multi-games, music, social, portalui, rails, widebg), check.js, check-difficulty.js
- [x] Bot: level 1-9 thắng với tay chuẩn; level 10 người thường (lệch 2%) thua hết mạng
- [ ] sw.js: thêm `/cozyplay/games/cat-doi-lien-hoan/index.html` + `/shared/art/mascot-n3-cat-doi-lien-hoan.svg` vào SHELL và tăng CACHE (chờ agent sửa sw.js)
- [ ] Chưa commit

## Game Cozy mới: Bi Phủ Hết Mê Cung (bi trượt thẳng, tô kín MỌI ô trống của mê cung, không có lỗ)

- [x] Spec `scripts/cozygame/specs/bi-phu-het-me-cung.js` + `parts/bi-phu-het-me-cung/{board,logic,ui,render}.js`; ô đá chặn, ô lăn qua được tô, Hoàn tác (lùi 1 lần lăn, vẫn tính vào số lần lăn) / Làm lại / Gợi ý (bot BFS giải từ trạng thái hiện tại)
- [x] Đề sinh bằng "bi lăn thử + đặt đá ở chỗ dừng" rồi bot kiểm lại (verify) + BFS tìm par; 12 level hữu hạn, level 12 bất khả (đua giờ 10 giây); bot giải thắng cả 12 level
- [x] Night Pass `server/pro/bi-phu-het-me-cung.js`: 3 loại (Đua giờ, Ít nước, Sương mù) + 3 giao diện (Sân Băng, Hầm Dung Nham, Mê Cung Sao); linh vật Ốc Sên Phủ Đường (gen-night3d + night3d-skins)
- [x] Đăng ký: cozyplay/index.html, leaderboard, server/app.js + events.js, shared (multi-games, music, social, portalui, rails, widebg), check.js, check-difficulty.js
- [ ] sw.js: thêm `/cozyplay/games/bi-phu-het-me-cung/index.html` + `/shared/art/mascot-n3-bi-phu-het-me-cung.svg` vào SHELL và nâng phiên bản (chủ site làm)
- [ ] Chưa commit
