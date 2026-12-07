# ĐÃ GỠ (2026-12-06): Whisper/nhận dạng trên máy đã bị xoá khỏi dự án theo yêu cầu chủ site. Quy tắc hiện tại: có Web Speech API thì hiện mic, không có thì ẩn mic (gõ chữ). Nội dung dưới đây chỉ còn là lịch sử.

# Checklist: nhận dạng giọng CHẠY TRÊN MÁY (Whisper) cho máy không có Web Speech API (iPhone, Firefox)
Ký hiệu: `[x]` xong · `[ ]` chưa · `[~]` viết xong nhưng CHƯA thử trên máy thật

Quyết định (2026-12-05): không dùng API/máy chủ; câu có thể trộn Việt + Anh nên dùng Whisper đa ngôn ngữ (tiếng "vi" để tự nhận, en/ja/ko ép tiếng).

## Đã viết
- [x] js/stt/capture.js: micro dùng chung (giữ mở 15 giây giữa các lượt, hạ mẫu 16 kHz)
- [x] js/stt/whisper-worker.js: Whisper tiny trong Web Worker, WebGPU nếu có (lỗi thì lùi WASM)
- [x] js/stt/engine.js: hàng đợi chép chữ + tiến độ tải mô hình
- [x] js/stt/local.js: cắt cụm khi ngắt hơi, chép trong lúc còn nói, chữ tạm hiện dần; cùng hợp đồng Speech.listen
- [x] learn/speech.js: không có SR thì dùng local; thêm hasNative(), warm()
- [x] rp/rp-voice.js: canCall bật cho iOS khi không có API gốc
- [x] js/stt-warm.js (nạp từ theme-lang.js): tải ngầm mô hình khi vào mọi trang Ngoại Ngữ (chỉ máy không có Web Speech)
- [x] try-main.js: màn chào thêm việc "rp.prepStt" đợi mô hình sẵn sàng (tối đa 120 giây, lỗi/hết giờ vẫn vào chat, gõ chữ được)
- [x] review/stt.html: trang đo thử (chọn tiny/base, tiếng, "Tự động")

## Việc còn lại
- [ ] Thử trên iPhone thật: đo thời gian chép (dòng "chép mất … giây"), độ đúng câu trộn Việt-Anh, Nhật, Hàn
- [ ] Chọn tiny hay base; thử WebGPU trên Safari iOS (có tự lùi WASM nếu lỗi)
- [ ] Chỉnh ngưỡng im lặng (VAD) nếu ồn/nhạy quá; lọc chữ bịa của Whisper khi chỉ có tiếng ồn
- [x] Sửa câu báo "noMic" (không còn nói iPhone chưa hỗ trợ) cho đúng; bản en/vi
- [ ] Thêm sw.js precache? (không cần: mô hình lưu bởi Cache API của transformers.js)
- [x] Kiểm tra bằng Chrome thật + mic giả (máy chủ tĩnh chạy trong chính script thử; đã chạy trọn luồng chat)

## Cập nhật 2026-12-05 (cuối phiên)
- [x] Bộ nghe chọn được ở menu ⋯ → "Bộ nghe": Tai Thính (mặc định: small khi có WebGPU, base khi không) và Thiên Nhĩ (large-v3 turbo, chỉ WebGPU fp16). Mã: js/stt/models.js, js/rp/rp-listener.js, css/rp-listener.css
- [x] Whisper tiny quá yếu (lặp "no, no, no…"): đã đổi mặc định + thêm js/stt/clean.js (lọc chữ lặp/thẻ ồn) + giới hạn max_new_tokens/no_repeat_ngram_size; test: scripts/ngoaingu/test-stt-clean.js
- [x] Đo: small trên WASM chép 12 s âm thanh mất ~45 s → máy không WebGPU tự dùng base
- [x] Tải ngầm chỉ ở trang Học thử, hoặc trang khác nếu đã từng vào chat và không dùng mạng di động (js/stt-warm.js)
- [x] Sửa lỗi gửi chữ do tham số `voice` che đối tượng voice (rp-chat.js submit)
- [ ] Thử trên máy có WebGPU (small GPU, Thiên Nhĩ) và iPhone thật: tốc độ + độ chính xác câu trộn Việt/Anh/Nhật/Hàn
- [ ] Thử giọng thật (mic giả của Chrome không phát được tiếng nói)

## Thẻ ngôn ngữ + giọng biểu cảm (2026-12-05)
- [x] AI tự đánh dấu tiếng Việt trong reply bằng {vi}…{/vi} (chỉ giao diện tiếng Việt; không thẻ = tiếng đang luyện). Dùng ngoặc nhọn vì bộ lọc chặn thẻ <...> (HTML). Server: server/roleplay-tags.js (strip/normalize), lọc luôn trên bản BỎ thẻ (roleplay-stream.js emit, roleplay-check.js validateTurn); lời nhắc ở roleplay-prompts.js (langBlock)
- [x] "mood" đứng ĐẦU schema + sự kiện SSE `mood` tới trước chữ đầu tiên → trình duyệt chỉnh nét mặt + giọng ngay (rp-api.js postStream onMood)
- [x] Trình duyệt: rp-tags.js (strip/stream stripper/runs); chữ hiển thị + lịch sử luôn bỏ thẻ; giọng đọc chọn theo thẻ (rp-voice.js speakSegs), AI quên thẻ thì tự đoán như cũ (rp-lang-seg.js)
- [x] Giọng biểu cảm: TONES theo mood (rp-react.js) → rate/pitch; shared/tts.js nhận `pitch` tuỳ chọn (không truyền = như cũ)
- [x] Test: server 212 kiểm (test-roleplay), client 34 ca (test-rp-voice); thử trọn luồng trong Chrome với máy chủ + giọng đọc giả
- [ ] CẦN DEPLOY CẢ HAI PHÍA CÙNG LÚC (server mới trả thẻ + sự kiện mood; trình duyệt cũ sẽ hiện thẻ {vi} thô)
- [ ] Thử với AI thật: AI có đánh dấu đúng/đủ không, mood có tới trước chữ không (thứ tự thuộc tính của structured output chưa kiểm với API thật)
- [ ] Nghe thử độ tự nhiên của TONES (pitch/rate) trên loa thật; chỉnh nhẹ nếu nghe giả

## Khung mic theo yêu cầu (2026-12-05)
- [x] AI nói → ẩn thẻ mic; AI xong → thẻ hiện, mic tự mở, chữ HIỆN DẦN lúc người học nói (Whisper chép tạm mỗi ~1 s; Web Speech có sẵn)
- [x] Bấm mic = GỬI: dừng stream, ẩn thẻ mic ngay (lớp .sent giống .off), linh vật nói câu đệm + biểu cảm trong lúc chờ
- [x] Giảm độ trễ: bản chép tạm còn "tươi" (≤ 0.3 s tiếng nói mới; im lặng cuối không tính) dùng luôn khi bấm gửi, khỏi chép lại; chạy thử mô hình 1 lần lúc nạp (WebGPU/WASM đã biên dịch)
- [x] Test: scripts/ngoaingu/test-stt-local.js (micro + Whisper giả, 8 kiểm)
- [ ] Đo độ trễ thật (< 2 s từ lúc bấm gửi tới lúc AI bắt đầu trả lời): xem dòng console "[stt] bấm gửi → có chữ" và "[chat] bấm gửi → AI bắt đầu trả lời" trên iPhone/máy WebGPU; WASM-only + base có thể không đạt

## Vào khung chat luôn lên bản mới (2026-12-05)
- [x] try-main.js: kiểm bản mới NGAY lúc hiện "Đang tải…" (window.npCheckNow, shared/offline.js); có bản mới → tải lại bản mới trước khi tải mô hình/vào chat; cờ data-np-busy chỉ đặt SAU màn chào (trước đây đặt ngay từ đầu nên không bao giờ tự cập nhật)
- [x] Trang Học thử (vi + en) nạp shared/offline.js (trước đó không có → không ai kiểm bản mới); NP_NO_PRECACHE=1 để không tải nền cả kho game
- [x] localhost: gỡ service worker + xoá cache np-shell-* (dev luôn thấy bản mới; bật lại: localStorage.np_dev_sw="1")
- [x] Thử bằng Chrome: có bản mới → trang tải 2 lần rồi vào chat; không có → 1 lần
- [ ] Chỉ có tác dụng từ bản có đoạn mã này trở đi (người đang giữ JS cũ vẫn phải lên bản mới bằng cách cũ một lần); cần deploy để thấy trên bản thật (build.js ghi NP_BUILD + version.json)

## Whisper ở MỌI trang có micro (2026-12-05)
- [x] Mọi micro đều đi qua Speech.listen (learn/ui.js luyện câu, plan/roleplay.js Lộ trình, vocab/vocab-ui.js tìm từ, vocab/card.js luyện từ, rp-voice.js khung chat) → tự dùng Whisper
- [x] Trang nào hỏi canListen() (= có micro) thì lên lịch tải sẵn mô hình lúc rảnh (trừ mạng di động / tiết kiệm dữ liệu)
- [x] Ngôn ngữ: trang luyện/đọc theo câu mẫu ÉP đúng tiếng (english/japanese/korean); khung chat + tìm từ "tất cả" (cờ mixed) để Whisper tự nhận
- [x] (ĐÃ ĐỔI theo yêu cầu) Mô hình chưa tải: hiện màn LOADING kèm % (bong bóng nghe + dòng trạng thái), tải xong mới mở micro, KHÔNG lùi sang Web Speech (chỉ lùi khi tải lỗi); tắt mic giữa chừng không báo lỗi; % tính theo dung lượng và chỉ tăng
- [x] Test: test-stt-local.js 12 kiểm (thêm 4 ca ngôn ngữ), thử Chrome: fallback + waitModel đúng

## Sửa lỗi báo 2026-12-06
- [x] Câu Việt có từ Anh LẺ (latte, menu) không bị cắt vụn sang giọng Anh: rp-lang-seg.js chỉ đổi giọng khi từ Anh đứng ĐẦU câu / trong ngoặc kép / ≥ 2 từ Anh liền nhau (chữ Nhật/Hàn vẫn giọng riêng); câu mở đầu song ngữ của server bọc {vi}…{/vi} (roleplay.js openerOf)
- [x] Thẻ mic "bật rồi tắt": 9 s im lặng để AI nhắc giờ đếm từ lúc AI ĐỌC XONG (rp-voice onIdle → rp-chat idle.arm), không còn nhắc chen vào lúc mic vừa hiện
- [x] Bong bóng "ĐANG NGHE": bấm dừng đóng NGAY (chép nốt chạy nền); chữ hiện TỪNG CHỮ (stt/typer.js, ~70 ms/từ) + chép tạm mỗi 0,7 s
- [x] Test: test-rp-voice 36 ca, test-stt-local 15 kiểm, test-roleplay 212 kiểm
- [ ] Whisper chép theo cụm nên "từng chữ" là hiệu ứng gõ trên kết quả từng cụm, không phải nhận dạng từng âm như Web Speech; độ trễ chữ đầu ≈ 0,6 s nói + thời gian chép (phụ thuộc máy)

## Thẻ {en} (2026-12-06)
- [x] Thêm {en}…{/en} lồng trong {vi}…{/vi}: từ/cụm Anh nằm TRONG câu Việt (từ đang giải nghĩa, size/small/large, "thank you") đọc giọng Anh; phần còn lại giọng Việt. Server: roleplay-tags.js (normalize có ngăn xếp), roleplay-prompts.js (đã gỡ câu "không trộn hai tiếng trong một câu" mâu thuẫn); trình duyệt: rp-tags.js (ngăn xếp), rp-voice.js
- [x] Thử AI thật (4 câu): 3/4 dùng {en} đúng chỗ; còn sót: từ Anh đứng đầu câu Việt đôi khi không bọc ("Latte là…" → đọc giọng Việt). AI quên hẳn thẻ thì giọng đọc tự đoán như cũ
- [ ] Theo dõi tỉ lệ AI dùng {en} đúng khi chạy thật; nếu thấp, cân nhắc ép bằng schema (trường riêng) hoặc hậu xử lý (tự bọc từ Latin không dấu trong {vi} khi không thuộc âm tiết Việt)

## Tên linh vật = tên AI xưng (2026-12-06)
- [x] Lỗi: tên hiện dưới chân linh vật (Buddy/Sunny/Quinn…) khác tên AI tự xưng (lấy từ vai tình huống, vd "Ben"). Sửa: trình duyệt gửi `persona` (tên đang hiện) trong body /turn; server (roleplay.js) chỉ nhận tên trong PERSONA_NAMES (roleplay-prompts.js), chèn "Your name is X…" + đổi tên đầu vai trong sceneBlock; câu chào tự do (free-chat) đổi "Buddy" thành tên linh vật
- [x] Thử AI thật: không gửi tên → AI xưng "Ben"; gửi "Quinn" → "My name is Quinn"; free-chat + "Misty" → "Mình tên là Misty"
- [x] Test: test-roleplay 217 kiểm (thêm 4: persona vào prompt, tên lạ bị bỏ, 9 tên khớp, câu chào tự do)
- [ ] Câu chào CỐ ĐỊNH của các tình huống khác (không phải free-chat) chưa có tên linh vật (dữ liệu không chứa tên); nếu cần, chèn tên vào câu chào
- [ ] Không có âm thanh sau màn chào: thử Chrome (Mac) bấm Bắt đầu → giọng đọc CÓ chạy (sự kiện start/end đủ). Khách cũ (đã qua màn chào) không có nút Bắt đầu nên thấy lớp "chạm để bắt đầu" (cổng cử chỉ, đúng thiết kế). Nếu máy bạn vẫn im: kiểm menu ⋯ → Bật tiếng (đang tắt tiếng?), tab bị tắt tiếng, giọng hệ thống

## Hai lỗi giọng/thẻ mic (2026-12-06)
- [x] Thẻ mic hiện rồi ẩn giữa lượt AI: khi luồng chữ xong TRƯỚC giọng đọc (AI thật sinh nhanh hơn TTS), wait(false) đặt linh vật "idle" dù còn câu chờ → thẻ hiện giữa chừng. Sửa rp-chat.js mas(): "idle" mà sp.busy thì vẫn "speak". Tái hiện bằng SSE giả (GAP=250 ms): trước sửa thẻ hiện ở 16,3 s rồi ẩn 16,7 s; sau sửa ẩn suốt tới câu cuối
- [x] "Chỉ có giọng Anh đọc": AI dùng {en} nhưng QUÊN {vi} → phần Việt không thẻ bị coi là tiếng Anh. Sửa: rp-tags.js voiceSegs — đoạn không thẻ vẫn đoán theo chữ cái (có dấu Việt → giọng Việt); test-rp-voice 44 ca
- [ ] Theo dõi AI quên {vi}: nếu hay gặp, cân nhắc server tự bọc {vi} cho câu có dấu tiếng Việt chưa được bọc

## Bấm gửi + câu linh vật nói (2026-12-06)
- [x] Bấm mic gửi: ẨN NGAY phụ đề lời AI cũ (ui2.sub.clear trong onSend) + thẻ mic; linh vật sang "nghĩ" và nói câu đệm. Đo: +60 ms sau bấm, phụ đề đã mờ + trạng thái "think"
- [x] Làm phong phú câu linh vật nói (rp-react.js, rp-idle.js): ack mỗi loại 8-10 câu (trước 2-3), câu chờ 24 (trước 8), chờ lâu 10 (trước 4), câu nhắc im lặng 8 (trước 3, xáo ngẫu nhiên mỗi cuộc gọi); bản TIẾNG VIỆT cho người mới A1-A2 giao diện Việt (waitVi 12, stallVi 6, NUDGES_VI 6) — chọn ngẫu nhiên 50% với câu đệm; mọi câu đi qua "túi xáo trộn" nên không lặp liền nhau
- [ ] Nội dung các câu do mình soạn, chưa nghe thử bằng giọng thật; chỉnh/bổ sung theo ý chủ site

## Tốc độ phản hồi AI (2026-12-06)
Số đo (máy dev, AI thật Haiku, lời nhắc đã cache): từ lúc gọi tới khi đủ CÂU ĐẦU để đọc ≈ 0,78–0,89 s (lần đầu của phiên ≈ 1,4 s do ghi cache lời nhắc); xong hết ≈ 1,2–1,7 s. DB dev: mỗi lần ghi ≈ 55 ms.
- [x] Server: các việc I/O trước khi gọi AI chạy SONG SONG (kiểm phiên + hạn mức giờ cùng lúc; tra số phút + bộ nhớ chạy nền) — trước ≈ 6 vòng DB tuần tự (≈ 330 ms ở dev), nay 3 vòng (≈ 163 ms; test giả 60 ms/việc: 184 ms so với ≥ 300 ms). Budget vẫn SAU hạn mức ngày (không để request bị chặn tiêu ngân sách chung)
- [x] Trình duyệt: câu đầu nói NGAY khi tới (feed whole) thay vì đợi câu sau để thấy "dấu chấm + khoảng trắng": đo trễ câu đầu 304/603 ms → 2 ms (trẻ < 13, server gửi từng câu); 13+ nhận chữ thô nên không đổi
- [x] Đã có từ trước: Whisper chép tạm dùng lại (bấm gửi → có chữ ≈ 0 ms), chạy thử mô hình lúc nạp, câu đệm + biểu cảm lúc chờ, thẻ mic/phụ đề ẩn ngay
- [ ] Chưa làm (đánh đổi): (a) làm nóng cache lời nhắc ở server khi mở phiên — tránh +0,6 s ở lượt đầu nhưng tốn token cho cả người không nói; (b) gửi yêu cầu AI sớm theo chữ tạm khi người học còn đang nói (phức tạp, tốn gấp đôi lượt khi chữ đổi); (c) đọc ngay mệnh đề đầu tới dấu phẩy (nghe đứt)
- [ ] Đo thật trên bản deploy (Worker → Neon → Anthropic): dòng console "[stt] bấm gửi → có chữ" và "[chat] bấm gửi → AI bắt đầu trả lời"

## Tốc độ vòng 2 (2026-12-06)
- [x] Server: hạn mức NGÀY + ngân sách chạy NỀN (gate) song song với việc dựng prompt và MỞ kết nối AI (đường stream); bị chặn → huỷ kết nối AI vừa mở, trả 429 time_limit / 503 budget. Test giả 60 ms/việc: AI được gọi sau 63 ms (trước 184 ms; đợi đủ gate ≥ 240 ms). Trần "mở rồi huỷ" nhờ hạn mức GIỜ (30/giờ/IP) + kiểm phiên chạy trước. Đường không stream giữ tuần tự (không huỷ được)
- [x] Test: test-roleplay 222 kiểm (thêm: gọi AI sớm, 429 + huỷ, 503 + huỷ, qua hết thì không huỷ)
- [ ] Còn có thể (đánh đổi): gửi yêu cầu AI SỚM theo chữ tạm lúc người học còn nói (≈ −0,8 s nhưng phức tạp, tốn gấp đôi lượt khi chữ đổi); làm nóng cache lời nhắc (≈ −0,6 s chỉ lượt đầu lúc vắng); ép AI mở bằng câu rất ngắn (≈ −50–100 ms); gần vùng Anthropic hơn (kiểm region của Worker)

## Đường nhanh: nói đúng câu kịch bản thì trả lời ngay, không gọi AI (2026-12-06)
- [x] rp-fast.js bọc api (post/postStream) của chat AI: tình huống Kho có kịch bản sit.d (mở bằng A, có câu B) → người học nói ĐÚNG câu mẫu B kế tiếp thì trả lời NGAY bằng câu A kế tiếp (người mới + giao diện Việt kèm {vi}lời dịch), 0 lần gọi AI. Khớp chắc: điểm scoring ≥ 93, độ dài sát câu mẫu (−1…+2 từ), chuẩn hoá viết tắt (I'd = I would). Lệch MỘT lần → tắt đường nhanh cả phiên, AI lo (lịch sử gồm cả lượt kịch bản). Nói bằng giọng mà chữ khác câu mẫu → heard = câu mẫu chuẩn (ghi vào hộp thoại)
- [x] try-main.js: api: withFast(...) ở nhánh AI. Không đụng rp-chat.js (đã đủ 400 dòng)
- [x] Test: scripts/ngoaingu/test-rp-fast.js 21 kiểm (kịch bản "nhà hàng" thật); thử Chrome: đúng câu mẫu → 0 lần gọi AI; câu lệch → AI lo (turn=2)
- [ ] Trò chuyện tự do (Buddy) không có kịch bản nên luôn dùng AI. Có thể mở rộng: nhiều câu B chấp nhận được (alt) cho mỗi lượt; đường nhanh theo từ khoá (hỏi giờ, cảm ơn…) cho cả trò chuyện tự do
- [ ] Theo dõi tỉ lệ trúng đường nhanh khi chạy thật; nếu thấp thì nới ngưỡng cẩn thận (hiện ưu tiên "thà để AI trả lời còn hơn nhận nhầm")

## Ngân hàng ý định dùng chung (2026-12-06)
- [x] rp-intents.js: câu quen thuộc trả lời NGAY, không gọi AI, cho MỌI tình huống + trò chuyện tự do. 16 ý định: chào, cảm ơn, How are you?, "I'm fine" (chỉ khi AI vừa hỏi thăm), hỏi tên (xưng đúng tên linh vật), "my name is X" (không lặp tên thật, nhắc dùng biệt danh), nice to meet you, xin lỗi, nói lại (lặp lời AI vừa nói), không biết/xin gợi ý (chỉ menu), tạm biệt (done) + 5 ý định nói TIẾNG VIỆT (xin chào, cảm ơn, bạn khỏe không, bạn tên gì, nói lại, tạm biệt)
- [x] Khớp theo CẢ CÂU (neo ^…$, ≤ 9 từ, chuẩn hoá viết tắt): có nội dung thật ("Thank you, and can I have the bill?") → AI; "yes"/"ok"/"good" cần ngữ cảnh nên không chặn. Câu trả lời xoay "túi xáo trộn" (5-6 câu/ý định), câu nối tiếp theo loại (tự do hỏi chủ đề / tình huống hỏi cần gì), kèm {vi}lời dịch cho người mới giao diện Việt hoặc khi người học nói tiếng Việt
- [x] Thứ tự: đường nhanh KỊCH BẢN (rp-fast) → ý định → AI (try-main: withStats(withFast(..., withIntents(base)))). withStats ghi tỉ lệ trúng trên máy: npFastStats() trong console / localStorage ng-rp-stats
- [x] Test: test-rp-intents 26 kiểm; Chrome (trò chuyện tự do): Hello / What's your name? / Bye → 0 lần gọi AI, câu có nội dung thật → gọi AI; stats {turns:4, intent:{greet,nameAsk,bye}, ai:1}
- [ ] Nội dung 16 ý định + câu trả lời do mình soạn, cần người bản ngữ / chủ site duyệt giọng điệu; bổ sung ý định (hỏi tuổi/quê linh vật, "I like it", "good idea"…) theo số liệu thật
- [ ] Bước kế tiếp đã bàn: cache câu trả lời AI cho lượt 1-2 (khoá băm, không khi có bộ nhớ người học); kịch bản nhánh (nhiều đáp án B mỗi lượt) soạn bằng AI ngoại tuyến + người duyệt
