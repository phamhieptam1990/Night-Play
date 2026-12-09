# Kế hoạch: Từ vựng tiếng Hàn theo cấp TOPIK 1→6 (Ngoại Ngữ)

Ngày lập: 2026-12-09. Chỉ là kế hoạch, chưa có mã/dữ liệu nào được sửa. Tiếp nối docs/CHECKLIST-VOCAB-JLPT-TOPIK.md (phần TOPIK); JLPT làm sau, dùng lại cùng khung.
Tương đương bộ tiếng Anh "Theo cấp CEFR": js/vocab/vocab-cefr.js, css/vocab-cefr.css, data/vocab/en-cefr/, scripts/ngoaingu/build-vocab-cefr.js + check-vocab-cefr.js.

## 1. Quyết định chốt

| Mục | Quyết định |
|---|---|
| Phạm vi | 6 cấp TOPIK riêng biệt (1, 2, 3, 4, 5, 6), mỗi cấp một thẻ trên giao diện. Không gộp ở dữ liệu; nhóm sơ/trung/cao cấp chỉ là nhãn phụ trên thẻ (1-2 Sơ cấp, 3-4 Trung cấp, 5-6 Cao cấp). |
| Tổng số từ | 5.000 mục (bằng bộ EN). Cấp 1: 700, cấp 2: 1.000, cấp 3: 1.000, cấp 4: 1.000, cấp 5: 700, cấp 6: 600. Phát hành theo giai đoạn: xong cấp 1-2 (1.700) trước, rồi 3-4, rồi 5-6; chỉ mục chỉ liệt kê cấp đã có dữ liệu. |
| Đơn vị từ | Một từ-dạng-gốc: danh từ, động từ/tính từ ở dạng từ điển (가다, 예쁘다), phó từ, định từ, thán từ, trợ từ ít. Không đưa cụm ngữ pháp (-아/어서…) vì đã có thư viện ngữ pháp ko. Mỗi hangul + từ loại là một mục; từ đồng hình khác nghĩa (배 = bụng/thuyền/lê) tách mục, đánh số "배¹". |
| Nhãn cấp | Ghi trung thực: TOPIK không công bố danh sách từ chính thức theo cấp. Giao diện và index.json ghi "Cấp ước lượng theo danh sách từ vựng học tiếng Hàn của Viện Quốc ngữ (국립국어원) và tần suất, không phải danh sách chính thức của kỳ thi TOPIK". Không dùng logo/tên "TOPIK" như sản phẩm chính thức, chỉ nêu như tên kỳ thi tham chiếu (cùng cách làm khoá luyện thi TOPIK hiện có). |
| Giao diện | DÙNG LẠI khung vocab-cefr.js (một màn level-picker + lọc + danh sách + "Xem thêm"), tổng quát hoá thành tham số "bộ cấp" thay vì sao chép. Xem mục 3. |
| Giọng đọc | `Speech.speak(hangul, "ko")` (js/learn/speech.js, mã ko-KR, qua NPTTS dùng chung). Không có tệp âm thanh riêng ở đợt này. Nếu máy không có giọng ko thì dùng cơ chế onNoVoice sẵn có (thông báo "chưa có giọng đọc"). |
| Phiên âm | Có romanization theo Romanja chuẩn Hàn Quốc 2000 (Revised Romanization), sinh bằng thuật toán từ hangul (không do AI viết, vì AI hay sai ở biến âm). Hiển thị cạnh chữ thay cho vai trò IPA ở EN. Bảng tắt được ở "Cài đặt" (bản sau, không bắt buộc). |

## 2. Dữ liệu

### 2.1 Trường mỗi mục (tệp data/vocab/ko-topik/<cấp>-N.json)
```
{"w":"학교","lvl":"1","pos":"noun","rom":"hakgyo","vi":"trường học","ex":"저는 학교에 갑니다.","exVi":"Tôi đi đến trường.","hanja":"學校"}
```
- `w` hangul ở dạng từ điển; `lvl` chuỗi "1".."6"; `pos` dùng cùng bộ nhãn EN (noun, verb, adj, adv, det, pron, intj, num, part) + `verb`/`adj` cho 하다/되다 gộp trong từ.
- `rom` do bộ sinh tính ra (RR), không để AI soạn.
- `vi` ngắn gọn, ưu tiên nghĩa phổ biến, nhiều nghĩa ngăn bằng dấu phẩy, tối đa 2 nghĩa ở cấp 1-2.
- `ex` một câu tự nhiên đúng cấp (cấp 1-2: ≤ 12 âm tiết, dùng -ㅂ니다/-아요; cấp 3-4: ≤ 22; cấp 5-6: ≤ 35), PHẢI chứa chính từ đó (kiểm tự động theo gốc từ, chấp nhận biến thể chia: động từ bỏ 다 làm gốc). `exVi` dịch tiếng Việt.
- `hanja` tuỳ chọn, chỉ với từ Hán-Hàn, hiển thị nhỏ cạnh từ (giúp người Việt nhận ra âm Hán Việt, một điểm mạnh riêng). Lấy từ nguồn mở (mục 2.2), không để AI đoán.
- `review:"draft"` ở index.json (cấp tệp), giống EN. Không ghi review từng mục.

### 2.2 Nguồn từ và giấy phép (chỉ nguồn dùng được)
1. **Danh sách cấp độ**: "Từ vựng học tiếng Hàn" (한국어 학습용 어휘 목록) của Viện Quốc ngữ Hàn Quốc (국립국어원), với mức 초급/중급/고급 và hạng A/B/C bên trong mỗi mức, công bố trong Từ điển Cơ bản tiếng Hàn (한국어기초사전, krdict.korean.go.kr), phát hành theo CC BY-SA 2.0 KR. Ghi nguồn đầy đủ vào index.json + data/dict/LICENSES.txt. BƯỚC 0 phải xác minh tận tay: tải tệp, đọc điều khoản, ghi lại URL + ngày tải; nếu điều khoản không cho phép dùng lại thì DỪNG và chuyển phương án B.
2. **Thứ tự trong cấp + tách thành cấp 1-6**: tần suất từ OpenSubtitles tiếng Hàn (hermitdave/FrequencyWords, dữ liệu CC BY-SA 4.0) hoặc Wiktionary Frequency list tiếng Hàn (CC BY-SA). Nội dung chép nguyên vào scripts/ngoaingu/vocab-src/ko/.
3. **Hanja + nghĩa Anh tham chiếu (để AI soạn vi chính xác, không hiển thị)**: kaikki.org / Wiktionary ko (đã có ở data/dict/ko-*.json, CC BY-SA 4.0, đã ghi trong LICENSES.txt); từ điển Hán-Việt không dùng ở đợt này.
4. **Câu ví dụ thật**: Tatoeba ko-vi đã có ở data/dict/ex-ko-*.json (CC BY 2.0 FR). Ưu tiên dùng câu Tatoeba có chứa từ và độ dài hợp cấp (ghi trường `src:"tatoeba"` nếu dùng) trước khi nhờ AI soạn câu mới, để giảm lỗi.
- KHÔNG dùng: bảng từ TOPIK do trang thứ ba tự gom (Naver, TTMIK, Memrise, "TOPIK 3000 words" trên mạng) vì không rõ bản quyền; sách luyện thi thương mại; từ điển Naver/Daum.
- **Phương án B nếu mục 1 không dùng được**: tự phân cấp 100% theo tần suất (hạng tần suất 1→5.000 chia theo hạn mức mục 1) + lọc bằng thứ tự dạy của khoá học ko hiện có (data/course/ko/a1..b2: từ ở bài nào mặc định thuộc cấp tương ứng: A1→1, A2→2, B1→3-4, B2→4-5). Ghi rõ "phân theo tần suất".

### 2.3 Cách sinh bằng AI và quy trình rà
1. `build-vocab-topik.js work` (giống `build-vocab-cefr.js work`): chọn từ theo nguồn + hạn mức, bỏ từ đã đủ nghĩa/ví dụ (từ bài học khoá ko và Tatoeba), xuất vocab-src/ko/work/<cấp>-NN.tsv, mỗi tệp 100 từ: `word, pos, hanja, en_gloss(kaikki), tatoeba_ex`.
2. Mỗi tệp tsv giao cho một lượt AI soạn (song song tối đa 5 tệp). Brief cố định: nghĩa Việt ngắn; câu ví dụ đúng cấp (giới hạn độ dài ở 2.1), dùng từ vựng không khó hơn cấp đó, lịch sự -요/-ㅂ니다; dịch tự nhiên; TUYỆT ĐỐI không viết romanization; trả JSON theo dòng vocab-src/ko/authored/<cấp>-NN.json.
3. `build-vocab-topik.js build`: ghép, tính `rom`, kiểm đủ trường, chia shard 250 mục, ghi index.json (đếm theo cấp, `review:"draft"`, `sources`). Chỉ từ đủ vi+ex+exVi mới vào index (giống EN).
4. Rà tự động (check-vocab-topik.js): đủ trường; hangul chỉ gồm âm tiết Hàn (+ dấu 1-2 số để tách đồng hình); `lvl` hợp lệ; không trùng (w+pos); ví dụ chứa gốc từ; câu ≤ giới hạn độ dài cấp; `exVi` không rỗng, không còn hangul trong `vi/exVi` (trừ trong ngoặc); không có ký tự tab/ngoặc kép thừa; số mục shard = index; tổng mục khớp hạn mức ±5%.
5. Rà bằng AI lượt hai: một lượt AI khác (không phải lượt soạn) đọc từng shard, đánh dấu mục nghi sai nghĩa/câu không tự nhiên vào vocab-src/ko/flags.tsv; lượt soạn sửa; lặp tối đa 2 vòng.
6. Rà người: giữ `review:"draft"` (hiển thị dòng "Bản nháp: nghĩa và ví dụ do AI soạn, đang chờ người rà", đã có trong vocab-cefr.js). Chuẩn bị tệp tsv xuất ra cho người bản ngữ/giáo viên Hàn rà (cột `ok/sửa`); khi có người rà thì nhập lại và đổi `review:"native"` ở cấp tương ứng (index.json hỗ trợ từng cấp: `levels[l].review`).

### 2.4 Phân shard và tên tệp
- data/vocab/ko-topik/index.json (cùng lược đồ EN: `{fmt,lang:"ko",review,total,per:250,levels:{"1":{n,target,shards:[{file,n}]},…},sources:[...]}`) + t1-1.json, t1-2.json, t1-3.json (cấp 1: 700 = 250+250+200), t2-1..4, t3-1..4, t4-1..4, t5-1..3, t6-1..3. Mỗi shard ~ 40–60 KB; tải theo cấp khi mở.
- Thêm index.json ghi `sources` đầy đủ, hiện trong trang Giới thiệu/Nguồn dữ liệu (nếu đã có mục nguồn cho EN thì thêm dòng ko vào cùng nơi).

### 2.5 Bộ sinh và kiểm (scripts/ngoaingu/)
- `vocab-topik-lib.js` (≤400 dòng): đọc nguồn, chọn/chia cấp, tính romanization RR, tìm hanja/gloss/Tatoeba. Hàm romanize tách riêng `romanize-ko.js` (có kiểm thử: 학교→hakgyo, 좋아요→joayo, 같이→gachi, 먹는다→meongneunda, 있어요→isseoyo, 낮→nat, 독립→dongnip, 신라→silla).
- `build-vocab-topik.js` (work | build) như mục 2.3.
- `check-vocab-topik.js` (mục 2.3 bước 4); thêm vào quy trình check hiện hành cùng chỗ với check-vocab-cefr.js.
- Mọi tệp trong data/vocab/ko-topik/ là SINH TỰ ĐỘNG, không sửa tay; ghi chú đầu bộ sinh.

## 3. Giao diện

### 3.1 Tách khung dùng chung
vocab-cefr.js hiện 184 dòng, đã gần ngưỡng khi thêm đường ko. Làm thành:
- `js/vocab/level-pack.js` (mới, ≤150 dòng): cấu hình mỗi bộ `{id, lang, dir, levels, tabKey, titleKey, hintKey, say(e), meta(e), rowHead(e)}` cho en-cefr và ko-topik (sau này ja-jlpt).
- `js/vocab/vocab-cefr.js`: `levelView` đọc cấu hình theo `S.filter` (en → CEFR; ko → TOPIK), thay chỗ cứng "en-cefr/", `LVL`, `Speech.speak(w,"en")`, `meta`. Giữ export `cefrView`, `ieltsView`, `tx` nguyên chữ ký để vocab-ui.js không vỡ.
- `js/vocab/level-info-ko.js` (mới): `LEVEL_INFO_KO` vi/en cho 6 cấp + nhãn nhóm (xem 3.3); không nhồi vào vocab-icons.js (47 dòng nhưng bảng chữ dài).
- Tab mới khoá `"topik"` (trạng thái `C.S.tab`), phân biệt với `"cefr"`. Hàng chữ trong thẻ từ: `w` lớn (hangul, `lang="ko"`), `rom` thay vị trí ipa, `hanja` chip nhỏ, `pos`, nút loa.
- Lọc trong cấp: khớp tiền tố hangul, `rom`, hoặc chứa `vi` (đã có ở EN; thêm so khớp `rom`).

### 3.2 Bật lại tab khi lọc ko (js/vocab/vocab-ui.js)
Ba chỗ đang loại tab cefr/ielts khi lọc ja/ko:
1. Dòng 63 (chọn bộ lọc): thay điều kiện `(k==="ja"||k==="ko") && (S.tab==="cefr"||S.tab==="ielts")` thành: nếu `k==="ko"` và tab là cefr/ielts → chuyển `S.tab="topik"` (cùng ý nghĩa "theo cấp"); nếu `k==="ja"` → như cũ (về "topics"); nếu `k` là en/all và tab là "topik" → `S.tab="cefr"`.
2. Dòng 110-111 (thanh bên, upNav): `ja` → []; `ko` → `[["topik","lv-topik"]]` (không có IELTS); còn lại → cefr + ielts.
3. Dòng 135-138 (thanh tab, upTabs): thêm `["topik", cefrTx(ui).topik]`; bộ lọc: ẩn cefr/ielts khi ja/ko, ẩn topik khi không phải ko.
4. Dòng 173 (refresh): `S.tab==="cefr"||S.tab==="ielts"||S.tab==="topik"` → `cefrView(C)`; `cefrView` chọn đường `levelView` theo `S.tab`.
Chữ giao diện (TXT vi/en trong vocab-cefr.js hoặc level-pack): "Theo cấp TOPIK" / "By TOPIK level", gợi ý "Chọn cấp để xem từ tiếng Hàn (1 dễ nhất, 6 khó nhất). Cấp là ước lượng, không phải danh sách chính thức của kỳ thi TOPIK."

### 3.3 Thẻ cấp và biểu tượng
6 thẻ `.vcf-lvcard` (dùng lại CSS, mỗi thẻ: "TOPIK 1", tên cấp, mô tả, số từ). Nhãn: 1 Mới bắt đầu (chào hỏi, đồ vật, số đếm), 2 Cơ bản (mua sắm, hỏi đường, đặt chỗ), 3 Trung cấp (kể chuyện, ý kiến, công việc), 4 Trên trung cấp (tin tức, trình bày, tranh luận), 5 Nâng cao (văn viết, thành ngữ), 6 Thành thạo (văn học, học thuật). Biểu tượng `lv-topik`: thêm vào bộ icon qua bộ sinh icons.js (scripts/ngoaingu/gen-icons.js), cùng phong cách lv-cefr; chưa có thì tạm dùng lv-cefr.
Lưới thẻ: 6 thẻ trải 3×2 ở màn rộng, 2×3 ở điện thoại (đổi `.vcf-lvcards` dùng `auto-fit`, nếu đã vậy thì giữ).

### 3.4 CSS
- Tái dùng css/vocab-cefr.css (53 dòng). Thêm `css/vocab-topik.css` (mới, ≤60 dòng) chỉ cho: `.vcf-w[lang=ko]` cỡ chữ lớn hơn + `font-family` có Noto Sans KR/Apple SD Gothic Neo/Malgun Gothic, `.vcf-rom`, `.vcf-hanja`. Nạp cùng cách `css()` trong vocab-cefr.js (link động, thêm id riêng) hoặc gộp vào hàm css() đã có.
- Trạng thái active (RULE tương phản): `css/active-light.css` đã có `.vcf-lvcard.on` cho theme sáng (nền accent nhạt + viền + dấu ✓ + `.vcf-lvn::after`). Thẻ TOPIK dùng cùng class nên tự hưởng; KHÔNG viết riêng màu `.on` cho topik. Chip `.vs-chip.on`, `.vs-tab.on` của tab "Theo cấp TOPIK" cũng đã được phủ (nền var(--ink), chữ var(--bg)). Mọi thêm mới phải đặt SAU active-light.css hoặc dùng selector `:root:root:root`.
- Thêm `sw.js`: danh sách precache nếu có liệt kê js/css vocab (kiểm tra) và tăng số phiên bản khi deploy (chỉ khi được yêu cầu deploy).

## 4. Tệp thêm / sửa
Thêm: docs/PLAN-NGOAINGU-TOPIK.md (tệp này), docs/CHECKLIST-NGOAINGU-TOPIK.md (nếu muốn tách tích riêng), scripts/ngoaingu/{vocab-topik-lib,romanize-ko,build-vocab-topik,check-vocab-topik}.js, scripts/ngoaingu/test-romanize-ko.js, scripts/ngoaingu/vocab-src/ko/ (nguồn + work + authored), landing/ngoaingu/data/vocab/ko-topik/*.json (sinh), landing/ngoaingu/js/vocab/{level-pack,level-info-ko}.js, landing/ngoaingu/css/vocab-topik.css, icon lv-topik (qua gen-icons.js).
Sửa: js/vocab/vocab-cefr.js (tổng quát hoá, vẫn ≤400 dòng), js/vocab/vocab-ui.js (3.2), data/dict/LICENSES.txt (ghi nguồn mới), docs/CHECKLIST-VOCAB-JLPT-TOPIK.md (tích phần TOPIK), landing/ngoaingu/sw.js (khi deploy).

## 5. Giai đoạn và checklist

### G0. Xác minh nguồn và chốt hạn mức (nửa ngày)
- [ ] Tải danh sách 국립국어원 học tập; đọc điều khoản; ghi URL + ngày + giấy phép vào vocab-src/ko/SOURCES.md. Đạt khi giấy phép cho phép dùng lại có ghi nguồn; nếu không, kích hoạt phương án B và ghi vào mục 2.2.
- [ ] Tải bảng tần suất ko (CC BY-SA) vào vocab-src/ko/.
- [ ] Đếm số từ ở từng mức nguồn; chỉnh hạn mức 700/1000/1000/1000/700/600 nếu mức nguồn không đủ (không thấp hơn 70% hạn mức mỗi cấp).
- Xong khi: có tệp nguồn + SOURCES.md + bảng hạn mức cuối cùng.

### G1. Bộ sinh và kiểm, chạy với cấp 1 (1 ngày)
- [ ] romanize-ko.js + test-romanize-ko.js đạt toàn bộ ca (mục 2.5).
- [ ] vocab-topik-lib.js: chọn từ, chia cấp, hanja/gloss/Tatoeba.
- [ ] build-vocab-topik.js work/build; check-vocab-topik.js.
- [ ] Soạn cấp 1 (700) bằng AI; `build` sinh t1-*.json + index.json.
- Xong khi: `check-vocab-topik.js` báo "✓" cho cấp 1; 30 mục lấy ngẫu nhiên được tự đọc, không có mục sai rõ ràng; ≥ 90% có ví dụ chứa từ.

### G2. Giao diện + bật tab (1 ngày)
- [ ] Tách level-pack.js, level-info-ko.js; sửa vocab-cefr.js; sửa vocab-ui.js 4 chỗ (3.2); vocab-topik.css.
- [ ] Icon lv-topik (hoặc tạm lv-cefr).
- Xong khi: lọc Hàn thấy tab "Theo cấp TOPIK" (cả điện thoại lẫn desktop); lọc Nhật không thấy; lọc Anh thấy CEFR + IELTS và không thấy TOPIK; chuyển qua lại không văng tab; JS/CSS mỗi tệp ≤400 dòng, dòng ≤200 ký tự.

### G3. Kiểm giao diện bằng trình duyệt thật
Dùng puppeteer-core + Chrome (NODE_PATH thư mục puppeteer-core), viewport 390×844 và 1280×800, hai theme (sáng: không đặt data-theme="dark"; tối: `data-theme="dark"`).
- [ ] Chụp: màn chọn cấp, một cấp đã chọn (thẻ có trạng thái `.on`), danh sách có hangul + rom + hanja, ô lọc "학", nút "Xem thêm", cuộn trang (mỗi màn một cuộn, không có hai thanh cuộn).
- [ ] Theme SÁNG: thẻ cấp đang chọn phải thấy rõ (viền accent + ✓), tab "Theo cấp TOPIK" đang chọn là nền đậm chữ sáng; chạy `node scripts/check-contrast.js` phạm vi ngoaingu, ra ✓ mới xong; chữ ko không bị cắt, không tràn thẻ.
- [ ] Theme TỐI: như trên, không dùng nhầm màu của theme sáng (`:not([data-theme="dark"])` đã tách).
- [ ] Bấm loa trên thẻ: kiểm `speechSynthesis.speak` được gọi với `lang` ko-KR (stub speechSynthesis trong puppeteer); không có giọng thì hiện báo, không treo.
- [ ] Tự nhìn ảnh trước khi báo xong.
- Xong khi: 8 ảnh (4 màn × 2 theme) được xem và không lỗi; contrast ✓.

### G4. Soạn cấp 2 (1.000) rồi cấp 3-4 (2.000) rồi cấp 5-6 (1.300)
- [ ] Mỗi nhóm: work → AI soạn → AI rà chéo → build → check ✓ → xem ngẫu nhiên 30 mục/cấp.
- [ ] Mỗi nhóm xong: chạy lại G3 (chụp ảnh số từ trên thẻ cấp đúng).
- Xong khi: index.json `total` = tổng thực; mỗi cấp ≥ 70% hạn mức; check ✓.

### G5. Nối vào các nơi khác (tuỳ chọn, sau khi G4 xong)
- [ ] Nút "Thêm vào sổ từ" trên thẻ TOPIK nếu EN đã có (kiểm vocab-cefr.js hiện chưa có, bỏ qua nếu EN chưa có).
- [ ] Liên kết từ khoá luyện thi TOPIK (data/course/ko/prep-topik.json) sang tab "Theo cấp TOPIK".
- [ ] Mục "Nguồn và giấy phép" cập nhật; cập nhật docs/STATE-NGOAINGU.md và CHECKLIST-VOCAB-JLPT-TOPIK.md.

### G6. Người rà
- [ ] Xuất tsv shard cho người bản ngữ rà; nhập lại; đặt `levels[l].review` = "native" cho cấp đã rà.
- Không chặn phát hành; chưa rà thì giữ dòng "Bản nháp".

## 6. Rủi ro và cách giảm
| Rủi ro | Cách giảm |
|---|---|
| Giấy phép danh sách 국립국어원 không rõ | G0 xác minh trước khi viết dòng mã nào; có phương án B theo tần suất |
| "Cấp TOPIK" không chính thức, bị coi là sai lệch | Nhãn "ước lượng" trên giao diện + index.json; tên "Theo cấp TOPIK" kèm chú thích; không dùng logo |
| AI sai nghĩa/ví dụ không tự nhiên | Câu Tatoeba ưu tiên; AI rà chéo; kiểm tự động độ dài/chứa từ; giữ nhãn bản nháp; xuất tsv cho người rà |
| Romanization sai biến âm | Sinh bằng thuật toán + bộ test, không để AI viết |
| Từ đồng hình lẫn nghĩa (배, 눈, 말) | Tách mục theo w+pos+số, kiểm trùng w+pos+vi |
| Phình tệp vocab-cefr.js vượt 400 dòng | Tách level-pack.js + level-info-ko.js ngay G2 |
| Giọng ko trên máy thiếu (Android/Firefox) | Dùng cơ chế speak() hiện có + onNoVoice; kiểm bằng stub |
| Phông Hàn thiếu trên Windows/Linux | font-family fallback ở vocab-topik.css; kiểm ảnh |
| Tab văng khi đổi bộ lọc (S.tab cũ) | Quy tắc ánh xạ tab theo ngôn ngữ ở 3.2 bước 1, có ca kiểm trong G3 |
| Tải nặng điện thoại | Shard 250 mục, tải theo cấp, danh sách vẽ 60 mục/lần (giữ cơ chế của EN) |
| Cắt hết cấp 5-6 vì nguồn "고급" ít từ | Hạn mức tự co ở G0; nếu không đủ, gộp 5-6 thành một dải trong giao diện nhưng giữ lvl 5/6 ở dữ liệu |
