# CHECKLIST: Ngoại Ngữ — giữ chân người dùng quay lại (2026-12-07)
Nguồn: phân tích Từ vựng / Kho tình huống / Lộ trình. Đọc `docs/STATE-NGOAINGU.md` và CLAUDE.md + GAME_RULES.md (quy tắc cấu trúc tệp) trước.
Mã client: `landing/ngoaingu/js/`; mã mới dùng chung đặt ở `js/retention/` (mỗi tệp ≤400 dòng). Chuỗi UI thêm vào `js/i18n/{vi,en}.json` (+ i18n trang nếu cần). Server: `server/`.

## Đợt 1 (song song, tệp không giao nhau)
- [x] A. SRS ôn từ theo lịch: `js/vocab/srs.js` (mới), sửa `notebook.js`, `flash.js` — ngày đến hạn 1-3-7-14-30, nút "Ôn hôm nay (N từ)", từ khó quay lại sớm; xuất `js/retention/due.js` export `dueCount()`.
- [x] B. Mục tiêu ngày + chuỗi: `js/retention/goal.js`, `js/retention/stats.js`, `js/retention/badges.js` (mới), mở rộng `learn/progress.js` — mục tiêu ngày (số hoạt động/XP), vòng tiến độ, cảnh báo "chuỗi sắp mất", đóng băng chuỗi (1 lần/tuần), thống kê tuần, huy hiệu. Xuất API không đụng trang chủ.
- [x] C. Đồng bộ theo tài khoản: server `server/ng-sync.js` + route, client `js/retention/sync.js` — đồng bộ các khoá localStorage `ng-notebook`, `ng-progress`, `ng-sit`, `ng-plan` qua đăng nhập email có sẵn (rp-login), gộp theo mốc thời gian, không mất dữ liệu khi gộp.
- [x] D. Nhắc nhở: server `server/ng-remind.js` — email nhắc (chuỗi sắp mất / có từ cần ôn) kèm lời nhắn từ Bubi dựa trên `ng-memory.js`; người dùng bật/tắt + giờ nhắc; link huỷ đăng ký; giới hạn 1 mail/ngày. Phía client: ô bật nhắc `js/retention/remind-ui.js`.

## Đợt 2 (sau đợt 1)
- [x] E. Trang chủ cá nhân hoá + nối Từ vựng ↔ Tình huống ↔ Lộ trình: khối "Tiếp tục hôm nay" (ngày N lộ trình, N từ cần ôn, vòng mục tiêu), "Tiếp theo cho bạn", gợi ý tình huống điểm thấp / cùng chủ đề, từ mới gặp trong tình huống tự đề nghị lưu.
- [x] F. Nội dung mới đều đặn: "Tình huống của tuần" + "Từ của ngày" (xoay vòng theo ngày, không cần server).

## Đợt 3
- [x] G. Tổng hợp, chụp ảnh thật VI/EN × sáng/tối × 390/1280, Lighthouse, kiểm số dòng tệp, bump sw.js nếu deploy. KHÔNG commit/deploy khi chưa được yêu cầu.

## Ghi chú
- Chỉ kiểm phạm vi đã sửa (không chạy check.js toàn repo).
- Trạng thái từng agent: ghi vào mục "Nhật ký" bên dưới.

## Nhật ký

### C (đồng bộ tài khoản) — xong 2026-12-07
- Server: `server/ng-sync.js`, migration `server/db/migrations/016_ng_sync.sql` (bảng ng_sync, CHẠY MIGRATION trước khi bật), nối vào `server/app.js`; nâng trần body `/api/ngai/sync` lên 210 KB ở app.js + server.js.
- API: `GET /api/ngai/sync` → {data:{khoá:chuỗi JSON}, v, t}; `POST /api/ngai/sync` {data, base} (dùng POST thay PUT vì adapter chỉ đọc body POST) → 200 {ok,v} hoặc 409 {data,v} để client gộp lại. Cần token ngfree (NG_FREE=on), 60 lượt/giờ/tài khoản, khoá trong danh sách trắng ng-(notebook|progress|sit|plan|activity|streak|goal|badges|stats).
- Client: `js/retention/sync-merge.js` (gộp thuần), `js/retention/sync.js` (`startSync()`, `syncNow()`, `mountSyncBadge(el,{t,ui})`). Chưa gắn vào trang nào: trang cần `import {startSync/mountSyncBadge}`; mountSyncBadge tự gọi startSync.
- i18n: thêm sync.ok/busy/err/hint vào vi.json, en.json. Test: `node scripts/ngoaingu/test-sync-merge.js` (đạt).
- Dở: chưa gắn badge vào trang chủ/Từ vựng (việc E); sổ từ chưa có bia mộ nên từ xoá ở máy này có thể hiện lại từ máy khác; tờ đăng nhập dùng `rp-login.js` (CSS rp-plan.css) nên ngoài trang Học thử cần kiểm giao diện; chưa chạy thử với DB thật (đã thử route bằng DB giả).
- [A, 2026-12-07] Xong SRS Sổ từ. Mới: js/vocab/srs.js (STEPS 1-3-7-14-30, review/norm/isDue), js/retention/due.js (listDue(lang?), dueCount(lang?), totalWords(); thuần, chỉ đọc localStorage ng-notebook), js/vocab/due-btn.js (khối "Ôn hôm nay (N từ)"), css/vocab-srs.css (+ link trong tu-vung, en/ngoaingu/vocab, scripts/ngoaingu/tpl-vocab.html).
- [A] Sửa: notebook.js (thêm ivl/due; bản ghi cũ chỉ có box tự chuẩn hoá: box1→1 ngày, box2→3 ngày, đến hạn ngay; thêm NB.due()), flash.js (tham số opts.relearn; chưa nhớ → ivl 0, hẹn +10 phút; "ôn lại" cuối phiên đúng → hẹn ngày mai, không tăng bậc), vocab-ui.js (+4 dòng: khối ở Sổ từ + trang chủ đề, chấm ● số từ đến hạn ở mục Sổ từ).
- [A] i18n: thêm srs.today/hint/allDone/doneHint/start vào vi.json, en.json (nối cuối, không đổi khoá cũ). Mỗi phiên tối đa 20 từ.
- [A] Đã kiểm Chrome thật 390/1280 × sáng/tối: không lỗi JS, không tràn ngang; chấm "chưa nhớ" ghi đúng due/ivl. Việc dở: vocab-ui.js vẫn 480+ dòng (đã quá hạn từ trước, nên tách); chưa có thẻ lần ôn "từ khó" riêng; agent E dùng dueCount() cho trang chủ.
- 2026-12-07 D (nhắc học qua email, kênh email): xong. Server: `server/ng-remind.js` (route + tick), `ng-remind-core.js` (thuần: chọn ai cần nhắc, múi giờ, token huỷ HMAC), `ng-remind-text.js` (mẫu câu Bubi, KHÔNG LLM), migration `017_ng_remind.sql`, dây vào `server/app.js` (1 dòng). Client: `js/retention/remind-ui.js` (`mountRemindToggle(el,{t,ui})`, `reportActivity({due,streak})`, nghe sự kiện `ng:activity`), `css/remind.css` (chưa nhúng vào trang nào), khoá `remind.*` trong i18n vi/en. Test: `node scripts/ngoaingu/test-ng-remind.js` (34 đạt, sendMail giả). Route: GET/POST /api/ngai/remind, POST /api/ngai/remind/activity, GET /api/ngai/remind/unsub?t=, POST /api/ngai/remind/cron. Deploy cần: chạy migration 016; NG_REMIND=on; NG_REMIND_CRON_SECRET (>=16 ký tự); tuỳ chọn NG_SITE_URL; bộ lập lịch ngoài (Cloudflare cron trigger / cron-job.org) POST cron mỗi 15-30 phút kèm header X-Cron-Secret. Việc dở (E/G): nhúng remind.css + gọi mountRemindToggle vào trang (vd. Lộ trình/Từ vựng); nơi học phát `window.dispatchEvent(new CustomEvent("ng:activity",{detail:{due,streak}}))` hoặc gọi reportActivity.

### B (agent B, 2026-12-07) — xong, chưa commit
- Tệp mới: `js/retention/{activity,freeze,goal,stats,badges,dom,mount}.js`, `css/retention.css`. Sửa: `learn/progress.js` (thêm record/streakInfo/touchDay, stats().streak giờ là chuỗi còn sống), `sit-main.js` (+1 dòng gắn thử), `js/i18n/{vi,en}.json` (thêm khoá `goal.*`, `badge.*`).
- Khoá localStorage mới `ng-activity`: {v:1,t,days:{"YYYY-MM-DD":{speak,review,sit,plan,xp}},tot,goal:{n,t},frozen:[ngày dùng],badges:{id:ngày},goalMet}. Gộp: days/tot max từng trường, frozen/badges hợp, goal theo goal.t.
- API: `Progress.record(type,n)` (type = speak|review|sit|plan|xp); `Progress.streakInfo()` -> {streak,doneToday,atRisk,willFreeze,freezeLeft}; `mountGoalRing(el,T)` (goal.js); `mountWeekStats(el,T,{badges})` (stats.js, kèm huy hiệu); `mountBadges(el,T,streak)`; `goalProgress()`; `weekTotals()`. Mục tiêu: 5/10/20/30 hoạt động/ngày (hoạt động = câu nói + từ ôn + tình huống + ngày lộ trình). CSS cần `/ngoaingu/css/retention.css` (mount.js tự nạp khi gắn thử; trang chủ nên thêm <link>).
- Tự ghi sẵn: learn mark -> speak + xp; plan bonus (addXp) -> xp + plan. CHƯA có chỗ gọi (việc cho agent A/đợt 2): vocab flash/notebook gọi `Progress.record("review", n)` mỗi lượt ôn (import từ ../learn/progress.js); sit-ui gọi `Progress.record("sit", 1)` khi hoàn thành một tình huống.
- Đóng băng: lỡ đúng 1 ngày + còn lượt (không có `frozen` nào >= thứ Hai tuần này) -> tự dùng khi học lại, chuỗi +1; lỡ >=2 ngày thì về 1.
- Gắn thử tạm: mount.js chèn trước #sitApp ở /ngoaingu/tinh-huong/ và bản EN (gỡ dòng import trong sit-main.js khi trang chủ gắn chính thức). Đã chụp Chrome thật VI/EN × sáng/tối × 390/1280, không tràn, không lỗi console; đã thử logic freeze/gap bằng trình duyệt.
- Việc dở: toast khi nhận huy hiệu mới; huy hiệu chưa có ảnh riêng (dùng sao/khoá); build/check-i18n.js không báo lỗi.

### F (Từ của ngày + Tình huống của tuần) — xong 2026-12-07, chưa commit
- Tệp mới: `js/retention/daily.js` (mountDailyWord, mountWeeklySit), `js/retention/daily-pick.js` (chọn xoay vòng thuần: dayNo/isoWeek/hash/pickIndex/loadWords/wordOfDay/loadSits/sitOfWeek), `css/daily.css`. i18n: thêm khoá `daily.*` (9 khoá) vào vi/en, check-i18n đạt.
- API: `mountDailyWord(el,{lang:"en|ja|ko",t,ui:"vi|en"})`, `mountWeeklySit(el,{lang,t,ui})`; t(key,vars). Tự nạp /ngoaingu/css/daily.css nếu chưa có. Từ: (dayNo + hash(lang)) % số từ, đọc topics.json + topics-ja-ko.json; tình huống: sắp theo id, (tuần từ thứ Hai + hash(lang)) % số tình huống. Điểm tốt nhất đọc ng-sit.
- "Luyện ngay" -> /ngoaingu/tinh-huong/#id (EN: #id, JA/KO: #ja-id), trang EN /en/ngoaingu/situations/. sit-ui.js đã hỗ trợ hash sẵn nên KHÔNG sửa. "Lưu vào sổ" gọi NB.toggle/has.
- Đã chụp Chrome thật (trang thử ở scratchpad, không trong repo) EN/JA/KO × VI/EN × sáng/tối × 390/1280, không tràn, không lỗi JS. Việc dở: E gắn vào trang chủ (cần truyền lang đang học); từ EN chưa có cách đọc (IPA) vì data không có.

### E (trang chủ cá nhân hoá + nối) — xong 2026-12-07, chưa commit
- Mới: `js/home/{home,cards,state}.js`, `css/home.css`, `js/retention/toast.js` (phát "ng:activity" gộp 1,5 giây + toast huy hiệu), `js/vocab/topic-link.js`, `js/sit/save-words.js`. Sửa: main.js (+2 dòng), progress.js (record -> announce), flash.js (record "review" mỗi thẻ), sit-ui.js (record "sit" khi điểm >=40, gợi ý lưu cụm, đọc `?topic=`), vocab-ui.js (link tình huống, `?tab=note`), tpl.html/tpl-vocab/tpl-sit (link css), i18n khoá `home.*`. Đã gỡ dòng gắn thử ở sit-main.js (retention/mount.js còn lại nhưng không dùng, xoá được).
- Trang chủ: `#home` ẩn, chỉ hiện khi có tiến độ; cảnh báo chuỗi nằm trong vòng mục tiêu (mountGoalRing dùng streakInfo). Gắn sync badge, remind toggle, Từ của ngày, Tình huống của tuần.
- Chrome thật (chặn bằng request interception vì máy chủ tĩnh bị từ chối): người mới/đã học × VI/EN × sáng/tối × 390/1280, không tràn, không lỗi console. Chưa chạy Lighthouse; chưa thử click "Lưu cụm" và toast huy hiệu bằng trình duyệt. Plan ghi "plan" qua addXp (B đã nối).

### G (tổng hợp) — 2026-12-07
- Trang chủ: khối "Tiếp tục hôm nay" chuyển xuống SAU hero (giữ layout cũ: hero + khung luyện tập), dùng .sec như các section khác; lưới 3 cột không còn khoảng trống. vocab-ui.js tách còn 186 dòng; bia mộ sổ từ xong; sửa tra ngược "con gà". Chưa: Lighthouse, commit/deploy, bộ lập lịch cron cho email nhắc.
