# Kế hoạch: Từ vựng theo cấp JLPT (N5 → N1) cho tiếng Nhật — Học Vui Ngoại Ngữ

Trạng thái: CHỈ LÀ KẾ HOẠCH (2026-12-09). Chưa sửa code/dữ liệu. Tương đương bộ tiếng Anh "Theo cấp CEFR" (xem docs/AUDIT-NGOAINGU-TU-VUNG-CEFR.md). Việc gốc: docs/CHECKLIST-VOCAB-JLPT-TOPIK.md (TOPIK làm sau, cùng khung, kế hoạch riêng).

## 1. Quyết định chốt

| Mục | Quyết định |
|---|---|
| Phạm vi lần này | CHỈ Nhật (JLPT). Hàn (TOPIK) làm sau bằng cùng khung, nên đặt tên/lớp chung để tái dùng. |
| Số từ | N5 **700** · N4 **700** · N3 **1.100** · N2 **1.000** · N1 **1.000** = **4.500** mục. (Danh sách tham chiếu có ~8.000 từ; rút gọn có chủ ý: chọn từ thông dụng nhất mỗi cấp, đủ cho người tự học; mở rộng sau nếu cần.) |
| Tên cấp trong UI | N5 Mới bắt đầu · N4 Cơ bản · N3 Trung cấp · N2 Trên trung cấp · N1 Nâng cao. Cấp ghi theo bảng "cấp thấp nhất mà từ xuất hiện", không lặp từ giữa các cấp. |
| Thẻ cấp | 5 thẻ (N5..N1), mặc định N5. Thêm `LEVEL_INFO.ja` (vi/en) vào js/vocab/vocab-icons.js hoặc tệp riêng (xem mục 3). |
| Tab | Tên "Theo cấp JLPT" (vi) / "By JLPT level" (en), icon `lv-cefr` dùng lại (không cần vẽ icon mới ở giai đoạn 1; vẽ `lv-jlpt` sau nếu muốn, qua scripts/ngoaingu/gen-icons.js). Chủ đề IELTS vẫn ẩn khi lọc ja/ko (không liên quan). |
| Trạng thái dữ liệu | Toàn bộ `review:"draft"`, hiện dòng "Bản nháp: nghĩa và ví dụ do AI soạn, đang chờ người rà (người bản ngữ)". |
| Kiến trúc UI | Tách module mới `js/vocab/vocab-jlpt.js` nhưng DÙNG LẠI khung hiển thị của vocab-cefr.js (xuất `hero`, `get`, `css`, `tx` đã có/ sẽ xuất). Không nhồi vào vocab-cefr.js (184 dòng, sẽ thành ~300 nếu gộp, và logic furigana/kanji khác hẳn). |
| Đọc giọng | `Speech.speak(kana_hoặc_chữ, "ja")` (mã ja-JP, js/learn/speech.js). Đọc trường `r` (kana) để tránh TTS đọc sai kanji (vd 日本 → にほん/にっぽん, 生 nhiều âm). Câu ví dụ đọc bằng chuỗi kana đầy đủ `exR` (bản không kanji) hoặc câu có kanji khi nút "nghe câu". Không autoplay (quy tắc: giọng đọc chỉ khi người dùng bấm). |

## 2. Dữ liệu

### 2.1 Nguồn và giấy phép (chỉ dùng nguồn dùng được)
- **Danh sách từ theo cấp**: danh sách JLPT của Jonathan Waller (tanos.co.uk/jlpt, giấy phép CC BY, ghi công) — là danh sách không chính thức nhưng được dùng rộng rãi, vì JLPT không còn công bố danh sách chính thức từ 2010. Việc đầu tiên giai đoạn 0: kiểm tra lại giấy phép hiện hành của trang gốc/ kho "open-anki-jlpt-decks" (nếu giấy phép không rõ thì dừng, dùng phương án B).
- **Phương án B nếu giấy phép không rõ**: tự lập danh sách theo tần suất: từ JMdict (EDRDG, CC BY-SA 4.0 — đã có trong dự án, ghi ở data/dict/LICENSES.txt) có cờ ưu tiên `news1/ichi1/spec1/nf01–nf24`, cắt theo hạng tần suất thành 5 khoảng (700/700/1100/1000/1000), và gọi tên "Cấp tham khảo theo tần suất" thay vì ghi là cấp JLPT chính thức. Phương án này an toàn về bản quyền, nhưng nhãn N? là xấp xỉ → phải ghi rõ trong UI "cấp tham khảo".
- **Nghĩa gốc/kana/từ loại/dạng viết**: JMdict (CC BY-SA 4.0) — làm nền để AI dịch sang tiếng Việt, đảm bảo nghĩa đúng. KHÔNG chép nghĩa Anh vào dữ liệu hiển thị (chỉ làm đầu vào cho bộ sinh).
- **Hán tự (kanji) ghi chú cấp**: KANJIDIC2 (CC BY-SA 4.0) chỉ dùng nếu cần.
- **Ví dụ**: ưu tiên Tatoeba (CC BY 2.0 FR, đã dùng ở data/dict/ex-ja-*.json) khi có câu ngắn chứa đúng từ + bản dịch Việt có sẵn; nếu thiếu thì AI soạn câu mới (nhãn draft). Câu soạn mới ngắn, đúng cấp (≤ cấp của từ).
- **Furigana**: tự sinh/ kiểm bằng AI + đối chiếu cách đọc JMdict (`reading`). Không dùng dữ liệu của sách giáo trình (Genki, Minna no Nihongo, Shin Kanzen Master...) vì có bản quyền.
- Ghi công: thêm Waller/Tanos (nếu dùng), JMdict, Tatoeba vào trang `nguon-du-lieu/index.html` và data/dict/LICENSES.txt (trang này có thể đang bị làn khác sửa; kiểm git status trước khi sửa).
- Dữ liệu nguồn chép vào `scripts/ngoaingu/vocab-src/ja/` (tệp nguồn + giấy phép đi kèm), giống cách EN dùng `vocab-src/`.

### 2.2 Trường dữ liệu (1 mục)
```
{ "w":"食べる",           // chữ viết chính (kanji/kana đúng như sách)
  "r":"たべる",           // kana (hiragana; katakana nếu là từ katakana)
  "ro":"taberu",          // romaji Hepburn, SINH TỰ ĐỘNG từ r bằng script (không soạn tay)
  "lvl":"N5",
  "pos":"v1",             // v1/v5/vs/adj-i/adj-na/n/adv/prt/... (viết gọn từ JMdict), UI đổi sang nhãn Việt
  "vi":"ăn",              // nghĩa Việt (nhiều nghĩa ngăn bằng "; ", tối đa 3)
  "ex":"朝ご飯を食べます。",          // câu ví dụ (chữ thường)
  "exF":"{朝|あさ}ご{飯|はん}を{食|た}べます。",  // cùng câu có furigana, đánh dấu {kanji|kana}
  "exVi":"Tôi ăn bữa sáng.",
  "pitch":""              // (tuỳ chọn, giai đoạn sau, nếu có nguồn pitch accent dùng được; bỏ qua ở bản đầu)
}
```
- Furigana cho từ chính: UI tự dựng `<ruby>` từ `w` + `r` khi `w` có kanji (nếu từ chỉ có kana thì không hiện ruby). Câu ví dụ dùng `exF` → `<ruby>`; có công tắc "Hiện furigana" (mặc định BẬT ở N5–N4, nhớ trong localStorage).
- Romaji: bộ sinh tự tạo từ `r`; UI chỉ hiện khi công tắc "Romaji" bật (mặc định tắt; hữu ích cho người mới). Nếu muốn nhẹ, KHÔNG lưu `ro` mà chuyển bằng hàm nhỏ ở client (đề xuất: lưu, để dễ tìm kiếm không dấu).
- Khoá tìm kiếm: lọc theo `w`, `r`, `ro`, `vi` (không dấu tiếng Việt cũng khớp).
- Chuẩn mỗi mục: `ex` phải chứa `w` (hoặc dạng chia của `w`) — bộ kiểm có kiểm; `exF` sau khi bỏ markup phải bằng `ex`; mỗi `{漢字|かな}` phải có kana.

### 2.3 Phân shard và tên tệp
- Thư mục `landing/ngoaingu/data/vocab/ja-jlpt/`:
  - `index.json` (fmt, lang:"ja", review:"draft", total, per:250, `levels:{N5:{n,shards:[{file,n}]}...}`, `sources:[...]` ghi công) — cùng dạng index.json của EN để dùng lại `get()`.
  - Shard 250 mục: `n5-1.json`…`n5-3.json` (700 → 250+250+200), `n4-1..3`, `n3-1..5` (1.100 → 4×250+100), `n2-1..4`, `n1-1..4`. Tổng 19 tệp, mỗi tệp ≤ ~60KB.
- Sắp trong cấp: theo thứ tự "dễ trước": tần suất giảm dần (hạng JMdict nf), danh từ/động từ xen kẽ không nhóm theo từ loại.

### 2.4 Bộ sinh và kiểm (scripts/, theo quy tắc tệp sinh tự động)
Mỗi tệp ≤ 400 dòng:
- `scripts/ngoaingu/vocab-ja-lib.js`: đọc nguồn, JMdict, chọn từ, hàm kana→romaji, parse `{漢字|かな}`.
- `scripts/ngoaingu/build-vocab-jlpt.js`:
  - `work` → `vocab-src/ja/work/n5-01.tsv…` (mỗi tệp 100 từ: w, r, pos, nghĩa Anh JMdict, ví dụ Tatoeba nếu có) để AI soạn.
  - `build` → ghép bản AI đã soạn (`vocab-src/ja/authored/*.tsv|json`) + `ro` tự sinh → `data/vocab/ja-jlpt/*.json` + index.json. Dòng đầu index ghi "SINH BỞI scripts/ngoaingu/build-vocab-jlpt.js, không sửa tay". Chỉ đưa mục đã đủ vi+ex+exF+exVi.
- `scripts/ngoaingu/check-vocab-jlpt.js`: kiểm (mục 2.2 chuẩn), trùng từ giữa các cấp, số lượng đúng index, `ex` chứa `w`, kana hợp lệ (chỉ hiragana/katakana/ー), `vi` không rỗng và không còn ký tự Latin lạ (cho phép tên riêng), độ dài `ex` ≤ 40 ký tự ở N5–N4.

### 2.5 Quy trình AI soạn + rà (review:"draft")
1. Soạn theo lô 100 từ (file work), mỗi lô một lượt AI, đầu ra TSV: `w, r, pos, vi, ex, exF, exVi`. Prompt cố định, lưu ở `scripts/ngoaingu/vocab-src/ja/PROMPT.md`: nghĩa Việt ngắn tự nhiên, ví dụ đúng cấp (N5 chỉ dùng từ/ngữ pháp N5, thể ます/です), lịch sự thể ます ở N5–N4, không từ nhạy cảm, furigana đủ cho mọi kanji (kể cả kanji N5).
2. Lượt AI thứ hai (khác ngữ cảnh) tự rà: kiểm cách đọc kana khớp JMdict, nghĩa Việt đúng với nghĩa Anh gốc, đánh dấu mục nghi vấn vào cột `flag`.
3. Bộ kiểm tự động (2.4) chặn lỗi hình thức; mục nghi vấn gom vào `vocab-src/ja/REVIEW.tsv` cho người bản ngữ/ người rà tiếng Nhật.
4. Nhãn `review:"draft"` giữ đến khi người bản ngữ duyệt từng shard; khi duyệt thì đổi cờ theo shard trong index (`levels.N5.shards[i].review:"ok"`) và UI ẩn dòng "bản nháp" cho shard đó (giai đoạn sau; bản đầu giữ dòng nháp toàn tab).
5. Không công bố "đã chuẩn JLPT chính thức"; thông báo là "cấp tham khảo".

## 3. Giao diện

- `js/vocab/vocab-ui.js` (209 dòng, sửa nhỏ 3 chỗ):
  - Dòng ~63: khi đổi sang lọc ja/ko, nếu `S.tab` là `cefr`/`ielts` thì đưa về topics. Đổi thành: lọc ja → `cefr` đổi thành `jlpt` (giữ tab "đang ở cấp"), `ielts` → topics; lọc ko → topics; lọc en từ `jlpt` → `cefr`.
  - Dòng ~110 (thanh bên) và ~135–138 (tab ngang): thay điều kiện ẩn bằng bảng theo ngôn ngữ: `en: [cefr, ielts]`, `ja: [jlpt]`, `ko: []` (khi làm TOPIK thì thêm `topik`). Mục mới dùng `cefrTx(ui).jlpt` (hoặc `jlptTx`).
  - Dòng ~173: `else if (S.tab === "jlpt") jlptView(C)`; import từ `./vocab-jlpt.js`.
  - Tab "Tất cả/không lọc" (S.filter rỗng): hiện cả hai (cefr, jlpt, ielts) hay chỉ cefr? Quyết định: khi không lọc ngôn ngữ vẫn hiện cả `cefr` + `jlpt` + `ielts` (3 mục, vẫn vừa thanh bên).
- `js/vocab/vocab-jlpt.js` (≤ 250 dòng): `jlptView(C)` — hero (icon lv-cefr, tiêu đề "Theo cấp JLPT", mô tả), 5 thẻ cấp (`.vcf-lvcard` dùng lại), ô lọc `.vcf-find`, dòng nháp, danh sách `.vcf-list` + "Xem thêm" (60 mục/lần), công tắc Furigana/Romaji (`.vs-chip` có `aria-pressed`). Mỗi dòng: `.vcf-w` (chữ + `<ruby>`), kana `.vcf-ipa`, `.vcf-pos`, nút nghe (`Speech.speak(e.r, "ja")`), nghĩa `.vcf-vi`, câu `.vcf-ex` (ruby), `.vcf-exvi`; nút nghe câu thứ hai.
  - Cần xuất thêm từ vocab-cefr.js: `export { hero, get, css }` (thay đổi 1 dòng, không làm vượt giới hạn); hiện `hero/get/css` là hàm nội bộ.
- `js/vocab/vocab-jlpt-text.js` (≤ 80 dòng): chuỗi vi/en + `JLPT_INFO` (tên cấp + mô tả) + nhãn từ loại `POS_JA` (v1 → "Động từ nhóm 2"…) — tách riêng để không làm vocab-icons.js dài hơn.
- `js/vocab/ruby.js` (≤ 60 dòng): `rubyFromMarkup(exF)` và `rubyWord(w, r)` → DocumentFragment (an toàn, tạo bằng DOM, không innerHTML). Chữ okurigana tách đúng bằng markup `{食|た}べる`; với từ chính `w` + `r` dùng thuật toán khớp hậu tố kana (phần cuối giống nhau là okurigana, phần đầu là kanji → ruby).
- `css/vocab-jlpt.css` (≤ 120 dòng): `.vcf-ruby rt { font-size: .55em; color: var(--ink2) }`, `.vcf-furi-off rt { display:none }`, `font-family` có `"Noto Sans JP"`/`"Hiragino Sans"`/`"Yu Gothic"` fallback, `line-height` đủ cho ruby (1.9). Nạp động giống `css()` hiện có, và tái dùng `css/vocab-cefr.css` cho khung.
- Tệp tương phản `css/active-light.css`: đã có quy tắc `.vcf-lvcard.on` (nền nhấn, viền, dấu ✓) và `.vs-chip.on`. Thẻ cấp JLPT dùng chính class `.vcf-lvcard` nên TỰ ĐƯỢC phủ, KHÔNG thêm quy tắc riêng; nếu thêm lớp mới (công tắc furigana) thì dùng `.vs-chip` để cũng được phủ. Tuyệt đối không dùng `.vcf-lvcard.on` kiểu `background: var(--np-card)` khác ở css mới (css active-light.css đặt SAU và thắng bằng `:root:root:root`).
- i18n: thêm khoá vào scripts/ngoaingu/i18n/ nếu hệ thống i18n kiểm bằng `check-i18n.js` (kiểm xem chuỗi vocab-cefr hiện nằm trong TXT cục bộ, nên cũng để cục bộ).
- Sitemap/ SEO: không cần (tab trong ứng dụng); cập nhật `sw.js` danh sách cache + số phiên bản khi deploy (do chủ site yêu cầu).

## 4. Tệp sẽ thêm / sửa

Thêm: `js/vocab/vocab-jlpt.js`, `js/vocab/vocab-jlpt-text.js`, `js/vocab/ruby.js`, `css/vocab-jlpt.css`, `data/vocab/ja-jlpt/*` (index + 19 shard), `scripts/ngoaingu/vocab-ja-lib.js`, `build-vocab-jlpt.js`, `check-vocab-jlpt.js`, `scripts/ngoaingu/vocab-src/ja/*` (nguồn, PROMPT.md, work/, authored/, REVIEW.tsv).
Sửa nhỏ: `js/vocab/vocab-ui.js` (3 chỗ ở 3), `js/vocab/vocab-cefr.js` (xuất hero/get/css), `data/dict/LICENSES.txt` + `nguon-du-lieu/index.html` (ghi công), `docs/CHECKLIST-VOCAB-JLPT-TOPIK.md` (tích mục), service worker `sw.js` (khi deploy).

## 5. Giai đoạn + checklist

### Giai đoạn 0 — Chốt nguồn (nhỏ)
- [ ] Kiểm giấy phép danh sách Waller/Tanos (hoặc open-anki-jlpt-decks); ghi kết quả đầu tài liệu này; chọn A (danh sách cấp) hay B (tần suất JMdict).
- [ ] Chép nguồn vào `vocab-src/ja/` kèm giấy phép.
- Xong khi: có tệp nguồn + đúng 5 cấp, đếm được số từ mỗi cấp, quyết định A/B được ghi lại.

### Giai đoạn 1 — Bộ sinh + N5 thử nghiệm (700 từ)
- [ ] `vocab-ja-lib.js` (chọn từ, kana→romaji, parse markup furigana), `build-vocab-jlpt.js work|build`, `check-vocab-jlpt.js`.
- [ ] AI soạn N5 (7 lô × 100), lượt rà thứ hai, ra `ja-jlpt/n5-*.json` + index.json (chỉ N5).
- Xong khi: `check-vocab-jlpt.js` ✓ cho N5; 700 mục đủ trường; 20 mục ngẫu nhiên tự đọc thấy hợp lý.

### Giai đoạn 2 — Giao diện + bật lại tab
- [ ] `ruby.js`, `vocab-jlpt-text.js`, `vocab-jlpt.js`, `css/vocab-jlpt.css`; xuất `hero/get/css` ở vocab-cefr.js.
- [ ] Sửa vocab-ui.js: bảng tab theo ngôn ngữ (ja → "Theo cấp JLPT"), đổi tab khi đổi bộ lọc, gọi `jlptView`.
- [ ] Công tắc Furigana/Romaji, nút nghe từ + câu (ja-JP, đọc `r`).
- Xong khi: lọc 日本語 thấy tab "Theo cấp JLPT" (thanh bên điện thoại cả bảng rộng), mở được N5, thẻ cấp hiện số từ đúng, nghe được, furigana đúng trên 20 mục mẫu, không còn lỗi console.

### Giai đoạn 3 — N4, N3
- [ ] Soạn N4 (700) + N3 (1.100), build, check.
- Xong khi: check ✓; index.json có 3 cấp; lọc/ "Xem thêm" mượt ở cấp 1.100 mục.

### Giai đoạn 4 — N2, N1
- [ ] Soạn N2 (1.000) + N1 (1.000); chú ý kanji hiếm: kiểm furigana kỹ hơn, ví dụ dài hơn nhưng ≤ 60 ký tự.
- Xong khi: 4.500 mục, check ✓, tổng kích thước data/vocab/ja-jlpt ≤ ~1,2 MB (mỗi shard tải lười theo cấp).

### Giai đoạn 5 — Ghi công, rà, kết nối
- [ ] Ghi công ở nguon-du-lieu + LICENSES.txt.
- [ ] Gom `REVIEW.tsv` mục nghi vấn gửi người bản ngữ; áp dụng sửa vào authored/ và build lại.
- [ ] (Tuỳ chọn, sau) nút "+ Sổ từ"/"Ôn tập" trên mỗi mục (dùng deck-store/notebook), gắn nhãn cấp N? ở thẻ tra từ điển.
- [ ] Cập nhật docs/CHECKLIST-VOCAB-JLPT-TOPIK.md; sw.js + deploy khi chủ site yêu cầu.

### Giai đoạn 6 (sau) — TOPIK (Hàn) cùng khung
- Lặp quy trình với `ko-topik/`, tab "Theo cấp TOPIK", dùng lại ruby-tương-đương (romanization) — kế hoạch riêng.

## 6. Kiểm bằng trình duyệt thật (puppeteer-core + Chrome)

Mỗi giai đoạn UI (2 trở đi), script ở `scripts/` (đặt tên `shots-vocab-jlpt.js`, kiểu của các shots khác), chạy ở 2 theme × 2 khổ (390×844 điện thoại, 1280×800 máy tính):
1. Mở `/ngoaingu/` → Từ vựng → lọc 日本語: có tab "Theo cấp JLPT"; KHÔNG có tab "Chủ đề IELTS"; lọc 한국어 → không có tab JLPT; lọc English → vẫn có CEFR + IELTS (không hồi quy).
2. Mở tab: 5 thẻ cấp, bấm N4 thì thẻ `.on` ĐỔI RÕ: **theme sáng** → nền nhấn + viền dày + ✓ (quy tắc `:root:root:root:not([data-theme="dark"]) .vcf-lvcard.on` ở css/active-light.css); **theme tối** → viền accent + glow. Tự nhìn ảnh chụp cả 2 theme; chạy `node scripts/check-contrast.js` phải ra ✓ (rule agent giao diện của chủ site).
3. Furigana: `rt` hiện trên kanji, tắt công tắc thì ẩn; chữ ruby không bị cắt/chồng dòng ở 390px; câu dài xuống dòng không tràn ngang (không có cuộn ngang).
4. Lọc: gõ "ăn", "taberu", "たべる", "食" đều ra 食べる; "Xem thêm" thêm 60 mục.
5. Nghe: bấm nút loa gọi `speechSynthesis.speak` với `lang==="ja-JP"` (hook thử), nút có `aria-label` và vùng bấm ≥ 36px.
6. Dữ liệu: `fetch` mỗi shard 200, `JSON.parse` được; console không lỗi; mỗi tab đổi cấp ≤ 1 request mới.
7. Chạy `node scripts/ngoaingu/check-vocab-jlpt.js`, kiểm giới hạn dòng (JS/CSS ≤ 400, dòng ≤ 200 ký tự) cho tệp mới. Theo quy tắc của chủ site: chỉ kiểm phạm vi đã sửa, không chạy check.js toàn repo; chạy `scripts/cozygame/check.js` chỉ khi sửa phần game (không liên quan ở đây).

## 7. Rủi ro và cách giảm

| Rủi ro | Giảm |
|---|---|
| Giấy phép danh sách JLPT không rõ (JLPT không công bố danh sách chính thức) | Giai đoạn 0 kiểm; có phương án B tần suất JMdict + nhãn "cấp tham khảo"; không dùng sách giáo trình. |
| AI soạn sai nghĩa/cách đọc/furigana (lỗi nặng với người học) | Đầu vào là nghĩa Anh + kana JMdict; lượt rà AI thứ hai; bộ kiểm tự động; nhãn nháp; gửi người bản ngữ duyệt từng shard; hiện dòng cảnh báo. |
| Ví dụ vượt cấp (dùng từ/ngữ pháp khó ở N5) | Prompt giới hạn; kiểm độ dài; lấy mẫu rà tay mỗi lô. |
| TTS ja đọc sai kanji, giọng không có trên một số máy (Android/Samsung) | Đọc từ kana `r`; speech.js đã thử đọc theo mã ja-JP và báo "chưa có giọng đọc" khi cần; kế hoạch giọng thật Kokoro (docs/PLAN-NGOAINGU-TTS-GIONG-THAT.md) xử lý sau. |
| Ruby (furigana) vỡ dòng/chữ nhỏ khó đọc trên điện thoại | `line-height` lớn, `rt` 0.55em, kiểm 390px bằng ảnh chụp; công tắc tắt furigana. |
| Dữ liệu nặng (≈1 MB) | Shard 250 mục, tải theo cấp; không tải cấp chưa mở. |
| Tệp sinh/ tệp tay quá dài | Mỗi module một việc (mục 3, 4); bộ sinh tách lib; kiểm số dòng. |
| Hồi quy tab EN (vocab-ui.js) | Sửa nhỏ, có kiểm bước 1 mục 6; giữ `cefr/ielts` nguyên cho `en`. |
| Cấp JLPT là nhãn xấp xỉ, người dùng thi thật | Ghi rõ "tham khảo, không phải danh sách chính thức". |
| Nguon-du-lieu/index.html đang bị làn khác sửa | Kiểm `git status` trước khi sửa; chỉ thêm dòng ghi công. |
