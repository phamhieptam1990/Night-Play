# PLAN — "Rubik 3D" (học, xoay, giải khối Rubik, giao diện iOS, làm cho "wow")

Ngày: 2026-12-22 · Trạng thái: **chờ user duyệt** · Opus điều phối, Sonnet code (≤2–3 agent song song, tệp riêng) · Trang mới `landing/rubik/`.
Tuân: GAME_RULES.md, MOBILE-LAYOUT-RULES.md, MOBILE-STYLE-V3.md, MOBILE-AGENT-GATE.md, **VUTRU-UI-IOS-RULES.md** (khung iOS), MASCOT-ART-RULES.md (linh vật), luật cấu trúc tệp (JS/CSS ≤400 dòng, HTML ≤300).
Cảm hứng: ảnh user gửi (video TikTok): khối 3D + **băng ký hiệu thuật toán, ký hiệu đang chạy được bôi sáng** `(L U B' U')(R L' B R')…`.

## 1. Một câu
Một khối Rubik 3D thật đến mức muốn chạm: kéo là xoay lớp, bấm "Giải giúp" thì nó tự giải từng nước với băng ký hiệu sáng theo từng bước, và có khoá học 8 bài từ số 0 đến tự giải được.

## 2. Năm tab (thanh đáy kiểu iOS, một màn không cuộn)
1. **Chơi** — khối 3D toàn màn hình; xáo trộn, hoàn tác/làm lại, "Giải giúp".
2. **Học** — 8 bài phương pháp từng lớp (§5), mỗi bài demo + thực hành.
3. **Giải** — nhập khối thật của bạn (chấm màu từng ô, hoặc **quét bằng camera** §6.6) → ra lời giải từng bước.
4. **Hẹn giờ** — chế độ speedcube: scramble chuẩn, 15 s quan sát, bấm giờ, ao5/ao12, PB.
5. **Cài đặt** — kiểu Settings iOS: giao diện, bộ màu, độ nhạy, âm, rung, cỡ chữ, giảm chuyển động.

## 3. Cái làm "wow" (xếp theo ưu tiên)
| # | Điểm wow | Cách làm |
|---|---|---|
| W1 | **Chất liệu nhựa thật**: góc bo, khe hở, nhãn dán bóng, phản chiếu môi trường, bóng đổ mềm trên "bàn kính" | three.js `MeshPhysicalMaterial` (clearcoat), RoundedBox, HDR nhỏ (Poly Haven CC0), contact shadow; ánh sáng tự đổi sáng/tối theo theme |
| W2 | **Xoay lớp bằng tay mượt như iOS**: kéo trên mặt nào tự hiểu trục, lớp bám ngón tay, thả ra thì nảy spring về nấc 90° | raycast chọn cubie+mặt → hướng kéo → trục/lớp; góc theo ngón; thả: quán tính + snap |
| W3 | **Băng ký hiệu sáng theo bước** (như ảnh) + khối xoay đồng bộ; chạm ký hiệu để nhảy tới đó; ⏮ ▶ ⏭ + tốc độ | `rb-tape.js`: nhóm ngoặc `(…)`, ký hiệu hiện tại bôi pill tint, tự cuộn |
| W4 | **Giải giúp bằng thuật toán thật** (Kociemba 2 pha, ≤~22 nước) chạy trong Web Worker; có nút "Gợi ý 1 nước" và "Giải cả khối" | thư viện cubejs (MIT) hoặc tự cài; sinh bảng tra lần đầu rồi lưu IndexedDB |
| W5 | **Xáo & giải điện ảnh**: máy quay bay quanh khi tự giải, đèn nháy khi xong, hạt pháo giấy nhẹ, rung haptic (Android) + tiếng "tách" nhựa | tổng hợp bằng WebAudio (không file âm), hạt bằng Points |
| W6 | **Chế độ "bóc" (explode)**: giữ 2 ngón thì khối tách ra thấy 26 mảnh (cạnh/góc/tâm) — dạy cấu trúc | tween vị trí cubie ra ngoài theo hướng, vừa xoay vừa học |
| W7 | **Lớp học có tô sáng**: bài "chữ thập trắng" thì mờ phần còn lại, chỉ sáng mảnh đang xét, mũi tên chỉ hướng | tô mờ cubie không liên quan, `rb-lesson-hl.js` |
| W8 | Nghiêng điện thoại thì khối nghiêng theo (parallax con quay), bật tuỳ chọn | DeviceOrientation (iOS xin quyền khi bấm) |
| W9 | Bộ màu/kiểu: Chuẩn · Stickerless · Pop · Neon đêm · Mù màu (hoa văn) | token màu + texture ký hiệu |
| W10 | Linh vật dẫn học (1 con, quy tắc linh vật), reo khi bạn giải được | MASCOT-ART-RULES |

## 4. Mô hình & thuật toán (phần dễ sai nhất → kiểm kỹ)
- **Trạng thái 2 tầng**: (a) *logic* = 54 nhãn mặt (hoặc cubie+hướng) để giải/kiểm; (b) *hiển thị* = 26 cubie 3D. Mọi nước đi đi qua một hàm duy nhất `applyMove(state, 'R\'')` rồi mới hoạt hoạ → không lệch.
- **Ký hiệu chuẩn**: U D L R F B + `'` ngược + `2` kép; mở rộng (M E S, x y z, chữ thường wide) ở pha sau. Quy ước hướng theo Singmaster (nhìn thẳng vào mặt, thuận kim đồng hồ).
- **Giải**: Kociemba 2 pha. Kiểm tính hợp lệ khối nhập (đủ 9 ô mỗi màu, xoay góc tổng ≡0 mod 3, xoay cạnh chẵn, hoán vị cùng chẵn lẻ) và báo lỗi tiếng Việt dễ hiểu ("2 cạnh bị lật" chứ không "parity").
- **Học**: mỗi bài lưu *thuật toán* + *trạng thái khởi đầu minh hoạ* + *điều kiện đạt* (hàm kiểm khối đã xong bước chưa). Nút "Gợi ý" dùng lời giải thật chứ không chép cứng một lối.
- **Kiểm tự động** (`scripts/rubik/check-rubik.js`): m·m⁻¹=đồng nhất; (R U R' U')×6 = đồng nhất; 1000 scramble ngẫu nhiên → giải → áp dụng → ra khối xong; mọi thuật toán bài học đạt điều kiện; ký hiệu parse/format đối xứng.

## 5. Khoá học (phương pháp từng lớp, tên Việt dễ hiểu)
0. Làm quen: mặt, lớp, tâm không đổi, đọc ký hiệu (bài tương tác: chạm ký hiệu → xem xoay)
1. Chữ thập trắng (không thuật toán, tư duy) — 2. Góc trắng (R U R' U' lặp) — 3. Tầng giữa (2 thuật toán trái/phải) — 4. Chữ thập vàng (F R U R' U' F') — 5. Cá vàng/xoay góc vàng (Sune) — 6. Hoán vị góc vàng — 7. Hoán vị cạnh vàng → xong.
- Mỗi bài: 1 màn "xem" (băng ký hiệu + khối tự chạy, chậm/nhanh) → 1 màn "tới bạn" (làm trên khối, đúng thì nảy sao; sai thì "Hoàn tác" + gợi ý) → huy hiệu. Tiến độ lưu máy (localStorage), mở dần.
- Phần mở rộng (sau): 2×2, khối "Pyraminx/Skewb"? chỉ nếu user muốn; mẹo CFOP sơ cấp (F2L), 4×4.

## 6. Kỹ thuật & trải nghiệm
1. **Dựng**: three.js (đã có `three.module.min.js` r170 ở vu-tru/lib — dùng lại, không tải thêm), một canvas, `requestAnimationFrame` có trần FPS như Vũ Trụ (đứng yên 30, thao tác 60), DPR ≤2, ngắt vẽ khi tab ẩn.
2. **Cử chỉ**: kéo vào khối = xoay lớp; kéo ngoài khối = xoay khán giả (orbit) có quán tính; chụm 2 ngón = thu phóng; chạm 2 lần = về góc nhìn mặc định. Chặn cuộn/zoom trang (`touch-action:none`), không xung đột với cử chỉ vuốt-về của iOS Safari (đệm lề 20 px).
3. **Hiệu năng**: ≤ ~30k tam giác, texture nhãn dán vẽ canvas 1 lần, không ánh sáng thời gian thực quá 2 đèn; thử iPhone cũ (chế độ Tiết kiệm pin dùng lại logic Vũ Trụ).
4. **Offline/PWA**: dùng sw.js (bump), cache thư viện + bảng giải; chạy được không mạng.
5. **Khả năng tiếp cận**: mù màu (hoa văn trên ô), VoiceOver đọc ký hiệu/bước ("Xoay mặt phải theo chiều kim đồng hồ"), Giảm chuyển động (xoay tức thì), Dynamic Type fs1–fs4.
6. **Quét khối bằng camera** (pha sau, tự chọn): chụp 6 mặt, lấy mẫu 9 ô, phân loại màu bằng HSV/LAB + màn hình xác nhận sửa tay; xử lý trong máy, không tải ảnh lên đâu cả.
7. **i18n**: vi + en (dùng khung `tt-i18n`/`vt-i18n` có sẵn).

## 7. Giao diện iOS (theo VUTRU-UI-IOS-RULES.md, token đặt trong `css/rb-tokens.css`)
- Chữ SF/Dynamic Type; màu semantic + 1 tint xanh; material mờ; thanh đáy 49px; sheet 3 nấc; Settings inset-grouped + UISwitch; nút ← theo GAME_RULES mục 14; spring `cubic-bezier(.32,.72,0,1)`.
- Màn "Chơi" mobile 375×553: khối chiếm ~60% giữa; **băng ký hiệu** trên cùng (như ảnh, nền material); dải điều khiển 1 tay phía dưới (Xáo · Hoàn tác · Giải giúp), tab bar dưới cùng; không tiêu đề/ không cuộn.
- Màn "Học": danh sách bài kiểu inset grouped (vòng tiến độ), vào bài = khối full + sheet nhỏ chứa lời giải thích (kéo lên đọc thêm).
- Sáng + tối đều đạt; linh vật 1 con.

## 8. Cấu trúc tệp (mỗi tệp 1 việc, ≤400 dòng)
```
landing/rubik/
  index.html (≤300) · sitemap.xml · nguon/ (nguồn thuật toán, HDR, thư viện)
  css/ rb-tokens.css rb-shell.css rb-tabbar.css rb-tape.css rb-sheet.css rb-lesson.css rb-settings.css rb-timer.css
  js/
    rb-main.js  rb-state.js (logic 54 ô + applyMove)  rb-notation.js (parse/format)
    rb-scene.js rb-cubies.js rb-materials.js rb-env.js rb-shadow.js
    rb-input.js (chọn lớp, kéo, orbit, pinch)  rb-anim.js (xoay lớp, spring, queue)
    rb-tape.js  rb-player.js (phát chuỗi nước)  rb-explode.js
    rb-solver.js (cầu nối)  rb-solver.worker.js  rb-validate.js
    rb-lessons.js  rb-lesson-hl.js  data/lessons.json
    rb-timer.js rb-stats.js  rb-scan.js (pha sau)
    rb-audio.js rb-haptic.js rb-fx.js rb-mascot.js rb-settings.js rb-i18n.js
  lib/  cubejs hoặc kociemba.js (MIT, ghi nguồn)  ·  img/ audio/ (nếu cần)
scripts/rubik/  check-rubik.js (logic) · shots-rubik.js (ảnh) · build-lessons.js
```

## 9. Các pha
| Pha | Nội dung | Kiểm |
|---|---|---|
| R0 | Khung trang + tab bar iOS + token + cảnh three.js khối đứng yên (vật liệu W1) + `rb-state/notation` + check-rubik (đồng nhất, parse) | ảnh 375×553 sáng/tối; check logic |
| R1 | Xoay lớp bằng tay (W2), orbit, hoàn tác/làm lại, xáo, tiếng "tách" | quay clip/ảnh; thử cảm ứng thật bằng giả lập touch |
| R2 | Băng ký hiệu (W3) + player ⏮▶⏭ + tốc độ | đồng bộ khối ↔ ký hiệu |
| R3 | Bộ giải Kociemba trong Worker (W4) + Giải giúp + gợi ý + xác thực khối | 1000 scramble đều giải; thời gian giải <1 s sau lần đầu |
| R4 | Khoá học 8 bài + tô sáng (W7) + thực hành + tiến độ + linh vật | mỗi bài đạt điều kiện; ảnh từng bài |
| R5 | Wow: máy quay điện ảnh, pháo giấy, chế độ bóc (W6), bộ màu (W9), nghiêng con quay (W8) | ảnh/clip; FPS ≥30 iPhone |
| R6 | Tab Giải (nhập tay) + Hẹn giờ + thống kê | scramble chuẩn hợp lệ |
| R7 | Cài đặt, i18n vi/en, mù màu, VoiceOver, giảm chuyển động, offline | check-contrast, check-mobile-layout --real, fs1+fs4 |
| R8 | Quét camera (tuỳ chọn), liên kết trang chủ/menu "Khám phá", thêm trang Mới (launches.json + shots-moi), SEO, sw bump | cổng mục D; **chưa deploy tới khi user bảo** |

## 10. Rủi ro
- **Lệch giữa logic và hình** → duy nhất một `applyMove`, kiểm tự động.
- **Cảm ứng iOS** (cuộn/zoom/vuốt cạnh) → `touch-action:none`, thử trên Safari thật; Chrome giả lập không tái hiện hết (xem bài học bàn phím iOS).
- **Bảng giải nặng lần đầu** (vài giây) → Worker + thanh tiến trình + cache; có đường lui "giải theo lớp" ngắn hơn nếu máy yếu.
- **Bản quyền**: "Rubik's" là nhãn hiệu → đặt tên trang **"Khối Rubik"/"Rubik 3D"** chỉ để mô tả, không dùng logo/ảnh hãng; thuật toán/ký hiệu là kiến thức chung; thư viện giải MIT, ghi nguồn.
- **Khối lượng**: R0–R4 là lõi (đã đủ "chơi + học + giải"); R5 là phần làm bật; R8 quét camera làm sau cùng.

## 11. Cần user chốt (mặc định đã chọn, sửa nếu muốn khác)
1. Tên & đường dẫn: **"Rubik 3D" — `/rubik/`**, nhóm "Khám phá" cùng Vũ Trụ/Titanic. ✔ mặc định
2. Phạm vi đầu: **chỉ 3×3** (2×2/4×4 để sau). ✔ mặc định
3. Làm quét camera ở R8 hay bỏ? ✔ mặc định: làm nếu còn sức
4. Có đưa lên trang Mới + trang chủ ngay khi xong? ✔ mặc định: có (chưa deploy)
