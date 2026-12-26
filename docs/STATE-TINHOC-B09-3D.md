# STATE: b09 dựng lại HÌNH bằng 3D (giữ truyện, lời, 21 nhánh, sổ tay)

## LÀM TIẾP TỪ ĐÂY
- Mốc: [x] đọc mã + thiết kế; [x] phòng + học sinh + cảnh lưỡi câu; [x] 7 cảnh còn lại; [x] ảnh 9:16; [x] b20 mây đè chữ (b20/share.js);
  [x] tiếng; [ ] cổng kiểm (đang chạy run-all b09 -> th-kiem/b09-3d/gate/ket-qua.txt); [ ] sotay/extra/contrast/inclusive/fs-squeeze; [ ] ảnh th-b09-3d.jpg.
- Mã mới: landing/tinhoc/luot/b09/d3/ (kit, room, student, mỗi tai hoạ một tệp, scene). art.js + vig.css giữ làm bản dự phòng khi không có WebGL (?flat=1).
- Bố cục: canvas 3D toàn màn; #side là ô đóng khung cảnh (stage.focus); máy cao theo nội dung; có chuyện thì máy thu gọn (chỉ tin trọn vẹn cuối).
- Ảnh kiểm: /Users/lap60775/a4b/luu-phien-24-12/th-kiem/b09-3d. KHÔNG commit/push/deploy.
- 24/12 tối: [x] phòng + học sinh + 7 bộ cảnh + khiên, đã chụp 390×844 đạt; [x] tiếng (b09/audio.js + cues.js, WebAudio tự tổng hợp, CHƯA nghe bằng tai);
  [x] ảnh 9:16 dựng từ cảnh 3D (chưa chụp kiểm). Còn: kiểm cỡ khác, b20, cổng, ảnh ghép.
- Cho sổ tay mới (agent khác làm core/so/): mỗi vật là một bộ riêng trong d3/sets.js (make({group,mat,student}) -> {box, pose}); đóng khung gần = đổi box.
  b09 chỉ giữ sổ tay cũ chạy đúng, không sửa core/sotay*, core/so/, b05/.
- [CẬP NHẬT khi máy còn ~45 phút pin] b09 3D CHẠY ĐƯỢC (mã xong, đã chụp 390×844, 375×553, 844×390, 768×1024, 1024×768, 1280×720, fs4).
  Đang: run-all.sh b09 (kết quả ghi dần vào th-kiem/b09-3d/gate/ket-qua.txt, mỗi cỡ một dòng; cỡ đã có dòng thì KHÔNG cần chạy lại, chạy phần còn lại bằng CO="..." ).
  Sau đó: node sotay.js b09 (4 cỡ), extra-b09.js, check-contrast, check-inclusive, check-fs-squeeze, ảnh b05 gửi bạn (kiểm mây/chữ), ảnh ghép
  anh/th-b09-3d.jpg (ảnh cỡ nằm ở th-kiem/b09-3d/{tall,ls,ip1024,pc1280}-*.png), ngắt 3 dòng >200 ký tự ở b09/scenes.js (dòng 16, 53, 70).
  Kịch bản chụp tạm (scratchpad, mất khi khởi động lại): không cần giữ.
- walk b09 đạt: m, tall, fs4, ls (21 nhánh, fail [] errs []); đang chạy tiếp các cỡ lớn.
- CỔNG walk-b09: ĐẠT cả 11 cỡ (21 nhánh, fail [] errs []). Tiếp: sotay, extra, contrast, inclusive, fs-squeeze, ảnh ghép.
- sotay b09 4 cỡ ĐẠT (fail []). Tiếp extra/contrast/inclusive/fs.
- extra-b09 OK (fps 60 CPU x4), contrast OK, inclusive P1:0 P2:0, fs-squeeze OK (fs1+fs4). Tiếp: thử tiếng, ?flat=1, ảnh b05, ảnh ghép.
- tinh chỉnh cuối: danh sách file khi ngang không chia 2 cột; chạy lại walk ls/ip1024 rồi ghép ảnh.
- XONG 24/12 19:4x: mọi cổng đạt, ảnh ghép /Users/lap60775/a4b/luu-phien-24-12/anh/th-b09-3d.jpg. Chưa: check-active-contrast, check-console, máy thật, nghe tiếng bằng tai. Chưa commit.
