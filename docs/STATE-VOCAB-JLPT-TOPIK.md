# TRẠNG THÁI: từ vựng theo cấp JLPT + TOPIK (cập nhật 2026-12-09 19:05)

Quyết định: [PLAN-NGOAINGU-JLPT-TOPIK-CHOT.md](PLAN-NGOAINGU-JLPT-TOPIK-CHOT.md). Người dùng dặn: soạn HẾT, không hỏi lại; hết token (reset 21:00) thì tự chạy lại.

## Đã xong
- Khung `js/vocab/level-pack.js` + `level-packs-jako.js`, tab theo ngôn ngữ; đã deploy v2026.12.09-3 (N5 + TOPIK 1, 700 từ mỗi bên).
- Việc đang làm DỞ chưa commit/deploy: gỡ dòng "Bản nháp… AI soạn" khỏi giao diện (level-pack.js, vocab-cefr.js, level-packs-jako.js) và QUOTA TOPIK mới trong `scripts/ngoaingu/vocab-topik-lib.js`. Cần: thử Chrome, sw v961, commit, deploy.

## Đang chạy (đợt soạn nghĩa Việt + ví dụ, agent nền)
- JLPT: 10 agent ghi `scripts/ngoaingu/vocab-src/ja/authored/n{4,3,2,1}-NN.txt` (N4: 01–10, N3: 01–15, N2: 01–14, N1: 01–14; định dạng `w@@r@@vi@@exF@@exVi`, `-` = bỏ từ).
- TOPIK: workflow `wf_8b29f798-4ac` ghi `scripts/ngoaingu/vocab-src/ko-topik/vi/t{2..6}-NN.tsv` (theo đúng tên tệp trong `work/`).
- Tệp nào chưa có = chưa soạn. Kiểm: so danh sách `work/` với `authored/` (ja) và `vi/` (ko).

## Cách tiếp tục khi phiên mới / hết token
1. Liệt kê tệp còn thiếu (ja: work/n*-NN.tsv không có authored/n*-NN.txt; ko: work/t*-NN.tsv không có vi/t*-NN.tsv). Giao agent soạn phần thiếu, mỗi agent ~5 tệp, KHÔNG chạy build/work song song.
2. Khi đủ: `export PATH=~/.nvm/versions/node/v20.20.0/bin:$PATH; export JMDICT_XML=<scratchpad>/jm/JMdict_e` (nếu mất tệp thì tải lại JMdict_e.gz từ edrdg.org), rồi
   - `node scripts/ngoaingu/build-vocab-jlpt.js build N5,N4,N3,N2,N1` + `node scripts/ngoaingu/check-vocab-jlpt.js N4` … (mỗi cấp)
   - `node scripts/ngoaingu/build-vocab-topik.js build` + `check-vocab-topik.js`
   - JLPT thiếu quota (700/1100/1000/1000) thì soạn thêm file work kế tiếp; TOPIK 2 chỉ có 215 từ theo nguồn (cấp A=982 từ), cân lại cách chia nếu muốn đều hơn.
3. Thử Chrome thật (theme sáng + tối, `scripts/check-contrast.js`), sw tăng, commit, tag, push, build, `wrangler deploy` (Node 20; không có cờ --tag).
4. Việc sau: ghi công trong trang `nguon-du-lieu`, rà người bản ngữ, nối sổ từ/ôn tập.

## Ghi chú 19:15
- Agent N4 (n4-06..10) bỏ 295/500 từ (tên riêng, chữ Hán đơn, danh từ gốc động từ, từ cổ) → tỷ lệ giữ chỉ ~40%. Quota JLPT (N4 700, N3 1100, N2 1000, N1 1000) có thể chưa đủ với 10–15 tệp work: sau khi build, nếu thiếu thì giao soạn tiếp các tệp work kế (n4-11…n4-21, v.v.; work có sẵn 3× quota ứng viên).

## Ghi chú 19:40 — TOPIK XONG dữ liệu
- 10 agent soạn xong; chia lại cấp tuần tự theo QUOTA (1:700, 2–5: 1000, 6: 901 = phần còn lại) trong vocab-topik-lib.js; `build-vocab-topik.js build` + `check-vocab-topik.js` ✓ 5601 từ. Chưa commit/deploy.
- Còn: JLPT (chờ N1 1/3 `n1-01..05`, N4 bù `n4-11..14`; rồi build N5..N1 + check), nút "Xem thêm (60)" đã bỏ dấu +, rồi thử Chrome + sw v961 + commit + deploy.

## Ghi chú 20:00 — dữ liệu XONG, chờ deploy
- JLPT N5–N1: 4.500 từ, check ✓. TOPIK 1–6: 5.601 từ, check ✓. Phân trang (js/pager.js + css/pager.css) thay "Xem thêm" ở từ vựng theo cấp và rp-list.js; thanh trang ở TRÊN cùng, canh phải. Đã commit local (sw v961), CHƯA push/deploy (cần người dùng nói "deploy": tăng package.json version, tag, push, build, wrangler deploy).
- Việc sau: ghi công trang nguon-du-lieu, rà người bản ngữ, nối sổ từ/ôn tập.
