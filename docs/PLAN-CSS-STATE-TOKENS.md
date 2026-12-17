# PLAN: gom màu trạng thái Ngoại Ngữ về MỘT nguồn (token ngữ nghĩa + @layer)

Ngày 2026-12-17. Chỉ là kế hoạch, chưa sửa mã. Phạm vi: `landing/ngoaingu/css` (234 tệp, 19.959 dòng, ~7.700 khối luật). Mỗi trang nạp 85–96 `<link>` CSS.

## A. Kiểm kê (đếm bằng grep, 2026-12-17)

| Chỉ số | Số |
|---|---|
| Selector có `:root` lặp >=3 lần (kiểu `:root:root:root…`, tới 20 lần) | 1.359 dòng (~18% khối luật), nằm ở nhiều chục tệp |
| `!important` trong css/ | 160 (nhiều nhất: focus-mode 30, m-header 11, rp-call 9, m-plan-day-v3 8, tab-active 7, m-flat-p4 7, pn-glass 6, nightcard 6) |
| Tệp có `aria-pressed` | 16 tệp, 30 dòng selector (đặt màu nền: dark, m-flat, goi-ai-base, listen, course-play, read, rp-*, voice-review, mood-review, speak-btn, nightcard...) |
| `.on` | 171 dòng / 64 tệp |
| `.speaking` | 38 dòng / 5 tệp; `.loading` 10 dòng / 1 tệp |
| `:hover` | 184 dòng / 61 tệp; `:focus-visible` 197 dòng / 112 tệp; `:disabled` 58 dòng / 37 tệp |
| aria-current / aria-selected / .done,.locked | 11/6 tệp; 4/4 tệp; 24/12 tệp |
| Biến `--on-accent` (dùng rải) | 155 lần; `--spk-*` 35; `--on-hear` 6; `--on-fill` 1 (3 họ tên cho cùng ý "chữ trên nền nhấn") |
| `backdrop-filter` | 77 chỗ |
| Tệp dùng `@layer` | 0 |
| Tệp "gây đè" theo persona/theme | ~19 tệp (xem bảng dưới) |

Phân bố độ sâu `:root` lặp: 12x:16, 13x:48, 14x:13, 15x:7, 16x:1, 20x:4 (đã chạy đua leo thang).

### Top 15 tệp gây đè (nhiều `:root`x3 + `!important` + đặt màu trạng thái)
1. m-dict-card-v3.css (67 :root, 9 .vc-mic/spk, thẻ từ điển)
2. m-vocab-card.css (63)
3. pn-glass.css (62 :root, 6 !imp, kính persona)
4. m-slide-card-v3.css (44, 13 chỗ vc-*)
5. m-word-card-v3.css (43)
6. m-vocab-tabs-content-v3.css (42)
7. m-nav-flat.css (40)
8. m-inclusive.css (40)
9. m-plan-day-v3.css (34 :root, 8 !imp)
10. inclusive-wide.css (34)
11. dark.css (luật gốc `button[aria-pressed=true]` + `!important`; nguồn bệnh)
12. m-flat.css / m-flat-p4.css (aria-pressed toàn cục, 7 !imp)
13. nightcard.css (`.vc-mic .ic{background:#fff}`, vòng tim :root x8, 6 !imp)
14. speak-btn.css (20 chỗ `--spk-*`, `:root`x10 cho `.spk-on.speaking`)
15. focus-mode.css (30 !imp), tab-active.css (7 !imp trên 2 khối), active-light.css, vc-speaking.css, m-act-row.css, m-dict-dock.css, chip-pro.css

### Cặp xung đột đã thấy (cùng phần tử, >=3 luật đặt nền)
- `button[aria-pressed=true]` (dark.css:91, `!important`, nền `--dk-cta`) vs (m-flat.css:25, accent đặc) vs `.spk-on.speaking` (speak-btn.css, `:root`x10, color-mix) vs `--on-hear` tối (speak-btn.css:33): nút loa/hàng gắn bindSpeak dính cả ba. Mỗi lần vá lại thêm một `:not()`/`:root`.
- Nút tim: nightcard.css:266 phải dùng `html:root`x8 + `!important` chỉ để thoát luật chung của dark/m-flat.
- Nút mic dock: rp-call.css:341 + rp-call-skin.css:313 đè lại dark.css (comment "dark.css tô cam mọi button[aria-pressed]").
- `.vc-mic .ic` nền `#fff` (nightcard.css:115) + chữ trắng ở luật khác = đĩa trắng.
- Chip chọn/chưa chọn: m-flat.css:19 (`:not(.on):not([aria-pressed])` nền panel) vs dark.css:91 (nền `--dk-cta`) vs chip-pro/active-light/tab-active: chip đang chọn có thể xỉn hơn chip chưa chọn.
- Nguyên nhân cốt lõi: luật selector rộng `button[aria-pressed=true]` (dark.css, m-flat.css, goi-ai-base `#langMenu`) áp cho MỌI button, kể cả hàng chữ, nút tròn biểu tượng, nút mic.

### Bảng trạng thái x nhóm thành phần (hiện trạng: ai đang tô; mục tiêu: một chủ)

Ký hiệu: hiện trạng = nơi đặt màu; đích = token trong tokens-state.css.

| Nhóm | default | hover | focus-visible | selected/pressed | active (đang đọc/ghi) | loading | disabled |
|---|---|---|---|---|---|---|---|
| Nút tròn biểu tượng (.spk-btn,.vc-round,.m-dk-hear,.sa-hear) | speak-btn, vc-round, nightcard (nhiều chủ) | hover-fx/hover.css | rải 112 tệp | tim: nightcard :root x8 | `.speaking` speak-btn/vc-speaking + dark.css đè | speak-btn (.loading) | rải |
| Nút chính CTA (.btn,.ng-btn.go,.vs-go) | dark/m-flat/persona-theme/tab-active | hover.css | rải | n/a | n/a | n/a | rải |
| Chip/tab lọc (.ng-chip,.st-chip,.pl-chip,.ng-tab,.vt-tab) | m-flat:19, chip-pro | rải | rải | dark:91, m-flat:25, active-light, tab-active, pn-glass | n/a | n/a | rải |
| Hàng/thẻ bấm được (.spk-on hàng, .vc-tile, m-act-row) | m-act-row, m-vocab-card | rải | rải | (không nên có; hiện bị `button[aria-pressed]`) | `.speaking`: speak-btn `:root`x10 + vc-speaking + m-dict-card-v3 | .vc-tile.loading :root x11 | rải |
| Thẻ kính (pn-glass*, nightcard) | pn-glass, pn-glass-extra, pn-glass-plan | pn-glass | rải | n/a | n/a | n/a | n/a |
| Thanh tiến độ / sao | m-progress-v3, m-vocab-*; sao rải | n/a | n/a | n/a | n/a | n/a | n/a |
| Dock (m-dict-dock, m-bar-bottom) | m-dict-dock (19 :root) | rải | rải | n/a | rp-call-skin cho mic | n/a | rải |
| Menu (vc-menu*, m-menu-v3) | vc-menu, vc-menu-wide | rải | rải | m-menu-v3 `::after` | n/a | n/a | n/a |
| Popup/sheet | m-lang, goi-ai-base | n/a | rải | #langMenu aria-pressed → accent | n/a | n/a | n/a |

## B. Thiết kế gốc (không viết lại toàn bộ)

### B1. Một tệp token: `css/tokens-state.css` (nạp ngay sau m-tokens.css)
Chỉ khai biến, theo theme x persona; persona-theme/persona-neon/m-persona-neon chỉ đổi GIÁ TRỊ. Mọi cặp được tính ra màu ĐẶC (không alpha) để tương phản chắc chắn:
- Điều khiển: `--ctl-bg --ctl-ink --ctl-line`; `--ctl-hov-bg`; `--ctl-sel-bg --ctl-sel-ink --ctl-sel-ring` (selected nổi >=3:1 so với `--ctl-bg`); `--ctl-act-bg --ctl-act-ink --ctl-act-ring` (đang đọc/ghi); `--ctl-dis-bg --ctl-dis-ink`.
- Nút tròn biểu tượng: `--icon-bg --icon-ink --icon-on-bg --icon-on-ink` (đảm bảo ink khác nền cả hai trạng thái).
- Hàng bấm được: `--row-act-bg` (nền nhạt đặc = `color-mix(accent 14%, panel)` tính sẵn), `--row-act-bar` (thanh trái 4px), `--row-act-ink = var(--ink)`. Cấm nền accent đặc cho hàng.
- CTA: `--cta-bg --cta-ink`.
- Chung: `--state-focus-ring` (2 màu, 3:1 với cả nền sáng/tối), `--state-loading-ring`.
- Gộp `--on-accent/--on-hear/--on-fill/--spk-on-*/--dk-on-cta` thành alias trỏ về token mới (giữ tên cũ một thời gian, xoá dần).
- Mỗi cặp có comment tỷ lệ tương phản và được kiểm bằng script (B4a) cho mọi theme x persona.

### B2. `@layer`
Khai một lần ở tệp đầu: `@layer tokens, base, components, states, overrides;` rồi bọc từng nhóm tệp:
- tokens: m-tokens, tokens-state, persona-*
- base/components: m-base, nightcard, pn-glass*, m-*-v3 ...
- states: tệp trạng thái mới `states.css` (duy nhất)
- overrides: chỗ tạm cho luật đang còn `!important`
Lưu ý quan trọng: CSS không gắn layer luôn THẮNG mọi layer, nên bọc dần từng tệp (bằng `@import ... layer(x)` hoặc `@layer x { }` quanh nội dung); trong thời gian chuyển, luật cũ chưa bọc vẫn thắng luật trong layer, nên phải gỡ luật cũ cùng lúc pha thay (không thêm chồng). `!important` trong layer thấp lại thắng layer cao; vì thế cấm `!important` mới, và gỡ cũ khi bọc.

### B3. Một lớp trạng thái theo NHÓM thành phần
- Class ngữ nghĩa: `.ctl` (nền tảng), `.ctl-round` (nút tròn), `.ctl-row` (hàng bấm được), `.ctl-chip` (chip/tab), `.ctl-cta`; trạng thái bằng `data-state="sel|act|loading"` (JS `bindSpeak`, chip builders đặt thuộc tính này, vẫn giữ `aria-pressed` cho trợ năng nhưng KHÔNG dùng nó để tô).
- `states.css` (layer `states`) là nơi DUY NHẤT được tô nền đặc khi trạng thái: chỉ `.ctl-chip[data-state=sel]`, `.ctl-cta`, `.ctl-round[data-state=act]` (và tim). `.ctl-row[data-state=act]` chỉ được nền nhạt + thanh trái. Selector đúng 1 class + 1 thuộc tính, không `:not()` chuỗi, không `:root` lặp.
- Gỡ các luật `button[aria-pressed=true]` toàn cục (dark.css:91, m-flat.css:25, goi-ai-base #langMenu thành `.ctl-chip`).
- Tương thích mù màu: giữ ký hiệu hình (✓, viền nét đứt, ■) theo colorblind.css, gắn vào `data-state`.

### B4. Cổng tự động
a) `scripts/ngoaingu/check-state-matrix.js`: puppeteer chạy ma trận nhóm x trạng thái x theme(sáng/tối) x persona x viewport(375x553, 768, 1280). Với mỗi phần tử mẫu: ép trạng thái (`data-state`/`.speaking`...), chụp clip nhỏ quanh phần tử, lấy màu điểm ảnh (nền = màu mode ở viền, mực = màu xa nền nhất) rồi tính WCAG: chữ/biểu tượng >=4.5 (chữ lớn/icon >=3), viền/vòng >=3 so với nền kề. Chụp clip theo từng phần tử (nhỏ, ghi vào bộ nhớ, không lưu ảnh) để không tốn đĩa; chỉ lưu ảnh khi lỗi (tối đa 6).
b) Luật "nổi": `.ctl-chip` đang chọn so với chip kề chưa chọn: khác biệt nền >=3:1 (hoặc nền khác + viền/✓ khác); chạy trong cùng script.
c) `scripts/ngoaingu/lint-css-state.js` (chạy trong pre-commit/CI): (1) fail nếu có selector `:root` lặp >=3 (kèm danh sách cho phép giảm dần: baseline 1.359 trong `scripts/ngoaingu/lint-css-baseline.json`, chỉ cho giảm); (2) fail nếu số `!important` vượt baseline (160) hoặc thêm mới ở tệp mới; (3) fail nếu có `button[aria-pressed` trong css ngoài danh sách cho phép; (4) fail nếu có `background`/`color` của `.speaking|.on|[data-state]` ngoài `states.css`; (5) cảnh báo tệp >600 dòng. Có sẵn kiểm tra liên quan nên TÁI DÙNG: check-active-contrast.js, check-speaking-contrast.js, check-persona-diff.js, check-ipad-speaking.js, scripts/check-contrast.js.

## C. Kế hoạch theo pha (mỗi pha 1 agent Sonnet; tối đa 2 pha song song, khác tệp; mỗi pha 1 commit để rollback bằng revert; Opus duyệt diff + 6 ảnh tối đa)

Quy ước mọi pha: brief bắt đọc docs/MOBILE-AGENT-GATE.md, báo theo mục E, chạy check-contrast + các check Ngoại Ngữ liên quan, không đụng tệp ngoài danh sách, không thêm `!important`/`:root` lặp.

| Pha | Nội dung | Tệp ảnh hưởng (ước) | Rủi ro | Xong khi |
|---|---|---|---|---|
| 0 | Dò đường: lint-css-state.js + baseline, script check-state-matrix.js (chưa sửa CSS), chạy ra bảng lỗi hiện tại | 2 tệp script mới | Thấp | Script chạy, baseline lưu, danh sách lỗi hiện tại có số |
| 1 | `tokens-state.css` + alias biến cũ (`--on-accent`, `--on-hear`, `--spk-*`, `--dk-on-cta`); bọc @layer khung (khai báo layer, chưa chuyển tệp) | 1 mới + m-tokens + persona-theme/neon (đổi giá trị) + index/hoc/tu-vung html thứ tự link (qua bộ sinh) | Trung bình (thứ tự nạp, cache sw) | Mọi theme x persona có đủ token, check ma trận token đạt, giao diện không đổi (so ảnh 3 màn) |
| 2 (ưu tiên) | Nhóm NÚT LOA + HÀNG BẤM ĐƯỢC: `.ctl-round/.ctl-row` + `data-state` trong speak-btn.js/bindSpeak; `states.css` phần loa; XOÁ luật tương ứng trong speak-btn.css, vc-speaking.css, m-act-row.css, nightcard (mic/tim), m-dict-dock, m-dict-card-v3, m-vocab-card, dark.css/m-flat.css (phần aria-pressed cho loa) | ~12 css + speak-btn.js + vài js gọi | CAO (nhiều lỗi, nhiều trang) | Ma trận loa x{default,act,loading,disabled} x 2 theme x persona đạt; hàng không còn nền accent đặc; nút Luyện nói không đĩa trắng; hai nút ⋯ rõ |
| 3 | Nhóm CHIP/TAB + CTA: `.ctl-chip/.ctl-cta`; gỡ `button[aria-pressed=true]` toàn cục ở dark.css/m-flat.css/goi-ai-base; chip chọn nổi >=3:1 | chip-pro, active-light, tab-active, m-flat(-p4), dark, pn-glass* , goi-ai-base, JS dựng chip | Cao vừa (nhiều màn) | Luật "nổi" đạt mọi viewport; `grep 'button\[aria-pressed'` = 0 ngoài whitelist |
| 4 | Thanh tiến độ, sao, tab chưa chọn, thẻ kính, dock, menu, popup dùng token | m-progress-v3, m-vocab-*, pn-glass*, m-dict-dock, vc-menu*, m-menu-v3, m-lang | Trung bình | Bảng thành phần đạt tương phản; không còn màu cứng #fff/#6b4dff ở trạng thái |
| 5 | Chuyển @layer thật: bọc tệp theo nhóm, gỡ `:root` lặp + `!important` dần (mỗi lượt 1 nhóm tệp lớn: m-*-v3, inclusive, m-plan-day-v3, focus-mode) | ~60-100 tệp theo 4-5 lượt nhỏ | CAO nếu làm một lần (vì luật chưa bọc thắng luật bọc) -> làm theo nhóm, mỗi nhóm kiểm ma trận + check-card-layout/check-inclusive | Baseline lint về <200 :root>=3 và <40 !important; rồi hạ cứng |
| 6 | Khoá cổng: lint vào pre-commit, ma trận vào bộ check trước deploy, hạ baseline về 0, xoá alias biến cũ, cập nhật GAME_RULES/MOBILE-AGENT-GATE mục luật trạng thái | scripts + docs | Thấp | CI fail khi vi phạm |

Thứ tự: 0 -> 1 -> (2 song song 3 chỉ khi khác tệp: dark.css và m-flat.css bị cả hai đụng, nên 2 xong rồi mới 3) -> 4 -> 5 (có thể chạy song song 4) -> 6.
Ước lượng: ~7 pha, ~8-10 lượt agent Sonnet (pha 5 chia 4-5 lượt). Có thể giao luôn lỗi trong ngày (loa/hàng/mic) ở pha 2 mà không chờ 3-6.

Rủi ro lớn nhất: (1) layer vs luật chưa bọc: luật không layer thắng mọi layer nên bọc nửa vời có thể làm token mới KHÔNG có hiệu lực hoặc đảo thứ tự; phải thay-gỡ trong cùng pha, không chồng. (2) Selector `:root`x10 đang "thắng" nhiều chỗ ngầm; gỡ một chỗ có thể làm lộ luật cũ khác (cần ma trận ảnh điểm làm lưới an toàn trước khi gỡ, nên pha 0 làm trước). (3) JS dựng DOM ở nhiều chỗ (bindSpeak ở ~12 tệp js) phải đặt `data-state` nhất quán; cần helper chung duy nhất. (4) Service worker/cache + ?v= phải bump mỗi pha. (5) Quota: ma trận puppeteer lớn; chạy theo nhóm, không lưu ảnh trừ lỗi.
