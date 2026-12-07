> **2026-12-06: CHỌN phương án tự chạy Kokoro (Anh) + VieNeu (Việt) bằng `tts-server/` (đã chạy thử trên Mac, có stream). Azure/Edge/Gemini/OpenAI đã loại. Việc còn lại và số đo: docs/PLAN-NGOAINGU-HOC-THU-PIPELINE-STREAM.md. Các mục dưới đây là lịch sử.**

# Kế hoạch: giọng đọc thật cho Học thử (Ngoại Ngữ)

Cập nhật: 2026-12-05 · Trạng thái: **ĐÃ CHỌN GIỌNG (Anh + Việt), CHƯA LÀM** · Liên quan: docs/PLAN-NGOAINGU-AI-TRI-NHO-CAM-XUC.md, docs/CHECKLIST-NGOAINGU-AI-TRI-NHO.md

## 1. Giọng đã duyệt (chủ site nghe ở /ngoaingu/review/voice.html?set=kokoro, 2026-12-05)
Kokoro-82M (Apache-2.0, CPU), chọn "Ổn" 7 giọng (số đo: F0 = cao độ trung bình, lấy từ librosa.yin, chỉ là gợi ý):
| Giọng | Giới/vùng | F0 | Độ sáng |
|---|---|---|---|
| af_heart | Nữ Mỹ | 199 Hz | 2828 |
| af_bella | Nữ Mỹ | 203 Hz | 3195 |
| af_sarah | Nữ Mỹ | 195 Hz | 3002 |
| bf_alice | Nữ Anh | 222 Hz | 2452 |
| am_adam | Nam Mỹ | 124 Hz | 2388 |
| am_fenrir | Nam Mỹ | 134 Hz | 2662 |
| am_liam | Nam Mỹ | 122 Hz | 2307 |
### Tiếng Việt: VieNeu v3 Turbo (Apache-2.0, CPU) — chủ site duyệt 2026-12-05
- **Ổn:** Minh Quân (Nam, Bắc, mặc định), Trúc Ly (Nữ, Bắc, tự nhiên), Thùy Dung (Nữ, giọng Nam, tin tức), Mỹ Duyên (Nữ, giọng Nam, đọc truyện).
- **Tạm:** Ngọc Trân, Thái Sơn, Thanh Bình, Kim Thanh, Adam, Quốc Tuấn.
- **Không chọn bản "Dễ thương" (nâng tông) nào** → bỏ hướng nâng tông; dùng giọng gốc. Chưa có giọng "giống thỏ".
- Đề xuất: giọng Việt cho phần giải thích song ngữ = **Trúc Ly** (tính cách nữ) / **Minh Quân** (tính cách nam); Thùy Dung, Mỹ Duyên để dự phòng giọng Nam bộ. Phần tiếng Việt chủ yếu là chữ, ít đọc → ưu tiên rẻ.

## 2. Đề xuất gán giọng cho 9 tính cách (rp-persona.js) — DỰA TRÊN SỐ ĐO, CHƯA NGHE, chủ site chỉnh được
| Tính cách (id) | Giọng |
|---|---|
| Thân thiện (buddy, mặc định) | af_heart |
| Vui vẻ (cafe-order) | af_bella |
| Tò mò (new-friend) | am_fenrir |
| Quan tâm (lost-toy) | af_sarah |
| Sành điệu (shop-clothes) | bf_alice |
| Năng động (ask-way) | am_adam |
| Hài hước (pet-shop) | am_liam |
| Ấm áp (school-lunch) | af_sarah |
| Điềm tĩnh (rainy-day) | am_liam |
Dùng chung 2 giọng cho 4 tính cách vì chỉ chọn được 7 giọng; có thể thêm bớt khi chủ site duyệt tiếp.

## 3. Kiến trúc đề xuất
- **Dịch vụ TTS riêng trên VPS CPU** (Linux): Kokoro (en) và VieNeu (vi) sau một API HTTP nhỏ `POST /tts {voice,text,lang}` → wav/mp3. KHÔNG chạy được trên Cloudflare Worker.
- **Cổng trong Worker** `/api/roleplay/tts`: bắt buộc token phiên (cùng cơ chế /turn), giới hạn độ dài ≤ 300 ký tự + tần suất, **cache theo hash(voice+lang+text)** ở R2/KV (cùng câu lần sau miễn phí), trả `audio/mpeg`.
- **Trình duyệt**: hàng đợi đọc (rp-voice.js) gọi cổng theo từng câu, phát bằng `Audio`; lỗi/chậm > 2 s → **lui về giọng máy** (speechSynthesis) như hiện nay; phụ đề karaoke ước lượng theo thời lượng (không có sự kiện từng từ).
- Cảm xúc: Kokoro/VieNeu KHÔNG có nút cảm xúc; chỉ chênh nhẹ tốc độ theo `mood` (không đổi cao độ) + nét mặt linh vật gánh phần còn lại.

## 4. Việc phải xử lý trước khi làm
- [ ] **VPS**: chủ site chốt thuê (cỡ 5–10 USD/tháng, chi phí cố định) hay phương án khác.
- [ ] **espeak-ng**: gói espeakng-loader KHÔNG chạy trên macOS/Python 3.14 (đã thử). Trên VPS Linux cần kiểm riêng (cài espeak-ng hệ thống hoặc Python 3.11/3.12). Mẫu hiện tại tạo bằng âm vị viết sẵn cho 2 câu cố định → **chưa kiểm Kokoro với câu bất kỳ**.
- [ ] **Giấy phép**: Kokoro Apache-2.0 nhưng espeak-ng là GPL-3 → cân nhắc trước khi chạy thương mại (hoặc dùng bộ G2P khác như misaki + từ điển, cần kiểm).
- [ ] Độ trễ: đo thời gian tạo 1 câu trên VPS thật (máy Mac Apple: Kokoro ~0,4–0,7 s/câu 4 s âm thanh; VPS yếu hơn).
- [x] Giọng tiếng Việt: đã duyệt (xem mục 1).

## 5. Checklist
- [x] Duyệt giọng tiếng Anh (Kokoro) — 7 giọng
- [x] Duyệt giọng tiếng Việt (VieNeu) — 4 giọng Ổn
- [ ] Chốt VPS + kiểm espeak-ng trên Linux
- [ ] Dịch vụ TTS (Kokoro + VieNeu) trên VPS + cổng /api/roleplay/tts có cache + token phiên
- [ ] Gắn vào rp-voice.js (phát theo câu, lui về giọng máy), gán giọng theo tính cách
- [ ] Đo độ trễ vòng nói→nghe; kiểm Safari iOS (phát Audio cần cử chỉ người dùng — đã có cổng bắt đầu)

## 6. Chủ site: "2 bộ giọng chưa ưng vì chưa có cảm xúc" (2026-12-05) → thử Azure AI Speech
- VieNeu/Kokoro không điều khiển được cảm xúc (VieNeu: tham số `style` đã bị bỏ; Kokoro: không có). Hướng có cảm xúc, rẻ: **Azure AI Speech** — có kiểu giọng (cheerful/empathetic/excited…) cho nhiều giọng tiếng Anh; **tiếng Việt (HoaiMy/NamMinh) tài liệu Microsoft KHÔNG liệt kê kiểu giọng** → phải kiểm bằng tai. Giá tham khảo ~15 USD/triệu ký tự (HD ~22), miễn phí 500.000 ký tự/tháng (≈500 phút AI nói). Google Chirp 3 HD có tiếng Việt, 30 USD/triệu ký tự, không rõ cách điều khiển cảm xúc.
- [x] Script `scripts/ngoaingu/gen-voice-azure.js` + tab "Azure (có cảm xúc)" ở trang duyệt (9 giọng thử × 4 sắc thái; ghi nhận giọng nào KHÔNG hỗ trợ sắc thái nào). Đã kiểm giao diện bằng manifest giả lập.
- [ ] CHỦ SITE: tạo Speech resource MIỄN PHÍ (F0) trên Azure → chạy `AZURE_SPEECH_KEY=… AZURE_SPEECH_REGION=… node scripts/ngoaingu/gen-voice-azure.js` (cần mạng; sandbox của Claude chặn nên mình không chạy được) → nghe tab Azure.
- [ ] Nếu Azure có cảm xúc tiếng Việt đủ tốt: kiến trúc đổi thành gọi API Azure từ Worker (KHÔNG cần VPS, KHÔNG cần espeak-ng/GPL), cache theo câu + sắc thái, ánh xạ `mood` → kiểu giọng (happy→cheerful, sympathetic→empathetic, excited→excited…). Khoá Azure chỉ ở Secret của Worker.
