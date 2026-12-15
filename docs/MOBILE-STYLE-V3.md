# Phong cách mobile v3 — công thức làm một màn (Ngoại Ngữ trước, các khu khác dùng lại)

Đọc kèm [MOBILE-LAYOUT-RULES.md](MOBILE-LAYOUT-RULES.md) (quy tắc CẤM). Tệp này là cách LÀM: đọc xong là dựng được một màn đúng kiểu các trang đã duyệt
(Lộ trình, Thẻ từ, Tra từ điển, Trung tâm học, Tình huống, Học thử, Gọi AI). Gặp mẫu mới thì thêm vào §4.

## 1. Quy trình (theo đúng thứ tự)
1. **Chụp hiện trạng** 375×553 sáng + tối (scripts/check-mobile-layout.js --shot hoặc puppeteer) và tự nhìn: liệt kê hàng thừa, khung lồng, chữ tràn, chỗ phải cuộn.
2. **Vẽ mock trước khi code** khi đổi bố cục lớn: một tệp HTML tĩnh 375×553 dùng đúng biến theme; tự duyệt mock rồi mới code. KHÔNG vá chồng lớp lên CSS cũ.
3. **Code trong MỘT tệp CSS riêng cho màn đó**: `css/m-<màn>-v3.css`, bọc `@media (max-width: 600px)`, nạp CUỐI (§2). JS chỉ khi CSS không làm được.
4. **Kiểm**: 3 cỡ (375×553, 390×664, 360×600) × sáng/tối × ≥2 bạn đồng hành (buddy + cafe-order; màu nhấn sáng như lost-toy cho chữ trên nền nhấn),
   trạng thái đã bấm mở (mFs, popup, ngày học…). Chạy check-mobile-layout + check-contrast + `scripts/ngoaingu/check-mobile.js`, rồi TỰ NHÌN ảnh.
5. Dò chữ tràn nút bằng script: mọi `button,a` có `scrollWidth > clientWidth + 1` là lỗi (trừ nút linh vật có bong bóng "?" cố ý ló ra).
6. Ghi vào docs/CHECKLIST-NGOAINGU-MOBILE.md; thói quen/bài học mới thì thêm vào §5 tệp này.

## 2. Cách nạp CSS (để thắng các lớp vá cũ)
- Trang sinh từ tpl: thêm `<!--m-last:m-<màn>-v3.css-->` vào `scripts/ngoaingu/tpl-*.html`, chạy `node scripts/ngoaingu/build.js` (hook đặt link trước `</head>`, sau mọi CSS khác).
  Không sửa tay HTML sinh ra. Trang tay viết (goi-ai) thì link thủ công sau CSS cuối.
- CSS dùng cho MỌI trang: thêm vào danh sách `"*"` của `scripts/ngoaingu/m-pages/p1.json` (ví dụ m-pop.css).
- Màn nạp động bằng JS (Tra từ điển: `js/m-dict-fs.js` mảng `CSS`): thêm tên tệp vào cuối mảng.
- Độ ưu tiên: gốc bằng `#id` của app (`#planApp`, `#courseApp`) hoặc `:root:root…` lặp (×4–×6) thay vì `!important`.
  `!important` chỉ để đè `m-flat.css` (nó tô nền màu nhấn cho `.on/.go` ở chế độ tối bằng `!important`) — ghi chú lý do cạnh dòng đó.
- Đầu tệp: 1–3 dòng chú thích nói màn nào, bố cục từ trên xuống, tệp JS liên quan. Dòng ≤200 ký tự, tệp ≤400 dòng.

## 3. Số đo và màu (dùng lại, đừng chế số mới)
| Thứ | Giá trị |
|---|---|
| Lề màn | 12–16px ngang; khoảng giữa các khối 8–10px |
| Thẻ chính | nền `--panel`, viền 1px `--line`, bo 24px, bóng `0 1px 2px rgb(0 0 0/.06), 0 12px 32px -12px color-mix(in srgb,var(--accent) 35%,transparent)` |
| Hàng/khối phụ | bo 16px (hàng), 12–14px (nút), nền nhạt `color-mix(in srgb,var(--accent) 7–12%,transparent)` thay cho hộp viền |
| Vùng chạm | ≥40px (nút tròn 40–44px, nút chữ cao 40–48px) |
| Chữ | từ chính `clamp(28px,9vw,44px)` (+ js/vocab/fit-word.js co 1 dòng, tối thiểu 24px); nghĩa 22–24px/800; thân 14–16px; nhãn nhỏ 11–13px; không dưới 11px |
| Màn thấp | `@media (max-width:600px) and (max-height:640px)` siết gap/padding, giảm cỡ chữ 1–2 bậc |
| Màu | CHỈ biến: `--accent --on-accent --panel --line --ink --muted --bg --ok --dk-cta`; ô icon màu cố định đậm (#b0540a #1f6fd1 #08805a #c81e6c #7440e0) để đạt tương phản chữ trắng |
| Nút nền màu nhấn | chữ `var(--on-accent)`; icon trắng `filter: brightness(0) invert(1)`, ở tối `brightness(0)` |

## 4. Thành phần mẫu (bắt chước tệp tham khảo)
- **Thanh trên màn toàn màn hình** (`mFs`, js/m-fs.js): ‹ · tiêu đề (ellipsis) · nút phụ. Bộ đếm/‹ › của màn chèn VÀO thanh này
- **THANH ĐÁY (chủ site chốt 2026-12-11, thay "thanh trên thu gọn" — 2 chạm + mép trên không với tới bằng 1 tay)**: màn toàn màn hình (`.m-fs`, js/m-fs.js) ≤600px
  có thanh điều hướng LUÔN HIỆN ở ĐÁY (css/m-bar-bottom.css + js/m-bar-bottom.js): nổi cách đáy 8px + safe-area, lề 12px hai bên, cao 52px, bo 18px, kính mờ thật
  (`backdrop-filter`, nền `--chrome` ~80%, viền `--glass-hi`). MỘT hàng: ‹ (44px) · icon + tiêu đề (ellipsis) · 🌐 `.m-lang-btn` (nếu màn có; JS dời vào thanh, sheet vẫn chạy) · ⋯.
  Mỗi nút đúng 1 cái, 1 chạm, không ẩn/hiện, không tự ẩn. Thanh trên + nút nổi góc trên-trái + `.m-peek-pad` ĐÃ BỎ: nội dung bắt đầu ở đỉnh (safe-area + 8px).
  Thân màn chừa đáy 68px + safe-area (52 + 8 + 8) → nút hành động cuối màn (Ôn thẻ…, Hoàn thành ngày, Bắt đầu tình huống) nằm cách đỉnh thanh 8px, không bị che;
  thanh hành động dính đáy có nền phủ tới đáy màn. Menu ⋯ xổ LÊN trên thanh. Bộ đếm `1/20` ở hàng ‹ tiến độ › dưới thẻ (không ở thanh).
  Màn Từ điển (`.m-dict-host`/`.m-dict-view`) có thanh tìm đáy riêng (m-dict-dock.css) → KHÔNG dùng thanh này. Màn thấp (≤600px cao) phải siết khoảng dọc của thẻ để vẫn vừa 1 màn.
  Màn mới: đừng đặt nút nổi/cố định ở dải đỉnh; nút phụ của thanh thì thêm vào `.m-fs-bar`. Máy tính (>600px) giữ như cũ.
- **Thanh trên v3 cho MỌI màn** (css/m-fs-bar-v3.css, nạp chung): nền panel ánh màu nhấn 8% + bóng mềm (không vạch kẻ), ‹ tròn 38px nền nhấn 13% chữ nhấn, ô icon 30–32px bo 10px trước tiêu đề, nút phụ (🌐 ⋯) tròn 38px nền xám nhạt không viền. Màn có bộ thẻ: bộ đếm viên thuốc `‹ 1/7 ›` (css/m-deck-pager.css, deck-pager.js tự nạp). Không có tiêu đề/đoạn giới thiệu lặp lại tên màn ở đầu nội dung.
  (mẫu: js/vocab/deck-pager.js — dùng chung Từ điển + Ngữ pháp — chèn `.m-dict-pg` trước `.m-fs-act`). Không thêm hàng tiêu đề trong nội dung.
- **Thẻ học (flashcard) lấp đầy màn** (css/m-word-card-v3.css, thẻ từ trong chủ đề): thẻ cao 100%, dải nền nhạt đầu thẻ (::before đặt grid-row 1/4) chứa từ to giữa · phiên âm + loại từ · 🔊 60px; ♡ góc phải (absolute, `grid-area:auto`); dưới: nghĩa · ví dụ căn giữa · JA/KO · 4 nút đáy có vạch trên. Hàng lưới đặt cứng `grid-row`, chỗ thừa chia cho hàng 1, 3, 10 (`minmax(min-content,1fr)`), row-gap 0 + margin. ‹ tiến độ › một hàng dưới thẻ, không nổi đè mép.
- **Thẻ từ lưới 60 cột** (css/m-vocab-card.css): hàng 1 từ (1/37) + ♡ (37/49) + 🔊 (49/-1); hàng 2 phiên âm + chip loại từ (+ 🌐 nếu cần);
  nghĩa; ví dụ có vạch trái 3px; JA/KO 2 cột chung nền nhạt; hàng cuối 4 nút icon + nhãn nhỏ (span 15, thiếu nút thì span 20).
  `.vc-head/.vc-wrap/.vc-top { display: contents }` để con của chúng vào lưới; sắp hàng bằng `order` + `grid-column`.
  Lưới có chiều cao giới hạn ⇒ thêm `grid-auto-rows: max-content` (không thì hàng bị co, chữ đè nhau).
- **Băng thẻ vuốt ngang** (css/m-dict-v3.css): `display:flex; overflow-x:auto; scroll-snap-type:x mandatory`, thẻ `flex:0 0 calc(100% - 24px)` để thẻ sau ló mép,
  `align-items:flex-start` (thẻ cao vừa nội dung), lề âm `margin:0 -16px; padding:0 16px; width:auto` (phải `width:auto`, `width:100%` làm hụt mép phải).
- **Popup đáy** (js/vocab/more-pop.js `openPop(title, node, fromBtn, onClose)`, css/m-pop.css): mọi thứ "xổ ra" trong thẻ trên mobile
  (ví dụ, cách viết, luyện nói — js/vocab/card-pop.js) mở bằng popup thay vì làm thẻ dài ra. Cao ≤78dvh, cuộn trong; ✕ 44px, Esc, chạm nền để đóng;
  nội dung bên trong phẳng (bỏ khung của panel con). Desktop giữ hành vi cũ: rẽ nhánh bằng `isMobile()`.
- **Danh sách bước/cài đặt** (css/m-plan-v3.css `.pk-today`): hàng 44–48px, ô icon màu 28–32px bo 9px, chữ, "›"; vạch mảnh giữa hàng; cả hàng bấm được (role=button, Enter).
- **Điều khiển phân đoạn** (7/30 ngày ở Lộ trình): viên thuốc 40px, mục chọn nền `--accent` chữ `--on-accent`.
- **Dải chip tròn** (ngày 1–7): 40px, cuộn ngang nếu dư; chip hiện tại nền màu nhấn.
- **Điều hướng bước dính** (css/m-plan-day-v3.css + js/plan/day-nav.js): `position:sticky` trên cùng màn, ô bước tô ✓ khi xong, cuộn tới phần tương ứng.
- **Nút hành động chính**: 1 nút rộng + tối đa 1 nút vuông phụ (⚡) cùng hàng; CTA cuối màn dính đáy (`position:sticky; bottom`) hoặc fixed toàn rộng nếu FAB bị ẩn (Gọi AI).
- **Hàng nhiều nút chữ** (Nghe tất cả · Đọc chậm · Hiện nghĩa): `flex:1 1 auto` (rộng theo chữ), padding 6px, bỏ icon nếu 360px không vừa — KHÔNG `flex:1 1 0` khi chữ dài ngắn khác nhau.
- **Công tắc có nhãn** (css/m-lesson-v3.css): viên thuốc có chữ ("Cách đọc") + núm 30×18, không công tắc trơn không chữ.
- **Chọn bạn đồng hành** (js/m-me.js + css/m-tabbar.css): lưới 5 cột trong sheet "Tôi", bấm là đổi ngay. Chất liệu theme theo linh vật (nền, kính, neon, hero isometric): [NGOAINGU-PERSONA-NEON.md](NGOAINGU-PERSONA-NEON.md).
- **Cài đặt trong sheet** (js/m-me-set.js + css/m-me-set.css): đổi NGAY TẠI HÀNG, sheet không đóng — điều khiển phân đoạn `.m-seg` (Sáng|Tối, VI|EN, Trẻ em|Người lớn),
  bước `.m-fs-step` (A− 100% A+). Việc buộc tải trang (đổi ngôn ngữ/độ tuổi) đặt cờ sessionStorage `m-me-open` để trang mới tự mở lại sheet.
- **Nội dung chỉ có ở trang khác / bị ẩn trên mobile** (Hỏi đáp): lấy khối đó (tại chỗ hoặc fetch trang chủ) và mở bằng mFs, không dẫn link tới vùng đã ẩn.
- **Nút ‹ cho trang không có thanh trên** (js/pay/pay-back.js): tròn 40px, góc trái hàng đầu có sẵn; ở bước sau thì lùi bước, bước đầu thì history.back (cùng site) hoặc về trang chủ khu.
- **🌐 ngôn ngữ**: nút tròn 40px ghép vào hàng có sẵn (hàng lọc, hàng phiên âm, thanh trên) — không hàng riêng.

## 5. Bài học đã trả giá (đừng lặp lại)
- KHÔNG giãn khoảng cách BÊN TRONG thẻ để lấp màn cao (1fr/space-between/spacer) — "cách xa nhau, nhìn mỏi mắt". Thẻ cao theo nội dung, khoảng cách cố định chặt; điều khiển của thẻ (‹ tiến độ ›, ✗ ✓) đi liền thẻ thành một cụm nằm giữa; màn cao còn trống thì THÊM thẻ nội dung thật (Từ của ngày, Ôn hôm nay…), không kéo giãn.
- Hàng tab / chip lọc trên mobile = MỘT nút (icon + mục đang chọn + ▾) mở danh sách popup (js/vocab/tab-pick.js, js/sit/sit-pick.js). Mọi màn con mở toàn màn hình có ‹.
- Kiểu dáng chỉ nạp trong một màn (vd .m-dict-pg trong m-dict-v3.css) sẽ thành nút xám mặc định ở màn khác dùng lại cùng module → module JS dùng chung phải tự nạp CSS của nó.
- Phần tử absolute trong grid mà còn `grid-column` cũ thì vùng chứa là ô lưới đó, không phải thẻ → reset `grid-area:auto`. Pseudo ::before trong lưới là một ô lưới thật: đặt hàng cứng cho MỌI phần tử nếu không chúng tự xếp né nó.
- Chữ tràn khỏi nút: nguyên nhân thường là khối anh em giữ chỗ (một div chỉ còn icon vẫn rộng 162px) hoặc `flex:1 1 0` chia đều — sửa gốc, đừng giảm cỡ chữ.
- `overflow:hidden`/`line-clamp` trong lưới bị giới hạn cao ⇒ hàng co, chữ đè (§4 thẻ từ).
- Lề âm + `width:100%` từ CSS cũ ⇒ hụt mép phải 2×lề. Đo bằng getBoundingClientRect cả chuỗi cha khi thấy khoảng trống lạ.
- Esc trong popup phải `stopImmediatePropagation` (đăng ký ở pha capture), không thì đóng luôn màn toàn màn hình phía dưới.
- Câu dài làm "nghĩa" (từ chưa có nghĩa tiếng Việt): JS gắn lớp `.vc-mlong` (>32 ký tự) → chữ 17px, tối đa 2 dòng.
- Đáp án/nhãn dài trên nút: `white-space:normal; word-break:keep-all; overflow-wrap:normal` (xuống dòng ở khoảng trắng, không bẻ giữa chữ).
- Thẻ trên nền kính/gradient riêng (Tình huống `.rp-box`) không bị "làm phẳng" chung — loại trừ bằng `:has()` và đặt lại nền rõ ràng.
- MutationObserver trên chính vùng mình sửa ⇒ vòng lặp; chỉ quan sát `childList` hoặc thuộc tính cụ thể.
- Nút nổi (linh vật) đè nội dung khi đang cuộn là chấp nhận được; cuộn tới cuối thì không được đè (đệm `--m-fab-safe` 72px).
- Hàng cài đặt mà "đóng sheet rồi bấm hộ nút gốc" là hỏng khi nút gốc nằm trong header đã ẩn (popover mở ra kích thước 0) — và đóng sheet sau mỗi lần đổi rất phiền.
- Trang nào cũng phải có đường lui: nút linh vật bị ẩn ở màn tập trung (m-focus: thanh fixed đáy) ⇒ trang đó phải có ‹ riêng.
- CSS cũ đặt `display:flex/block` thắng thuộc tính `hidden` ⇒ bước/khối "ẩn" vẫn hiện. Thêm `[hidden] { display:none !important }` cho đúng khối đó.
- Hàng chỉ chứa 1 liên kết trùng chức năng nút ‹ ("← Đổi gói") thì ẩn trên mobile.
- `<details>` đóng: Chrome vẫn cho nội dung có khung (content-visibility) — công cụ đo phải bỏ qua (check-contrast.js đã sửa).
- Bố cục thẻ từ viết cho `.vs-slide` / `.m-dict-view` thì CHẾ ĐỘ DANH SÁCH (`.vs-view .vs-grid > .vc`) không có khung lưới: chỉ nhận luật của phần tử con ⇒ cột tự động, thẻ rộng 696px, chữ xếp từng chữ cái. Thêm chế độ xem mới phải thêm bộ chọn cho CẢ khung `.vc` (xem css/m-vocab-list-v3.css, m-dict-card-v3.css). Hàng nút dưới của danh sách nổi (`position:fixed`) + `padding-bottom` cho danh sách, không để dải trống/đè chữ.

## 6. Inclusive (ai cũng dùng được) — bắt buộc
Chi tiết + lý do: docs/PLAN-NGOAINGU-INCLUSIVE.md, công cụ đo: `node scripts/ngoaingu/check-inclusive.js <trang> --theme=dark|light` (phải P1:0, P2:0).
- **Cỡ chữ 150% không vỡ**: cài đặt cỡ chữ (js/font-size.js, `--ng-fs`, khoá ng-rp-fs) phóng `main` + mọi lớp ngoài main (css/font-size-layers.css).
  Lớp mới gắn vào `<body>` (sheet, popup, màn toàn màn hình) PHẢI thêm vào font-size-layers.css. Không đặt chiều cao cố định cho ô có chữ: dùng min-height,
  cho chữ xuống dòng thay vì "…", lưới `repeat(auto-fill, minmax(min(100%, 150px), 1fr))` để tự giảm cột. Lớp vá chung: css/m-inclusive.css (nạp cuối).
- **Không chỉ dùng màu**: đúng/sai, đã học, đang chọn phải có thêm dấu ✓/✗, viền nét đứt hoặc chữ.
- **Focus thấy rõ**: mọi nút/ô nhập có viền `:focus-visible` (2px --accent); không tắt outline mà không có thay thế. Tab không kẹt vòng.
- **Có tên**: nút chỉ có icon phải có aria-label; ảnh có alt; mỗi trang 1 h1, heading không nhảy cấp.
- **Vùng chạm ≥44px**, nút chính ở vùng ngón cái (tâm y ≥55% màn); nút nổi/dock không che nội dung cuối (chừa `--m-fab-safe`).
- **Cỡ chữ lớn — luật dựng màn (bài học 2026-12-12, user tự tìm ra hàng loạt lỗi dù công cụ đo báo đạt)**. Màn mới/sửa PHẢI qua đủ:
  1. Safari iOS bỏ qua `zoom` khi `text-size-adjust` là 100%/none ⇒ chữ đứng yên, khung to. Giữ luật `auto` trong css/font-size.css; không thêm `text-size-adjust: 100%` mới.
  2. KHÔNG kẹp zoom (`min(var(--ng-fs),1.15)`, `calc(1/var(--ng-fs))`): chữ phải to theo. Thiếu chỗ thì xuống dòng/lưới 2×2/cuộn, không ép nhỏ.
  3. Lề/gap NGANG không phóng theo chữ: trong lớp bị zoom dùng `calc(Npx / var(--ng-fs))` (biến `--m-page`, `--gxN` ở css/m-fs-gutter.css). Mép màn → mép thẻ ≤16px thật ở 150%; không cộng dồn padding qua nhiều lớp lồng.
  4. Hàng ≥3 nút / ô chọn cạnh nhau: `flex-wrap` hoặc `grid auto-fit`; ở 115–150% mỗi ô chọn (Chủ đề, Trình độ…) một hàng, ô tìm một hàng riêng. Lưới nút: ô bằng nhau, chỉ 1 nhãn ngắn (nhãn dài để aria), không gán `grid-row` cứng gây hàng trống.
  5. Nút dính đáy / thanh đáy không được che nội dung: vùng cuộn có `min-height:0` + `overflow-y:auto` + padding-bottom ≥ chiều cao các thanh dính; cuộn hết phải thấy trọn phần tử cuối (màn Tra từ, thẻ từ, chi tiết tình huống).
  6. Mọi lớp ngoài `main` (menu ⋯, menu ☰, menu linh vật, sheet, popup, bộ chọn, dropdown header) phóng NỘI DUNG `> *` theo `--ng-fs` (font-size-layers.css), khung có `max-height` + cuộn trong, `overflow-x: clip` ở `.m-fs`/`.m-fs-body` để không lắc ngang khi mở trang con.
  7. Không dùng `<select>` gốc (lệch tông, không theo cỡ chữ): dùng `pickSelect` (js/ui/pick-select.js). Nút đóng ✕: kiểu chung css/m-close-v3.css (tròn 44px, ✕ 20–22px). Ẩn thanh cuộn: css/m-scrollbar-hide.css.
  8. Kiểm tay bằng puppeteer TRƯỚC khi báo xong, đặt cỡ bằng `localStorage ng-rp-fs` = 1 và 4 (đúng cơ chế người dùng, có `data-ng-fs`), 375×553: MỞ từng trang con/popup/menu/thẻ, cuộn tới đáy, xem ảnh. Đo: chữ ≥1.35×, không tràn ngang, không bị thanh che, lề ≤16px, nút ≥44px. Công cụ đo lúc tải trang (check-inclusive, check-mobile-layout) KHÔNG đủ.
  9. Sửa xong một chỗ phải mở lại MỌI màn dùng chung lớp/tệp CSS vừa đổi (vd thẻ từ: danh sách chủ đề + thẻ trượt + Tra từ + hàng Ôn thẻ/Ôn nhanh) ở fs 1 + 4 và xem ảnh — đưa một phần tử lên/xuống hay đổi grid thường làm vỡ màn bên cạnh.
- **Chuyển động**: tôn trọng `prefers-reduced-motion`. **Chữ dễ đọc**: công tắc trong Cài đặt (`html[data-ng-read]`), thân chữ ≥15px, giãn dòng ≥1.4.

## 7. Thẻ từ / Từ điển / slide — luật bất biến (user đã chốt, 2026-12-15)
Sửa lỗi này hay làm hỏng điều kia (vd sửa thẻ bị che ⇒ pager Từ điển nhảy lên đầu). Mọi sửa đụng thẻ từ, `.vs-view`, `.m-dict-view`, slide pager, hàng nút đáy, dock tra từ PHẢI giữ đủ 8 điều dưới, kiểm bằng `scripts/ngoaingu/check-card-layout.js` (2 viewport × 2 theme × cỡ chữ 100/150%, các màn Tra từ, Slide chủ đề, Danh sách, bản EN) ra "✓ tất cả đạt" trước khi báo xong/deploy. Thêm luật mới user chốt ⇒ thêm vào đây VÀ vào script.
Sửa sheet "Tôi" / menu linh vật / hàng Cài đặt (m-me-set.css, m-me-set.js) PHẢI chạy `scripts/ngoaingu/check-me-settings.js` (nút nhận chạm, tap thật đổi giá trị, nhãn không cắt, vùng chạm ≥44px; tối/sáng × 100–150%) ra "✓ tất cả đạt".
1. **Hàng một tay ở đáy**: 🔊 ♡ ⋯ + pager "‹ n/N ›" cùng MỘT hàng, ngay trên ô tìm/thanh đáy (vùng ngón cái). Pager không bao giờ ở đầu màn.
2. **Hàng nút đứng yên**: chuyển thẻ cao/thấp khác nhau, y hàng nút không đổi (fixed).
3. **Thẻ không cuộn trong**: thẻ giãn theo chữ; chỉ có MỘT vùng cuộn (trang/`.m-fs-body`/khung slide), không khung lồng có height + overflow:hidden cắt thẻ.
4. **Không gì che thẻ**: không lớp nền/fade/dock/padding trống đè lên phần thẻ đang hiện.
5. **Cuộn tới cuối thấy trọn** ô JA/KO của thẻ cuối, sát trên hàng nút (khoảng trống ≤40px); padding-bottom chỉ chừa khi màn đó THẬT có hàng nút fixed.
6. **Nút đầu thẻ không tràn** với từ dài (vegetable…): nằm trong khung thẻ.
7. **Không cuộn ngang**.
8. **Nhãn phụ** ("Theo nghĩa"…) không chiếm hàng riêng: chung hàng với tab Danh sách/Chỉ từ. Câu giải thích dài ẩn trên mobile.
Thêm: thẻ ôm nội dung (không chiều cao cố định); nút phụ vào menu ⋯; bàn phím mở thì dock không nhảy, "Đi" ẩn bàn phím. Mô phỏng không bắt hết lỗi iOS: chỉ coi là xong khi user xác nhận trên iPhone thật.
