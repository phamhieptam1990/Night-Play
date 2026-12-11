# QA mobile Ngoại Ngữ — công cụ + kết quả (2026-12-11)

## Công cụ: `scripts/check-mobile-layout.js`
```
NODE_PATH=<thư mục puppeteer-core> node scripts/check-mobile-layout.js <url|/đường-dẫn…> [--w=…] [--h=…] [--theme=both] [--real]
     [--ls=k=v] [--click=sel] [--shot=dir]      (đường dẫn "/…" ghép với $BASE, mặc định http://localhost:3000)
```
Dòng lỗi: `✗ <url> [375×667 dark] <loại>: <selector> «chữ» — ghi chú`. Cuối: `✓ layout đạt` hoặc `✗ có N lỗi` (thoát mã 1).
Loại lỗi: trang-cuộn, dải-trống (vùng cuộn không kéo tới đáy / danh sách dài trống >30%), bị-cắt, nút-nổi-đè (#m-dict-btn), chạm<40 (tối đa 5 dòng/cỡ), chồng-lấn.
Bỏ qua để tránh báo nhầm: chữ chỉ-đọc-màn-hình (clip/1×1px), chữ nằm hẳn ngoài vùng cắt (băng chuyền/thu gọn), dải cuộn ngang/dọc có chủ ý,
chữ bị che bởi lớp nổi (menu/sheet/mFs — khác lớp `position:fixed` thì không tính chồng lấn). Chờ fonts.ready và chờ selector `--click` tới 5s.

**QUY TẮC: mọi lần kiểm phải chạy CẢ cỡ mặc định (360×740, 375×667, 390×844) LẪN `--real` (375×553 iPhone SE Safari, 390×664 iPhone 14 Safari, 360×600 Android Chrome — đã trừ thanh địa chỉ).**
Chạy cho 11 trang + các trạng thái mở: `--click=.vs-topic` (tu-vung), `.st-card` (tinh-huong), `.pk-go` (lo-trinh), `#m-dict-btn` (menu).
Ảnh mẫu: /private/tmp/claude-501/s/508709064730/scratchpad/qa/ (thư mục tạm, chạy lại để có mới).

## Kết quả lần chạy cuối (các Agent khác đang sửa song song nên số đổi từng giờ)
Cỡ mặc định + `--real`, 11 trang, light+dark. Chưa kể "chạm<40" thì ngoài danh sách dưới: hoc, hoc-thu, goi-ai, sap-ra-mat, nguon-du-lieu, en/ngoaingu đạt.

| Trang | Cỡ | Theme | Loại | Selector | Nguyên nhân (tệp + quy tắc) |
|---|---|---|---|---|---|
| tinh-huong | mọi cỡ (mặc định: 152px trống; lần cuối 80px) | cả hai | dải-trống | div.st-grid (còn ~3300px nội dung) | Vùng cuộn `.st-grid` (css/m-app-p4.css:106 `overflow-y:auto`) kết thúc cách đáy màn: `padding-bottom: var(--m-fab-safe)` (72px, css/m-flat-p4.css:227) + 8px nằm trên phần tử đang cuộn/cha, nhưng `.st-grid` không giãn tới đáy (cha `#sitApp` không `flex:1`/cao đủ). Chính là lỗi "thẻ Đổi trả hàng cắt nửa" ở y≈930/1334. Đệm chừa nút nổi phải nằm BÊN TRONG nội dung cuộn, không phải thu nhỏ vùng cuộn. |
| lo-trinh | 375×667 và `--real` | cả hai | dải-trống | div#planApp | `.planpg .pl-app{padding-bottom:var(--m-fab-safe)}` (css/m-flat-p4.css:269) làm đáy vùng cuộn cách đáy 80px mà vẫn còn 20–67px nội dung chưa hiện. |
| lo-trinh (đã bấm `.pk-go`, mFs) | mọi cỡ | cả hai | chồng-lấn | span.pl-n, p.pl-hint, h2.m-fs-title↔button.m-fs-more, button.ng-btn.on↔p.ng-hint | Thân mFs xếp chồng gợi ý `.ng-hint`/nút "Hoàn thành ngày này" lên khối bài tập; tiêu đề `.m-fs-title` dài đè nút `⋯` (css/m-fs.css). |
| tu-vung | mọi cỡ | cả hai | chồng-lấn | div.vp-hero-txt>h1 ↔ button.vs-clear | BÁO NHẦM đã sửa trong công cụ (h1 ẩn kiểu sr-only, css/m-pagebar.css:30); lần chạy mới không còn. |
| chung-chi | mọi cỡ | cả hai | chồng-lấn | div.wrap.narrow>h1 ↔ p.lead | Cùng h1 sr-only (báo nhầm đã sửa). |
| tinh-huong, tu-vung, lo-trinh, trang chủ | mọi cỡ | cả hai | chạm<40 | button.st-chip (36px), chip lộ trình, thẻ chủ đề | Chip cao 36px theo đặc tả (mục 10.2: chip 32–36). Nếu muốn đạt ngưỡng 40px cần nâng chiều cao hoặc coi chip là ngoại lệ. |
| trang chủ | `--real` 375×553 (lần đầu) | cả hai | trang-cuộn, chồng-lấn | body, div.ng-eyebrow↔p.ng-about | Khối giới thiệu/SEO (ẩn trên mobile theo 10.1) lọt vào khi nội dung cao hơn khung nhìn; lần sau đã hết. |
| tu-vung, tinh-huong, trang chủ (lần đầu) | mọi cỡ | cả hai | bị-cắt | button.vs-topic, button.st-card, a.btn.big | Một phần là hệ quả dải-trống/hero SEO bị `#luyen{overflow:hidden}` (css/m-home-app.css:11) cắt; phần còn lại là báo nhầm do vùng cuộn con — đã chỉnh công cụ. |

## Nhóm theo tệp chịu trách nhiệm
- **css/m-flat-p4.css** (227, 269–272): đệm `--m-fab-safe` đặt lên vùng cuộn/ cha → dải trống tinh-huong, lo-trinh.
- **css/m-app-p4.css** (106–113): `.sitpg .st-grid` flex nhưng chuỗi cha (`#sitApp`) không giãn hết chiều cao.
- **css/m-fs.css / js/m-fs.js, m-fs-more.js**: bố cục mFs của lộ trình (chồng-lấn tiêu đề/nút ⋯, hint).
- **css/m-home-app.css** (6–13): `#luyen{overflow:hidden}` cắt khối hero/SEO.
- **css/m-sit.css, m-vocab.css, m-plan.css**: kích thước chip/nút (chạm<40).

## 5 nguyên nhân gốc chung lớn nhất
1. Đệm chừa nút nổi (`--m-fab-safe` 72px) đặt trên phần tử cuộn/cha thay vì trong nội dung → vùng cuộn không tới đáy.
2. Chuỗi flex từ m-app tới vùng cuộn thiếu `flex:1; min-height:0` ở một cấp (`#sitApp`, `#planApp`).
3. `overflow:hidden` ở khung trang (`#luyen`, `#vocab-tu-vung`, `#sitApp`) cắt cứng nội dung thay vì để vùng cuộn con xử lý.
4. Chip/nút 36px trái ngưỡng chạm 40px (đặc tả cho phép 32–36 → cần thống nhất).
5. mFs (lộ trình, bài tập) xếp tiêu đề/hint/nút chính chồng nhau ở màn thấp (≤667px, nhất là `--real`).

Ghi chú vận hành: server dev :3000 từng tắt giữa chừng khi chạy (ERR_CONNECTION_REFUSED); đã chạy lại sau khi nó trở lại. Công cụ báo "lỗi tải" khi đó.
