# Kế hoạch: trang "Học thử ngay" — AI nhập vai luyện nói (Ngoại Ngữ)

Cập nhật: 2026-12-04 (thêm mục 4.6: 5 năng lực AI) · Trạng thái: **KẾ HOẠCH, chưa làm** · Liên quan: docs/STATE-NGOAINGU.md, docs/FLOW-LANDING-NGOAINGU.md (mục 0: độc lập, không nhái halaenglish), docs/LEARN-MASCOT-AI-CONTRACT.md

## 1. Mục tiêu
Nút **"Học thử ngay"** (hero + header, hiện đang trỏ `/ngoaingu/sap-ra-mat/`) mở một trang **học thử không cần đăng nhập**: người dùng chọn một tình huống, **AI đóng vai** (nhân viên quán cà phê, lễ tân khách sạn, người bạn mới quen…), hội thoại bằng giọng nói/gõ chữ, cuối phiên nhận **nhận xét + điểm + câu nói mẫu**. Cảm giác giống app luyện nói có AI nhập vai (như Hala English) nhưng **sản phẩm, thương hiệu, giao diện tự tạo** (xem ràng buộc mục 9).

Chỉ số thành công: ≥ 60% người vào trang hoàn thành lượt trả lời đầu; ≥ 25% hoàn thành cả phiên; ≥ 10% bấm CTA đăng ký sau phiên thử.

## 2. Hiện trạng tận dụng được
- Khu học có sẵn: `landing/ngoaingu/js/learn/{engine,ui,ui-parts,scoring,speech,progress,lessons}.js`, `js/sit/sit-ui.js`, `css/{chat,learn,feedback,sit}.css` (khung chat, mic, vòng điểm, pháo giấy, XP/chuỗi ngày).
- `speech.js`: nhận dạng giọng nói + đọc (Web Speech) EN/JA/KO; `scoring.js`: chấm so với câu mẫu (hiện là **kịch bản cố định**, 10 tình huống × 3 câu, `data/lessons.*.json`).
- Linh vật Mực Tí (`assets/mascot.svg`), icon SVG sinh bởi `scripts/ngoaingu/gen-icons.js`.
- Server `server/app.js` có rate-limit theo DB (`limited()`), nhưng **chưa có endpoint LLM nào**. Chưa có khoá API LLM.
- Điểm khác biệt cần làm: hiện hội thoại là kịch bản; mới cần **hội thoại mở do AI sinh**.

## 3. Trải nghiệm người dùng (luồng)
1. `/ngoaingu/hoc-thu/` (EN: `/en/ngoaingu/try/`): chọn **ngôn ngữ** (EN mặc định, JA, KO) → **trình độ** (Mới bắt đầu / Giao tiếp được / Tự tin) → **nhân vật + bối cảnh** (6–8 thẻ: Gọi món ở quán, Check-in khách sạn, Hỏi đường, Phỏng vấn xin việc, Làm quen bạn mới, Mua sắm, Đi khám, Sân bay).
2. Màn **chuẩn bị** (5 giây): mục tiêu nhiệm vụ ("Gọi 1 ly cà phê và hỏi giá"), 3 cụm từ gợi ý, xin quyền micro (có nút "Gõ chữ thay thế").
3. **Hội thoại** (6–8 lượt): AI mở lời bằng giọng nói + chữ; người dùng nói/gõ; AI đáp tự nhiên, bám nhiệm vụ. Nút phụ: 💡 Gợi ý (cho câu mẫu), 🐢 Nói chậm, 🔁 Nghe lại, Dịch (VI) bật/tắt.
4. **Sửa lỗi nhẹ trong dòng chat**: sau mỗi lượt có thẻ nhỏ "Nói tự nhiên hơn: …" (không chặn hội thoại).
5. **Kết phiên**: điểm tổng (phát âm/từ vựng/ngữ pháp/trôi chảy), 3 lỗi chính + cách sửa, 3 từ mới (lưu vào Sổ từ có sẵn), câu mẫu "bản tốt hơn" của chính người dùng, pháo giấy nếu ≥ 90.
6. **CTA mềm**: "Lưu tiến độ & học tiếp" (đăng ký/đăng nhập), "Thử tình huống khác". Không chặn nội dung bằng tường đăng ký trong phiên thử.

Giới hạn học thử: **3 phiên/ngày/thiết bị** (localStorage) + giới hạn IP phía server; hết lượt → CTA, không báo lỗi.

## 4. Kiến trúc kỹ thuật

### 4.1 Giao diện (tệp mới, mỗi tệp ≤ 400 dòng, theo quy tắc cấu trúc tệp)
```
landing/ngoaingu/hoc-thu/index.html          (sinh bởi build.js, ≤ 300 dòng)
landing/ngoaingu/js/rp/rp-main.js            khởi tạo, định tuyến màn
landing/ngoaingu/js/rp/rp-setup.js           chọn ngôn ngữ/trình độ/bối cảnh
landing/ngoaingu/js/rp/rp-chat.js            vòng hội thoại + trạng thái
landing/ngoaingu/js/rp/rp-api.js             gọi /api/roleplay (stream), timeout, fallback
landing/ngoaingu/js/rp/rp-voice.js           STT/TTS bọc speech.js (+ chế độ gõ chữ)
landing/ngoaingu/js/rp/rp-report.js          màn kết quả
landing/ngoaingu/js/rp/rp-limit.js           đếm lượt thử, ghi nhận sự kiện
landing/ngoaingu/css/{roleplay,rp-chat,rp-report}.css
landing/ngoaingu/data/roleplay/scenarios.json   bối cảnh (dữ liệu, không nhét vào JS)
scripts/ngoaingu/tpl-try.html + i18n/{vi,en}.json (thêm khoá rp.*)
```
Tái dùng: `speech.js`, `scoring.js` (chấm phát âm so từ), `progress.js` (XP/chuỗi), vocab Sổ từ, linh vật.

### 4.2 Máy chủ (`server/roleplay.js`, tách khỏi `app.js`)
- `POST /api/roleplay/turn` → stream (SSE) lời thoại AI. Body: `{scenarioId, lang, level, history[≤16], userText, turn}`.
- `POST /api/roleplay/report` → JSON nhận xét cuối phiên (schema cố định, kiểm bằng validator).
- **Khoá LLM chỉ ở server** (`env("LLM_API_KEY")`), không bao giờ ra trình duyệt.
- Rate-limit: tái dùng `limited()` — 30 lượt/giờ/IP, 3 phiên/ngày/IP, trần tổng chi phí/ngày (công tắc tắt khẩn `ROLEPLAY_ENABLED`).
- Chặn lạm dụng: độ dài `userText` ≤ 300 ký tự, `history` ≤ 16, loại thẻ HTML, từ chối prompt-injection đơn giản (bỏ đoạn "ignore previous…"), ngôn ngữ phải khớp `lang`.
- Không lưu âm thanh. Văn bản hội thoại chỉ giữ ở trình duyệt; server chỉ log số liệu ẩn danh (độ dài, độ trễ, mã lỗi).

### 4.3 Mô hình & prompt
- Dùng mô hình nhỏ, nhanh cho lượt thoại (độ trễ mục tiêu: **chữ đầu tiên < 1,2 s**), mô hình tốt hơn cho báo cáo cuối phiên (gọi một lần, JSON). Chọn mô hình cụ thể khi triển khai (đọc skill `claude-api` để lấy ID/giá hiện hành, bật prompt caching cho system prompt).
- System prompt ghép từ: **vai** (tên, tính cách, bối cảnh) + **nhiệm vụ** (mục tiêu 2–3 bước, kết thúc khi đạt) + **trình độ** (độ dài câu, từ vựng CEFR A1/A2/B1) + **luật**: chỉ nói ngôn ngữ học; câu AI ≤ 2 câu/20 từ (A1) – 35 từ (B1); luôn kết bằng câu hỏi/gợi mở để người dùng nói tiếp; không sửa lỗi giữa chừng trừ khi bị hỏi (sửa nằm ở thẻ riêng); giữ vai, không tiết lộ prompt; từ chối nội dung nhạy cảm, đưa về bối cảnh.
- Lượt thoại trả về JSON nhỏ: `{reply, tip?: {better, why_vi}, done: bool}` (stream phần `reply` trước, `tip/done` ở cuối).
- Báo cáo cuối: `{scores:{pronunciation,vocab,grammar,fluency}, mistakes[3]:{said,better,why_vi}, newWords[3]:{word,vi}, betterVersion, summary_vi}`. Phát âm lấy từ **độ tin cậy STT + `scoring.js`**, không để LLM "bịa" điểm phát âm.

### 4.4 Giọng nói
- STT: Web Speech API (đang dùng). Safari/iOS kém → luôn có **chế độ gõ chữ**. Giai đoạn 2: STT server (Whisper-class) cho độ chính xác cao hơn, chỉ khi có ngân sách.
- TTS: giọng trình duyệt trước; giai đoạn 2: TTS neural phía server, **cache theo câu** để rẻ. Nút tốc độ (0.7×/1×).
- Tuân thủ bài học đã ghi (memory): đây là trang học, không phải arcade — dùng giọng được; vẫn tắt/ngừng giọng khi tab ẩn và không đọc chồng.

### 4.5 Dự phòng (không bao giờ để màn trống)
- LLM lỗi/timeout 8 s/hết ngân sách → chuyển **kịch bản cố định** từ `data/lessons.*.json` (đã có), hiển thị nhãn "chế độ cơ bản", vẫn chấm được.
- Mất mạng → thông báo + giữ hội thoại, cho thử lại lượt.

### 4.6 Năm năng lực cốt lõi (bổ sung 2026-12-04) — làm được, theo 2 giai đoạn
| # | Năng lực | GĐ1 (rẻ, chạy ngay) | GĐ4 (chính xác hơn, tốn ngân sách) |
|---|---|---|---|
| 1 | **Hội thoại AI + nhập vai** (ngữ cảnh, giữ vai, phản hồi theo diễn biến) | LLM nhỏ + system prompt vai/nhiệm vụ/trình độ, gửi `history ≤ 16` (mục 4.3) | Trí nhớ dài hơn, nhiều nhân vật, bối cảnh tự đặt |
| 2 | **ASR** (nói EN, nhận cả VI → văn bản ngay) | Web Speech API (`speech.js`), đặt `lang` theo ngữ cảnh: EN khi nhập vai, `vi-VN` khi người học hỏi bằng tiếng Việt ("nghĩa là gì?"); luôn có gõ chữ | STT server (Whisper-class), tự nhận diện song ngữ EN/VI, có độ tin cậy từng từ |
| 3 | **Đánh giá phát âm** (âm tiết, trọng âm, ngữ điệu; chuẩn Anh-Mỹ) | So văn bản STT với câu mẫu + độ tin cậy từng từ qua `scoring.js` → báo từ nói sai (mức TỪ). **Không để LLM bịa điểm phát âm** | Dịch vụ chấm phát âm chuyên dụng (điểm theo âm vị/âm tiết/trọng âm/ngữ điệu, vd Azure Pronunciation Assessment, giọng en-US) — cần khoá + ngân sách; tự làm từ đầu là không thực tế |
| 4 | **NLP: bắt lỗi ngữ pháp + gợi ý tự nhiên hơn** | Cùng lượt gọi LLM: trả `tip{better, why_vi}` (mục 4.3), hiện thẻ "Nói tự nhiên hơn" không chặn hội thoại | Phân loại lỗi (thì, mạo từ, giới từ…) → thống kê lỗi lặp của người học, ôn đúng chỗ yếu |
| 5 | **TTS nhân vật** (nhiều ngữ điệu/vùng miền để luyện nghe) | Giọng trình duyệt, nút 0.7×/1×, chọn giọng Anh-Mỹ/Anh-Anh/Úc nếu máy có | TTS neural server, mỗi nhân vật 1 giọng + cảm xúc, **cache theo câu**; chọn vùng miền trong cài đặt "luyện nghe" |

Độ trễ vòng nói→nghe mục tiêu < 2,5 s: STT liên tục (interim) → gửi khi dừng nói → stream chữ → TTS bắt đầu đọc từng câu ngay khi đủ câu (không đợi hết). Nhân vật chính của trang là **linh vật riêng của Ngoại Ngữ** (Mực Tí / avatar tự vẽ), không dùng hình thỏ hay tài sản của app khác (mục 9).

## 5. Nội dung
- 8 bối cảnh × 3 tiếng (EN trước; JA/KO đánh dấu "bản thử — chờ người bản ngữ duyệt" như hiện nay). Mỗi bối cảnh: `id, vai AI, tên nhân vật, mô tả VI/EN, mục tiêu 3 bước, câu mở đầu theo trình độ, 6 cụm gợi ý, icon`.
- Nhân vật AI: 8 avatar SVG **tự vẽ** theo quy tắc `docs/MASCOT-ART-RULES.md` (phong cách Night), bám họ Mực Tí; chưa duyệt thì dùng nháp và ghi chú CHỜ DUYỆT.
- Văn bản VI/EN đủ hai bản (build.js + `check-i18n.js`).

## 6. An toàn & tuân thủ
- Mặc định đối tượng **13+/người lớn**; nếu hỏi tuổi: dưới 13 → chuyển sang khu học có kịch bản cố định (không AI tự do) theo hợp đồng `LEARN-MASCOT-AI-CONTRACT.md` (chưa có lọc từ nhạy cảm → không cho AI tự do với trẻ).
- Lọc đầu vào/đầu ra: danh sách từ cấm, chặn link/email/số điện thoại, không hỏi thông tin cá nhân thật (nhắc "dùng thông tin giả khi luyện").
- Trang Quyền riêng tư: nêu rõ văn bản được gửi tới nhà cung cấp AI để xử lý; âm thanh xử lý ngay trên trình duyệt (giai đoạn 1).
- Banner nhỏ: "Phản hồi do AI tạo, có thể chưa hoàn hảo".

## 7. Đo lường
Sự kiện ẩn danh (qua cơ chế sự kiện sẵn có của server): `rp_open, rp_pick_scenario, rp_first_reply, rp_complete, rp_cta_click, rp_fallback, rp_error`. Theo dõi: độ trễ chữ đầu, tỷ lệ fallback, chi phí/phiên.

## 8. Lộ trình & checklist (làm theo thứ tự; xong mục nào tích mục đó)
**GĐ0 — Chuẩn bị**
- [ ] Chủ site chọn nhà cung cấp LLM + cấp `LLM_API_KEY`, đặt trần chi phí ngày.
- [ ] Chốt danh sách 8 bối cảnh + tên/tính cách nhân vật.

**GĐ1 — Khung không AI (1–2 ngày)**
- [x] Trang `/ngoaingu/hoc-thu/` + build.js + i18n VI/EN; đổi 2 nút "Học thử ngay" từ `sap-ra-mat` sang trang mới (landing + header + sitemap + hreflang).
- [x] Màn chọn ngôn ngữ/trình độ/bối cảnh, màn chat dùng **kịch bản cố định** (chạy được hoàn toàn offline), màn kết quả.
- [x] Chụp ảnh VI/EN × sáng/tối × 390/1280, tự xem, không tràn ngang.

**GĐ2 — AI nhập vai (2–3 ngày)**
- [x] `server/roleplay.js` (+ `-filter/-prompts/-check/-llm.js`): `/turn` (SSE khi `stream:true`/Accept) + `/report` + rate-limit + công tắc tắt + validator JSON. Bộ thử: `node scripts/ngoaingu/test-roleplay.js` (66 hội thoại mẫu + LLM giả, 133 kiểm đạt). Chờ chủ site cấp `ANTHROPIC_API_KEY` để thử thật.
- [ ] `rp-api.js` stream + fallback về kịch bản; thẻ "nói tự nhiên hơn".
- [x] (phần server) Prompt 3 trình độ × 8 bối cảnh (`server/roleplay-prompts.js`, bối cảnh `landing/ngoaingu/data/roleplay/scenarios.json`); bộ thử 30 hội thoại mẫu (cả cố tình lạc đề/chửi/inject) kiểm vai không vỡ. (đã chạy với LLM giả; chưa thử vai thật khi chưa có khoá)
- [ ] Báo cáo cuối phiên + lưu từ mới vào Sổ từ + XP/chuỗi.
- [ ] (4.6) Chấm phát âm mức từ: lấy độ tin cậy từng từ của STT, tô màu từ sai trong bong bóng, bấm từ để nghe mẫu.
- [ ] (4.6) STT đổi `lang` EN↔VI khi người học hỏi bằng tiếng Việt; AI trả lời ngắn bằng VI rồi quay lại vai.

**GĐ3 — Giọng nói & hoàn thiện (2 ngày)**
- [ ] Micro + gõ chữ, nút nói chậm/nghe lại/gợi ý/dịch; kiểm trên Chrome, Safari iOS, Android.
- [ ] Giới hạn 3 phiên/ngày + CTA đăng ký; sự kiện đo lường.
- [ ] Quét chuỗi cấm (mục 9), Lighthouse ≥ 90 trang tĩnh, kiểm số dòng tệp, `check-i18n.js`.

**GĐ4 — Mở rộng (sau khi có số liệu)**
- [ ] STT/TTS neural phía server, cache TTS; chấm phát âm theo âm vị.
- [ ] (4.6) Dịch vụ chấm phát âm chuyên dụng (âm tiết/trọng âm/ngữ điệu, en-US) — cần chủ site cấp khoá + ngân sách; thử A/B xem có tăng giữ chân không.
- [ ] (4.6) TTS nhiều giọng/vùng miền cho từng nhân vật + cài đặt "luyện nghe"; thống kê lỗi ngữ pháp lặp của người học.
- [ ] Bối cảnh tự do ("tự đặt tình huống"), nhiều nhân vật, lịch sử phiên cho người đã đăng nhập.
- [ ] JA/KO duyệt bởi người bản ngữ trước khi bỏ nhãn "bản thử".

## 9. Ràng buộc "độc lập, không nhái" (từ FLOW mục 0)
Chỉ lấy **ý tưởng thể loại** (AI nhập vai luyện nói). Tên, logo, linh vật, màu, phông, ảnh, câu chữ quảng cáo, mockup: **tự tạo**; không dùng "Hala", thỏ, ảnh/tài sản của họ; không sao chép câu chữ. Trước khi báo xong: tìm trong repo các chuỗi `Hala`, `halaenglish`, `halarabbit` (phải bằng 0, trừ tệp flow/plan này) và so ảnh chụp cạnh trang họ — phải nhìn khác hẳn.

## 10. Rủi ro & cách giảm
| Rủi ro | Giảm |
|---|---|
| Chi phí LLM tăng đột biến / bị lạm dụng | Rate-limit IP + thiết bị, trần ngày, công tắc tắt, mô hình nhỏ cho lượt thoại, prompt caching |
| Độ trễ cao làm mất cảm giác hội thoại | Stream chữ, mô hình nhỏ, "đang gõ…" từ linh vật, timeout → fallback |
| STT sai/Safari không hỗ trợ | Gõ chữ luôn có; hiển thị bản nhận dạng cho người dùng sửa trước khi gửi |
| AI lạc vai / nội dung không phù hợp | Prompt có luật + lọc đầu ra + bộ thử đối kháng; báo cáo ẩn danh nút "Báo lỗi câu này" |
| JA/KO sai tự nhiên | Nhãn "bản thử" + nhờ người bản ngữ duyệt |
| Trang học thử không chuyển đổi | Đo funnel, CTA sau kết quả, thử A/B bối cảnh mặc định |

## 11. Quyết định đã chốt (2026-12-04)
- LLM: **Claude (Anthropic)**, khoá `ANTHROPIC_API_KEY` chỉ ở server (chưa cấp → server chạy chế độ fallback kịch bản). Lượt thoại: Haiku; báo cáo: mô hình mạnh hơn.
- Ngôn ngữ bản đầu: **chỉ EN** (JA/KO sau).
- Đối tượng: **gồm cả trẻ dưới 13**, không bắt đăng nhập → bắt buộc lọc nội dung nghiêm (đầu vào + đầu ra), prompt an toàn trẻ em, không hỏi thông tin cá nhân, bối cảnh phù hợp lứa tuổi, mục 6 áp dụng ở mức chặt nhất cho MỌI người dùng.
- Phạm vi làm ngay: GĐ1 + GĐ2.

## 11b. (Cũ) Câu hỏi đã được trả lời ở mục 11
1. Nhà cung cấp LLM và ngân sách/ngày? 2. Học thử mở cho tiếng nào ở bản đầu (đề xuất: chỉ EN, JA/KO sau)? 3. Có cần đăng nhập để lưu kết quả ngay bản đầu không (đề xuất: không)? 4. Đối tượng chính có gồm trẻ dưới 13 không (ảnh hưởng mục 6)?
