# BRIEF bàn giao: nâng số câu mỗi tình huống + tra từ vựng 3 ngôn ngữ + dạy cách viết

Viết ngày 2026-12-06 cho **phiên Claude Code khác** (hoặc người) tiếp tục phần Học Vui Ngoại Ngữ. Trả lời chủ site bằng **tiếng Việt**.
**Quy tắc của chủ site: "cái gì không hiểu thì hỏi lại".** Phần 4 liệt kê những điểm CHƯA rõ — hỏi chủ site trước khi làm phần phụ thuộc, đừng đoán.

## 0. Đọc trước (theo thứ tự)
1. `CLAUDE.md` (quy tắc dự án: trả lời tiếng Việt; mỗi tệp một nhiệm vụ, HTML ≤ 300 dòng, JS/CSS ≤ 400 dòng (hết sức cần mới 600), mỗi dòng ≤ ~200 ký tự; tệp sinh tự động có bộ sinh ở `scripts/`; không push khi chưa được yêu cầu; kiểm giao diện bằng Chrome thật và tự nhìn ảnh).
2. `docs/STATE-NGOAINGU.md` (trạng thái khu Ngoại Ngữ) và `docs/CHECKLIST-NGOAINGU.md`.
3. `docs/CHECKLIST-NGOAINGU-STT-TREN-MAY.md` — việc phiên trước làm (nghe giọng Whisper, AI nhập vai, đường nhanh). **Working tree còn rất nhiều thay đổi CHƯA commit của phiên đó (hơn 50 tệp). Đừng `git checkout`/`reset`/`stash` làm mất; chỉ commit khi chủ site bảo, và commit riêng theo chủ đề.**
4. Ghi nhớ cá nhân của chủ site: `~/.claude/projects/-Users-lap60775-a4b-game/memory/MEMORY.md`.

## 1. Ba yêu cầu của chủ site (nguyên ý)
- **A. Nâng số câu trong một tình huống.** "Hiện tại thấy nói có 3 câu, và tình huống có 8 câu." → tăng cả hai con số này.
- **B. Hai khung tìm từ vựng:** tìm ra cả **từ và nghĩa của 3 ngôn ngữ** (Anh, Nhật, Hàn; chắc chắn có thêm nghĩa Việt).
- **C. Thẻ (card) khi tìm:** có thể **chuyển qua lại giữa 3 ngôn ngữ** để người học dễ học, và có **phần dạy cách viết** cho từ đó.

## 2. Hiện trạng ĐÃ KIỂM CHỨNG trong mã (2026-12-06)
### 2.1 "3 câu" = chế độ LUYỆN CÂU (bài học)
- Dữ liệu: `landing/ngoaingu/data/lessons.{en,ja,ko}.json` — mỗi tệp **10 tình huống × 3 câu** (`situations[].items`, mỗi item là mảng: câu đích, nghĩa Việt, nghĩa Anh (JA/KO), cách đọc/romaji…). Tên tình huống chung ở `data/situations.json`.
- **Không tìm thấy bộ sinh** cho `lessons.*.json` (chỉ `scripts/ngoaingu/build.js` đọc số lượng tình huống). Có vẻ viết tay → hỏi chủ site / `git log -- landing/ngoaingu/data/lessons.en.json` trước khi sửa. JA/KO ghi "CẦN người bản ngữ duyệt".
- Mã đọc: `js/learn/lessons.js` (nạp), `js/learn/engine.js` (`items.length`), `js/learn/ui.js` (màn xong tình huống), `js/learn/progress.js` (sao/XP), `js/learn/scoring.js` (chấm).
- **Chỗ gắn cứng con số 3 / 9 cần sửa khi đổi số câu:** i18n `doneText` = "Bạn đã luyện hết **ba** câu…" (`js/i18n/{vi,en}.json`), `doneStars` = "Tổng {n}/**9** sao" (3 câu × 3 sao), ngưỡng `tot >= 7 ? 3 : tot >= 4 ? 2 : 1` trong `js/learn/ui.js` (~dòng 326) và mọi nơi tính tiến độ trong `progress.js`. Chuyển sang tính theo `items.length`.
### 2.2 "8 câu" = KHO TÌNH HUỐNG (hội thoại A/B)
- Nguồn: `scripts/ngoaingu/sit-src-{en,ja,ko}.txt` → bộ sinh `scripts/ngoaingu/build-situations.js` → `landing/ngoaingu/data/situations/{en,ja,ko}.json`. **Không sửa tay tệp JSON sinh ra.** JA/KO là bản dịch TỪNG DÒNG của bản Anh; bộ sinh kiểm "JA/KO khớp từng dòng và vai với bản Anh", JA có cách đọc khi có chữ Hán.
- Hiện **50 tình huống × 8 dòng** (`d`: 4 lời đối tác "A" + 4 câu người học "B", xen kẽ, mở bằng A). `d[i] = ["A"|"B", câu, nghĩa Việt, cách đọc?]`.
- Liên quan khác: `server/roleplay-scenes.js` (dựng `sc` cho AI từ kho: opener, `goals` 2–3 bước, `sample`), `server/roleplay-prompts.js` (`MAX_TURNS = 8` lượt người học/phiên AI; cũng `const MAX = 8` trong `js/rp/rp-chat.js`), chế độ kịch bản `js/rp/rp-local.js` (chạy `d` khi AI tắt).
- **Đường nhanh vừa làm phụ thuộc `d`:** `js/rp/rp-fast.js` trả lời NGAY (không gọi AI) khi người học nói đúng câu B kế tiếp của kịch bản. Nhiều dòng hơn / nhiều đáp án B hơn ⇒ trúng đường nhanh nhiều hơn. Giữ quy ước `d` mở bằng A và xen kẽ A/B, nếu không đường nhanh tự tắt.
- Test liên quan: `scripts/ngoaingu/test-roleplay-scenes.js`, `test-rp-fast.js`, `test-roleplay.js` (chạy `node scripts/ngoaingu/<tên>.js`, phải "✓ tất cả đạt").
### 2.3 Tra từ vựng (hiện có)
- Trang Từ vựng: `landing/ngoaingu/tu-vung/` (sinh từ `scripts/ngoaingu/tpl-vocab.html` bằng `node scripts/ngoaingu/build.js`). Mã: `js/vocab/vocab-ui.js` (**483 dòng — đã vượt trần 400, khi sửa phải tách bớt ra tệp mới**), `dict.js` (`lookup(q, filter)` → `{list, kind: "exact"|"reverse"|"prefix"|"none", near}`, `suggest`), `card.js` (`card(e, ctx, opts)`: nghe, luyện nói, lưu, cách đọc), `vocab-slider.js` (**đã có `langTabs` + chuyển Slide/Danh sách ở màn xem CHỦ ĐỀ**), `flash.js`, `notebook.js`, `normalize.js`, `shard-key.js`. CSS: `css/vocab*.css`. i18n khoá `v.*`.
- Dữ liệu: `data/vocab/topics.json` (+ `topics-ja-ko.json`; mỗi từ trong chủ đề có bản Anh/Nhật/Hàn), `data/dict/*.json` (mảnh từ điển sinh bởi `scripts/ngoaingu/build-dict.js` từ kaikki.org/Wiktionary, JMdict, CMUdict, Tatoeba; **giấy phép CC BY-SA** — xem `data/dict/LICENSES.txt` + trang "Nguồn dữ liệu").
- Hiện ô tìm có: lọc EN/JA/KO/Tất cả, gợi ý khi gõ (có IME), mic (nay chạy Whisper), tra ngược theo nghĩa Việt/romaji.
- **CHƯA kiểm chứng (phiên mới tự đọc mã trước khi làm):** thẻ kết quả TÌM hiện chuyển được 3 tiếng chưa (chỉ biết `langTabs` có ở màn xem chủ đề); "hai khung tìm" là hai khung nào (xem Q2); có tính năng dạy viết nào chưa (không thấy trong tên tệp).

## 3. Gợi ý cách làm (để phiên mới cân nhắc, CHƯA phải quyết định)
### A. Nâng số câu
1. Chốt con số đích và phạm vi (Q1). Sửa tính toán theo `items.length` TRƯỚC (số sao, ngưỡng, i18n "ba câu", `doneStars`) rồi mới thêm nội dung.
2. Kho tình huống: sửa `sit-src-en.txt` rồi dịch từng dòng sang `sit-src-ja.txt`/`sit-src-ko.txt` (khớp vai), chạy `build-situations.js`. Nâng `MAX_TURNS`/`MAX` nếu số dòng B vượt 8 lượt (cả server lẫn `rp-chat.js` — phải đồng bộ, và `test-roleplay*.js` có kiểm trần).
3. Lợi thế nội dung nhiều đáp án: thêm "đáp án B chấp nhận được" cho mỗi lượt (cho `rp-fast.js`), có thể nhờ AI soạn **một lần ngoại tuyến** rồi người duyệt (JA/KO cần người bản ngữ).
### B. Tra từ ra cả 3 tiếng
- Dữ liệu hiện chỉ đủ Anh–Nhật–Hàn **cho từ trong chủ đề**. Từ tìm ngoài chủ đề: từ điển mở là en→(nghĩa Anh), ja→(nghĩa Anh), ko→(nghĩa Anh): muốn hiện bản Nhật/Hàn của một từ Anh bất kỳ phải **dịch chéo qua nghĩa tiếng Anh làm trục** (tra ngược JMdict/kaikki) hoặc dùng AI khi thiếu (tốn chi phí, cần ghi rõ "dịch tự động" — đã có nhãn `v.auto`). Chất lượng chưa chắc ⇒ hỏi chủ site mức chấp nhận (Q3).
### C. Thẻ chuyển 3 tiếng + dạy cách viết
- Chuyển tiếng: tái dùng `langTabs` của `vocab-slider.js` cho thẻ kết quả tìm.
- **Dạy cách viết** (chưa có, việc mới, nên chia pha):
  - Nhật: thứ tự nét chữ Hán + kana — nguồn mở phổ biến là **KanjiVG (CC BY-SA 3.0, cần ghi nguồn + chia sẻ tương tự)**; hoạt hình bằng `stroke-dashoffset` trên SVG; cần cập nhật trang "Nguồn dữ liệu".
  - Hàn: không có bộ dữ liệu thứ tự nét mở phổ biến như KanjiVG → tự soạn 24 jamo cơ bản (nét + thứ tự) rồi ghép theo âm tiết, hoặc lưới viết mẫu từ phông. Kiểm giấy phép trước khi dùng bất kỳ nguồn nào.
  - Anh: "cách viết" có thể là đánh vần từng chữ cái (đã có nghe/đọc), hoặc nét chữ in/chữ nối — hỏi Q4.
  - Pha 1: xem hoạt hình thứ tự nét (chỉ xem). Pha 2: tập viết (vẽ theo bằng ngón tay/chuột, kiểm thứ tự nét). Chủ site chưa nói cần pha nào.

## 4. CÂU HỎI cần chủ site trả lời (hỏi lại, đừng đoán)
- **Q1.** "3 câu" và "8 câu" có đúng là: chế độ Luyện câu (10 tình huống × 3 câu) và Kho tình huống (50 × 8 dòng) không? Muốn nâng lên **bao nhiêu** (ví dụ luyện câu 3→6/8; kho 8→12/16 dòng)? Áp cho **tất cả** hay một số tình huống trước? Nâng cả **3 tiếng** (JA/KO cần người bản ngữ duyệt) hay Anh trước?
- **Q2.** "Hai khung tìm từ vựng" là **hai khung nào**? (Mã hiện chỉ thấy một ô `vs-input` ở trang Từ vựng; ngoài ra có ô "Tìm tình huống" ở Kho tình huống. Có phải bạn muốn hai ô ở hai trang khác, hay hai ô trong cùng trang — ví dụ một ô gõ chữ và một ô nói bằng mic?)
- **Q3.** "Cho cả từ và nghĩa của 3 ngôn ngữ": mỗi kết quả hiện **cùng lúc** Anh + Nhật + Hàn (+ Việt)? Với từ ngoài chủ đề, chấp nhận bản **dịch chéo tự động** (có nhãn) hay chỉ hiện khi có dữ liệu chắc? Có cho dùng AI để bù chỗ thiếu không (tốn chi phí)?
- **Q4.** "Dạy cách viết" là gì chính xác: **thứ tự nét** chữ Nhật/Hàn? Chính tả/đánh vần tiếng Anh? Cả hai? Chỉ **xem hoạt hình** hay cả **tập viết theo bằng tay**? Ưu tiên tiếng nào trước?
- **Q5.** Thứ tự ưu tiên A, B, C và hạn chót (nếu có)? Có đồng ý phần JA/KO ghi "chờ người bản ngữ duyệt" như hiện nay?

## 5. Quy trình & kiểm tra mỗi bước
- Mỗi việc lớn lập checklist riêng trong `docs/` (ví dụ `docs/CHECKLIST-NGOAINGU-TINH-HUONG-TRA-TU.md`), xong mục nào tích mục đó; việc dài: ghi trạng thái để phiên sau tiếp tục.
- Sau khi sửa nguồn: `node scripts/ngoaingu/build-situations.js`, `node scripts/ngoaingu/build-dict.js` (nếu đụng từ điển; cần nguồn tải lớn), `node scripts/ngoaingu/build.js` (sinh trang HTML/i18n). **Không sửa tay tệp sinh ra.**
- Chạy các test trong `scripts/ngoaingu/test-*.js` liên quan (tất cả phải "✓ tất cả đạt"). Chỉ kiểm phạm vi đã sửa, không chạy toàn repo.
- **Giao diện:** kiểm bằng Chrome thật (puppeteer-core + `/Applications/Google Chrome.app`), tự nhìn ảnh ở 390 px và 1280 px, sáng/tối. Máy chủ tĩnh có thể dựng bằng `http.createServer` ngay trong script thử (mẫu ở các script thử của phiên trước: trả tệp từ `landing/` rồi tới thư mục repo). Hệ thống từng từ chối chạy máy chủ nền kiểu `python -m http.server &`.
- Tuân thủ giới hạn kích thước tệp; khi sửa tệp đã quá dài (`vocab-ui.js` 483 dòng) thì tách module.
- Đổi tệp tĩnh ⇒ `sw.js` cần tăng phiên bản lúc deploy (hiện `np-shell-v893`, chưa deploy). **Chỉ commit/push/deploy khi chủ site nói** ("deploy" = commit + push + deploy trọn bộ + bump sw.js).
- Nguồn dữ liệu mới ⇒ cập nhật `data/dict/LICENSES.txt` + trang "Nguồn dữ liệu" (`landing/ngoaingu/nguon-du-lieu/`, bản EN `landing/en/ngoaingu/sources/`) và ghi rõ giấy phép (KanjiVG CC BY-SA 3.0, JMdict CC BY-SA 4.0…).
- Nội dung cho trẻ: câu trả lời/kịch bản an toàn, không thông tin cá nhân thật.

## 6. Việc phiên trước đã làm và liên quan tới đây (đừng làm trùng / đừng phá)
- Chat AI nhập vai nay có: nghe bằng **Whisper chạy trên máy** (bộ nghe chọn được), **đường nhanh** không gọi AI (`rp-fast.js` kịch bản + `rp-intents.js` ngân hàng ý định 16 ý định), thẻ ngôn ngữ `{vi}/{en}` cho giọng đọc, tên linh vật khớp tên AI xưng, tối ưu độ trễ. Chi tiết và việc còn dở: `docs/CHECKLIST-NGOAINGU-STT-TREN-MAY.md`.
- Thống kê trúng đường nhanh ghi trên máy người dùng: `npFastStats()` trong console — dùng để quyết định soạn thêm nội dung gì.
- `rp-chat.js` đang đúng 400 dòng: thêm gì vào đó phải tách bớt ra tệp khác.
