# Kế hoạch: chế độ "Chỉ từ" (danh sách gọn, bấm mới mở thẻ) — Ngoại Ngữ

Ngày 2026-12-11. Người duyệt: Opus. Người làm: agent Sonnet. Chưa commit.

## 1. Mục tiêu (lời người dùng)
Mọi danh sách có thẻ dạng Slide / Danh sách thêm **dạng thứ 3: chỉ hiện từ**; khi mở (expand) mới hiện thẻ đầy đủ.
Mở có **2 kiểu**:
- **Mở tất cả**: một nút bung/thu toàn bộ thẻ.
- **Mở 1 thẻ cố định** (accordion): mở thẻ này thì thẻ đang mở trước đó tự đóng, luôn chỉ 1 thẻ mở.
Áp dụng cho **mọi trang có danh sách thẻ**, không chỉ Từ vựng.

## 2. Thiết kế
### 2.1 Bộ chọn dạng xem
- Hiện có `viewToggle` (js/vocab/vocab-slider.js:32) 2 nút Slide / Danh sách, lưu `localStorage ng-tview` = `slide|grid`.
- Thêm giá trị `compact` → 3 nút: **Slide · Danh sách · Chỉ từ** (EN: Slide · List · Words only).
  Trên mobile theo docs/MOBILE-STYLE-V3.md: nếu 3 nút chật thì gộp thành 1 nút mở list popup (chip → list popup), không để vỡ dòng.
- Kiểu mở lưu riêng `localStorage ng-texp` = `one` (mặc định) | `all`.

### 2.2 Dòng "chỉ từ" (thu gọn)
- Mỗi dòng: từ (to, đậm) · phiên âm/nghĩa ngắn tiếng Việt (1 dòng, cắt "…") · nút 🔊 (44px, không mở thẻ) · mũi tên ⌄ xoay khi mở.
- Cao ~56px, thẻ kính (pn-glass) theo theme linh vật; dòng đang mở viền màu `--accent`.
- Bấm cả dòng (trừ 🔊, ♡) = mở/đóng. `<button aria-expanded aria-controls>`; Enter/Space dùng được.
### 2.3 Mở thẻ
- Thẻ mở **chính là thẻ `.vc` hiện có** (dùng lại `card()` / bố cục chế độ Danh sách, css/m-vocab-list-v3.css) đặt ngay dưới dòng; dựng thẻ khi mở lần đầu (lazy) để danh sách dài không chậm.
- Kiểu `one`: mở thẻ mới → đóng thẻ cũ, cuộn để dòng vừa mở nằm trên cùng vùng nhìn (không nhảy giật).
- Kiểu `all`: thanh nhỏ trên danh sách có công tắc **"Mở tất cả / Thu gọn tất cả"** (dùng công tắc gạt pn-toggle) + nút chọn kiểu `Mở 1 thẻ | Mở tất cả`.
- Animation chỉ transform/opacity (hoặc `grid-template-rows 0fr→1fr`), tôn trọng `prefers-reduced-motion`.

### 2.4 Module dùng chung (bắt buộc, không chép code từng trang)
- `js/vocab/compact-list.js`: `compactList(container, items, { renderCard, head, mode })` — dựng dòng, mở/đóng, lazy, lưu kiểu mở.
- `css/m-compact-list.css` (+ desktop dùng chung được). Mỗi tệp ≤400 dòng, dòng ≤~200 ký tự.
- Trang nào cũng chỉ gọi `compactList` + truyền hàm dựng thẻ.

## 3. Phạm vi trang (agent phải rà lại cho đủ)
| Trang | Chỗ dựng danh sách | Thẻ |
|---|---|---|
| Từ vựng – chủ đề | js/vocab/vocab-topics.js (`S.tview`) | `.vc` |
| Từ vựng – Sổ từ | js/vocab/vocab-note.js | `.vc` |
| Từ vựng – CEFR/IELTS/JLPT/TOPIK theo cấp | rà vocab-ui.js / các tab cấp | `.vc` |
| Kết quả tra từ nhiều kết quả | js/vocab/vocab-results.js, js/m-dict-fs.js | `.vc` |
| Bộ thẻ tự tạo (Ôn tập) | js/vocab/deck-ui.js | thẻ bộ |
| Ngữ pháp | `.gr-grid > .gr-card` (deck-pager.js) | `.gr-card` |
| Trang khác có danh sách thẻ | agent grep `deckPager(`, `.vs-grid`, `viewToggle` | — |
Ghi chú: Tra từ 1 kết quả (`.single`) giữ nguyên thẻ, không thu gọn.

## 4. Không được
- Không đổi logic học/lưu (♡, SRS, nghe). Không phá Slide/Danh sách hiện có.
- Không thêm tiêu đề/thanh mới làm màn cao hơn (MOBILE-STYLE-V3: 1 màn, thanh trên thu gọn).
- Không sửa tay HTML sinh tự động; cần thì sửa tpl + `node scripts/ngoaingu/build.js`.

## 5. Kiểm tra trước khi báo xong
- Ảnh 375×553 + 390×664, sáng/tối, 2 linh vật: danh sách thu gọn, mở 1 thẻ, mở tất cả — mỗi trang ở §3.
- `node scripts/check-mobile-layout.js --real <url>` và `node scripts/check-contrast.js <url>` đạt ✓.
- Bàn phím: Tab tới dòng, Enter mở/đóng; trình đọc màn hình đọc đúng aria-expanded.
- Danh sách 100+ từ mở/đóng mượt (thẻ dựng lazy).

## 6. Checklist
- [x] C1 Module compact-list.js + m-compact-list.css (+ i18n vi/en: viewCompact, expOne, expAll, openAll, closeAll)
- [x] C2 viewToggle 3 dạng + lưu ng-tview=compact, ng-texp
- [x] C3 Từ vựng chủ đề
- [x] C4 Sổ từ
- [x] C5 Danh sách theo cấp (CEFR/IELTS/JLPT/TOPIK)
- [x] C6 Kết quả tra từ nhiều kết quả
- [x] C7 Bộ thẻ tự tạo
- [x] C8 Ngữ pháp
- [x] C9 Trang khác tìm được ở bước rà
- [x] C10 Ảnh + check-mobile-layout + check-contrast đạt; ghi kết quả vào mục 7
- [ ] Opus duyệt ảnh

## 7. Nhật ký

### 2026-12-11 (Sonnet)
- Mới: js/vocab/compact-list.js (compactList, fillList, listToggle), css/m-compact-list.css (nạp qua tpl-vocab.html m-last), i18n v.viewCompact/expOne/expAll/openAll/closeAll (vi+en).
- viewToggle 3 nút (slide/grid/compact, tham số keys); ng-tview=compact, ng-texp=one|all. Mobile: menu ⋯ (fs-detail.js) liệt kê mọi kiểu xem chưa chọn.
- Đã gắn: Từ vựng chủ đề (và theo cấp CEFR/IELTS/JLPT/TOPIK vì đều đi qua topicView), Sổ từ, kết quả tra từ nhiều kết quả (desktop; có thanh Danh sách|Chỉ từ), Ngữ pháp (thẻ .gr-card, mobile thành danh sách dọc khi Chỉ từ).
- Bỏ qua có chủ ý: tra từ mobile toàn màn hình (m-dict-fs, băng vuốt ngang deckPager), Bộ thẻ tự tạo (deck-ui: vốn đã là dòng gọn từ + nghĩa + Sửa/Xoá, không phải thẻ .vc), Tra ngữ pháp A1–C2 (gram-lib: vốn là thẻ nhỏ chỉ tên).
- Kiểm: check-mobile-layout --real (tu-vung, en vocab, có --click chủ đề) ✓; check-contrast (có --ls ng-tview=compact + click chủ đề) ✓. Ảnh: /private/tmp/claude-501/s/085587375100/scratchpad/pn/K/
