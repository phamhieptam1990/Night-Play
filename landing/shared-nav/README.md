# Menu chung Night Play (shared-nav)

Nhúng vào trang (đường dẫn tuyệt đối; build copy `landing/shared-nav` lên gốc dist). Hiện dùng ở trang chủ vi + en. /vu-tru/ KHÔNG nhúng menu chung (chỉ có nút Trang chủ riêng).

```html
<link rel="stylesheet" href="/shared-nav/np-nav.css">
<script type="module" src="/shared-nav/np-nav.js" data-active="hoc"></script>
```

- **Một nguồn dữ liệu: `nav-data.json`** (vi + en): `nav` = các mục trên thanh (`type: menu` có `columns` / `feature` / `strip`, hoặc `type: link`), `footer` = cột chân trang (`from: <id menu>` lấy các mục có `foot: true`, hoặc `items`). Thêm Titanic, Địa đạo Củ Chi... chỉ cần thêm mục vào JSON; cột có `items: []` tự ẩn. Chỉ đưa URL có thật.
- **Menu dạng ô** (`"layout": "tiles"` ở mục menu, hiện là Khám phá; giao diện `np-nav-worlds.css`): mỗi thế giới một ô, lấy `short` (tên ngắn vi/en) + `img` (ảnh vuông) hoặc `ic`. Thêm thế giới mới = thêm một mục vào `columns[].items` kèm `short` + `img`. `columns` chỉ còn dùng để nhóm cho chân trang/tìm kiếm.
- **`"menu": false`** ở một mục: chỉ ẩn khỏi mega/sheet; vẫn có trong Tìm kiếm và chân trang (khác `hidden`, bỏ ở mọi nơi).
- `data-active`: `vutru|hoc|tinhoc|ngoaingu|game|moi` (khớp `match` của mục menu). Trang chủ để trống.
- **Mục "Mới"** (`id: new`, link thẳng /moi/) là mục cấp trang chủ, không thuộc menu Game. `<600`: ẩn khỏi thanh đáy, hiện thành nút "Mới" ở thanh đỉnh (`np-nav-phone.js`).
- Thanh trên (>=600px: iPad dọc/ngang + desktop): đảo kính nổi + mega-panel; hover chỉ ở >=1200 có chuột, bấm cũng mở, Esc/bấm ngoài/vuốt lên đóng, mũi tên/Tab/Home/End. Điện thoại (<600px): thanh đáy viên thuốc, bấm mục có menu thì mở sheet (vuốt xuống/chạm ngoài để đóng). `--np-top`, `--np-stack` = chỗ chừa.
- Tệp: `np-nav.js` (dựng thanh), `np-nav-mega.js` (HTML panel/sheet từ JSON), `np-nav-explore.js/.css` (hành vi + giao diện mega-panel), `np-nav-sheet.js/.css` (sheet mobile), `np-nav-overlay.*` (tìm kiếm, "Khác"), `np-nav-i18n.js` (chuỗi UI + nạp JSON).
- Sự kiện huỷ được: `np:search`, `np:theme {theme}`, `np:lang {lang}`. Mục/dải có `"hidden": true` trong nav-data.json bị bỏ qua (menu, footer, tìm kiếm) — dùng để gỡ Night Pass khỏi trang chủ, bật lại bằng cách xoá cờ.
- **Chân trang**: `np-footer.css/js`; HTML sinh bởi `node scripts/build-footer.js` (cặp dấu `<!--np-footer:start/end-->`, thêm trang vào TARGETS). Không gạch chân ở menu/footer.

- **Tiền dựng (tốc độ)**: thanh menu là HTML tĩnh sinh bởi `node scripts/build-nav-shell.js` (cũng sinh `nav-data.js` từ nav-data.json). Sửa nav-data.json / np-nav-shell.js xong PHẢI chạy lại lệnh này (và `node scripts/seo-content/gen.js` nếu đổi layout trang bài viết).

- **Menu mobile/iPad (2026-12)**: `<600` = thanh tab đáy có chỉ báo trượt (mục của trang / sheet đang mở / scroll-spy section trang chủ), thu gọn chỉ icon khi cuộn xuống (dừng 0,9s thì mở lại), + thanh đỉnh mảnh (logo, tìm kiếm, giao diện; trong suốt ở hero trang chủ, kính mờ khi cuộn, ẩn khi cuộn xuống) — `np-nav-phone.js/css`, chừa `--np-top` = 52px + safe-area. Sheet có hàng chip nhóm dính đầu (`np-nav-sheet.js`); sheet "Khác" = Tìm kiếm / Ngôn ngữ + chọn giao diện. `600-1199` = thanh trên kiểu iPadOS (icon+nhãn, tự rút còn icon khi hết chỗ, ẩn khi cuộn xuống), bấm mục mở POPOVER thả xuống (2 cột <900, 3 cột >=900, băng thẻ nổi bật ngang) — `np-nav-tablet.css`. Sự kiện `np:ov {kind,id}` báo overlay mở/đóng (null).
- **Giao diện 3 giá trị**: `light | dark | glass`. `glass` (Kính mờ) chỉ có hiệu lực ở trang khai báo `<meta name="np-glass" content="1">` (hiện: trang chủ vi + en, /hoc/ vi + en); trang khác coi `glass` là `dark` và nút giao diện vẫn bật/tắt sáng-tối. Trang hỗ trợ: nút giao diện mở menu 3 lựa chọn (phone: control 3 nút trong "Khác"). Sự kiện `np:theme {theme}` giờ nhận 3 giá trị. Token menu: `np-nav-glass.css` (nạp tĩnh ở trang hỗ trợ), trang chủ: `lp/home-glass.css`; script đầu trang (index.html, en/index.html, INLINE của build-nav-shell.js) đều nhận `glass`. Picker: `np-nav-theme.js/css`.
