# Khảo sát giao diện mobile khu Ngoại Ngữ (390px) và đặc tả sửa

Ngày khảo sát: 2026-12-10. Chỉ khảo sát, chưa sửa code. Ảnh minh chứng nằm trong
`/private/tmp/claude-501/s/508709064730/scratchpad/audit/` (gọi tắt `$A/`). Quy ước tên ảnh:
- `$A/<trang>-<light|dark>-top.png`: màn hình đầu (390x844, dpr 2). Trang: `home`, `tu-vung`, `lo-trinh`, `tinh-huong`, `hoc`, `hoc-thu`, `goi-ai`, `chung-chi`, `sap-ra-mat`, `nguon-du-lieu`.
- `$A/L-<trang>-c<N>.png`: cắt từng đoạn 1100px CSS, theme sáng (đọc rõ hơn ảnh full). Trang chủ: `$A/hl-c0..c7.png`.
- `$A/p-<bạn>-<light|dark>-top.png` / `-full.png`: trang chủ theo bạn đồng hành (`cafe-order`, `shop-clothes`, `rainy-day`).
- `$A/d1280-c0.png`: desktop 1280 trang chủ (đối chứng, không được làm hỏng).
- Số đo: `$A/metrics.json`. Script chụp: `$A/shot.js`, `$A/shotc.js`, `$A/shotp.js`.

## 0. Cơ chế kỹ thuật cần nắm

### 0.1 Sinh trang
- HTML KHÔNG sửa tay. Nguồn: `scripts/ngoaingu/tpl.html` (trang chủ), `tpl-vocab.html` (từ vựng), `tpl-plan.html` (lộ trình), `tpl-sit.html` (tình huống), `tpl-hoc.html` (trung tâm), `tpl-try.html` (học thử), `tpl-soon.html` (sắp ra mắt), `tpl-cert.html` (chứng chỉ), `tpl-sources.html` (nguồn dữ liệu) + chữ trong `scripts/ngoaingu/i18n/*.json`. Chạy `node scripts/ngoaingu/build.js` sinh cả VI (`landing/ngoaingu/...`) lẫn EN (`landing/en/ngoaingu/...`); khi sửa phải kiểm cả hai.
- `/ngoaingu/goi-ai/` KHÔNG sinh từ tpl: là `landing/ngoaingu/goi-ai/index.html` viết tay (nạp `goi-ai-base.css`, `goi-ai.css`, `goi-ai-head.css`, `card-system.css`, `hover-fx.css`, `persona-theme.css`, `active-light.css`), header/nút riêng, JS `js/pay/pay-main.js`.
- Giới hạn tệp (GAME_RULES mục "Cấu trúc tệp"): HTML tay ≤ 300 dòng, CSS/JS ≤ 400 dòng (cần lắm 600), mỗi dòng ≤ ~200 ký tự. Hiện vượt/sát: `vocab-page.css` 497, `ngoaingu.css` 508, `vocab-card.css` 482, `plan.css` 478 → khi sửa phải TÁCH phần đang sửa ra tệp mới, không dồn thêm.
- Tpl dài nhất `tpl.html` 185 dòng, đều dưới 300.

### 0.2 Nạp CSS (thứ tự = độ ưu tiên; tệp sau thắng)
Chuỗi chung của đa số trang (xem `<head>` của `landing/ngoaingu/index.html`):
`/shared/fonts.css` → `/shared/theme.css` (token `--bg --ink --ink2 --muted --accent --on-accent --hero1 --panel --line --card --shadow`, chủ đề `data-app=hub`) → `/lp/landing.css` (`.btn` cao 48px, `.wrap`) → `ngoaingu.css` (khung, header, `.ng-zone/.ng-lang/.ng-sit`) → `nav-icons` → `loader` → `learn` → `chat` → `chat-fb` → `feedback` → `polish` (`.sec`, tiêu đề) → `polish-hero` → `polish-cards` → `phone` → `nightcard` → `plan` → `dark` (mọi `html[data-theme="dark"]`) → `hover` → `retention` → `week-card` → `remind` → `home` → `rp-*` → `daily` → `light-cards` → `chip-pro` → `card-system` → `lang-cards` → `hover-fx` → `persona-theme` → `tab-active` → `xp-tree` → `font-size` → `age-mode`.
Mỗi trang con có bộ riêng (liệt kê dòng `==` khi chạy `grep -o 'ngoaingu/css/[a-z0-9-]*.css' <trang>/index.html`). Tóm tắt:

| Khu / trang | Tệp CSS chi phối chính |
|---|---|
| Khung chung (mọi trang trừ goi-ai) | `ngoaingu.css` (header `.top .bar`, `.ng-links` menu ☰ đo bằng JS `theme-lang.js`, `.ng-zone`), `polish.css` (`.sec`: padding 44px, tiêu đề `h2` + gạch chân), `card-system.css`, `hover-fx.css`, `nav-icons.css`, `foot-menu.css` + `foot-frame.css` (chân trang), `chat-fb.css`/`/shared/feedback.css` (nút góc `#np-fb-btn`) |
| Trang chủ `/ngoaingu/` | `polish-hero.css` (hero), `home.css`, `polish-cards.css` + `lang-cards.css` + `light-cards.css` (`.ng-lang`, `.ng-sit`, `.ng-plancard`), `learn.css` + `phone.css` (widget luyện `.ng-zone`), `chip-pro.css`, `daily.css`, `week-card.css`, `remind.css`, `retention.css` |
| Từ vựng | `vocab.css`, `vocab-card.css` (482), `vocab-page.css` (497, vỏ trang), `vocab-phone.css` (mobile), `vocab-topicbar.css`, `vocab-more.css`, `vocab-grammar.css`, `gram-lib.css`, `vocab-flash/srs/write/forms/stat.css`, `nightcard.css` |
| Lộ trình | `plan.css` (478), `plan-keep.css`, `practice.css`, `rp-mem/plan/glass/end.css`, `sit-phone.css` |
| Tình huống | `sit.css`, `sit-phone.css`, `practice.css` |
| Trung tâm `/hoc/` | `course*.css` (7 tệp), `age-mode.css`, `sit-phone.css`, `feedback.css` |
| Học thử `/hoc-thu/` | `try.css`, `try-chat.css`, ~40 tệp `rp-*.css` (màn gọi, chọn bạn, đã tối sẵn) |
| Gói AI | `goi-ai-base.css`, `goi-ai.css`, `goi-ai-head.css` |
| Chứng chỉ / Sắp ra mắt / Nguồn | `cert.css` (+`cert-print.css`), `soon.css`, `vocab-page.css` |
| Theme | `dark.css` (tối), `persona-theme.css` (bạn đồng hành), `age-mode.css`, `font-size.css`, `tab-active.css` |

Nhận xét: không có hệ token khoảng cách/chữ; mỗi tệp tự ghi px (padding 44/16/8/10…). Có >100 tệp CSS, `:root:root:root` và `:not(#np)` được dùng để "thắng" độ ưu tiên (xem `chat-fb.css`, `persona-theme.css`) → dev mới nên dùng tệp nạp SAU và selector gọn, tránh `!important`.

### 0.3 Cơ chế theme sáng/tối
- `localStorage.theme` = `"light"` | `"dark"`; JS: `js/theme-lang.js` (nút `#themeBtn`) đặt `html[data-theme]`. Không đặt thì theo `prefers-color-scheme`. Dark nằm ở `dark.css` + `/shared/theme.css`.
- Chụp: `localStorage.setItem("theme","dark")` trước khi tải (xem `$A/shot.js`).

### 0.4 Cơ chế "bạn đồng hành" (persona) đổi màu theme
- Khoá `localStorage["ng-rp-persona"]` (chung với trang Học thử). Giá trị hợp lệ: `buddy, cafe-order, new-friend, lost-toy, shop-clothes, ask-way, pet-shop, school-lunch, rainy-day` (tên: Bubi, Sunny, Quinn, Momo, Vivi, Zippy, Jojo, Cocoa, Misty). Trống = mặc định tím.
- `js/persona-theme.js` (chạy trong `<head>`, không nháy màu) đặt `html[data-persona="<id>"]`, đổi mọi logo `/ngoaingu/assets/mascot.svg` thành `/ngoaingu/assets/rp/<id>.svg`, thêm nút `#ptBtn` (chọn bạn) vào `.top .tools`, đồng bộ tab qua sự kiện `storage`.
- `css/persona-theme.css` (79 dòng, nạp gần cuối) khai 4 biến mỗi bạn `--pt --pm --pb --pk` rồi dẫn ra token chung: sáng → `--accent: color-mix(--pb 62%, #000)`, `--hero1`, `--line`, `--pa`; tối → `--accent: color-mix(--pm 80%, #fff)`, `--hero1`, `--bg`, `--panel`, nền sao đổi quầng. Ghi đè riêng `.hero`, `.vp-hero`, `.btn:not(.ghost)`, các thẻ (xem phần còn lại của tệp). Bố cục không đổi, chỉ màu.
- Chế độ tuổi (khác persona, không đổi theme): `ng-rp-age` = `kid|teen` → `html[data-age]`; `age-mode.css` tô viền nút `#agBtn`, màu CỨNG (`#ff9f1c`, `#6d4dff`…) — nhắc ở mục 2 là vi phạm quy tắc "không gán cứng màu".
- Bài kiểm đã chạy (trang chủ 390px, 3 bạn x sáng/tối + mặc định): `check-contrast.js ... --ls=ng-rp-persona=cafe-order|shop-clothes|rainy-day --theme=both` đều "✓ tương phản đạt" (chỉ đo chữ trên nền đặc; 12-19 chữ nền gradient ghi "?" phải tự nhìn).
- Kết quả nhìn ảnh: `$A/p-cafe-order-light-top.png` (đỏ-cam: hero, nút, tab, viền đều đổi theo; nền hero chuyển cam đậm ở trên, chữ vẫn đọc tốt), `$A/p-shop-clothes-dark-full.png` (xanh ngọc: nút/viền/tab/quầng nền đổi; 3 thẻ ngôn ngữ giữ xanh dương/đỏ/xanh lá theo NGÔN NGỮ, hợp lý), `$A/p-rainy-day-*`. Persona hoạt động nhất quán ở khung trên; điểm cần soát thêm ở mục 2 (P1-persona).

### 0.5 Quy tắc BẮT BUỘC thêm cho dev agent (do điều phối yêu cầu)
1. Mọi màu mới PHẢI dùng biến CSS của theme (`var(--accent)`, `--ink`, `--ink2`, `--muted`, `--panel`, `--line`, `--hero1`, `--on-accent`, `--pa`, `--pt/--pm/--pb/--pk` khi cần màu bạn đồng hành). Cấm gán cứng `#hex`/`rgb()` cho màu nền/chữ/viền/bóng thương hiệu (ngoại lệ có sẵn: màu ngôn ngữ Anh/Nhật/Hàn trong `.ng-lang`, màu trạng thái ok/warn). Dùng `color-mix(in srgb, var(--x) N%, transparent)` để ra sắc độ.
2. Mỗi gói, trước khi báo xong, chạy kiểm tương phản CHO TỪNG theme bạn đồng hành, sáng và tối, ở 390px, với trang mình sở hữu. Lệnh mẫu (thay URL):
   `NODE_PATH=/private/tmp/claude-501/s/508709064730/scratchpad/pp/node_modules node scripts/check-contrast.js http://localhost:3000/ngoaingu/ --theme=both --w=390 --ls=ng-rp-persona=<id>`
   Lặp tối thiểu: mặc định (không `--ls`), `cafe-order`, `shop-clothes`, `rainy-day`, `buddy` (tím gần mặc định), `ask-way` (xanh dương); khuyến nghị đủ 9. Phải ra "✓ tất cả đạt" cho mọi lần; chỗ "?" (nền gradient) tự nhìn ảnh ở ít nhất 3 bạn x 2 theme.
3. Không phá desktop: so với `$A/d1280-c0.png`; mọi thay đổi mới đặt trong `@media (max-width: 599px)` (hoặc `max-width: 759px` cho tablet nhỏ) trừ phần sửa lỗi dùng chung đã kiểm ở 1280. Khoảng ngắt hiện có trong repo: 600/700/760/960/1000px.
4. Tuân thủ giới hạn tệp; tách module mới `css/m-*.css` (tiền tố `m-` = mobile) thay vì thêm vào tệp dài.
5. Sau sửa chạy `node scripts/ngoaingu/build.js`, `node scripts/ngoaingu/check-i18n.js`, và theo CLAUDE.md "chỉ check phần sửa" (không chạy `check.js` toàn repo).

## 1. Hệ thiết kế mobile đề xuất (không đổi nhận diện)

Giữ nguyên: tím `--accent` (#6A48F0 sáng / #9B83FF tối), nền kem `--bg #F6F4F1` (hub), chữ đậm Inter, bo tròn mềm, nút gradient tím→đỏ-cam của hero, linh vật Mực Tí, theme persona. Chỉ chuẩn hoá khoảng cách/cỡ chữ/độ cao. Tệp mới `css/m-tokens.css` (gói P1) khai biến:

```css
:root {
  /* khoảng cách (thang 4) */
  --m-s1: 4px;  --m-s2: 8px;  --m-s3: 12px; --m-s4: 16px; --m-s6: 24px; --m-s8: 32px;
  --m-page: 16px;                 /* lề trang trái/phải, mọi khối */
  --m-sec: 32px;                  /* padding dọc mỗi section (hiện 44px: quá thoáng) */
  --m-gap: 12px;                  /* khoảng giữa thẻ trong lưới/danh sách */
  /* chữ (mobile) */
  --m-fs-hero: 30px/1.15;  --m-fs-h2: 24px/1.2;  --m-fs-h3: 18px/1.3;
  --m-fs-body: 16px/1.5;   --m-fs-sm: 14px/1.45; --m-fs-cap: 12px/1.4;   /* sàn 12px, bỏ 11px */
  --m-measure: 34em;               /* độ dài dòng tối đa đoạn văn */
  /* bo góc / bóng / điều khiển */
  --m-r-chip: 999px; --m-r-card: 16px; --m-r-sheet: 20px;
  --m-shadow-card: 0 2px 10px color-mix(in srgb, var(--accent) 12%, transparent);
  --m-shadow-cta: var(--shadow);
  --m-tap: 44px;                   /* vùng chạm tối thiểu mọi a/button/input */
  --m-btn-h: 48px;                 /* CTA chính (khớp .btn 48px của landing.css) */
  --m-btn-h-sm: 44px;              /* nút phụ/chip */
}
```
Quy tắc dùng:
- Lề trang: mọi khối nội dung cách mép 16px, KHÔNG có khối dính mép (hiện `.ng-zone` rộng 390px, `padding 8px` → chữ cách mép 19px nhưng viền sát mép, lệch so với thẻ cách 16px bên dưới).
- Khoảng giữa thành phần: 8 (trong thẻ), 12 (giữa thẻ), 16 (giữa nhóm), 24 (trước tiêu đề), 32 (giữa section). Cấm giá trị lẻ (10, 14, 18, 22, 44).
- Tiêu đề: một cấp h1 (30px, đậm 800), h2 (24px, canh TRÁI trên mobile, gạch chân accent 40x3px dưới bên trái hoặc bỏ), mô tả dưới h2 14-16px màu `--ink2`. Hiện h2 canh giữa + mô tả canh giữa 3 dòng: khó quét; chỉ canh giữa cho trang trạng thái (sắp ra mắt, 404).
- Thẻ: 1 kiểu duy nhất `--m-r-card` 16px, viền 1px `--line`, nền `--panel`, bóng `--m-shadow-card`, padding 16px; thẻ danh sách hàng ngang icon 48px (+gap 12px) cao tối thiểu 72px, thẻ lưới 2 cột cao bằng nhau (`grid-auto-rows: 1fr`).
- Nút: CTA chính rộng 100% (hoặc 2 nút ngang nhau 50/50), cao 48px, chữ 16-17px đậm; nút phụ cao 44px viền `--accent`; cặp nút xếp dọc cách 12px, CÙNG chiều rộng.
- Chip/tab lọc: cao 44px (vùng chạm), chữ 14-15px, cuộn ngang 1 hàng có mờ dần mép (mask) thay vì xuống 6 hàng.
- Trình đơn/ nút nổi: nút góc feedback 44x44 (hiện 36), không che nội dung (xem T1-FAB).

## 2. Danh sách vấn đề

Mức: P0 = hỏng/che chữ/không bấm được; P1 = lệch hệ thiết kế, mỏi mắt, khó dùng; P2 = tinh chỉnh. Mã gói (P1…P4) theo mục 3. Số đo: không trang nào tràn ngang ở cấp trang (`scrollWidth` = 390 ở cả 10 trang x 2 theme); chỉ có phần tử `.vp-item` ngoài mép trong dải cuộn ngang có chủ ý của thanh chủ đề từ vựng.

### 2.1 Toàn cục (mọi trang)
- **G1 [P0] Nút feedback nổi `#np-fb-btn` (36x36, cam) đè lên nội dung** ở góc trái dưới, che chữ/icon: trang chủ che "A1-A2" trong khung luyện ($A/hl-c0.png, `home-light-top.png`), tu-vung che icon "Động vật" ($A/L-tu-vung-c0.png), lo-trinh che số ngày "1" ($A/L-lo-trinh-c0.png), tinh-huong che icon thẻ ($A/L-tinh-huong-c0.png), nguon-du-lieu che chữ ($A/L-nguon-du-lieu-c0.png), hoc che footer. Tệp: `landing/ngoaingu/css/chat-fb.css` (ghi đè Ngoại Ngữ), gốc `/shared/feedback.css` (dùng chung toàn site → KHÔNG sửa). Cách sửa: trong `chat-fb.css` đưa nút về 44x44, `left:auto; right:12px; bottom: calc(12px + env(safe-area-inset-bottom))`, giảm mờ (`opacity .85`) và ẩn khi đang gõ (đã có `--kb`); thêm `padding-bottom: calc(44px + env(safe-area-inset-bottom) + 16px)` cho `body` để nút không che dòng cuối; hoặc gập thành nút trong menu ☰ trên mobile. Gói: P1.
- **G2 [P1] Hai logo liền nhau**: logo header 38px + logo hero 96px cùng linh vật ($A/home-light-top.png). Tệp: `tpl.html` hero, `ngoaingu.css .top .brand`. Cách sửa: ở mobile ẩn chữ/logo thừa (giữ logo + tên ngắn "Học Vui" ở header; hero bỏ logo hoặc thu 56px). Gói: P1 (header) + P2 (hero).
- **G3 [P1] Header mobile quá nghèo thông tin, thiếu nhãn**: chỉ logo (không chữ) + nút "Học cùng AI" lớn + ☰; EN/nút theme/chọn bạn/chọn chế độ/cỡ chữ ẩn hết sau ☰ nên người dùng khó thấy ($A/home-light-top.png). Tệp: `ngoaingu.css` (`.ng-links.open`, `.tools`), `js/theme-lang.js`, `js/persona-theme.js`, `js/age-mode.js`, `js/font-size.js` (chèn nút vào `.top .tools`). Cách sửa: giữ logo + tên "Học Vui" rút gọn bên trái; bên phải 3 mục cố định: ☰, nút chọn bạn (ảnh bạn, 44px), CTA "Học cùng AI" rút gọn 44px (ẩn chữ dài); đưa theme/EN/cỡ chữ/chế độ vào bảng ☰ dạng danh sách 44px/dòng có nhãn chữ. Gói: P1.
- **G4 [P1] Vạch tím mờ bên dưới header ở trang con** (dải ~12px màu tím nhạt ngay dưới header trên lo-trinh/tinh-huong/nguon-du-lieu/hoc: $A/L-lo-trinh-c0.png, `$A/L-hoc-c0.png`): trông như lỗi/bóng đổ thừa (`vocab-page.css` .vp-hero hoặc `header-hide.js` `--ng-hdr`). Tệp: tìm `vp-hero`/`vp-bar` trong `vocab-page.css`, `js/header-hide.js`. Cách sửa: xoá bóng/gradient thừa hoặc biến thành đường kẻ 1px `--line`; tránh chồng 2 thanh dính (header tự ẩn + thanh lọc). Gói: P3 (vocab-page.css) — các trang con cùng dùng.
- **G5 [P1] Chân trang là một thẻ lớn nhiều lớp**: logo + nút "…" + © + huy hiệu "Đã thông báo" + đoạn "Nguồn dữ liệu" 4 dòng ($A/L-tu-vung-c1.png). Tệp: `foot-menu.css`, `foot-frame.css`, `js/foot-menu.js`. Cách sửa: bỏ khung thẻ nổi, 1 hàng logo+tên, dòng © nhỏ 12-13px, nguồn dữ liệu thu thành 1 dòng + link "Nguồn dữ liệu", huy hiệu 28px cao; nút "…" 44x44. Gói: P1.
- **G6 [P1] Vùng chạm < 44px**: lang chip hero 32px cao (English/日本語/한국어), liên kết "Thử: bread/食べる…" 32px, nút xoá `vs-clear` 36x36, `vs-chip` 38px, checkbox 22x22 và nút 276x20 trong lo-trinh, nút header "Học cùng AI" 36px ở vài chỗ (đo: `$A/metrics.json` trường `smallEx`). Gói theo trang sở hữu; quy tắc chung `min-height: var(--m-tap)` đặt ở `m-base.css` (P1) cho `.chip,.vs-chip,.ng-pill,a.btn,button` trong `@media (max-width:599px)`.
- **G7 [P2] Cỡ chữ nhỏ 11-12px** ở lo-trinh/goi-ai ($A/metrics.json `fs`). Sàn 12px (ghi chú), nội dung ≥ 14px.
- **G8 [P1, chưa đo hết] Safe-area**: chỉ 13 chỗ dùng `padding-bottom` và 7 chỗ `safe-area` trong toàn bộ CSS; không có thanh menu dưới nên không bị che, nhưng nút feedback, thanh gõ `.ng-convo`, nút "Bắt đầu" dính đáy phải dùng `env(safe-area-inset-bottom)`; header cần `padding-top: env(safe-area-inset-top)` khi cài PWA (`viewport-fit=cover` — kiểm `<meta viewport>` trong 9 tpl). Gói: P1 (meta qua build.js nếu cần).
- **G9 [P1] Persona/theme — màu cứng**: `age-mode.css` (`#ff9f1c`, `#fff3d6`, `#6b3a00`, `#6d4dff`…), cam cố định của nút feedback `#np-fb-btn` (không đổi theo bạn đồng hành), dark `.ng-lang` ví dụ (xem H5). Cách sửa: thay bằng `var(--accent)`/`--pa`/`color-mix`; nút feedback: `background: var(--accent)`/`--on-accent`. Gói: P1 (age-mode.css, chat-fb.css, persona-theme.css).
- **G10 [P2] `goi-ai` có header khác hẳn** (không có ☰ và liên kết Ngoại Ngữ; có nút ←, 🌙, VI/EN, logo tròn viền) và chữ mặc định EN dù trang VI. Gói P4 (xem A1).

### 2.2 Trang chủ `/ngoaingu/` (ưu tiên 1) — gói P2
Cao 8130px ≈ 9.6 màn hình mobile (desktop ngắn hơn ~6750px). Cần gọn xuống ~5.5 màn.
- **H1 [P0] Khung luyện (`.ng-zone`) dính sát mép, lệch lề** ($A/hl-c0.png, `home-light-top.png`): khối rộng đúng 390px (viền chạm mép trái/phải), padding 8px, tiêu đề "Chọn một tình huống." và dòng "A1–A2 · đã xong 0/60 câu" cách mép chỉ ~9-10px trong khi mọi khối khác cách 16px; thanh tiến độ và lưới thẻ cách mép 9px. Tệp: `css/ngoaingu.css:271` (`.ng-zone`), `css/learn.css`, `css/phone.css`, `js/learn/ui.js`. Sửa: margin-inline 0 nhưng `padding: 16px`, hoặc margin 16px + padding 12px; thẻ tình huống 2 cột `gap 12px`.
- **H2 [P1] Hero quá dài và trùng ý**: 2 đoạn mô tả (đoạn 2 là câu định vị SEO 5 dòng, chữ nhạt), 2 CTA không bằng nhau (rộng 260px và 210px, không full-width, canh trái), 3 gạch "Chạy ngay trên web…" ($A/home-light-top.png). Tệp: `tpl.html` (hero), i18n key hero, `css/polish-hero.css`, `css/home.css`. Sửa: mobile ẩn đoạn 2 (đưa xuống mục "Về Học Vui" cuối trang hoặc `<details>`; GIỮ trong HTML để SEO: dùng class `.m-hide` = clip truy cập, không `display:none` nếu cần SEO → ưu tiên giữ nguyên ở DOM và để dạng thu gọn "Xem thêm"); 2 CTA full-width cao 48px, cách 12px, nút phụ viền `--accent`; 3 dòng tick gộp 1 hàng chip cuộn hoặc ẩn dòng 3 trên mobile.
- **H3 [P1] Tiêu đề section căn giữa + gạch chân + mô tả 2-3 dòng căn giữa**, lặp 7 lần; mô tả dài, cách tiêu đề rộng ($A/hl-c1.png, `hl-c3.png`). Tệp: `polish.css` (`.sec h2::after`, `.sec .center`), `dark.css:53`. Sửa theo token mục 1 (h2 24px canh trái; mô tả ≤ 2 dòng).
- **H4 [P1] Thẻ "Ba ngôn ngữ" rất cao** (~335px mỗi thẻ x 3): icon, tên, mô tả, ô ví dụ, "10 bài tình huống", nút, mỗi mục cách nhau rộng ($A/hl-c1.png, `hl-c2.png`). Tệp: `polish-cards.css`, `lang-cards.css`, `light-cards.css`, `tpl.html`. Sửa: thẻ ngang gọn: hàng trên [icon 48 | tên + mô tả 1 dòng], ô ví dụ giữ, hàng dưới nút full-width; bỏ khoảng trống thừa dưới mô tả (khoảng 40px trống giữa mô tả và ô ví dụ ở "Tiếng Anh"); cân nhắc carousel cuộn ngang snap (`scroll-snap-type:x mandatory`, thẻ 86vw) để tiết kiệm ~700px.
- **H5 [P1] Tương phản thẻ ngôn ngữ ở theme tối**: ví dụ "お会計をお願いします。" đỏ sẫm trên nền tối, "계산서 좀 주세요." và chữ cái "あ/한" xanh tối khó đọc ($A/p-shop-clothes-dark-full.png, `home-dark` toàn trang). `check-contrast.js` đánh "?" vì nền gradient → tự đo tay. Sửa: tối dùng sắc sáng hơn (`color-mix(in srgb, <màu ngôn ngữ> 55%, #fff)`) cho `.ng-ex`, `.ng-glyph`. Tệp: `dark.css:40-50`, `lang-cards.css`.
- **H6 [P1] Không đều thẻ giữa các khối**: "Học theo tình huống" thẻ ngang icon 60px + chữ trái; "Lộ trình" thẻ ngang icon 100px lệch; "Từ vựng" 3 thẻ dọc căn giữa cao 150-170px chỉ có 1 dòng mô tả ($A/hl-c3.png, `hl-c4.png`); "Cách học" thẻ số; "Riêng tư" thẻ tick. 5 kiểu thẻ khác nhau cùng một trang. Tệp: `polish-cards.css`, `card-system.css`, `home.css (.hm-card)`, `tpl.html`. Sửa: dùng 1 kiểu "thẻ hàng" (icon 48 + tiêu đề + mô tả, cao ≥ 72) cho cả ba khối đầu; "Từ vựng" 3 thẻ thành 1 hàng 3 ô nhỏ hoặc 3 dòng thẻ hàng.
- **H7 [P1] Cặp CTA cuối mỗi section dính nhau & không cùng rộng** ("Xem lộ trình" 150px + "Mở kho tình huống" ~200px dưới nhau không cách; $A/hl-c3.png cuối, `hl-c4.png` đầu). Sửa: dọc, full-width, gap 12px.
- **H8 [P2] Ô tra từ**: placeholder "Gõ một từ: tiếng Anh, 日…" bị cắt, nút "Tra từ" lớn; hàng "Thử: bread 食べる…" 32px ($A/hl-c4.png). Rút placeholder "Gõ một từ"; chip gợi ý 44px.
- **H9 [P2] Thanh trên cùng hero**: nhãn "HỌC VUI NGOẠI NGỮ" + 3 chip ngôn ngữ cạnh logo lớn xếp 2 dòng, chip 32px cao ($A/hl-c0.png). Chip 44px hoặc bỏ nhãn.
- **H10 [P2] Phần "Phản hồi sau mỗi câu"** thẻ minh hoạ + nhãn "Mẫu minh hoạ" lệch ra khỏi viền phải ($A/hl-c5.png): nhãn đè mép trên-phải thẻ. Đặt nhãn trong thẻ (góc phải trong 12px).
- **H11 [P2] Hỏi đáp (`details`) và khối "Riêng tư" 4 thẻ tick**: gộp thành danh sách 1 thẻ, bớt ~300px. Cuối trang có CTA "Thử nói câu đầu tiên ngay bây giờ" lặp nhiều lần: giữ 1.
- **H12 [P1, persona] Theme bạn đồng hành**: nút chính/viền/tab đổi tốt, NHƯNG: (a) thẻ "Chọn một tình huống", ô thống kê lửa/sét, nền section xen kẽ (be nhạt `#EDE7E0`) và đoạn tối của nút feedback không đổi theo bạn; (b) nút feedback cố định cam; (c) ở sáng bạn `rainy-day` vàng (`--pb` cam) hero sáng vàng nhạt, kiểm kỹ chữ phụ (`--ink2`) trên nền vàng (check-contrast không đo được nền gradient). Dev phải dùng biến, không gán cứng, rồi chạy kiểm tương phản từng bạn (mục 0.5).
- Đối chứng desktop ($A/d1280-c0.png): hero 2 cột + khung luyện bên phải rất ổn; mọi sửa phải nằm trong media mobile. Khoảng ngắt chuyển layout ở `ngoaingu.css:82/106/140/145` (600/760/960): giữ.

### 2.3 `/ngoaingu/tu-vung/` — gói P3
- **V1 [P0] Thanh chủ đề cuộn ngang bị cắt: "Ngữ phá…"** (tab thứ 3 cắt ngang, $A/L-tu-vung-c0.png); không có dấu hiệu cuộn (mờ mép/mũi tên). Tệp: `vocab-page.css`, `vocab-phone.css`, `vocab-topicbar.css`. Sửa: mask gradient 24px mép phải, `scroll-snap`, tab cao 44px.
- **V2 [P1] Chip lọc EN/日本語/한국어/Tất cả cao 38px**, hàng tab thứ hai (Tổng quan/Số từ/Ngữ pháp) dùng 3 kiểu pill khác nhau (đen đặc, trắng viền, trắng viền+icon). Thống nhất 1 kiểu chip (`chip-pro.css` đang dùng cho trang chủ, nhưng nó thuộc P2 — dùng bản riêng `m-chips.css` ở P3).
- **V3 [P1] Lưới 24 chủ đề**: thẻ cao không đều (72-150px) do tên 2-3 dòng ("Đồ ăn thức uống", "Số đếm và số lượng", "Sức khoẻ và y tế"); ô số liệu 57.925/22.671/35.457 màu theo ngôn ngữ ổn nhưng khoảng cách tới lưới chỉ 12px ($A/L-tu-vung-c0.png). Sửa: `grid-auto-rows: 1fr`, tên tối đa 2 dòng (`line-clamp`), chữ 15px, "20 từ" 13px, nén tên dài ("Sức khoẻ & y tế").
- **V4 [P1] Ô tìm kiếm**: placeholder bị cắt, nút mic + "Tra từ" + nút xoá chiếm 50% chiều rộng; nút xoá 36px. Sửa: mic và xoá 44px, "Tra từ" icon-only 44px ở < 400px, placeholder "Tra một từ".
- **V5 [P2] Phần tử ngoài mép trong thanh cuộn** (`BUTTON.vp-item r=412..742`): chủ ý nhưng cần `overflow-x:auto; overscroll-behavior-x: contain` để không kéo cả trang.
- Thiếu: header trang con không còn hiển thị tên trang ("Từ vựng"): người dùng không biết đang ở đâu; thêm tiêu đề trang 20px trên ô tìm.

### 2.4 `/ngoaingu/lo-trinh/` — gói P4
Cao 4869px.
- **L1 [P0] Thanh chọn "7 ngày / 30 ngày" và tab ngôn ngữ dùng viền tím dày** khác kiểu chip ở trang khác; tab "English/日本語/한국어" nằm trong khung viền tím, chữ canh trái và chừa trống bên phải ($A/L-lo-trinh-c0.png). Sửa: tab 3 ô chia đều (`flex:1`), cao 44px.
- **L2 [P1] Thẻ "Hôm nay" cao 855px/2=~430 CSS px, vòng 0/10 hoạt động cỡ 110px giữa khoảng trống lớn**; nút "Học nhanh 3 phút" nhỏ (185px, không full-width) so với "Bắt đầu ngày 1" ($A/L-lo-trinh-c0.png ở y 760-1600). Sửa: bỏ khoảng trống, vòng tiến độ 72px cạnh tiêu đề, 2 nút cùng rộng.
- **L3 [P1] 3 ô thưởng (3/5/7 ngày) + hàng số 1-7**: số 1 bị nút feedback che; ô số 44x44 tốt nhưng sát nhau (8px). Cho `overflow-x:auto` snap hoặc lưới 7 cột đều.
- **L4 [P1] Chip đáp án và chỗ trống "Hi! / Nice / you."**: chip cao 52 nhưng kích thước chữ 26/…; khối bài tập lồng trong thẻ lồng trong thẻ (3 lớp viền: thẻ lớn → thẻ bài → ô đáp án) tạo hiệu ứng "hộp trong hộp" ($A/L-lo-trinh-c2.png). Sửa: bỏ viền lớp giữa, padding 16px.
- **L5 [P1] Hộp chọn (checkbox 22x22, nút 276x20)** dưới 44px. Bọc `label` cao 44px.
- **L6 [P2] Dòng mô tả dưới tiêu đề "Luyện thì hôm nay" nhồi công thức** "S + V(s/es) · don't/doesn't + V…" dài khó đọc; đưa vào `<details>`.
- File: `plan.css` 478, `plan-keep.css`, `practice.css` (271), `rp-mem/plan/glass/end.css`, `sit-phone.css`; `js/plan/*.js`. Tách tệp khi sửa `plan.css`.

### 2.5 `/ngoaingu/tinh-huong/` — gói P4
Cao 7374px.
- **S1 [P0] 6 hàng chip lọc (chủ đề 12 chip + trình độ 4 chip + ô tìm) chiếm ~850px CSS** trước khi thấy thẻ đầu tiên ($A/L-tinh-huong-c0.png: thẻ đầu ở y≈1260/2=630px, tức đầu màn thứ 2). Sửa: 1 hàng chip cuộn ngang cho chủ đề, 1 hàng cho trình độ, hoặc nút "Lọc" mở sheet; ô tìm lên đầu; "Ngẫu nhiên" nút 44px nằm cùng hàng với ô tìm.
- **S2 [P1] Chip chủ đề rộng không đều và nhiều kiểu**: "Tất cả" đen, các chip khác trắng có icon; 1-3 chip/hàng, gây xếp so le xấu. Thống nhất chip cao 44px.
- **S3 [P1] Thẻ tình huống**: icon 100px chiếm 1/3 chiều rộng, nhãn "A1/A2" ô nâu (màu cứng?) và "12 lượt thoại" trong cùng hàng; thẻ cao 220-240px. Thu icon 56px, thẻ cao ~120px; nhãn cấp độ dùng `--accent`/`--pa` thay nâu cứng (kiểm `sit.css`).
- **S4 [P1] Nút feedback che icon thẻ** (G1).
- File: `sit.css` 170, `sit-phone.css` 132, `practice.css`; `js/sit/*.js`, `tpl-sit.html`.

### 2.6 `/ngoaingu/hoc/` (Trung tâm) — gói P4
- **Ho1 [P1] Màn chọn tuổi: 2 thẻ chọn đúng, nhưng thẻ "Dưới 13 tuổi" có vòng nổi cam dày (focus tự động) trông như lỗi; khoảng trống lớn ~280px giữa 2 thẻ và footer; logo trong ô vuông viền** ($A/L-hoc-c0.png). Tệp: `course*.css`, `age-mode.css`/`js/age-mode.js`, `js/course-main.js`. Sửa: bỏ autofocus có vòng (hoặc dùng `:focus-visible` nhẹ `--accent`), thu khoảng trống, mô tả thẻ 14px.
- Sau khi chọn tuổi trang vào cây khoá học (chưa chụp được ở trạng thái đã chọn; dev cần kiểm bằng `--ls=ng-rp-age=kid`/`teen`: hai chế độ riêng, soát tương phản cả hai).

### 2.7 `/ngoaingu/hoc-thu/` — gói P4
- **T1 [P1] Màn gọi đã tối sẵn (không theo theme sáng)**: nền tím sẫm, vòng linh vật 140px, 2 thẻ tuổi, hàng 10 chọn bạn 5x2 (nhỏ, ~60px/ô, dưới 44px khoảng chạm vẫn tạm được vì ô tròn 60px), nút ▶ khổng lồ mờ (xám) ở giữa dưới ($A/L-hoc-thu-c0.png). Vấn đề: nút ▶ bị vô hiệu hoá nhưng không có chữ giải thích; hàng chọn bạn thiếu nhãn tên; chiều cao 844px khít màn → cuộn bị khoá (đúng GAME_RULES "một màn không cuộn"), cần chạy thử iPhone SE 375x667 (có thể tràn). Tệp: `rp-pick-call.css`, `rp-age.css`, `rp-ucard.css`, `rp-call*.css`, `try.css`; `js/try-main.js`, `js/rp/*`. Sửa: chữ "Chọn bạn rồi bấm ▶" dưới nút; tên bạn dưới avatar khi chọn; bố cục `min-height:100dvh`, `padding-bottom: env(safe-area-inset-bottom)`.
- **T2 [P1, persona]** Đây là nơi chọn bạn: soát từng bạn trong 9 màu (`rp-call-skin.css`, bảng `--pt/--pm/--pb/--pk` trùng `persona-theme.css`).

### 2.8 `/ngoaingu/goi-ai/` — gói P4
- **A1 [P1] Chữ mặc định tiếng Anh** ("AI Speaking Plan", "Monthly/Yearly", "Free vs AI Plan") dù đường dẫn VI và người dùng Việt; header khác biệt (không logo+tên, không ☰) ($A/L-goi-ai-c0.png). Tệp: `goi-ai/index.html` (tay), `js/pay/pay-main.js`, `goi-ai-head.css`. Kiểm: ngôn ngữ lấy từ `localStorage` của chính trình duyệt chụp ảnh (không đặt) → có thể do mặc định "en". Sửa: mặc định theo `<html lang>`/đường dẫn.
- **A2 [P1] Nhãn "Most popular" đè lên giá "129,000đ/month"** (huy hiệu chồng lên số) ($A/L-goi-ai-c0.png y≈530-580). Sửa: đẩy huy hiệu lên viền trên thẻ (top:-12px) hoặc đặt dưới tên gói.
- **A3 [P1] Bước "1 Choose plan" cắt chữ ("Choose plan" chạm viền)**; thẻ 3 gói cao không đều; bảng "Free vs AI Plan" mới hiện 1 dòng (kiểm có lazy-render không).
- **A4 [P2] Gradient nút Pay tím→cam đậm tương phản ổn nhưng không theo persona** (`persona-theme.css` có nạp). Kiểm thủ công.
- File: `goi-ai-base.css` 220, `goi-ai.css` 217, `goi-ai-head.css` 20.

### 2.9 `/ngoaingu/chung-chi/` — gói P3
- **C1 [P2] Trang gần như trống** (form 1 ô + nút, khoảng trống ~230px rồi footer; $A/L-chung-chi-c0.png): căn nội dung lên đầu, tiêu đề h1 30px canh trái, mô tả 14px; nút "Kiểm tra" full-width đã tốt; input monospace OK. Placeholder màu nhạt kiểm tương phản (`--muted`).
- File: `cert.css` 210 (+`cert-print.css`), `tpl-cert.html`, `js/cert.js`.

### 2.10 `/ngoaingu/sap-ra-mat/` — gói P3
- **So1 [P1] Dải 3 nút**: CTA "Luyện tình huống ngay" rộng ~245px, hai nút "Lộ trình/Từ vựng" cạnh nhau ~110px và DÍNH với CTA trên (không có gap) ($A/L-sap-ra-mat-c0.png y≈1275). Sửa: CTA full-width, 2 nút dưới chia đôi, gap 12px. Tiêu đề 3 dòng 40px quá lớn → 30px. Nhãn "SẮP RA MẮT" viền nâu cứng → `--accent`.
- File: `soon.css` 42, `tpl-soon.html`.

### 2.11 `/ngoaingu/nguon-du-lieu/` — gói P3
- **N1 [P1] Đoạn mở đầu 7 dòng căn giữa chữ lớn 18px; thẻ nguồn lặp nhãn "NGUỒN / DÙNG ĐỂ LÀM GÌ / GIẤY PHÉP" mỗi thẻ 3 cặp dòng** ($A/L-nguon-du-lieu-c0.png). Sửa: đoạn mở đầu canh trái 15-16px, thẻ gọn: tên nguồn 17px + dòng "Dùng để: …" + chip giấy phép; hoặc bảng hai cột. Cao 4452px → ~3000px.
- **N2 [P2] Nút feedback che chữ** (G1).

### 2.12 Tóm tắt kiểm tương phản đã chạy
`check-contrast.js` 390px, trang chủ: mặc định / cafe-order / shop-clothes / rainy-day x sáng-tối đều ✓ (lỗi 0). Chưa chạy các trang khác (dev gói tương ứng chạy). Các vùng nền gradient/ảnh bị đánh "?" cần nhìn tay: hero (mọi persona), thẻ ngôn ngữ tối (H5), `hoc-thu` (nền tím sẫm), `goi-ai`.

## 3. Chia việc song song cho dev agent (không đụng cùng tệp)

Nguyên tắc: mỗi tệp thuộc ĐÚNG 1 gói. Tệp mới `css/m-*.css` do gói sở hữu tạo. Ngoài các tệp liệt kê, agent KHÔNG sửa tệp khác (cần thì ghi đề nghị trong báo cáo cho gói sở hữu). Biến token trong `m-tokens.css` (gói P1) đã được định nghĩa ở mục 1; các gói khác dùng `var(--m-s4, 16px)` có giá trị dự phòng nên có thể làm song song không đợi P1. Chạy `node scripts/ngoaingu/build.js` an toàn lặp lại nhiều lần (ghi đè bằng cùng kết quả); khuyến nghị 1 người tích hợp build + kiểm cuối. Không commit tệp HTML sinh ra riêng từng gói; commit gộp sau cùng.

Cách nạp CSS mới mà không đụng tpl: gói P1 sửa `scripts/ngoaingu/build.js` để tự chèn (a) `<link href="/ngoaingu/css/m-tokens.css">` ngay sau `/lp/landing.css` và (b) `<link href="/ngoaingu/css/m-base.css">` ngay TRƯỚC `persona-theme.css` (để persona vẫn thắng). Các gói khác thêm `css/m-<tên-trang>.css` của mình: P1 cho build.js chèn theo danh sách cấu hình `m-pages.json` (P1 làm sẵn: trang → danh sách tệp m-*); khi gói tạo tệp m mới chỉ thêm 1 dòng vào `scripts/ngoaingu/m-pages.json` (tệp này do gói tạo ra chung → để tránh đụng nhau mỗi gói tạo `scripts/ngoaingu/m-pages/<gói>.json`, build.js gộp). Với goi-ai (tay) gói P4 tự thêm `<link>`.

### Gói P1 — Nền tảng & khung chung (làm trước hoặc song song; lõi)
Sở hữu:
- Mới: `css/m-tokens.css`, `css/m-base.css` (vùng chạm, lề trang, tiêu đề, nút, section rhythm — chỉ trong `@media (max-width:599px)`), `scripts/ngoaingu/m-pages/*.json` (cơ chế chèn).
- Sửa: `scripts/ngoaingu/build.js` (chèn link; kiểm `viewport-fit=cover`), `css/ngoaingu.css` (508 dòng → tách `m-header.css` cho phần mobile), `css/polish.css`, `css/card-system.css`, `css/hover.css`, `css/hover-fx.css`, `css/nav-icons.css`, `css/tab-active.css`, `css/dark.css`, `css/persona-theme.css`, `js/persona-theme.js`, `css/age-mode.css`, `js/age-mode.js`, `css/font-size.css`, `js/font-size.js`, `css/foot-menu.css`, `css/foot-frame.css`, `js/foot-menu.js`, `js/theme-lang.js`, `js/header-hide.js`, `css/chat.css`, `css/chat-fb.css`, `css/feedback.css`, `css/loader.css`.
Việc: G1, G3, G5, G6 (quy tắc chung), G8, G9; header mobile; token; kiểm persona đủ 9 bạn trên khung chung (header, nút, tab, footer) — H12.
Kiểm: mọi trang 390 sáng/tối + 3 persona; so desktop 1280 `$A/d1280-c0.png`.

### Gói P2 — Trang chủ `/ngoaingu/` (ưu tiên 1)
Sở hữu:
- `scripts/ngoaingu/tpl.html`, `scripts/ngoaingu/i18n/*.json` (cả khoá trang chủ lẫn đề nghị chữ từ gói khác — chỉ gói này sửa i18n để khỏi đụng),
- CSS: `css/polish-hero.css`, `css/polish-cards.css`, `css/lang-cards.css`, `css/light-cards.css`, `css/chip-pro.css`, `css/home.css`, `css/daily.css`, `css/week-card.css`, `css/remind.css`, `css/retention.css`, `css/learn.css`, `css/phone.css`, `css/nightcard.css` (dùng chung với P3 trang vocab? — `nightcard.css` loaded ở tu-vung/lo-trinh/… NHƯNG chỉ cho thẻ "night pass" trang chủ; nếu P3 cần sửa, chuyển yêu cầu cho P2), `css/xp-tree.css`, `css/rp-mem.css`, `css/rp-plan.css`, `css/rp-end.css`; mới `css/m-home.css`, `css/m-home-cards.css`.
- JS: `js/home/*`, `js/learn/*`, `js/main.js`, `js/retention/*`, `js/card-bar.js`, `js/loader.js` (nếu cần).
Việc: H1–H12 (gọn từ ~8130 → ≤ ~5000px, thẻ đồng nhất, CTA, lề khung luyện, tương phản thẻ ngôn ngữ tối), tiêu đề section theo token.
Lưu ý xung đột: `ng-zone`/`ng-lang`/`ng-sit` hiện khai ở cả `ngoaingu.css` (P1) và `polish-cards.css` (P2): P2 chỉ ghi đè trong `m-home*.css`, P1 không động vào các selector này.

### Gói P3 — Từ vựng + trang tĩnh nhỏ
Sở hữu: `scripts/ngoaingu/tpl-vocab.html`, `tpl-sources.html`, `tpl-soon.html`, `tpl-cert.html`; CSS: `css/vocab.css`, `vocab-card.css` (+ `vocab-card-row.css`), `vocab-page.css` (tách khi sửa), `vocab-phone.css`, `vocab-topicbar.css`, `vocab-more.css`, `vocab-forms.css`, `vocab-grammar.css`, `gram-lib.css`, `gram-modal.css`, `youglish.css`, `vocab-write.css`, `vocab-flash.css`, `vocab-srs.css`, `vocab-stat.css`, `vocab-hero-compact.css`, `soon.css`, `cert.css`, `cert-print.css`; mới `css/m-vocab.css`, `css/m-static.css`; JS `js/vocab/*`, `js/vocab-main.js`, `js/cert.js`.
Việc: V1–V5, G4 (vạch tím dưới header trang con — gốc `vocab-page.css`), C1, So1, N1, N2.
Lưu ý: `i18n/*.json` do P2 sở hữu; chữ cần đổi (placeholder ô tra từ, tiêu đề) đề nghị P2.

### Gói P4 — Lộ trình, Tình huống, Trung tâm, Học thử, Gói AI
Sở hữu: `scripts/ngoaingu/tpl-plan.html`, `tpl-sit.html`, `tpl-hoc.html`, `tpl-try.html`, `landing/ngoaingu/goi-ai/index.html`; CSS: `css/plan.css` (tách), `plan-keep.css`, `practice.css`, `sit.css`, `sit-phone.css`, `course.css`, `course-unit.css`, `course-play.css`, `course-kid.css`, `course-exam.css`, `course-prep.css`, `course-theme.css`, `try.css`, `try-chat.css`, mọi `rp-*.css` còn lại (trừ `rp-mem/plan/end` của P2), `stt-bubble.css`, `goi-ai-base.css`, `goi-ai.css`, `goi-ai-head.css`, `active-light.css`; mới `css/m-plan.css`, `css/m-sit.css`, `css/m-hoc.css`, `css/m-goiai.css`; JS `js/plan/*`, `js/plan-main.js`, `js/sit/*`, `js/sit-main.js`, `js/course/*`, `js/course-main.js`, `js/try-main.js`, `js/rp/*`, `js/pay/*`, `js/stt/*`.
Việc: L1–L6, S1–S4, Ho1, T1–T2, A1–A4. Nếu quá tải, tách P4a (lo-trinh + tinh-huong + hoc) và P4b (hoc-thu + goi-ai) theo danh sách tệp trên — không giao nhau.

### Thứ tự khuyến nghị
1) P1 và P2 chạy cùng lúc (P2 không phụ thuộc P1 nhờ giá trị dự phòng). 2) P3, P4 chạy cùng lúc. 3) Tích hợp: `node scripts/ngoaingu/build.js`, `check-i18n.js`, kiểm tương phản 4 persona x 2 theme cho cả 10 trang ở 390px, chụp lại 10 trang + 1280, tự nhìn ảnh, so mục tiêu: trang chủ ≤ ~5000px, không có chữ bị che bởi nút nổi, mọi vùng chạm ≥ 44px, không tràn ngang (`scrollWidth ≤ 390`), desktop không đổi.

### Tiêu chí nghiệm thu chung
- `document.scrollingElement.scrollWidth <= 390` ở cả 10 trang (đo bằng `$A/shot.js` sửa lại), trừ dải cuộn ngang có chủ ý (`overflow-x:auto`).
- Không phần tử `a/button/input/summary` hiện < 44x44 (ngoại lệ liên kết trong đoạn chữ).
- Cỡ chữ nhỏ nhất 12px; nội dung chính ≥ 14px.
- Không màu cứng mới; `check-contrast.js` ✓ cho mặc định + ≥ 3 bạn đồng hành x sáng/tối.
- Desktop 1280 giống ảnh `$A/d1280-c0.png` (so sánh bằng mắt + `scrollHeight` không đổi quá 2%).
- Tệp mới/sửa tuân giới hạn dòng; không sửa tay HTML sinh ra.

## 4. BỔ SUNG 2026-12-10 — Chủ site: "mobile đã nhỏ còn scroll dài, padding cao, khoảng trống nhiều" (ƯU TIÊN CAO NHẤT, thay các số ở mục 1)

Thang khoảng cách mobile (≤600px) phải GỌN:
- Lề trang 14–16px. Padding dọc mỗi section 20px (tối đa 24px), KHÔNG 32px+. Khoảng cách giữa tiêu đề section và nội dung 8–12px; giữa các thẻ 10–12px.
- Không dùng `min-height: 100vh/100dvh/calc(100vh…)` hay căn giữa dọc cho nội dung trang trên mobile (trang Sắp ra mắt/Chứng chỉ đang chừa ~110px trên + ~250px dưới). Nội dung bắt đầu ngay dưới header (cách 12–16px).
- Hero: padding-top ≤16px; linh vật/ảnh minh hoạ trang tĩnh ≤88px cao, hoặc đặt cạnh tiêu đề; h1 24–26px, line-height 1.2; đoạn mô tả 15px, line-height 1.45, canh trái.
- Thẻ: padding 12–14px (không 20–24px). Nút cao 44–48px (không 52+ trừ CTA chính duy nhất đầu trang).
- Chân trang: margin-top 16–24px, padding 14px, các dòng sát nhau; không thẻ lồng thẻ.
- Không chừa khoảng trống trước chân trang.
Mục tiêu: mỗi trang ngắn hơn rõ rệt; báo chiều cao trước/sau từng trang.

## 5. BỔ SUNG 2026-12-10 — Chủ site: "đã click vào phần nào thì phần đó full screen, đừng để page ngoài làm rối"

Trên mobile (≤600px), mọi thao tác MỞ một nội dung để học/làm (bắt đầu luyện ở khung luyện trang chủ, mở chủ đề từ vựng/thẻ từ, mở ngữ pháp, mở một tình huống, mở một ngày lộ trình, bài học trong /hoc/, học thử…) phải hiện thành MÀN HÌNH RIÊNG phủ toàn màn hình:
- `position:fixed; inset:0; z-index` trên header/chân trang/nút feedback; nền đặc theo theme (`--bg`/`--panel`), hỗ trợ safe-area (`env(safe-area-inset-*)`), cao `100dvh`.
- Thanh trên cố định 52px: nút ← (quay lại, ≥44px) bên trái + tiêu đề ngắn; nội dung cuộn bên trong (`overflow:auto; overscroll-behavior:contain`).
- Khoá cuộn trang ngoài khi mở (`html.ng-fs-open{overflow:hidden}`); ẩn nút feedback nổi + thanh menu dưới khi mở.
- Nút Back của trình duyệt/vuốt lùi đóng màn hình (history.pushState khi mở, popstate thì đóng), Esc cũng đóng; đóng xong trả về đúng vị trí cuộn cũ.
- Màu theo theme + bạn đồng hành (biến CSS), kiểm tương phản cả trạng thái đang mở (check-contrast.js --click=<selector>).
- Có sẵn: chế độ `.ng-convo` (chat toàn màn hình), js/learn/fs-convo.js, css/rp-fs.css, gram-modal — tái dùng/đồng bộ kiểu, không làm 2 kiểu khác nhau.
- Desktop giữ như cũ (hoặc modal lớn) — không bắt buộc.

### 5.1 API khung chung màn hình riêng (P1 đã làm, 2026-12-10)
Tệp: `landing/ngoaingu/css/m-fs.css` + `landing/ngoaingu/js/m-fs.js`, build.js tự nạp vào MỌI trang sinh ra (trang viết tay như goi-ai tự thêm `<link>` + `<script defer>`).
```js
mFs.open(el, { title: "Ngữ pháp", onClose: () => {} })  // true = đã mở (≤600px); false = máy tính → giữ cách cũ
mFs.close()      // = bấm ←; cũng đóng khi Back/vuốt lùi (pushState+popstate) hoặc Esc; trả vị trí cuộn cũ
mFs.isOpen()  mFs.isMobile()
```
- `el` được DỜI nguyên phần tử (giữ trình nghe sự kiện) vào `.m-fs > .m-fs-body` (cuộn trong), thanh trên 52px có nút ← (44px) + tiêu đề `.m-fs-title`; đóng thì trả `el` về chỗ cũ.
- Khi mở: `html.ng-fs-open` (khoá cuộn trang; ẩn header/chân trang/nút góp ý). Màn z-index 2147482500, nền `--bg`, thanh `--panel`, safe-area.
- Cách dùng: ở handler mở nội dung `if (!(window.mFs && mFs.open(panelEl, {title}))) { /* cách cũ trên desktop */ }`; khi nội dung tự đóng (xong bài) gọi `mFs.close()`. Gọi lồng nhau được (ngăn xếp).
- Kiểm tương phản trạng thái mở: `check-contrast.js --click=<selector>`.

## 6. BỔ SUNG 2026-12-10 — Chủ site: "hạn chế cuộn dọc"

Mobile ưu tiên chiều NGANG và gộp lại, thay vì xếp dọc dài:
- Danh sách nhiều thẻ cùng loại → dải vuốt ngang có snap (thấy mép thẻ kế tiếp) hoặc lưới 2 cột; không xếp mỗi thẻ một hàng dọc.
- Nhiều khối nội dung ngang hàng → tab/segmented control (một lúc hiện một khối) thay vì xếp chồng.
- Nội dung phụ (giải thích, FAQ, riêng tư, nguồn, ghi chú dài) → thu gọn (accordion/“Xem thêm”), mặc định đóng.
- Thông tin nhỏ (mốc 3/5/7 ngày, chỉ số, nhãn) → một hàng chip/hàng ngang gọn cao ≤56px, không thẻ to có icon riêng.
- Gộp nút: tối đa 1 CTA chính + 1 phụ mỗi khối, đặt cùng hàng khi vừa.
- Đoạn chú thích dưới nút (vd "Khoảng 8 phút", "Chỉ nghe câu…") → gộp vào nhãn nút hoặc một dòng 13px.
- Mục tiêu: màn hình đầu (844px) thấy được hành động chính + nội dung chính; mỗi trang ≤ ~3 màn hình nếu có thể. Báo chiều cao trước/sau.
Ví dụ lộ trình (ảnh p4/pl-dark-cafe.png): thẻ "Hôm nay" quá cao (tiêu đề 2 dòng + 2 nút + 2 chú thích) → vòng tiến độ nhỏ cạnh tiêu đề 1 dòng, 2 nút cùng hàng; 3 thẻ mốc 3/5/7 ngày → 1 hàng chip; dải ngày 1–7 lên ngay dưới tab ngôn ngữ.

## 7. BỔ SUNG 2026-12-10 — Chủ site: "layout sao 1 màn hình là được" (THAY mục tiêu chiều cao ở mục 4 và 6)

Mobile (≤600px) = KIỂU APP, mỗi trang vừa ĐÚNG 1 màn hình (390×844 và 375×667 đều không cuộn trang):
- Khung: `body` cao `100dvh`, `overflow:hidden` ở cấp trang. Header ~52px trên cùng; vùng nội dung ở giữa chiếm phần còn lại; (nếu có) thanh tab/menu dưới ~56px + safe-area.
- Nội dung nhiều phần → chia thành CÁC PANEL, chuyển bằng tab/segmented trên cùng vùng nội dung hoặc vuốt ngang (scroll-snap x, có chấm/tab chỉ vị trí). Mỗi panel vừa khít vùng nội dung.
- Danh sách dài trong panel (chủ đề, tình huống, ngày lộ trình) → lưới/dải vuốt ngang, hoặc là vùng cuộn RIÊNG bên trong panel (chỉ khi thật cần, không cuộn cả trang).
- Bấm vào mục → mở toàn màn hình bằng mFs (mục 5).
- Chân trang (bản quyền, BCT, nguồn, English) → chuyển vào menu ☰ hoặc panel "Thêm"; không hiện dưới đáy trang trên mobile.
- Nội dung SEO/giới thiệu dài (FAQ, cách học, riêng tư…) giữ trong DOM (cho SEO) nhưng đặt trong panel "Tìm hiểu thêm"/accordion, không hiện thành cột dài.
- Kiểm: `document.scrollingElement.scrollHeight <= innerHeight` ở 390×844 và 375×667 (trạng thái mặc định), sáng + tối; tự nhìn ảnh màn hình (không cần full-page nữa).
- Desktop ≥601px giữ nguyên.

### 7.1 API khung app mobile (P1 đã làm, 2026-12-10)
Tệp: `css/m-app.css` + `js/m-app.js` (build.js nạp vào mọi trang sinh ra; trang viết tay tự thêm). Tự bật khi trang có `.m-panels` (JS thêm `html.m-app`); không có `.m-panels` thì không đổi gì. Chỉ ≤600px; desktop: panel xếp dọc, thanh tab ẩn.
```html
<main>
 <div class="m-panels" data-key="plan">               <!-- data-key: tên trong hash, mặc định "tab" -->
  <section class="m-panel" data-title="Hôm nay" id="today">…</section>   <!-- mỗi panel vừa khít vùng nội dung, cuộn RIÊNG nếu dài -->
  <section class="m-panel" data-title="Tuần">…</section>
 </div>
</main>
```
- JS tự sinh thanh tab (segmented, `role=tablist`) + dải vuốt ngang scroll-snap; nhớ panel qua hash `#plan=today`; phím ←/→. `mApp.select(groupEl, index|id)`; `mApp.init()` quét lại khi panel được dựng muộn (nội dung render bằng JS: dựng `.m-panels` rồi gọi `mApp.init()`).
- Khung: `html.m-app, body` cao 100dvh, không cuộn trang; header 52px; `main` flex chiếm phần còn lại; chân trang ẩn, nội dung của nó (liên kết, ©, nguồn, BCT) nằm cuối menu ☰ (`.m-menu-foot`).
- Panel có đệm đáy chừa nút góp ý. Mở một mục toàn màn hình: dùng `mFs` (mục 5.1).
- Đã thử: 390×844 và 375×667, scrollHeight = innerHeight.

## 8. Nút nổi TRA TỪ ĐIỂN (P1, 2026-12-10)
- Mobile ≤599px: nút nổi `#m-dict-btn` (56px, góc phải dưới) = LINH VẬT của bạn đồng hành đang chọn (ảnh `img[data-pt-logo]`, persona-theme.js tự đổi) + bong bóng "?" (`.m-q`, `--accent`/`--on-accent`), lắc nhẹ 1 lần khi tải (tôn trọng reduced-motion). Không có sẵn trạng thái "thắc mắc" riêng của linh vật nên dùng bong bóng "?".
- Bấm → `mFs.open` màn "Tra từ điển": ô tra tự focus, gợi ý + kết quả Anh/Nhật/Hàn/Việt tái dùng `vocab/dict.js`, `vocab-search.js`, `vocab-results.js` (import, không sửa tệp P3); CSS vocab nạp lười khi mở lần đầu. Thanh trên có linh vật nhỏ + "?", tiêu đề và icon 💬 Góp ý (bấm hộ `#np-fb-btn`, nút góp ý gốc bị ẩn trên mobile; `shared/feedback.css` không đổi).
- Trang `/tu-vung/`: bấm nút chỉ cuộn lên và focus ô tra sẵn có. Desktop: giữ nút góp ý cũ.
- Tệp: `js/m-dict-fs.js` (module, build.js nạp), `css/m-fab.css`, `css/m-dict-fs.css`.

## 9. BỔ SUNG 2026-12-10 — Chủ site: màn mở toàn màn hình "sao còn nhiều thứ quá"

Mọi màn .m-fs (chủ đề từ vựng, tình huống, ngày lộ trình, bài học…) trên mobile:
- Thanh trên 52px là nơi DUY NHẤT có tiêu đề (không lặp h2 trong thân). Tuỳ chọn phụ (chế độ xem, liên kết sang trang khác, cài đặt) → nút ⋯ ở thanh trên.
- Tối đa 1 hàng điều khiển (≤40px) dưới thanh trên (vd chọn ngôn ngữ + bộ đếm).
- Nội dung chính (thẻ từ, hội thoại, bài) chiếm phần còn lại (flex:1), thấy ngay không cần cuộn.
- Hành động chính → thanh dưới cố định, tối đa 2 nút cùng hàng.

## 10. THIẾT KẾ V2 (2026-12-10) — Chủ site: "mình mà là user nhìn layout là out liền". THAY THẾ mọi quyết định điều hướng trước đó trên mobile.

Nguyên tắc: giống app học ngôn ngữ chuẩn (tab bar dưới, ít lựa chọn, phẳng, một màu nhấn). Ít hơn là tốt hơn.

### 10.1 Điều hướng
- **Tab bar dưới cố định** (mọi trang Ngoại Ngữ, ≤600px): cao 56px + safe-area, nền --bg 92% + blur, viền trên hairline. 5 tab: **Luyện** (/ngoaingu/), **Tình huống** (/tinh-huong/), **Lộ trình** (/lo-trinh/), **Từ vựng** (/tu-vung/), **Tôi** (sheet). Icon nét 24px đơn sắc (không icon 3D màu) + nhãn 11px; tab đang ở: màu --accent, còn lại --muted. Chuyển trang dùng View Transitions (`@view-transition{navigation:auto}`) cho mượt.
- **Header** 48px: trái chữ "Ngoại Ngữ" (không monogram cũng được), phải nút "✦ AI" nhỏ. BỎ nút ☰ trên mobile.
- **Tab "Tôi"** mở sheet từ dưới (cao tối đa 85%): hàng bạn đồng hành (avatar + tên + "Đổi"), tiến độ ngắn (chuỗi ngày, số từ), danh sách gọn: Trung tâm học, Gói AI, Hỏi đáp, Góp ý; khối Cài đặt dạng danh sách có công tắc/giá trị bên phải (Giao diện: Sáng/Tối, Ngôn ngữ giao diện, Cỡ chữ, Độ tuổi); cuối là chân trang 12px --muted 2 dòng (liên kết · ©, BCT nhỏ).
- **Bỏ thanh tab panel trong trang chủ** (Luyện/Ngôn ngữ/Tình huống/Lộ trình/Từ vựng/Tìm hiểu) — trùng tab bar dưới. Trang chủ mobile = màn Luyện: segmented ngôn ngữ (English · 日本語 · 한국어) + chỉ số nhỏ (🔥 0 ⚡ 0) trên 1 hàng; lời chào/tiêu đề 1 dòng; lưới chủ đề 2 cột cuộn trong. Nội dung giới thiệu/SEO giữ trong DOM nhưng ẩn trên mobile (desktop vẫn hiện).
- Nút nổi linh vật "?" (tra từ) nằm trên tab bar, góc phải, 52px; ẩn trên /tu-vung/ và khi sheet/mFs mở.

### 10.2 Phong cách hình ảnh (mobile)
- Nền trang --bg phẳng; BỎ quầng sáng, gradient nền, dải màu sau hero.
- Thẻ: nền --panel (sáng: trắng; tối: xám-tím đậm phẳng), bo 16px, viền 1px --line nhạt HOẶC bóng rất nhẹ (0 1px 2px rgb(0 0 0/.06)) — không cả hai, không viền màu, không glow.
- Một màu nhấn duy nhất --accent (theo bạn đồng hành) cho: nút chính, tab đang chọn, tiến độ. Màu ngôn ngữ (xanh/đỏ/lục) chỉ dùng cho chấm nhỏ/ô chữ, không cho nền thẻ lớn.
- Chữ: 22/700 tiêu đề màn, 17/600 tiêu đề thẻ, 15/400 nội dung, 13/500 phụ; --ink, --ink2, --muted. Không chữ gradient/glow.
- Icon chủ đề 3D màu giữ nhưng 36px trong ô 44px, không khung riêng có viền.
- Nút: chính cao 48px nền --accent đặc; phụ cao 44px nền trong suốt chữ --accent (không viền dày); chip 32–36px.
- Khoảng cách: lề 16, giữa thẻ 12, trong thẻ 14.

### 10.3 API khung V2 (P1, mục 1–4 xong)
- **Tab bar dưới** `js/m-tabbar.js` + `css/m-tabbar.css`: build.js tự nạp mọi trang sinh ra; goi-ai đã thêm tay. Biến `--m-tabbar` (56px + safe-area) là chiều cao cần chừa: body đã `padding-bottom: var(--m-tabbar)`; các màn/panel tự cuộn không cần thêm. Ẩn ở `body.tp-focus` (màn gọi), `body.ng-convo-open`, bàn phím mở. Chuyển trang dùng `@view-transition{navigation:auto}`.
- **Header** 48px (`--ng-hdr`): chữ "Ngoại Ngữ" + "✦ AI"; ☰, monogram và chân trang bị ẩn (≤600px). Chân trang nằm trong sheet.
- **Sheet "Tôi"** `js/m-me.js` + phần cuối `m-tabbar.css`: `mMe.open()/close()`; bạn đồng hành, Trung tâm/Gói AI/Hỏi đáp/Góp ý, cài đặt (Giao diện, Ngôn ngữ, Cỡ chữ, Độ tuổi) bấm hộ nút gốc, chân trang 12px + BCT. Chưa có "tiến độ ngắn" (cần nguồn dữ liệu từ P2). Menu ☰ cũ (`m-menu.js/css`) không còn dùng trên mobile.
- **m-app**: vùng nội dung = 100dvh − header − tab bar. Trang chủ vẫn còn `.m-tabs` của P2: cần bỏ (trùng tab bar). **mFs** phủ cả tab bar (z 2147482500 > tab bar 2147481000). Nút nổi tra từ đặt trên tab bar, 52px.
- Chưa làm: mục 5 (css/m-flat.css phong cách phẳng).

## 11. BỔ SUNG 2026-12-10 — Chủ site: "remove tab menu, để vào con linh vật bấm vào xổ ra, vì thanh địa chỉ đã hẹp chiều dọc". THAY 10.1 phần tab bar.
- BỎ tab bar dưới trên mobile. m-app = 100dvh − header.
- Nút linh vật nổi (góc phải dưới, 56px + safe-area, bong bóng "?" đổi thành chấm/biểu tượng menu nhỏ hoặc giữ "?") là ĐIỂM ĐIỀU HƯỚNG DUY NHẤT. Bấm → xổ menu (speed-dial dạng thẻ nổi bo 20px neo phía trên nút, mở từ dưới phải lên với animation scale/opacity 160ms, nền --panel, bóng nhẹ, scrim mờ phía sau; chạm ngoài/Esc/Back đóng):
  1. Ô "Tra từ điển" (ô giả 44px có 🔍, bấm mở màn tra từ mFs; trên /tu-vung/ thì focus ô tra sẵn có)
  2. Lưới 2×2 hoặc danh sách 4 mục icon nét 24px + nhãn: Luyện · Tình huống · Lộ trình · Từ vựng (trang hiện tại tô --accent)
  3. Hàng cuối: "Tôi" (mở sheet Tôi) + "✦ Học cùng AI".
- Nút linh vật hiện trên MỌI trang mobile, kể cả /tu-vung/ và /hoc/ (ở /hoc/ ẩn ảnh linh vật nhỏ phía trên câu hỏi tuổi để giữ 1 linh vật/màn). /hoc-thu/ (màn gọi) giữ ẩn nút, có nút ← nhỏ góc trên trái về trang chủ.
- Ẩn nút khi mFs/sheet mở. Vùng cuộn vẫn chừa --m-fab-safe.

## 12. BỔ SUNG 2026-12-10 — Chủ site: "header muốn gọn gàng hơn". THAY header 48px ở 10.1.
Lý do: "✦ AI" đã vào menu linh vật, chữ thương hiệu lặp ở mọi trang, mỗi px dọc đều quý (thanh địa chỉ).
- BỎ header chung trên mobile (≤600px). Desktop giữ nguyên.
- Mỗi trang có **thanh trang** `.m-pagebar` cao 44px + `env(safe-area-inset-top)`, nền --bg phẳng (không viền, không blur), lề 16px:
  - Trái: TÊN TRANG 20px/700 --ink (Luyện · Tình huống · Lộ trình · Từ vựng · Trung tâm · Gói AI · Chứng chỉ · Sắp ra mắt · Nguồn dữ liệu; EN: Practice · Situations · Plans · Vocabulary · Learn · AI plan · Certificate · Coming soon · Sources). Trang con mở từ trang khác (goi-ai, chung-chi, nguon-du-lieu, sap-ra-mat) có nút ← 40px trước tên.
  - Phải (tuỳ trang, tối đa 1 cụm): trang chủ = 🔥0 ⚡0 nhỏ 13px; trang khác để trống.
- Trang chủ: tiêu đề "Chọn một tình huống." trong thân bỏ đi (thanh trang đã là "Luyện"), dòng phụ "A1–A2 · 0/60 câu" + vạch tiến độ giữ dưới hàng ngôn ngữ; 🔥⚡ chuyển lên thanh trang.
- Trang có tiêu đề riêng trùng (nguon-du-lieu h1 "Nguồn dữ liệu và giấy phép") → bỏ h1 trong thân, tên đầy đủ nằm ở thanh trang (cắt … nếu dài).
- Thương hiệu "Học Vui Ngoại Ngữ" chỉ xuất hiện ở đầu menu linh vật và sheet "Tôi".

## 13. BỔ SUNG 2026-12-11 — Chủ site: "3 ngôn ngữ → icon trái đất để chọn, bỏ 3 thẻ chiếm chiều dọc"
Trên mobile (≤600px), MỌI hàng segmented chọn ngôn ngữ học (English · 日本語 · 한국어; cả "Tất cả · EN · 日本語 · 한국어" ở Từ vựng) → thay bằng **một nút quả địa cầu** nhỏ:
- Nút 40px (vùng chạm 44px) hình 🌐 SVG nét + mã ngắn ngôn ngữ đang chọn bên cạnh (vd "EN", "JA", "KO", "Tất cả"), nền trong suốt, chữ --ink, bo 999px, viền 1px --line.
- Vị trí: bên phải thanh trang .m-pagebar (trang chủ: đặt trước 🔥⚡; các trang khác: chỗ trống bên phải); trong màn mở toàn màn hình (mFs, màn luyện .ng-convo, chủ đề từ vựng): bên phải thanh trên, trước ⋯.
- Bấm → popover/menu nhỏ neo dưới nút: danh sách 3 (hoặc 4) lựa chọn, mỗi dòng 44px: tên đầy đủ (English / 日本語 Tiếng Nhật / 한국어 Tiếng Hàn) + ✓ ở dòng đang chọn; chạm ngoài/Esc đóng. Chọn → bấm HỘ nút segmented gốc (giữ nguyên logic), segmented gốc ẩn trên mobile (vẫn trong DOM cho desktop/SEO).
- Làm một thành phần dùng chung js/m-lang.js + css/m-lang.css: tự tìm các nhóm segmented ngôn ngữ đã biết (.ng-tabs ngôn ngữ trang chủ, .vt-tabs ở lộ trình/tình huống/chủ đề từ vựng, chip lọc ngôn ngữ ở Từ vựng…) và gắn nút vào đúng thanh. Desktop không đổi.

## 14. BỔ SUNG 2026-12-11 — Chủ site: bỏ khung thẻ thì "nhìn chán"
KHÔNG bỏ khung thẻ để né khoảng trống. Nội dung chính (thẻ từ, thẻ tình huống, thẻ bài) giữ KHUNG THẺ thật: nền --panel, bo 20–24px, viền --line, bóng nhẹ (có thể nhuốm --accent), cao theo nội dung và CĂN GIỮA vùng còn lại. "Phẳng" = không glow/gradient nền trang, không phải bỏ thẻ.
