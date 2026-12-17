# CHECKLIST: CSS state tokens Ngoại Ngữ (xem PLAN-CSS-STATE-TOKENS.md)

Mọi pha: brief đọc docs/MOBILE-AGENT-GATE.md, báo mục E; không thêm `!important` / `:root` lặp; bump phiên bản + sw khi deploy; 1 commit/pha; Opus duyệt diff + <=6 ảnh.

## Pha 0 — Dò đường (script, chưa sửa CSS)
- [ ] scripts/ngoaingu/lint-css-state.js (baseline: :root>=3 = 1.359; !important = 160; aria-pressed 16 tệp)
- [ ] lint-css-baseline.json lưu số hiện tại, chỉ cho giảm
- [ ] scripts/ngoaingu/check-state-matrix.js (nhóm x trạng thái x theme x persona x viewport, đo điểm ảnh, ảnh chỉ khi lỗi, <=6)
- [ ] Chạy một lần, ghi danh sách lỗi hiện tại (số) vào docs/PLAN-CSS-STATE-TOKENS.md

## Pha 1 — Token
- [ ] css/tokens-state.css (ctl/icon/row/cta/focus/loading), mỗi cặp tính màu đặc + ghi tỷ lệ
- [ ] persona-theme/persona-neon/m-persona-neon chỉ đổi giá trị token
- [ ] alias --on-accent, --on-hear, --on-fill, --spk-on-*, --dk-on-cta -> token mới
- [ ] khai @layer tokens, base, components, states, overrides
- [ ] nạp tệp mới ở index/hoc/tu-vung (qua bộ sinh), bump ?v=
- [ ] check ma trận token đạt mọi theme x persona; ảnh 3 màn không đổi

## Pha 2 — Nút loa + hàng bấm được (ưu tiên)
- [ ] helper chung đặt data-state trong js/ui/speak-btn.js (bindSpeak), mọi nơi gọi dùng chung
- [ ] class .ctl-round / .ctl-row gắn cho nút loa, hàng, tile, mic, tim, nút ⋯
- [ ] css/states.css: phần loa/hàng/mic/tim (layer states)
- [ ] xoá luật cũ ở speak-btn, vc-speaking, m-act-row, nightcard, m-dict-dock, m-dict-card-v3, m-vocab-card, dark, m-flat (phần liên quan)
- [ ] loa đang đọc: biểu tượng sáng trên nền tối (sáng+tối, mọi persona)
- [ ] hàng gắn bindSpeak không còn nền accent đặc/vòng dày
- [ ] nút Luyện nói không còn đĩa trắng; hai nút ⋯ rõ
- [ ] check-speaking-contrast, check-ipad-speaking, check-active-contrast, check-card-layout, check-state-matrix (nhóm loa) đạt

## Pha 3 — Chip/tab + CTA
- [ ] .ctl-chip/.ctl-cta + data-state trong JS dựng chip
- [ ] gỡ button[aria-pressed=true] toàn cục (dark.css:91, m-flat.css:25, goi-ai-base #langMenu)
- [ ] chip chọn nổi >=3:1 so với chip kề chưa chọn (tối + sáng, mọi persona)
- [ ] tab chưa chọn đủ rõ
- [ ] grep 'button\[aria-pressed' css/ = 0 ngoài whitelist

## Pha 4 — Tiến độ, sao, thẻ kính, dock, menu, popup
- [ ] thanh tiến độ / sao dùng token
- [ ] pn-glass*, m-dict-dock, vc-menu*, m-menu-v3, m-lang dùng token
- [ ] không còn #fff/#6b4dff cứng ở trạng thái
- [ ] check-persona-diff, check-glass-cards, check-inclusive (P1:0, P2:0) đạt

## Pha 5 — @layer thật + giảm ép độ ưu tiên (theo nhóm tệp)
- [ ] nhóm m-*-v3 (card/slide/word/dict/vocab)
- [ ] nhóm inclusive (m-inclusive, inclusive-wide)
- [ ] nhóm m-plan-day-v3 / m-nav-flat / m-progress-v3 / m-vc-actions / m-bar-bottom
- [ ] nhóm pn-glass* + focus-mode + m-header + rp-call
- [ ] baseline lint hạ: :root>=3 < 200; !important < 40
- [ ] mỗi nhóm: check-state-matrix + check-card-layout + check-fs-squeeze đạt

## Pha 6 — Khoá cổng
- [ ] lint-css-state.js vào pre-commit/bộ check trước deploy
- [ ] check-state-matrix vào bộ check trước deploy (cạnh check-active-contrast)
- [ ] baseline về 0 (:root>=3, !important mới, aria-pressed toàn cục)
- [ ] xoá alias biến cũ
- [ ] cập nhật GAME_RULES.md / MOBILE-AGENT-GATE.md: luật "chỉ states.css được tô trạng thái"
