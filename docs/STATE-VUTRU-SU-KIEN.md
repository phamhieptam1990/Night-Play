# Sự kiện thiên văn trên /vu-tru (nhánh vu-tru-su-kien)

## LÀM TIẾP TỪ ĐÂY
XONG phần code + kiểm (24/12 23:15). Chưa commit/push/deploy/bump sw.js (chờ user).
Khi deploy: bump sw.js; tệp mới gồm css/vt-ui-today.css, js/vt-events*.js, js/vt-ui-today.js, js/vt-fx-moon-{data,cmp}.js.

## Thiết kế
- Mỗi hiện tượng muốn lên lịch/thẻ khai báo `events(now, n)` (mẫu: vt-fx-moon-data.js). `minor: true` = chỉ ghi lịch, không lên thẻ/chấm báo (Ursids, ZHR <= 10).
- Nhãn và khoảng xem: js/vt-events-time.js. Siêu trăng: 90% phía cận điểm; xem từ 17:00 tối trước tới 08:00 sáng sau.
- Kiểm: scripts/vutru/check-su-kien.js (cần server phục vụ cả /shared ở gốc repo và landing/).

## Còn lại
- Smoke mới chạy 13 cảnh liên quan, chưa chạy toàn bộ. Bước ho-chieu chập chờn cả ở bản chưa sửa.
