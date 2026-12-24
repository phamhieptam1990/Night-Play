# Plan: âm thanh êm + chế độ bé của Đại Dương (user duyệt 2026-12-24)
Vì sao: dưới 200 m im lặng + tối, không nhạc, tiếng thật dễ giật mình, chế độ bé chỉ đổi lời kể.
## Mọi người
- [ ] N1. Nhạc nền ấm, liền mạch từ mặt nước tới đáy; xuống sâu trầm/chậm hơn, KHÔNG u ám. User nghe 2–3 bản, chọn rồi mới gắn. Trang nghe thử: scratchpad `nhac/nghe-nhac.html`
  - CHỐT 2026-12-24 (user giao Opus chọn): mặc định **Overheat**; chế độ bé mặc định **Carefree**; cả 5 bài (thêm Enchanted Journey, Reawakening, Melodie Victoria) chọn được trong Cài đặt > Nhạc nền, có mục Tắt nhạc, nhớ lựa chọn. Đều của Kevin MacLeod, CC BY 4.0: BẮT BUỘC ghi công trong Nguồn. Cân âm lượng giữa các bài, nối vòng chồng mờ ~4 giây. Chi tiết: state-dai-duong/NHAC.md
- [ ] N2. Tiếng thật: cân độ to (LUFS), vào/ra dần ≥0,8 s, không đỉnh vọt; vẫn chỉ phát khi bấm
- [ ] N3. Cài đặt: 3 thanh Nhạc / Tiếng biển / Lời kể (GainNode, iOS bỏ qua element.volume); nhạc tự nhỏ khi có lời kể hoặc tiếng thật
## Chế độ bé (S.kid)
- [ ] K1. Lần đầu vào: "Ai đang khám phá?" hai nút "Bé nhỏ" / "Học sinh, người lớn"; nhớ lựa chọn; đổi được trong Cài đặt; link tới thẳng loài (#id) không bị chặn
- [ ] K2. Nhạc vui, trong hơn; tiếng thật nhỏ hơn, có câu báo trước ("Bạn cá voi sắp hát nhé!")
- [ ] K3. Vùng sâu sáng hơn, thêm đốm sáng lung linh
- [ ] K4. Cá quỷ đen, cá mập, mực khổng lồ, cá lươn pelican hiện từ từ ở xa, không lao vào máy quay (đánh dấu bằng dữ liệu, không hardcode id)
- [ ] K5. Linh vật nói câu trấn an khi vào vùng tối (giọng mới, ghi trước, có phụ đề khớp)
## Thứ tự
N1 tìm nhạc: ngay. Phần còn lại: sau khi B2 xong (cùng đụng dd-narration, cine, dd-ambient). Câu nói mới sinh sau khi hàng đợi sinh giọng rảnh.
## Luật
Giấy phép CC0/CC BY/PD, không NC/ND; ghi công trên trang + docs/DAIDUONG-AUDIO-NGUON.md. Phụ đề khớp giọng. Mobile theo MOBILE-AGENT-GATE.md.
