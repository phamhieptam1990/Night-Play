# TRẠNG THÁI: Trung tâm Ngoại Ngữ — đọc FILE NÀY ĐẦU TIÊN khi tiếp tục
Kế hoạch: docs/PLAN-NGOAINGU-TRUNG-TAM.md · checklist: docs/CHECKLIST-NGOAINGU-TRUNG-TAM.md
Cách làm (chủ site chốt 2026-12-08): Claude chính làm "chuyên gia/người chốt", giao việc cho Agent model **sonnet**, duyệt kết quả (xem ảnh thật), cập nhật tệp này + checklist sau mỗi mốc. Không push khi chưa được bảo "deploy". Hết quota → cron tự resume sau giờ reset (00:50) và làm tiếp.

## Quy tắc cho mọi agent giao diện
- Bắt buộc tự kiểm tương phản: `NODE_PATH=<pp>/node_modules node scripts/check-contrast.js <url…> --theme=both --w=390` (+ --w=1280, --ls=ng-rp-age=kid, --click=sel) phải ra "✓ tương phản đạt"; nền ảnh/gradient tự nhìn ảnh. pp hiện ở /private/tmp/claude-501/s/899998385054/scratchpad/pp (cần -r noyargs.js với Node 26).

## Hợp đồng dữ liệu khoá học (đã chốt — mọi agent theo đúng)
- Nguồn soạn tay: `scripts/ngoaingu/course/src/<lang>/<level>.js` (module.exports = object khoá). Bộ sinh: `node scripts/ngoaingu/course/gen.js` → `landing/ngoaingu/data/course/<lang>/<level>.json` + `landing/ngoaingu/data/course/index.json`. Kiểm: `node scripts/ngoaingu/course/test-course.js`.
- Khoá: `{lang, level:"A1", title:{vi,en}, review:"draft"|"ok", units:[Unit]}`
- Unit: `{id:"en-a1-u1", n, title:{vi,en}, cando:{vi:[..],en:[..]}, review, lessons:[Lesson×5], test:{pass:0.7, items:[Item]}}`
- Lesson chung: `{id:"en-a1-u1-l1", type, title:{vi,en}, kidSkip?:bool}`; theo type:
  - `vocab`: `words:[{t, vi, en?, ipa?, ex?, exVi?}]` (8–12 từ)
  - `grammar`: `point:{vi,en}, rule:{vi,en}, examples:[{t,vi}], quiz:[Item]`
  - `listen`: `dialog:[{who:"A"|"B", t, vi}], quiz:[Item]`
  - `ai`: `goal:{vi,en}, mustUse:[chuỗi], opener:{t,vi}, persona?:id, sit?:id tình huống có sẵn, rubric:[{k, vi, en}]`
  - `task`: `kind:"speak"|"write", prompt:{vi,en}, model:{t,vi}, rubric:[{k,vi,en}]`
- Item: `{kind:"mc"|"fill"|"order"|"listen", q:{vi,en}|chuỗi, t?:câu đích, choices?:[..], a: chỉ số|chuỗi|mảng, why?:{vi,en}}`
- index.json: `{langs:{en:{levels:{A1:{units:n, review:"draft", file:"/ngoaingu/data/course/en/a1.json"}, A2:{soon:true},...}}, ja:{...}, ko:{...}}}`
- Tiến độ trình duyệt: localStorage `ng-course-v1` = `{<lessonId>:{done:1, score, at}, <unitId>:{test:score, at}}`. Tuổi dùng chung `ng-rp-age` ("kid"|"teen").

## Đang chạy
- 2026-12-08 22:20: Agent A (sonnet) GĐ0 trang Trung tâm /ngoaingu/hoc/ + trình phát bài (tpl-hoc.html, js/course/*, css/course*); Agent B (sonnet) GĐ1 EN A1: gen.js + test-course.js + chương 1–2 rồi DỪNG chờ duyệt (src/en/a1*).
- Cron tự tiếp tục: job mỗi giờ phút :57 (chỉ chạy khi phiên rảnh; chỉ sống trong phiên Claude hiện tại, tự hết hạn sau 30 ngày; đóng phiên thì mở phiên mới và nói "làm tiếp trung tâm"). Hết hàng đợi thì tự xoá job.

## Mốc đã qua
- 2026-12-09 ~01:05: deploy c73da513 (sw v913) hub + EN A1 + GĐ2. ~01:20: merge GĐ3 (346dd0ec, chưa push), migration 018 đã chạy production.

## Hàng đợi (làm theo thứ tự; xong mục nào gạch mục đó, ghi ngày)
Định nghĩa XONG một cấp: đủ chương, mỗi chương đủ 5 bài + kiểm tra chương; test-course.js ✓; trình phát chạy hết các bài trên Chrome (ảnh 390/1280, sáng/tối, trẻ em/người lớn); có bài thi cuối cấp ở máy chủ.
1. ~~GĐ0~~ xong + duyệt 2026-12-09 00:10 (nối GĐ2 cùng tab + tự tích, loa 0.6×/câu ví dụ, IPA /…/, khoá gọn, link trang chủ; tương phản ✓). CÒN: trang Mới (shots-moi chưa chụp được trang app), ng-sync tiến độ, ẩn khối tiêu đề lớn ở màn chương trên điện thoại GĐ0 trang Trung tâm (tpl-hoc.html, js/course/*, css/course*.css, course-main.js)
2. ~~EN A1 chương 1–2 + gen.js + test-course.js~~ xong + duyệt 2026-12-08 (quy ước: grammar 4 quiz, listen 4 quiz, test 12 = 4mc/4fill/2order/2listen; IPA kiểu US thống nhất; nguồn src/en/a1/uNN.js + h.js)
3. ~~EN A1 chương 3–10~~ xong + duyệt 2026-12-08 (120 từ không trùng; u04 sit đổi neighbor cho hợp trẻ em; cần người rà IPA; chương 10 hơi dày)
4. ~~GĐ2~~ xong + duyệt 2026-12-08 23:40 (vòng điểm theo bài, AI tắt vẫn tích chip + ghi tiến độ; mất AI giữa bài mới kiểm bằng đọc code) GĐ2 giáo viên AI (server/roleplay-lesson.js, js/rp/rp-lesson*.js, css/rp-lesson.css, test-rp-lesson.js) chế độ bài học (hoc-thu ?lesson=…: prompt theo goal/mustUse, chấm rubric, trả kết quả về tiến độ)
5. ~~GĐ3~~ [ĐÃ MERGE 346dd0ec + migration 018 production 2026-12-09; trước đó: XONG + duyệt 01:00, commit 2fa66732 trong WORKTREE .claude/worktrees/agent-ac0111e869f154a7f nhánh worktree-agent-ac0111e869f154a7f; 78 test ✓; đề ở server/ng-exam/, không cấp chứng chỉ khi chưa có LLM, pending_grade + regrade. MERGE sau 7:00; migration 018 production cần chủ site đồng ý] GĐ3 máy chủ: bảng Postgres + API tiến độ/thi/chứng chỉ; đề thi cuối cấp EN A1 (4 kỹ năng, đề + đáp án chỉ ở máy chủ: server/data/ng-exam/en-a1.*); trang xác minh chứng chỉ + PDF
0a. ~~UI thi cuối cấp trong hub~~ xong + merge 2026-12-09 (js/course/exam-*.js, css/course-exam.css; link chứng chỉ dùng ?m=; chưa thử server thật)
6. ~~EN A2 (10 chương) + thi cuối cấp~~ xong + merge 2026-12-09 (100 từ, đề server/ng-exam/en-a2.js; dùng chung src/en/a1/h.js; cần rà IPA/tiếng Việt; thẻ thi trong hub mới có đề A1+A2)
7. ~~EN B1 (10 chương) + thi~~ xong + merge 2026-12-09 (đề server/ng-exam/en-b1.js; cần rà IPA/tiếng Việt)
8. ~~EN B2 (10 chương) + thi~~ xong + merge 2026-12-09 (đề en-b2; dùng "got" kiểu Anh-Anh vài chỗ, cần rà) → TIẾNG ANH ĐỦ A1–B2
9. JA A1 ~~xong + merge 2026-12-09~~ (đề ja-a1; đã sửa 2026-12-09: rp-norm.js + ja-kana-map.js chuẩn hoá kanji↔kana (thêm cụm mustUse có kanji thì bổ sung bảng), hub hiện thông báo chờ duyệt (c.reviewNote)) ; A2 ~~xong + merge 2026-12-09~~ (đề ja-a2); B1 ~~xong + merge 2026-12-09~~ (đề ja-b1; vocab t là chữ Hán; rà u7 bị động, u9 kính ngữ); B2 ~~xong + merge 2026-12-09~~ (đề ja-b2; rà u2 kính ngữ, u8 である, u10 させられる) → TIẾNG NHẬT ĐỦ A1–B2 (mỗi cấp 10 chương + thi; nhãn "chờ người bản ngữ duyệt")
10. KO A1 ~~xong 2026-12-09~~ (đề ko-a1); A2 ~~xong + merge 2026-12-09~~ (đề ko-a2); B1 ~~xong + merge 2026-12-09~~ (đề ko-b1; u4 반말, u9 합쇼체 cần rà) ; B2 ~~xong + merge 2026-12-09~~ (đề ko-b2; rà 는 한 u3, 텐데 u9) → TIẾNG HÀN ĐỦ A1–B2
11. Luyện thi: EN ~~IELTS Nói/Viết 6 chương + TOEIC Nghe/Đọc 6 chương xong + merge 2026-12-09~~ (khung prep: src/<lang>/prep-<id>.js, #prep/<lang>-<id>, ẩn với trẻ em, không khoá chương, không chứng chỉ; việc dở: AI lesson prompt cố định mức A1, lối vào Luyện thi ở đầu hub). JA ~~JLPT N5–N3 9 chương xong + merge 2026-12-09~~. KO ~~TOPIK I–II 8 chương xong + merge 2026-12-09~~ → LUYỆN THI ĐỦ. Gốc: IELTS Speaking/Writing, TOEIC nghe-đọc, JLPT N5→N3, TOPIK I→II (đề tự soạn)
12. ~~GĐ7~~ xong 2026-12-09 (Lighthouse không có trên máy, đã đo tay; chữ pháp lý chứng chỉ đã sửa; lối vào Luyện thi đầu hub; AI theo cấp; ô bài viết đếm chữ): sitemap thêm trang chứng chỉ; trang Mới có mục app ngoai-ngu-trung-tam (shots-moi-app.js); ẩn hero trong chương trên điện thoại; đồng bộ tiến độ theo tài khoản (js/course/sync.js); thời gian thi theo từng đề; nút tối landing đạt tương phản. CÒN: Lighthouse, kiểm chữ pháp lý chứng chỉ; /moi/ tải đầu 232KB > 220KB (đã quá từ trước, 228KB)
13. EN C1 ~~xong 2026-12-09~~ (10 chương src/en/c1 + đề server/ng-exam/en-c1.js, 65 phút; review draft). ĐÃ NỐI hub (LEVELS có C1, thẻ cấp + thi cuối cấp C1 chạy, ja/ko C1 vẫn "sắp có"; chữ hub.title/desc/lead + c.hintAdult nói "tiếng Anh tới C1"; lưới cấp 5 cột). Giáo viên AI có mức C1 (server/roleplay-lesson.js). Chấm viết/nói thi cuối cấp giờ theo ĐÚNG cấp (server/ng-exam-llm.js rubric(level), ng-course.js truyền a.level; trước đây mọi cấp bị chấm theo A1). Nút "Chấm bài viết bằng AI" trong bài Writing khoá IELTS (js/course/lesson-task-iw.js → ielts-writing.js, đúng Task 1/2, chỉ người lớn). CÒN: cần người rà IPA/tiếng Việt/văn phong đảo ngữ (u09 "Such was…", u10 register); chưa commit/deploy (sw.js cần bump khi deploy).
14. JA/KO C1 + C2 (2026-12-09 21:xx): 8 agent soạn 40 chương (src/{ja,ko}/{c1,c2}/uNN.js; khung j.js/k.js + c1.js/c2.js đã dựng sẵn) + 4 đề server/ng-exam/{ja,ko}-{c1,c2}.js (đã đăng ký trong server/ng-exam-core.js). Sau khi đủ: `node scripts/ngoaingu/course/gen.js` (sinh data/course + index.json), `node scripts/ngoaingu/course/test-course.js`, `node scripts/ngoaingu/test-ng-exam.js`, thử hub bằng Chrome (cấp C1/C2 của ja/ko hết "sắp có"), sw bump + deploy. Nội dung draft chờ người bản ngữ.
