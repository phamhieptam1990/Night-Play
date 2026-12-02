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
