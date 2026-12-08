# Học thử: đường ống stream giọng nói — việc CÒN THIẾU
**Mic → STT → LLM stream → cắt câu → TTS stream → phát audio**

Cập nhật: 2026-12-06 · Tài liệu này chỉ giữ **quyết định đã chốt** và **việc chưa xong**; việc đã làm xong đã được gỡ (xem mã và `git log`). Liên quan: PLAN-NGOAINGU-HOC-THU-AI-NHAP-VAI.md, PLAN-NGOAINGU-TTS-GIONG-THAT.md (lịch sử), tts-server/README.md.

## 1. Mục tiêu và số đo
Từ lúc người học dứt lời tới tiếng AI đầu tiên: mục tiêu p50 ≤ 1,5 s, p90 ≤ 2,5 s (che bằng câu đệm tức thì). Số đo từng khâu trên Mac dev (curl, chưa tính mạng người dùng/VPS):
| Khâu | Đo |
|---|---|
| LLM chữ đầu (Haiku, qua server dev) | 1,1–1,95 s |
| TTS mẩu đầu qua cổng: Việt (VieNeu) / Anh (Kokoro đầy đủ) / Anh (bản lượng tử) | ~0,8 s / 1,5–2,2 s / ~1,1 s |
| TTS câu đã có trong cache | ~2 ms |
| Web Speech sau khi dứt lời | ~0,3–0,8 s (ước lượng, chưa đo) |
→ nối tiếp ≈ 2,5–5 s; sàn thực tế ≈ 1,8–2 s. Chưa có số đo **trong trang thật**.

## 2. Quyết định đã chốt (không bàn lại)
- **STT:** Web Speech API khi trình duyệt có (hiện mic) + **Groq `whisper-large-v3`** cho chế độ **Đa ngôn ngữ**, chỉ người **có gói AI**, 15 phút/ngày/tài khoản (`STT_MINUTES_PER_DAY`, cấu hình theo gói), đoạn ≤ 15 s, không lưu âm thanh. Không gói và không Web Speech → không mic (gõ chữ). Trẻ < 13 vẫn dùng được STT; phần chặn trẻ chỉ ở đầu LLM. Đã **gỡ Whisper trên máy**.
- **TTS:** dịch vụ tự chạy `tts-server/` (**Kokoro** tiếng Anh + **VieNeu v3 Turbo** tiếng Việt), stream PCM; giọng máy `speechSynthesis` là dự phòng. Đã loại: Edge (403), Gemini (11–38 s/câu), Azure (không đăng ký được), OpenAI (kém giọng máy).
- **Giọng:** bé tự chọn ở menu ⋯ → "Giọng nói" (8 người nói); mặc định theo linh vật. Việt nữ: Trúc Ly, Mỹ Duyên, Thùy Dung, Kim Thanh, Thục Đoan (Ngọc Huyền dự phòng); nam: Hải Đăng, Quốc Tuấn, Thái Sơn. Anh: af_heart, af_bella, af_sarah, bf_alice, am_fenrir, am_adam, am_liam.
- **Che độ trễ:** câu đệm bằng giọng server tải sẵn ở màn chào; đường nhanh kịch bản tải sẵn câu đáp dự kiến.
- **Hoãn:** nói chen (chỉ khi tai nghe), tự gửi khi ngừng nói (tuỳ chọn, mặc định tắt), gói miễn phí cho Đa ngôn ngữ (đã bỏ).

## 3. Việc còn thiếu
### A. Kiểm trên trình duyệt thật (CHƯA kiểm gì ở phía trình duyệt)
- [ ] Học thử trên Chrome (+ Safari iOS, Android): giọng server phát, nối liền không khe, dừng/huỷ, lùi giọng máy khi server tắt, bị chặn autoplay, `AudioContext` bị suspended.
- [ ] Màn chào: dòng "câu đệm" có xong/không kẹt; câu đệm phát tức thì ở lượt đầu; không chồng tiếng với AI.
- [ ] Menu "Giọng nói": đổi giọng có hiệu lực ngay, nhớ lại sau khi tải lại; chọn trong menu không đóng menu.
- [ ] Phụ đề karaoke chạy theo ước lượng khi dùng giọng server (không có sự kiện từng từ): có lệch nhiều không.
- [ ] Ảnh chụp VI/EN × sáng/tối × 390/1280 (quy tắc dự án), chạy `check.js` phạm vi đã sửa.

### B. Hạ tầng / triển khai
- [ ] **Chọn VPS** (≥ 2 vCPU, 4 GB RAM, Ubuntu, Singapore/VN): chạy `tts-server` thành dịch vụ (systemd), `HOST=0.0.0.0`, `TTS_KEY`, HTTPS (reverse proxy), mở cổng, tải mô hình (Kokoro ~350 MB + VieNeu từ Hugging Face), giám sát/khởi động lại. Đo lại độ trễ trên VPS thật.
- [ ] Secret Worker: `TTS_SERVER_URL`, `TTS_SERVER_KEY`, `GROQ_API_KEY` (không đặt khoá vào file/ chat). Cân nhắc Cloudflare Tunnel để thử trước khi thuê VPS.
- [ ] Deploy theo quy trình dự án: `npm run build`, bump `sw.js`, deploy Worker; adapter Netlify (`netlify/functions/api.js`) **chưa kiểm** có chạy tuyến stream âm thanh không (Worker đã sửa).
- [ ] Quyết định **bản lượng tử Kokoro** (`KOKORO_MODEL=kokoro-quant-convinteger.onnx`, ~1,1 s mẩu đầu): nghe mẫu rồi chọn.
- [ ] **Giấy phép:** `espeak-ng` (GPL-3) do kokoro-onnx dùng; VieNeu chèn watermark mặc định (`apply_watermark=True`, chưa thử tắt/chưa đọc điều khoản) → xem xét trước khi chạy thương mại.
- [ ] Dọn khoá thừa trong `server/.env.development` (`OPENAI_API_KEY`, `GEMINI_API_KEY` không còn mã nào dùng) — chủ site tự xoá.

### C. STT Groq: phần trình duyệt (server đã có `/api/roleplay/stt`, test giả đạt)
- [x] Thử Groq thật bằng đoạn âm thanh mẫu (2026-12-08, câu Việt–Anh do VieNeu đọc, lang auto): ra đúng "Hôm nay mình muốn gọi một ly coffee please. Can I have a small latte?". Còn thử en/ja/ko thuần + giọng người thật.
- [~] `js/stt/cloud.js`: thu mic bằng MediaRecorder (opus/aac), phát hiện bắt đầu/dứt lời bằng mức âm (KHÔNG dùng @ricky0123/vad-web), cắt ≤ 13,5 s, gửi base64 lên /stt. VIẾT XONG, CHƯA thử với mic thật (máy dev không có trình duyệt tự động).
- [~] `rp/rp-stt-mode.js` + `Speech.setCloud` trong `learn/speech.js`: menu ⋯ → "Cách nghe" (Một ngôn ngữ / Đa ngôn ngữ); chưa có gói → khoá + "Cần gói AI" mở tờ gói. Người nhập MÃ SỰ KIỆN (gói ngai30/60/120_event) được tính là có gói. Lỗi cổng → tự lùi Web Speech ở phiên đó.
- [ ] Đồng hồ "còn X phút hôm nay" cho STT; thông báo khi hết phút / lùi về Web Speech.
- [ ] Sửa trang Quyền riêng tư: chế độ Đa ngôn ngữ gửi âm thanh tới Groq, không lưu.
- [ ] Kiểm thử ja/ko/vi-en bằng câu thật (Whisper hay "sửa" câu sai ngữ pháp → không dùng làm điểm phát âm).

### D. Độ trễ và hành vi hội thoại
- [ ] **Đo độ trễ ngay trong trang** (mốc: dứt lời → chữ AI đầu → mẩu TTS đầu → tiếng) + sự kiện ẩn danh `rp_latency`; chạy trên 3 máy.
- [ ] **Huỷ lượt LLM** khi người học nói tiếp (`AbortController` ở `rp-api.js`, server dừng stream khi ngắt kết nối).
- [ ] Prompt: câu đầu AI thật ngắn (≤ 8 từ) để mẩu TTS đầu ra sớm; kiểm không lặp câu đệm.
- [ ] Ý định quen thuộc (`rp-intents.js`): đáp án chưa tải sẵn giọng → chịu trễ TTS ~0,8–2 s (cân nhắc tải sẵn nhóm phổ biến).
- [ ] Bỏ một bước nhảy: trình duyệt gọi thẳng VPS bằng token ngắn hạn (nếu đo thấy bước qua Worker đáng kể).
- [ ] Nói chen (barge-in, tai nghe) và tự gửi khi ngừng nói — hoãn tới khi có số đo.

### E. Chất lượng giọng
- [ ] Nghe duyệt thực tế các giọng Việt/Anh trong trang (giọng Minh Quân cũ không còn trong VieNeu 3.8.7; Ngọc Huyền dự phòng).
- [ ] Giọng Anh nữ chỉ 4 (Thục Đoan dùng chung Sarah) — bổ sung nếu cần; câu trộn Việt–Anh trong một câu: kiểm tách đoạn/đổi giọng nghe có mượt không.
- [ ] Cảm xúc: Kokoro/VieNeu không có nút cảm xúc → hiện chỉ có tốc độ theo `mood`; nét mặt linh vật gánh phần còn lại.

### F. Dọn mã và tài liệu
- [ ] `rp-chat.js` đang 401 dòng (> 400): tách danh sách mục menu ⋯ ra tệp riêng khi sửa lần tới.
- [ ] Test còn thiếu: `rp-tts-play.js` (Clip/warm/isReady, cần giả `AudioContext`) và `tts-server` (không có test).
- [ ] Cập nhật PLAN-NGOAINGU-TTS-GIONG-THAT.md (phần VPS Kokoro/VieNeu thành phương án CHỌN, bỏ ghi chú "loại" cũ) và CHECKLIST-NGOAINGU-HOC-THU.md.
- [ ] Bộ thử cổng STT/TTS chạy cùng bộ thử roleplay hiện có trong quy trình trước khi commit.

## 4. Rủi ro còn lại
| Rủi ro | Giảm |
|---|---|
| VPS yếu hơn Mac → Kokoro tiếng Anh chậm | Bản lượng tử, nhiều nhân, tải sẵn câu đệm, lùi giọng máy sau 4,5 s |
| Server giọng sập | Lùi giọng máy tự động; tắt 5 phút sau 3 lỗi liên tiếp |
| Chi phí/lạm dụng cổng | Token phiên, ≤ 300 ký tự, hạn mức giờ/ngày, cache theo câu, công tắc `TTS_ENABLED` / `STT_ENABLED` |
| Tải lúc khởi động nóng giọng mới | Tuần tự, chậm rãi; cache; chỉ giọng đang dùng |
| Âm thanh trẻ gửi bên thứ ba (Groq) | Không lưu; ghi rõ ở Quyền riêng tư; chỉ người có gói |
