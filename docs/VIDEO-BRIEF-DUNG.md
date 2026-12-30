# Brief dựng một tập video ngắn (29/12/2026)
Đọc trước: [VIDEO-NGAN-RULES.md](VIDEO-NGAN-RULES.md) và tệp lời của tập. Lời đã chốt: không thêm câu, không đổi số liệu; lệch 32-35 giây thì chỉnh nhịp.
Tái dùng mã `scripts/video/social/giai-thich*`: mới và đẹp nhất là `giai-thich-5` (tế bào, gel, chất lỏng, chuyển cảnh lao xuyên, nhãn, ô định vị). Chép sang thư mục riêng của tập, KHÔNG sửa thư mục khác.

## Bài học từ tập dạ dày (3 vòng sửa): làm đúng ngay từ khung tĩnh đầu
- Nền xanh đêm sâu, chất kính trong, viền sáng mảnh. Mỗi lúc chỉ MỘT thứ được chói: thứ lời đang nói. Không neon nhiều màu cùng gắt.
- Máy nhìn chếch, có chiều sâu và nhiều lớp; không mặt cắt phẳng kiểu sơ đồ. Không để 1/3 khung trống, không để nền hở như bầu trời khi đang ở trong cơ thể.
- Tế bào bo mềm, so le, cao thấp khác nhau, thấy nhân; không phải viên đá xếp ô. Chất lỏng trong, gợn nhẹ; không vân dung nham, không nâu bùn.
- Không vòng/đường sáng trơ trọi lơ lửng; đường sáng bám đúng hình khối. Hành động trong lời phải THẤY được trong hình (cắt là đứt rời, bong là rời ra).
- Tối đa 2 nhãn một lúc, trỏ đúng vật, không đè nhau hay đè ô định vị. Phụ đề trắng có bóng, không hộp đen, y khoảng 1460/1920; chừa 14% trên.
- Chuyển cảnh lao xuyên qua vật thể, không loá đặc một màu, không chồng mờ hai cảnh. Khung cuối nối khung đầu.

## Quy trình
1. Giọng `am_michael` + asr + mốc phụ đề. KHÔNG khởi động lại TTS, không in khoá. 2. Khung tĩnh mỗi cảnh, tự nhìn và sửa tới khi đẹp ngang tập 5. 3. Nháp 540x960 15 khung/giây + tờ ảnh mỗi giây + dải khung quanh chỗ chuyển cảnh. 4. DỪNG chờ Opus duyệt; chưa chạy nét. Làm sẵn cover.py, bia.jpg, MO-TA.txt (ghi công mô hình đã dùng).
- Âm -14 LUFS, đỉnh <= -1 dBTP. Bản nét sau này dưới 80 MB.

## Chạy song song
- Tối đa HAI tiến trình Blender trên máy: trước khi gọi, chờ tới khi `pgrep -x Blender | wc -l` < 2 (vòng sleep 15). Luôn `nice -n 10`. Đĩa còn ~22 GB: xoá khung cũ của chính mình, thư mục trung gian mỗi tập < 3 GB.
- Trước khi dựng lại phải xoá khung cũ và kiểm là đã xoá (lỗi từng gặp: dựng lại nhưng vẫn dùng khung cũ).
- Không tắt tiến trình mình không tạo. Lệnh dài chạy nền và chờ xong mới kết thúc lượt.
- Không commit, push, đụng landing/ hay docs khác ngoài STATE của tập. Không gửi gì ra ngoài. Tệp mã <= 400 dòng, dòng <= 200 ký tự.
- ffmpeg: `/Users/lap60775/a4b/luu-phien-24-12/cong-cu-video/node_modules/ffmpeg-static/ffmpeg` (không có ffprobe). Log gọn; xem ảnh bằng tờ ghép.
- Báo cáo dưới 15 dòng tiếng Việt: đường dẫn, độ dài, LUFS, asr, chỗ còn yếu, điều chưa kiểm.
- Bàn giao cuối: Opus duyệt xong thì chuyển video.mp4, bia.jpg, MO-TA.txt vào `luu-phien-24-12/DANG-VIDEO-THEO-KENH/<kênh>/MOI n - ...`; luật ở VIDEO-NGAN-RULES mục 3.
