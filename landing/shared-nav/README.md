# Menu chung Night Play (shared-nav)

Nhúng vào trang (đường dẫn tuyệt đối; build copy `landing/shared-nav` lên gốc dist). Hiện dùng ở trang chủ vi + en. /vu-tru/ KHÔNG nhúng menu chung (chỉ có nút Trang chủ riêng).

```html
<link rel="stylesheet" href="/shared-nav/np-nav.css">
<script type="module" src="/shared-nav/np-nav.js" data-active="hoc"></script>
```

- **Một nguồn dữ liệu: `nav-data.json`** (vi + en): `nav` = các mục trên thanh (`type: menu` có `columns` / `feature` / `strip`, hoặc `type: link`), `footer` = cột chân trang (`from: <id menu>` lấy các mục có `foot: true`, hoặc `items`). Thêm Titanic, Địa đạo Củ Chi... chỉ cần thêm mục vào JSON; cột có `items: []` tự ẩn. Chỉ đưa URL có thật.
- `data-active`: `vutru|hoc|tinhoc|ngoaingu|game` (khớp `match` của mục menu). Trang chủ để trống.
- Desktop/iPad ngang (>=900px): thanh trên + mega-panel kính (hover mở sau 120ms, bấm cũng mở, Esc/bấm ngoài đóng, mũi tên/Tab/Home/End). Điện thoại + iPad dọc (<900px): thanh đáy viên thuốc, bấm mục có menu thì mở sheet (vuốt xuống/chạm ngoài để đóng). `--np-top`, `--np-stack` = chỗ chừa.
- Tệp: `np-nav.js` (dựng thanh), `np-nav-mega.js` (HTML panel/sheet từ JSON), `np-nav-explore.js/.css` (hành vi + giao diện mega-panel), `np-nav-sheet.js/.css` (sheet mobile), `np-nav-overlay.*` (tìm kiếm, "Khác"), `np-nav-i18n.js` (chuỗi UI + nạp JSON).
- Sự kiện huỷ được: `np:search`, `np:theme {theme}`, `np:lang {lang}`. Mục/dải có `"hidden": true` trong nav-data.json bị bỏ qua (menu, footer, tìm kiếm) — dùng để gỡ Night Pass khỏi trang chủ, bật lại bằng cách xoá cờ.
- **Chân trang**: `np-footer.css/js`; HTML sinh bởi `node scripts/build-footer.js` (cặp dấu `<!--np-footer:start/end-->`, thêm trang vào TARGETS). Không gạch chân ở menu/footer.

- **Tiền dựng (tốc độ)**: thanh menu là HTML tĩnh sinh bởi `node scripts/build-nav-shell.js` (cũng sinh `nav-data.js` từ nav-data.json). Sửa nav-data.json / np-nav-shell.js xong PHẢI chạy lại lệnh này (và `node scripts/seo-content/gen.js` nếu đổi layout trang bài viết).
