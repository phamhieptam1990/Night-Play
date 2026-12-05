# Kế hoạch: AI nhớ người học + chủ động bắt chuyện + có cảm xúc (Ngoại Ngữ, Học thử/AI nhập vai)

Cập nhật: 2026-12-05 · Trạng thái: **KẾ HOẠCH, chưa làm** · Liên quan: PLAN-NGOAINGU-HOC-THU-AI-NHAP-VAI.md, PLAN-NGOAINGU-AI-GOI-THOI-GIAN.md, LEARN-MASCOT-AI-CONTRACT.md (mẫu enum cảm xúc), MASCOT-ART-RULES.md

## 1. Mục tiêu (chủ site yêu cầu 2026-12-05)
1. **AI nhớ** người học đã học gì (từ mới, lỗi hay gặp, chủ đề đã nói, trình độ, lần học trước) và dùng nó trong hội thoại.
2. **AI chủ động**: tự bắt chuyện khi vào, gợi ý nhỏ (nhắc từ cũ, đề nghị luyện chỗ hay sai), không đợi người học hỏi.
3. **AI có cảm xúc** (vui, tò mò, đồng cảm, tự hào, ngạc nhiên, trêu nhẹ…) thể hiện qua lời nói + khuôn mặt linh vật, để người học **thấy AI đáp lại liền** (cảm giác phản hồi tức thì, không chờ trống).
Chỉ lấy *ý tưởng thể loại*; tên, hình, câu chữ, cảm xúc tự thiết kế theo họ Mực Tí. Không dùng tên/tài sản của app khác (xem PLAN-…-NHAP-VAI mục 9).

## 2. Quyết định đã chốt (2026-12-05)
- **Bộ nhớ lưu trên server theo tài khoản** (xuyên thiết bị). Cần đăng nhập/mã gói AI; **cập nhật trang Quyền riêng tư** (hiện cam kết không lưu hội thoại → chỉ lưu *tóm tắt học tập*, không lưu nguyên văn).
- **Vẽ thêm biểu cảm khuôn mặt** cho linh vật (6–8 cảm xúc), theo MASCOT-ART-RULES (khuôn mặt chữ ký giữ nguyên, chờ chủ site duyệt hình).

## 3. Thiết kế

### 3.1 Bộ nhớ (chỉ tóm tắt, không nguyên văn)
Bảng mới (migration 013, tên `ng_memory`, khoá `user_id` giống `ng_passes`): `profile jsonb` (≤ 4 KB), `updated_at`.
```
{ level:"B1", lastSeen, sessions:n, streak,
  topics:[{id,title,count,last}]  (≤12), words:[{w,vi,seen,ok}] (≤60), mistakes:[{kind,example,count}] (≤12),
  mood:"curious"|…, lastSummary:"≤160 ký tự", goals:["interview"] }
```
- Cập nhật **từ báo cáo cuối phiên** (`/api/roleplay/report` đã trả newWords, mistakes, level, summary_vi) + phiên đang diễn ra (chủ đề, thời lượng). Server tự gộp (không tin client): cắt độ dài, lọc bằng `roleplay-filter`, bỏ trùng.
- **Không lưu thông tin cá nhân thật**: lọc email/số điện thoại/địa chỉ trước khi ghi (đã có bộ lọc). Người học có nút **"Quên tất cả"** (xoá `ng_memory`) và xuất bản sao (JSON).
- Người **không có tài khoản/gói**: giữ bản nhớ ngắn trên máy (`localStorage ng-rp-mem`) để vẫn "quen mặt"; khi đăng nhập thì đồng bộ lên server (hỏi trước).
- Server nhét `memory` đã rút gọn (≤ 600 ký tự) vào **khối system thứ 3 không cache** ("What you know about this learner") → không phá prompt caching của hai khối đầu.

### 3.2 Chủ động bắt chuyện
- Khi vào (và có bộ nhớ): lượt mở đầu **do AI sinh** từ bộ nhớ thay vì menu cố định "One, chat… Two, practise…": chào bằng tên-biệt-danh/chủ đề lần trước, đề nghị đúng 1–2 việc ("Last time we practised asking for a day off — want to try it again, or learn 3 new words?").
- Giữa phiên: gợi ý nhỏ **không chặn** (nhắc lại từ cũ vừa dùng đúng → khen; lỗi lặp → mẹo 1 câu ở thẻ tip). Tối đa 1 gợi ý chủ động mỗi 3 lượt (tránh làm phiền).
- Im lặng > 8 s: linh vật tự hỏi nhẹ (câu có sẵn theo cảm xúc, không tốn LLM).
- Quy tắc đã sửa 2026-12-05: `switch` tình huống chỉ khi người học **yêu cầu rõ/đồng ý** (server có chốt chặn).

### 3.3 Cảm xúc + "trả lời liền"
- Schema lượt thêm `mood` (enum, AI chỉ chọn trong danh sách, như LEARN-MASCOT-AI-CONTRACT): `neutral, happy, excited, curious, sympathetic, proud, surprised, playful`.
- **Phản hồi tức thì (cảm giác trả lời liền)**, theo thứ tự:
  1. Ngay khi người học nói xong (≈0 ms): linh vật **gật đầu/đổi mặt "đang nghe hiểu"** (hoạt ảnh có sẵn, không đợi mạng).
  2. ≤ 300 ms: một **phản ứng ngắn có sẵn** (≤ 3 từ: "Mm-hm!", "Oh, I see.", "Wow!") chọn theo từ khoá/độ dài, đọc bằng giọng TTS, báo cho server biết để AI **không lặp** lại.
  3. ~1.3–2 s: chữ đầu của AI (stream thật), cảm xúc từ `mood` ghi đè khuôn mặt.
- Mục tiêu độ trễ chữ đầu < 1.2 s (hiện 1.3–2.0 s): prompt caching + rút gọn system prompt + mô hình nhỏ; đo `firstMs` ở log server.

### 3.4 Hình khuôn mặt (cần duyệt)
- 8 biểu cảm × 9 linh vật (họ Mực Tí): chỉ đổi nhóm `eyes`, `mouth`, `blush`, dấu hiệu phụ (giọt mồ hôi, tim, sao) theo MASCOT-ART-RULES (đọc mục 5, 6, 12 trước khi vẽ; sinh bằng `scripts/ngoaingu/gen-rp-mascot.js`, không vẽ tay file đã sinh).
- Trạng thái hiện có giữ nguyên: `idle | listen | think | speak`; thêm thuộc tính độc lập `data-mood`.
- Ảnh duyệt: trang review kiểu `learn/mascot-review.html` (bấm thử từng cảm xúc).

## 4. Bảo mật & riêng tư
- Chỉ dữ liệu học tập; AI **không hỏi thông tin cá nhân** (luật cũ giữ nguyên, kể cả bản 13+). Bộ nhớ đưa vào prompt đã qua `checkAux`.
- Dưới 13: **không dùng bộ nhớ dài hạn trên server** (chỉ trên máy) cho tới khi có chốt riêng; ghi vào trang Quyền riêng tư.
- Nút "Quên tất cả" xoá thật; log server không ghi nội dung bộ nhớ.

## 5. Lộ trình & checklist (xong mục nào tích mục đó; xem docs/CHECKLIST-NGOAINGU-AI-TRI-NHO.md)
**A. Nền (không cần duyệt hình)**
- [ ] Migration 013 `ng_memory` + `server/ng-memory.js` (đọc/gộp/xoá, giới hạn kích thước, lọc) + route `GET/DELETE /api/ngai/memory`.
- [ ] Gộp bộ nhớ khi `/report` thành công; nhét khối "learner memory" vào prompt (khối 3 không cache), cả bản trẻ em và 13+.
- [ ] Schema `mood` ở lượt (server + stream + validator), thêm vào `done` event; ca thử bộ test.
- [ ] Mở đầu chủ động từ bộ nhớ (1 lượt LLM, có giới hạn chi phí); fallback menu cũ khi không có bộ nhớ/AI lỗi.
**B. Cảm giác "liền" (client)**
- [ ] Hoạt ảnh gật đầu tức thì + phản ứng ngắn có sẵn; cờ `reacted` gửi server để tránh lặp.
- [ ] Cảm xúc → hoạt ảnh/quầng (CSS) trước khi có hình mới; nhịp im lặng > 8 s.
**C. Hình & duyệt**
- [ ] Vẽ 8 biểu cảm (sinh bằng gen-rp-mascot.js) + trang review; chờ chủ site duyệt.
**D. Hoàn thiện**
- [ ] Nút "Quên tất cả" + xuất bản sao; trang Quyền riêng tư; đồng bộ `localStorage` → server khi đăng nhập.
- [ ] Đo: `firstMs`, tỷ lệ quay lại phiên 2, chi phí/phiên; kiểm Safari iOS.
