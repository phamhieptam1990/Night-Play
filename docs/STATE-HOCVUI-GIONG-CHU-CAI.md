# Sinh lại giọng bảng chữ cái Tiếng Việt (Học Vui)

## LÀM TIẾP TỪ ĐÂY (XONG phần máy, chờ người nghe)
W=/Users/lap60775/a4b/luu-phien-24-12/giong-chu-cai ; A=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/asr
Phạm vi: CHỈ tiếng đứng riêng; câu bài học không sinh lại, mục câu trong index.json giữ nguyên.
Đã áp: 28 mp3 thu lại (index._v=2) + 24 mp3 thêm mới, 24 giữ bản cũ. index 13846 → 13870 mã. VI-G1-00/00c gọi đúng tệp, check-lang/lessons-ui đạt.
Tệp mã đổi: learn/voice.js, voice-parts.js, voice-prefetch.js, scripts/learn/voice-index.js, voice-collect-chu-cai.js (mới). Bản cũ: $W/cu/.
Chờ: người dùng nghe $W/nghe-thu.html (cần nghe: i, o, p/pờ, q/quờ/qu), dán dòng lựa chọn.
Áp lựa chọn: cd $A && ./venv/bin/python ap_dung.py "o=2; pờ=3" && ./venv/bin/python trang.py && ./venv/bin/python $W/tao-tai-len.py
Tải R2 (khi được duyệt): bash $W/tai-len.sh — deploy voice.js trước hoặc cùng lúc (bản cũ bỏ qua _v, vẫn phát). Chưa commit/deploy/tải/bump sw.
