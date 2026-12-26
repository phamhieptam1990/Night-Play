# Bản lướt Tin học 10 bài 8 và bài 10. Chưa commit.

## Thiết kế (đã chốt khi dựng)
- Đồ dùng chung: luot/core/net-{models,road,map,base}.js (bản đồ mạng dựng đứng, xe tin chạy theo đường, cắt là xe tự đi vòng).
- b08: 7 trạm (máy in; LAN; router ra Internet; cắt router; ba kiểu thuê đám mây; vườn IoT; mạng nhà em + gửi bạn).
- b10: 6 trạm (dịch; 5 000 kí tự; DNS; xin trang; tắt DNS; kho học liệu + gửi bạn).
- Không sửa core/phone-* (chỉ dùng lại).

## Mốc
- [x] core net-*
- [x] b08 cảnh + sổ + walk/extra (390x844 đạt); đang chạy các cỡ còn lại
- [ ] b08 cổng kiểm + ảnh
- [x] b10 cảnh + sổ + walk/extra (390x844 đạt)
- [ ] b10 cổng kiểm + ảnh
- Đang chạy cổng nhiều cỡ: scratchpad/b08-b10-gates.sh (walk/sotay 7 cỡ, inclusive, gate 10 cỡ sáng+tối). Phiên sau: chạy lại, rồi ảnh ghép b08-du/b10-du.
- b08: walk + sotay 7 cỡ đạt, extra đạt, inclusive P1:0 P2:0. Đang chạy gate (scratchpad/b08-b10-gate.sh b08; log b08-gate2.log). Còn: gate b10, walk/sotay b10 các cỡ, inclusive b10, ảnh ghép.
- b08 gate 10 cỡ x fs1/fs4 sáng + tối: 0 lỗi (đã sửa chữ sát mép nút trong sổ). Đang chạy scratchpad/b10-rest.sh (log b10-rest.log).
