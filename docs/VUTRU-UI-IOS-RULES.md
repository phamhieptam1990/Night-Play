# LUẬT GIAO DIỆN iOS — trang Khám Phá Vũ Trụ (`landing/vu-tru/`)

User chốt 2026-12-20: lớp giao diện (thẻ, thanh đáy, popup, cài đặt) của trang vũ trụ phải **trông và cư xử như app iOS gốc** (theo Apple Human Interface Guidelines),
cảnh 3D phía sau vẫn là "phim". Áp cho cả theme tối và sáng. Mọi agent làm UI trang này PHẢI đọc tệp này + docs/MOBILE-AGENT-GATE.md.
(Tự làm theo nguyên tắc HIG, không chép ảnh/biểu tượng độc quyền của Apple; biểu tượng dùng SVG nét tự vẽ theo phong cách SF Symbols.)

## 1. Chữ
- Font: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Inter", system-ui, sans-serif`; số dùng `font-variant-numeric: tabular-nums`.
- Thang chữ iOS (fs2 = gốc): Large Title 34/41 bold · Title1 28 · Title2 22 · Title3 20 semibold · Headline 17 semibold · Body 17 · Callout 16 · Subhead 15 · Footnote 13 · Caption 12.
  fs1–fs4 nhân hệ số như Dynamic Type; ở fs lớn đổi bố cục (lưới 2 cột → 1 cột), không nén.
- Nhãn nhóm kiểu iOS: chữ thường, Footnote, màu secondary, KHÔNG viết HOA giãn chữ màu cam như bản W1.
- Tiêu đề: Large Title ở đầu sheet, thu thành tiêu đề nhỏ giữa thanh khi cuộn (như Navigation Bar).

## 2. Màu (semantic, như UIColor)
Định nghĩa token trong `css/vt-ui-tokens.css`, không màu cứng chỗ khác:
| token | tối | sáng |
|---|---|---|
| `--label` | #FFFFFF | #000000 |
| `--label-2` (secondary) | rgba(235,235,245,.60) | rgba(60,60,67,.60) |
| `--label-3` | rgba(235,235,245,.30) | rgba(60,60,67,.30) |
| `--fill` (nền ô) | rgba(118,118,128,.24) | rgba(118,118,128,.12) |
| `--separator` | rgba(84,84,88,.65) | rgba(60,60,67,.29) |
| `--tint` (một màu nhấn duy nhất) | #0A84FF | #007AFF |
| `--material` | rgba(30,30,30,.72) + blur(30px) saturate(180%) | rgba(250,250,250,.78) + blur(30px) saturate(180%) |
- Một màu nhấn (tint xanh hệ thống) cho nút/trạng thái chọn; màu riêng từng hành tinh chỉ dùng làm điểm nhấn nhỏ (chấm, viền mảnh), không làm nền nút.
- Chữ secondary vẫn phải đạt tương phản ≥4.5:1 trên material đặt trước cảnh sáng nhất (Mặt Trời, Sao Kim) → material đủ đặc; kiểm bằng check-contrast.

## 3. Vật liệu & hình khối
- Thẻ/thanh/popup = **material mờ** (`backdrop-filter`) + viền 0.5px `--separator`; không viền dày, không bóng to, không viền phát sáng.
- Bo góc: sheet 10px góc trên khi kéo hết / 38px khi nổi (theo bo màn iPhone); ô nhóm 10–12px; nút 12px (nút lớn) hoặc capsule (nút nhỏ). Dùng `border-radius` liên tục, không lẫn nhiều kiểu.
- Lề 16px (`--gutter`) + safe-area; khoảng cách theo bội 4/8.

## 4. Thành phần
- **Tab Bar đáy**: material, cao 49px + home indicator safe-area, icon 25px nét + nhãn Caption 10–11px; mục chọn = màu tint (icon đậm), mục khác `--label-2`. KHÔNG pill nền cam to như bản W1.
- **Sheet thông tin** (như Apple Maps): grabber 36×5px; 3 nấc (detent) — nhỏ (tên + 1 dòng), vừa (~45% màn: tóm tắt + 4 chỉ số), lớn (toàn bộ, cuộn trong sheet); kéo bằng tay có quán tính, bật nảy kiểu spring.
- **Chỉ số**: kiểu "inset grouped list" hoặc ô widget: nhãn Footnote `--label-2` trên, số Title2 semibold `--label`, đơn vị Subhead `--label-2`.
- **Danh sách chi tiết**: inset grouped list (hàng 44px, separator inset trái 16px, chevron › ở hàng mở được).
- **Nút**: chính = filled tint (chữ trắng, Headline); phụ = tinted (nền tint 15%, chữ tint); nút ← = nút tròn material 44px với chevron "‹" SF-style (vị trí theo GAME_RULES mục 14: tâm 44,44 trên điện thoại dọc).
- **Cài đặt**: trang kiểu Settings iOS: nhóm inset, hàng có nhãn trái + giá trị phải; **công tắc UISwitch** (51×31, xanh lá #34C759 khi bật); ngôn ngữ/chất lượng/cỡ chữ = hàng mở danh sách có dấu ✓ tint; theme = Segmented Control (Sáng | Tối | Tự động).
- **Tìm**: thanh tìm kiếm iOS (nền `--fill`, kính lúp, bo 10px) + danh sách nhóm có mục lục.
- Popup xác nhận = action sheet iOS ở đáy.

## 5. Chuyển động
- Spring iOS: `cubic-bezier(.32,.72,0,1)` 0.5s cho sheet; nhấn nút: thu 0.97 + giảm độ mờ, không đổi màu chói.
- Mọi hiệu ứng tắt/giảm khi `prefers-reduced-motion` hoặc cài đặt Giảm chuyển động.

## 6. Cổng kiểm (bắt buộc trước khi báo xong)
- Ảnh 375×553 + ngang 844×390 + 1200×640, cả **sáng và tối**, **fs1 + fs4**: hệ, thẻ 3 nấc, tìm, cài đặt.
- `scripts/check-contrast.js` + `scripts/check-mobile-layout.js --real` đạt; tương phản chữ trên material trước Mặt Trời/Sao Kim ≥4.5:1.
- Tự so với nguyên tắc trên từng mục 1–5; mục nào lệch phải ghi lý do trong báo cáo.
