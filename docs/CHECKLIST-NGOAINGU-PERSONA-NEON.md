# Checklist — Theme linh vật Ngoại Ngữ "Neon Glass"

Đặc tả: [NGOAINGU-PERSONA-NEON.md](NGOAINGU-PERSONA-NEON.md). Người làm: agent Sonnet (A, B, C). Người duyệt: Claude Opus (phiên chính) → chủ site.
Xong mục nào tích mục đó (`[x]`) + ghi tệp/ảnh bằng chứng. Mục duyệt (phần II) CHỈ người duyệt tích.

Thư mục ảnh duyệt: `/private/tmp/claude-501/s/085587375100/scratchpad/pn/` (con: `A/`, `B/`, `C/`, `review/`).
Server dev: `DEV_RELOAD=1 node server/server.js` (cổng 3000). Puppeteer: `NODE_PATH=/private/tmp/claude-501/s/508709064730/scratchpad/pp/node_modules`.
Chụp: `waitUntil:"domcontentloaded"` + `timeout` có `.catch` (trang giữ kết nối hot-reload nên `load/networkidle` treo) + chờ 2,5 s.

## I. Việc làm

### Agent A — Vật thể hero isometric
- [x] A1 `scripts/ngoaingu/iso-objects.js`: 10 khối (mặc định + 9 linh vật) đúng cột "Vật thể hero" §2
- [x] A2 `scripts/ngoaingu/gen-iso-hero.js`: sinh `landing/ngoaingu/assets/iso/<id>.svg` + `default.svg` + `preview.html` (lưới 10 ô, nền tối + nền sáng)
- [x] A3 Ba mặt sáng/vừa/tối theo §4, viền cyan cạnh trên-trước, vệt phản chiếu, bóng tiếp xúc, bệ kính hình thoi + quầng
- [x] A4 Màu qua `var(--nx, <hex>)` + `var(--cy, #5ff3ff)`; hex mặc định đúng bảng §2
- [x] A5 Ảnh `pn/A/preview-dark.png`, `pn/A/preview-light.png` (2x), từng vật thể `pn/A/<id>.png` 480×480

### Agent B — CSS theme + hero trên trang
- [x] B1 `css/persona-neon.css`: token §2 + §2b (10 hàng), ánh xạ biến cũ (`--accent --panel --line --bg --hero1 --pa`), nền tối §3, nền sáng §7
- [x] B2 `css/pn-glass.css`: thẻ kính §5 cho thẻ chủ đề trang chủ, `.ng-sit/.ng-lang/.ng-fbx/.ng-vform`, thẻ chọn tuổi, `.pt-pop`, sheet "Tôi", popup đáy, thanh trên `mFs`; nút chính/phụ; thanh tiến độ; sao
- [x] B3 `css/pn-toggle.css`: công tắc §6 + `.m-seg` kính; áp cho công tắc có sẵn (Cách đọc, cài đặt trong sheet)
- [x] B4 `js/persona-hero.js` + `css/m-persona-neon.css`: thẻ hero trang chủ mobile, hero màn chọn tuổi, hero đầu sheet chọn bạn, desktop `.hero`; chuyển động đổi linh vật; reduced-motion
- [x] B5 Nạp CSS/JS đúng MOBILE-STYLE-V3 §2 (tpl + `build.js`, `m-pages/p1.json` danh sách `"*"`), không sửa tay HTML sinh ra
- [x] B6 Chế độ sáng: đủ 6 chỗ §7
- [ ] B7 `check-contrast.js` ✓, `check-mobile-layout.js --real` ✓ cho các màn ở II.3, `scripts/ngoaingu/check-mobile.js` ✓
- [x] B8 Ảnh ma trận II.3 vào `pn/B/`

### Agent C — Bài đo khác biệt
- [x] C1 `scripts/ngoaingu/check-persona-diff.js`: 4 vùng (a–d) §7, ΔE2000, ngưỡng §7, sáng + tối, in bảng cặp + thoát mã 1 khi trượt; `--shot=dir`
- [x] C2 Chạy trên bản HIỆN TẠI (trước B) → kỳ vọng TRƯỢT ở chế độ sáng; lưu kết quả `pn/C/before.txt` (bằng chứng bài đo bắt đúng lỗi)
- [~] C3 (một phần: after-partial.txt, B chưa xong) Sau khi B xong: chạy lại → `pn/C/after.txt` phải ✓

## II. Checklist DUYỆT DESIGN (người duyệt tích, nhìn ảnh thật)

### II.1 Vật thể hero (ảnh A)
- [x] Đúng isometric: cạnh song song, góc 30°, không méo phối cảnh
- [x] Hướng sáng nhất quán trên-trái: mặt trên sáng nhất, mặt phải tối nhất — ở CẢ 10 vật thể
- [x] Nhận ra đồ vật trong 1 giây ở cỡ 64px (ly, ô, túi, ghim bản đồ…); không cần chú thích
- [x] Glow không bị cắt mép viewBox; bệ và quầng cân giữa
- [x] Viền cyan mảnh, mềm; không chói, không lấn màu chính
- [x] Cùng "bộ": độ chi tiết, độ dày nét, tỉ lệ đồ vật/bệ đồng đều giữa 10 vật thể
- [x] Đẹp trên cả nền tối và nền sáng
- [x] Không có mặt/mắt (không thành linh vật thứ hai)

### II.2 Theo thành phần (mỗi linh vật, sáng + tối)
**Nền**
- [ ] Tối: đỉnh ánh màu linh vật, đáy gần đen, góc dưới trái có cyan; không sao lấm tấm, không mảng phẳng
- [ ] Sáng: cả màn ánh màu linh vật tới tận đáy; không xám/ngà trung tính
- [ ] Không lộ mép/đường gãy gradient khi cuộn hoặc mở màn toàn màn hình
**Thẻ kính**
- [ ] Thấy vệt sáng mép trên + viền sáng 1px + bóng sâu → đọc ra là kính, không phải hộp viền
- [ ] Thẻ đang chọn phát sáng neon rõ hơn hẳn thẻ thường
- [ ] Bo góc/khoảng cách đúng MOBILE-STYLE-V3 §3 (thẻ 24, hàng 16, nút 12–14; lề 12–16; khe 8–10)
- [ ] Sheet/popup/thanh trên có blur thật; lưới thẻ KHÔNG blur (kiểm bằng DevTools hoặc đọc CSS)
**Neon & màu nhấn**
- [ ] Đúng MỘT điểm sáng chính mỗi màn (hero hoặc thẻ chọn)
- [ ] Neon chỉ cho số, nhãn ngắn, icon, thanh tiến độ, nút; không cho đoạn chữ
- [ ] Nút chính: gradient neon → cyan, chữ tối (tối) / nền đậm chữ trắng (sáng); không còn bóng "đế" đồ chơi
**Công tắc**
- [ ] Có nhãn chữ; TẮT kính, BẬT gradient neon + glow; núm trắng có bóng
- [ ] Vùng chạm cả hàng ≥ 44px; `role=switch` + `aria-checked` đúng
**Chữ**
- [ ] `check-contrast.js` ✓; tự nhìn: chữ phụ trên kính vẫn đọc được ở 360px
**Linh vật**
- [ ] Mỗi màn chỉ một linh vật (nút nổi); không chìm vào nền ở bất kỳ theme nào

### II.0 BA TRANG ƯU TIÊN (chủ site chốt 2026-12-11) — duyệt kỹ nhất, mọi linh vật (10) × sáng/tối × 375×553
| Trang | Đường dẫn / thao tác | Trạng thái phải chụp | Đạt |
|---|---|---|---|
| Ngoại Ngữ (trang chủ khu) | `/ngoaingu/` | màn đầu (hero + nút), cuộn tới lưới chủ đề, desktop 1440 | [ ] |
| Từ điển (tra từ toàn màn hình) | `/ngoaingu/` → bấm `#m-dict-btn` (js/m-dict-fs.js) | ô tra trống; đã tra "hello" có kết quả; popup đáy mở từ một kết quả | [ ] |
| Từ vựng | `/ngoaingu/tu-vung/` | màn đầu (danh sách chủ đề/cấp); mở một chủ đề → thẻ từ (flashcard); popup ví dụ | [ ] |
Tiêu chí riêng cho 3 trang: (1) đổi linh vật thấy khác ngay ở MỌI trạng thái trên (nền, thẻ, thanh trên, nút); (2) thanh trên `mFs` và ô tra là kính có blur thật,
ô tra focus phát viền neon; (3) thẻ từ là thẻ kính lớn — chữ từ chính `--ink` rõ, phiên âm/nghĩa đọc tốt trên kính tối và sáng; (4) hero isometric chỉ ở trang chủ
và trạng thái rỗng của Từ điển (chưa tra gì), KHÔNG trong thẻ từ; (5) check-persona-diff chạy thêm trên `/ngoaingu/tu-vung/` phải ✓.

#### II.0b Ô tra từ (Từ điển + Từ vựng) — chủ site chỉ ra 2026-12-11 "nặng, lệch kiểu"
- [x] MỘT viên thuốc kính cao 48px, MỘT viền (bỏ khung đôi viền ngoài + viền trong); focus = viền neon + glow mềm
- [x] ✕ chỉ hiện khi có chữ, icon tròn 32px không nền
- [x] 🎤 icon tròn 36–40px nền kính nhẹ (không ô vuông xám)
- [x] Nút Tra: tròn 40px neon gradient `--nx → --cy` với icon 🔍/→ (chữ "Tra từ" chỉ đọc cho trình đọc màn hình), KHÔNG khối tối chiếm nửa ô
- [x] Cả 3 nút cùng một ngôn ngữ hình (nút icon nằm trọn trong ô, đệm đều 4px, cùng cỡ 40px/icon 20px — đo getBoundingClientRect) (tròn, cùng cỡ icon, cùng khoảng cách 6–8px); ô chữ chiếm phần còn lại
- [x] Sáng + tối, 3 linh vật: nút Tra đổi màu theo linh vật

#### II.0c Màn đang tải (`.ng-loader`, css/m-loader.css, js/loader.js) — chủ site yêu cầu layout lại 2026-12-11
- [x] Nền = nền gradient theme §3 (sáng/tối, ánh màu linh vật) phủ trọn màn — không còn nền ngà phẳng; KHÔNG nháy màn trắng/ngà trước khi CSS theme nạp (CSS tối thiểu nội tuyến hoặc nạp sớm)
- [x] Giữa màn: linh vật bạn đồng hành 104px đứng trên BỆ KÍNH isometric phát sáng (cùng bệ với vật thể hero, assets/iso) — vẫn MỘT linh vật, ẩn nút nổi
- [x] Quầng dưới bệ "thở" + linh vật nhún (chỉ transform/opacity); reduced-motion: đứng yên
- [x] Chữ "Đang tải…" `--muted` 15px + thanh tiến độ mảnh 120×4px chạy vô định gradient `--nx → --cy` (thay 3 chấm)
- [x] Lỗi tải: cùng bố cục, linh vật bớt màu, 1 câu lỗi `--ink` + nút "Thử lại" kiểu nút chính neon
- [x] Trong màn mFs / băng trượt Từ vựng: cùng kiểu, nằm trong luồng (không fixed), căn giữa
- [x] Ảnh: 3 trang ưu tiên × buddy/cafe-order/shop-clothes × sáng/tối (chặn dữ liệu để giữ màn tải) + 1 ảnh lỗi

#### II.0d Thẻ kết quả Từ điển (+ thẻ từ dùng chung) — chủ site: "nhìn chán" 2026-12-11
Lỗi bản cũ: 5 thứ cùng nặng (từ, ♡, 🔊, 🌐, chip loại từ), nghĩa bị cắt "…", thẻ trắng phẳng + ô JA/KO xám, 2 dòng chú thích xám làm nhiễu, 🌐 lơ lửng giữa thẻ.
Bố cục mới từ trên xuống:
- [ ] **Đầu thẻ "word hero"**: dải nền kính ánh `--nx` (gradient chéo 18%→4%), từ 40px/800 `--ink`; dưới là MỘT hàng: phiên âm `--accent` · chip loại từ (sát phiên âm, không đẩy sang phải)
- [ ] **🔊 là điểm sáng DUY NHẤT**: tròn 56px gradient `--nx → --cy` + glow, nằm phải ngang hàng từ; ♡ thu nhỏ thành icon 36px viền kính ở góc trên-phải (không tròn to ngang 🔊)
- [ ] 🌐 KHÔNG trong thẻ (chỉ ở thanh trên)
- [ ] **Nghĩa**: nghĩa tiếng Việt 22px/800 lên đầu (có thì luôn hiện); định nghĩa tiếng Anh 15px `--muted` tối đa 3 dòng + "Xem thêm" mở popup đáy — KHÔNG cắt "…" giữa chữ mà không có cách xem đủ
- [ ] **Ví dụ**: khối kính nhạt bo 16, vạch trái 3px `--nx`, từ khoá tô `--accent` đậm, 🔊 nhỏ cuối dòng
- [ ] **JA / KO**: 2 ô kính (không xám), nhãn ngôn ngữ là chip nhỏ màu, chữ 20px, phiên âm `--muted`, 🔊 nhỏ cùng hàng chữ
- [ ] **4 hành động**: 4 ô kính bằng nhau, mỗi ô có ô icon màu cố định 32px bo 10 (bảng màu MOBILE-STYLE-V3 §3) + nhãn 12px dưới
- [ ] Chú thích "Ghép tự động…" + "Nguồn…" gộp thành MỘT icon ⓘ nhỏ cuối thẻ (chạm mở popup), không còn 2 dòng xám
- [ ] Thẻ = thẻ kính §5 đặc tả; sáng + tối; đổi linh vật thấy đổi (đầu thẻ, 🔊, vạch ví dụ, phiên âm)
- [ ] Vẫn vừa 1 màn 375×553 cùng ô tra (thẻ dài thì cuộn trong vùng kết quả, ô tra đứng yên)

#### II.0e Màn Tiến độ (js/home/m-progress.js `openProgress`, css/m-progress-v3.css) — chủ site: "layout lại toàn bộ" 2026-12-11
Lỗi bản cũ: cao 1215px (phải cuộn 2+ màn); dòng "Chưa có tiến độ…" trơ trọi; thẻ Mục tiêu nhồi vòng + 4 nút mức + dòng chữ xanh lạc tông;
ảnh rạn san hô nền xanh phẳng lệch theme, thanh XP xám; thẻ Lộ trình khung lồng, nhãn đè mép khung trong, nút bị cắt; chip chọn ở sáng màu nâu đục.
Bố cục mới — MỘT màn 375×553 (đã trừ thanh trên thu gọn), kiểu dashboard app:
- [x] **Thẻ hero** (kính, ~170px): con vật/rạn của người học (Trứng ốc…) đứng trên BỆ KÍNH isometric phát sáng (assets/iso, cùng bệ màn tải) bên trái;
      phải: tên cấp 20px/800 · thanh XP neon `--nx → --cy` · "Còn 30 XP → Mầm rong" `--muted`. Ảnh nền xanh phẳng bỏ, nền trong suốt
- [x] **Hàng 3 ô số** (kính, bằng nhau): Hôm nay (vòng nhỏ 0/10) · Chuỗi 🔥 N ngày (❄ 1 dạng huy hiệu nhỏ góc) · XP tuần. Chạm ô Hôm nay → popup đáy chọn mức 5/10/20/30 (`.m-seg`)
- [x] **Thẻ "Tiếp theo"**: 1 dòng mô tả + MỘT nút chính neon toàn rộng (tiếp tục lộ trình / "Bắt đầu lộ trình 7 ngày" / "Làm tình huống đầu tiên" khi trống) — không khung lồng
- [x] **Tuần này**: biểu đồ 7 cột mảnh (neon, ngày hôm nay sáng nhất) nếu còn chỗ; thiếu chỗ thì thành hàng "Chi tiết tuần ›" mở popup
- [x] Chưa có tiến độ: KHÔNG dòng chữ trơ trọi — thẻ hero hiện trứng + câu ngắn, thẻ Tiếp theo là CTA
- [x] Mọi khối là thẻ kính §5, màu chỉ qua token; không chữ màu lạc tông (xanh dương cố định); sáng + tối đổi theo linh vật
- [x] Không phần tử nào bị nút nổi ‹ (thanh trên thu gọn) che; không bị cắt; check-mobile-layout --real ✓ (không trang-cuộn)
- [x] Dải tiến độ `.mp-strip` ở trang chủ cùng ngôn ngữ (vòng nhỏ · chuỗi · XP) khớp màn này

### II.3 Ma trận màn (mỗi ô = 1 ảnh, tên `<màn>_<id>_<sáng|tối>_<cỡ>.png`)
Linh vật bắt buộc: `default`, `buddy`, `cafe-order`, `shop-clothes`, `rainy-day`. Cỡ: 375×553 (mọi ô) + 360×600 và 390×664 (chỉ `buddy`).
| Màn | Đường dẫn / thao tác | Đạt |
|---|---|---|
| Trang chủ khu (thẻ hero + lưới chủ đề) | `/ngoaingu/` | [ ] |
| Chọn độ tuổi | `/ngoaingu/hoc/` (chưa chọn tuổi) | [ ] |
| Sheet "Tôi" → chọn bạn | bấm tab Tôi | [ ] |
| Thẻ từ (màn tập trung, không hero) | một chủ đề → thẻ từ | [ ] |
| Cài đặt có công tắc / `.m-seg` | sheet Tôi → cài đặt | [ ] |
| Desktop 1440×900 trang chủ | `/ngoaingu/` | [ ] |
Mỗi ảnh: không trang-cuộn, không bị-cắt, không chữ tràn nút (MOBILE-STYLE-V3 §1.5).

### II.4 Đổi linh vật phải THẤY khác
- [ ] `check-persona-diff.js` sáng ✓ và tối ✓ (`pn/C/after.txt`)
- [ ] Ảnh ghép sáng 5 linh vật thu 1/4 (`pn/review/contact-light.png`): nhận ra 5 theme khác nhau ngay
- [ ] Ảnh ghép tối tương tự (`pn/review/contact-dark.png`)
- [ ] Hoạt ảnh đổi linh vật: vật thể cũ hạ + mờ, mới nảy lên; không nháy trắng trang; reduced-motion tắt hết

### II.5 Hiệu năng & kỹ thuật
- [ ] Hoạt ảnh chỉ `transform/opacity` (grep `@keyframes` trong tệp mới)
- [ ] Không `backdrop-filter` trên phần tử lặp; cuộn lưới trang chủ mượt (Performance trace hoặc ít nhất không layer thừa)
- [ ] Tệp mới ≤ 400 dòng, dòng ≤ 200 ký tự; tệp sinh có bộ sinh; không sửa tay HTML sinh ra
- [ ] Không đổi bố cục/thứ tự khối so với trước (so ảnh trước/sau)
- [ ] Không sửa màu từng tệp `m-*-v3.css` bằng hex; mọi thứ qua token

### II.6 Chốt
- [ ] Người duyệt (Opus) đã xem đủ ảnh, ghi lỗi trả về agent ở phần III, vòng sửa xong
- [ ] Gửi chủ site ảnh ghép sáng + tối; chủ site duyệt → đổi trạng thái đặc tả thành "ĐÃ DUYỆT <ngày>"
- [ ] Chưa commit/deploy khi chưa được bảo

## III. Nhật ký duyệt (lỗi trả về, vòng sửa)
| Vòng | Agent | Lỗi | Trạng thái |
|---|---|---|---|
| 1 | A | Bóng tiếp xúc xám đục (nền sáng); múi ô ngả nâu; thẻ tên giống điện thoại; bát như súp; quai tai nghe mảnh; ghim/bento nhỏ ở 64px; SVG >12KB | Đã sửa, duyệt đạt II.1 (còn nhẹ: đế thẻ tên hơi giống chân màn hình — để chủ site quyết) |
| 1 | F | Màn tải: bệ sáng mép nâu; rãnh thanh sáng vô hình; loader trang chủ trong thẻ tối phẳng; thiếu ảnh Từ điển | Đã sửa, duyệt đạt II.0c |
| 1 | D | 2 icon nổi khi thu gọn; mở thanh mất phiên âm; bộ đếm lặp; nút nổi đè góc thẻ | 1 icon: đạt; 3 lỗi còn lại đang sửa |
| 1 | G | Hero nhỏ, ❄ lơ lửng, màn cao trống, popup tuần màu cũ, tuần trống thưa | Đã sửa, duyệt đạt II.0e (màn rất cao ≥844 còn trống đáy — chấp nhận, không giãn) |
