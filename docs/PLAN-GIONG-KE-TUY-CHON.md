# Plan: tuỳ chọn giọng kể (Titanic + 4 thế giới động vật)

User chốt 2026-12-24: **giữ giọng hiện tại, thêm giọng phong cách Vũ Trụ và đặt làm mặc định.** Trạng thái: CHƯA LÀM (mới ghi plan).

## 1. Kết quả mong muốn
Cài đặt âm thanh có mục "Giọng kể", 2 lựa chọn, có nút nghe thử:

| Mã | Tên hiện ra (vi / en) | Giọng Việt | Giọng Anh |
|---|---|---|---|
| `ke` (MẶC ĐỊNH) | Kể chuyện / Storyteller | Mỹ Duyên | bm_george, tốc độ 0,93 |
| `nhe` | Trò chuyện / Conversational | Trúc Ly (mp3 hiện có) | af_sarah (mp3 hiện có) |

- Người đã vào trang trước đây chưa từng chọn giọng: cũng nhận mặc định mới.
- Một khoá lưu chung cho cả 5 trang (`np-giong-ke`), chọn một nơi áp mọi nơi.
- Đổi giọng khi đang kể: dừng câu cũ, đọc lại câu đó bằng giọng mới.

## 2. Phạm vi (đếm 24/12)
| Trang | Clip mỗi ngôn ngữ | Nơi nạp |
|---|---|---|
| Titanic (đang live) | 124 | `landing/titanic/js/tt-narrate.js`, `tt-role.js` (tải trước), `tt-audio-ui.js`, `tt-audio-i18n.js` |
| Đại Dương | 27 | `landing/dai-duong/js/dd-narration.js` |
| Rừng Xanh | 50 | `landing/rung-xanh/js/rx-narration.js` |
| Bầu Trời | 55 | `landing/bau-troi/js/bt-narration.js` |
| Lòng Đất | 57 | `landing/long-dat/js/ld-narration.js` |
| **Tổng** | **313** (626 clip cả vi + en) | |

4 thế giới động vật đang ở nhánh `daiduong`, chưa duyệt; Titanic ở `main`. Titanic có thể lên trước, không chờ.

## 3. Cách làm
1. **Tệp**: giữ nguyên `audio/<lang>/<id>.mp3` (giọng cũ). Giọng mới vào `audio/ke/<lang>/<id>.mp3`. Không ghi đè, không đổi tên tệp cũ.
2. **Script sinh chung** `scripts/shared/gen-giong-ke.py <trang> <lang>`: lấy đúng cách của `scripts/vutru/voice-gen.py` (đọc từng câu, nghỉ 0,12 s giữa câu và 0,32 s giữa đoạn, 48 kbps, manifest thời lượng). Bỏ qua clip đã có, chạy lại được. Đọc chữ từ `data/narration-<lang>.json`.
   - Dữ liệu 5 trang chưa chia đoạn như Vũ Trụ: gom 2–3 câu một đoạn; thử nghỉ giữa câu 0,2–0,3 s nếu 0,12 s nghe vội.
3. **Hàm chọn đường dẫn dùng chung** (một chỗ, không vá 5 nơi): `giongUrl(file)` → bản `ke` trước; lỗi/thiếu thì lùi về giọng cũ; vẫn thiếu thì chỉ hiện phụ đề. Giữ đường R2 → máy chủ như hiện có, và giữ CORS (thiếu là im lặng).
4. **Phụ đề** theo thời lượng thật của giọng đang chọn, không dùng thời lượng giọng cũ.
5. **UI**: component chung, nhãn vi/en, ≥44 px, sáng/tối/kính mờ, điện thoại dùng sheet đáy.
6. **R2**: đẩy `audio/ke/` bằng `audio-r2.js` từng trang. Kiểm quy tắc xoá bộ nhớ đệm/offline của Titanic có nhận đường dẫn mới.

## 4. Lời văn (việc riêng, làm sau)
Đổi giọng không sửa được lời kiểu liệt kê. Đại Dương 13 từ/câu so với Vũ Trụ 24. Viết lại lời Đại Dương cho có mạch kể (cảnh → chi tiết → điều bất ngờ), giữ nguyên mọi số liệu có nguồn. Chữ đổi thì phải sinh lại CẢ HAI giọng, nên chốt lời văn trước khi sinh Đại Dương.

## 5. Thứ tự + checklist
- [ ] G0. (đã sinh 24/12, CHỜ user nghe; xem docs/state-dai-duong/GIONG.md) Sinh thử 3 clip dài (Titanic 1, Đại Dương 1, Rừng Xanh 1) × vi/en, gửi user nghe. **User gật mới sinh hàng loạt.**
- [ ] G1. Script chung + hàm `giongUrl` + kiểm thử lùi giọng
- [ ] G2. Titanic: sinh 248 clip, UI, R2
- [ ] G3. Chốt lời văn Đại Dương, sinh 54 clip
- [ ] G4. Rừng Xanh 100, Bầu Trời 110, Lòng Đất 114 clip
- [ ] G5. UI 4 trang động vật
- [ ] G6. Kiểm: đủ clip hai giọng, 0 lỗi 404, đổi giọng giữa câu, thiếu tệp, tắt mạng, iPhone thật
- [ ] G7. Titanic deploy khi user bảo; 4 trang động vật chờ duyệt nhánh `daiduong`

Lưu ý: không khởi động lại dịch vụ giọng khi đang sinh; không in `TTS_KEY`.
