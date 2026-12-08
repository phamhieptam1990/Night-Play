# Checklist: Học thử Ngoại Ngữ mượt (mic / karaoke / giọng / stream)

Bắt đầu 2026-12-08. Quản lý: phiên chính; làm: 3 agent Sonnet (tệp chia riêng, không đụng nhau). Chưa commit.

## Agent MIC — sở hữu `js/stt/cloud.js`, `js/rp/rp-voice.js`, `js/rp/rp-stt-mode.js`
- [x] 1a Groq: bấm mic lúc đang nói = GỬI (không thoát gọi, không huỷ bản ghi)
- [x] 1b Groq: lỗi mạng tạm thời không đặt `broken` cả phiên (chỉ quota/need_plan)
- [x] 1c Groq: AudioContext đo âm được resume/await; ngưỡng âm thích nghi theo tiếng ồn nền
- [x] 1d Lỗi `network` Web Speech thử lại; im lặng (nospeech) không đẩy thoát gọi nhanh; quay lại tab thì bật lại mic nếu đang gọi
- [x] 3b Canh giờ mỗi câu tính từ lúc CÓ TIẾNG (không cắt câu ngắn khi máy chủ giọng chậm)
- [x] 2b Tốc độ gửi cho phụ đề = tốc độ thật (gồm tone.rate; không nhân tốc độ voice.html khi giọng máy chủ)
- [x] 2c Câu trộn Việt+Anh: báo `h.seg(at)` khi đoạn thứ 2+ bắt đầu phát

## Agent GIỌNG — sở hữu `rp-sub.js`, `rp-tts-play.js`, `rp-sound.js`, `rp-react.js`, `rp-chat.js`, `learn/speech.js`, `rp-api.js`
- [x] 2a Karaoke không chạy trước giọng (câu thật chỉ tô sáng khi giọng đã bắt đầu)
- [x] 2c Thêm hook `seg(at)` trong startSpeak: đồng bộ lại từ ở vị trí ký tự at
- [x] 3a Câu đệm lúc gửi không bị `sp.stop()` cắt
- [x] 3c speech.js: onerror → coi như onend; có độ trễ nhỏ sau cancel()
- [x] 3d AudioContext của rp-tts-play được mở khoá trong cử chỉ (export unlock, gọi từ unlockAudio + mỗi lần chạm mic)
- [x] 3e Giới hạn số clip tải song song (ưu tiên câu đang/sắp đọc)
- [x] 4 Stream: gom cập nhật bong bóng theo khung hình; nới chờ byte đầu

## Agent LAYOUT (nền) — sở hữu CSS `landing/ngoaingu/css/*`
- [x] Chụp trang /ngoaingu/hoc-thu/ ở 360×640, 380×760, 844×390, 1200×640 (sáng/tối), màn chào → màn gọi → ngăn Hội thoại → menu ⋯ → màn kết quả
- [x] Sửa lỗi layout (rp-touch.css: vùng chạm 44px, màn ngang) tìm được (chỉ CSS)

## Tổng hợp (quản lý)
- [x] Chạy test-rp-voice / test-rp-sub / test-rp-tts / test-rp-react / test-rp-stt
- [x] Kiểm trình duyệt thật (chế độ cơ bản, không lỗi console), sw v908

Ghi chú: test-rp-lang có 2 lỗi CÓ SẴN trước đợt này (prompt server langBlock / câu mở đầu A2+VI), không do đợt sửa.

## Còn lại
- [ ] Thử AI thật + Groq trên iPhone/Android thật (máy cục bộ không có AI)
- [ ] rp-welcome: khoá cuộn nền khi màn chào mở
- [ ] Màn ngang: thẻ mic hiện muộn (~8 s) sau cổng bắt đầu — xem rp-gate.js
- [ ] Lưu ý: tpl-try.html đã thêm lại link rp-voice-mode.css + rp-nomic.css (trước bị thiếu, build lại sẽ mất)
