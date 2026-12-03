# FLOW cho Agent gen code — Landing "Học Vui Ngoại Ngữ" (học EN / JA / KO ngay trên web, giao diện EN/VI sáng-tối)

> Dùng: đưa nguyên tệp này cho Agent. Agent làm tuần tự theo các GIAI ĐOẠN, hết mỗi giai đoạn phải qua CỔNG KIỂM (gate) mới sang tiếp.

## 0. Nguyên tắc ĐỘC LẬP — không giống halaenglish.com (bắt buộc, đọc trước)
Trang halaenglish.com (Hala Rabbit) chỉ là nguồn để hiểu thể loại sản phẩm "luyện nói có phản hồi". Sản phẩm này là **sản phẩm khác**, tránh vi phạm bản quyền/nhái thương hiệu:
- **Tên, logo, linh vật, màu, phông, ảnh, mockup: tự tạo mới.** Không dùng tên/chữ "Hala", "Hala Rabbit", logo, thỏ, ảnh, favicon, QR, badge của họ; KHÔNG tải tài sản từ halaenglish.com về.
- **Tên làm việc**: `Học Vui Ngoại Ngữ` (VI) / `Fun Languages` (EN) — người dùng đổi được ở một chỗ duy nhất (`i18n/*.json`, khoá `brand.name`). Linh vật riêng, vẽ SVG theo `docs/MASCOT-ART-RULES.md` (không phải thỏ).
- **Chữ: viết mới hoàn toàn.** Cấm chép hoặc dịch sát: tagline "Speak English with confidence before it matters", các tiêu đề section, 3 bullet hero, câu mẫu "Describe a time you solved a difficult problem at work", câu phản hồi mẫu, nhãn "Today / Speaking coach / Live".
- **Không lặp bộ số/nhãn của họ**: "3-step / 24/7 / 6 skills", điểm 88/91/84, "private AI coach".
- **Cấu trúc khác**: không đi theo đúng thứ tự section của họ; dùng thứ tự ở mục 4 (khu học nằm ngay đầu trang, họ thì app-first). Không có khối "team", "for reviewers and partners", "scalable AI" (đó là nội dung gọi vốn của họ).
- **Không dùng** tên người, email, địa chỉ, liên kết cửa hàng của họ. Liên hệ/Terms/Privacy dùng của chủ sản phẩm này (`/privacy.html`, `/terms.html`).
- **Bài học tự soạn**: tình huống, câu mẫu, từ vựng viết mới (hoặc nguồn mở có giấy phép, ghi nguồn). Không lấy 50 chủ đề từ vựng của trang `/tu-vung-tieng-anh` của họ; tự chọn chủ đề khác/khác cách chia.
- **Kiểm tra cuối (GĐ 6)**: tìm trong repo mới các chuỗi `Hala`, `halaenglish`, `halarabbit`, `Bui Nhat Khoi`, `Che Quoc Huu` và các câu cấm ở trên → phải bằng 0 (trừ chính tệp flow này). Đặt ảnh chụp cạnh trang họ: nhìn phải khác họ giao diện (nhưng vẫn cùng họ với `landing/` của repo này).
- Không bịa số liệu, đánh giá, số người dùng, giá. Chỗ chưa có ghi `TODO`.

## 1. Mục tiêu
1. Landing page dạy **3 ngôn ngữ ĐƯỢC HỌC: English, 日本語 (Japanese), 한국어 (Korean)**. Người học chọn ngôn ngữ muốn học, mỗi ngôn ngữ có bộ bài riêng.
2. **Giao diện sáng/tối + ngôn ngữ giao diện EN/VI làm GIỐNG landing page có sẵn trong repo** (`landing/`; xem 6.1 và 7.1). Phân biệt: **ngôn ngữ GIAO DIỆN** (EN/VI) ≠ **ngôn ngữ ĐƯỢC HỌC** (EN/JA/KO).
3. **Không cần tải app**: học ngay trong trang, không badge cửa hàng, không QR.
4. CTA chính: **mở khu học** (nhãn tự viết, vd. "Học thử ngay" / "Try a lesson").

## 2. Quyết định cần chốt TRƯỚC khi code (Agent hỏi lại người dùng nếu chưa có)
| # | Câu hỏi | Mặc định nếu không trả lời |
|---|---|---|
| Q1 | (ĐÃ CHỐT) Ngôn ngữ được học = EN, JA, KO. Giao diện = **EN / VI**, sáng / tối. Chữ hướng dẫn, giải nghĩa, phản hồi hiển thị theo ngôn ngữ giao diện | — |
| Q1b | Đặt trang ở đâu trong repo? (landing mới độc lập hay thêm vào `landing/`) | Thư mục mới `landing/ngoaingu/` (VI) + `landing/en/ngoaingu/` (EN), dùng chung `/shared/theme.css`; không đụng trang cũ |
| Q2 | Có backend AI thật (LLM chấm nói) không? | Không: dùng Web Speech API + chấm bằng luật phía client; để lớp `ai/` có interface thay được bằng API sau |
| Q3 | Cần đăng nhập/lưu tiến độ? | Không; lưu `localStorage` |
| Q4 | Stack | HTML + CSS + JS thuần (ES modules), không build step; host tĩnh được |
| Q5 | Giá/gói | Ẩn mục giá |
| Q6 | Nguồn từ điển khi CHƯA có backend (mục 5b.1) | Gói offline (kaikki/Wiktextract + JMdict + Tatoeba + CMUdict) làm lớp chính; API trình duyệt (dictionaryapi.dev, Wiktionary REST) làm lớp phụ; chưa dùng AI. Ghi nguồn + giấy phép ở trang "Nguồn dữ liệu" |

## 3. Kiến trúc tệp (mỗi tệp một việc, JS/CSS ≤ 400 dòng, HTML ≤ 300 dòng)
```
landing/ngoaingu/
  index.html                # khung + các <section>, không inline CSS/JS dài
  css/ ngoaingu.css learn.css   # chỉ phần riêng; màu/base lấy từ /shared/theme.css + landing/lp/landing.css
  js/
    main.js                 # khởi động, ghép module
    theme-lang.js           # nút sáng/tối + công tắc EN/VI (mẫu từ landing/lp/landing.js)
    i18n/ en.json vi.json   # chữ động trong khu học + nguồn để build 2 trang tĩnh, khoá giống nhau
    learn/ engine.js        # vòng lặp bài học: chọn tình huống → nói/gõ → phản hồi
    learn/ speech.js        # Web Speech API (nhận giọng + đọc) theo mã ngôn ngữ đang học: en-US / ja-JP / ko-KR; fallback gõ chữ
    learn/ scoring.js       # chấm theo ngôn ngữ (interface rõ ràng), mỗi ngôn ngữ một adapter
    learn/ lang-rules/ en.js ja.js ko.js   # chuẩn hoá chuỗi: JA bỏ khoảng trắng/chuyển kana, KO chuẩn hoá Hangul, EN lowercase/bỏ dấu câu
    learn/ lessons.js       # nạp bài theo ngôn ngữ học
    vocab/ browse.js        # duyệt theo chủ đề
    vocab/ search.js        # ô tìm kiếm + gợi ý khi gõ
    vocab/ lookup.js        # chuỗi nguồn: gói offline → API → AI → "chưa có"
    vocab/ normalize.js     # chuẩn hoá từ khoá theo ngôn ngữ (xem 5b)
    vocab/ card.js          # dựng thẻ từ + nghe + nút luyện nói
    learn/ progress.js      # localStorage, tiến độ tách theo ngôn ngữ
  data/ vocab/ topics.json   # từ vựng THEO CHỦ ĐỀ (tự soạn, có bài học đi kèm)
  data/ dict/ index-*.json   # từ điển tra cứu SINH TỰ ĐỘNG, chia mảnh theo ký tự đầu (tải lười)
  data/ lessons.en.json lessons.ja.json lessons.ko.json  # tình huống, câu mẫu, cấp độ; JA có kana + romaji, KO có romanization
  assets/ (SVG, linh vật RIÊNG (không phải thỏ), vẽ SVG theo MASCOT-ART-RULES, không ảnh nặng)
  scripts/ngoaingu/ tpl.html build.js check-i18n.js build-dict.js   # build-dict: dựng gói từ điển từ nguồn mở, chia mảnh,   # sinh 2 trang EN/VI, so khoá en/vi, báo thiếu
```

## 4. Các section trang (thứ tự riêng, khác trang tham khảo)
1. **Header** (kiểu `.top` của landing có sẵn): logo + tên sản phẩm mới, anchor menu, công tắc giao diện **EN/VI**, nút 🌙 sáng/tối, nút CTA.
2. **Hero + khu học ngay đầu trang**: tiêu đề tự viết, 1 câu mô tả, bộ chọn ngôn ngữ ĐƯỢC HỌC (EN | 日本語 | 한국어) và một bài học mini chạy được ngay (không cuộn mới thấy).
3. **Ba ngôn ngữ, ba lộ trình**: 3 thẻ (EN/JA/KO) — cấp độ, ví dụ câu, số bài.
4. **Học theo tình huống**: tự chọn chủ đề (gợi ý: gọi món, hỏi đường, tự giới thiệu, đi làm, du lịch, mua sắm) — mỗi thẻ mở thẳng bài trong khu học.
4b. **Từ vựng**: duyệt theo chủ đề + **ô tìm từ** (mục 5b). Có thể đặt thanh tìm kiếm ngay ở hero.
5. **Cách học hoạt động**: các bước tự mô tả theo luồng thật của khu học (số bước do thiết kế mới quyết định).
6. **Phản hồi & tiến độ**: minh hoạ phản hồi bằng ví dụ SELF-MADE, gắn nhãn "Mẫu minh hoạ".
7. **Riêng tư**: micro chỉ bật khi bấm, xử lý ra sao (mục 6).
8. **FAQ** (có cần cài app không? miễn phí không? micro dùng thế nào? chọn giọng JA/KO sao?).
9. **CTA cuối + Footer**: Terms, Privacy, liên hệ của chủ sản phẩm, © năm + tên sản phẩm mới.

## 5. Khu học trong trang (lõi)
Luồng một phiên (state machine, mỗi trạng thái một hàm trong `engine.js`):
`pick-situation → show-prompt → answer (nói hoặc gõ) → analyze → feedback → retry | next`
- Đầu khu học: chọn **ngôn ngữ muốn học** (EN/JA/KO) → chọn tình huống → vào phiên. Đổi ngôn ngữ giữa chừng thì lưu tiến độ riêng từng ngôn ngữ.
- Prompt tự viết cho cả 3 ngôn ngữ (không dùng câu mẫu của trang tham khảo). JA/KO: tình huống tương đương (tự giới thiệu, gọi món, hỏi đường, phỏng vấn) — viết riêng, không dịch máy từng chữ.
- Phản hồi hiển thị: điểm Fluency / Grammar / Pronunciation + 1–2 gợi ý cụ thể, nút **Try again** và **Hear model answer**. Với JA/KO hiện thêm cách đọc (kana/romaji, romanization) bật/tắt được.
- Bài theo chủ đề + cấp độ: EN (IELTS, Interview, Work, Travel, Daily), JA (JLPT N5–N4: chào hỏi, mua sắm, giao thông, công sở), KO (TOPIK 1–2: tương tự). Tối thiểu 10 bài mỗi ngôn ngữ.
- Micro bị từ chối / trình duyệt không hỗ trợ (Firefox, iOS cũ) hoặc thiếu giọng JA/KO trên máy → tự chuyển sang chế độ gõ/nghe-đọc, không báo lỗi trắng. Gõ JA/KO phải chấp nhận bàn phím IME (không bắt từng phím khi đang ghép chữ — dùng `compositionend`).
- Mã giọng: `en-US` / `ja-JP` / `ko-KR`; kiểm tra `speechSynthesis.getVoices()` có giọng tương ứng.
- `scoring.js` xuất `score(transcript, target) → {fluency, grammar, pronunciation, tips[]}`; ghi chú rõ điểm là ước lượng, nâng cấp được bằng API AI sau.

## 5b. Từ vựng: theo chủ đề + tìm từ nào cũng có
**Hai lối vào, cùng một thẻ từ:**
1. **Duyệt theo chủ đề** (tự soạn, có bài học đi kèm; bắt buộc ≥ 12 chủ đề mỗi ngôn ngữ, mỗi chủ đề ≥ 20 từ).
2. **Ô tìm kiếm** (luôn hiện ở header/hero và đầu mục từ vựng): người dùng gõ **bất kỳ từ nào** của 3 ngôn ngữ đều phải ra kết quả hoặc một phương án thay thế — **không bao giờ trả về trang trắng**.

**Thẻ từ (kết quả)**: từ gốc, cách đọc (EN: IPA; JA: kana + romaji; KO: romanization), loại từ, nghĩa theo ngôn ngữ giao diện (VI/EN), 1–3 câu ví dụ, nút 🔊 nghe (TTS đúng giọng en/ja/ko), nút "Luyện nói từ này" (đưa vào khu học), nút lưu vào "Sổ từ của tôi" (`localStorage`), nhãn nguồn dữ liệu.

**Chuỗi tra cứu (`lookup.js`), dừng ở lớp đầu tiên có kết quả:**
1. Chủ đề tự soạn (nếu từ nằm trong đó thì thẻ có thêm câu ví dụ riêng).
2. **Gói từ điển offline** (`data/dict/`, sinh bằng `build-dict.js`) — phủ phần lớn từ thông dụng, tra tức thì, chạy cả khi mất mạng sau lần tải đầu. Nguồn ở 5b.1.
3. **API trình duyệt không cần key** cho từ hiếm (5b.1), thời gian chờ ≤ 3 giây, cache `localStorage`/IndexedDB, giới hạn tần suất gọi.
4. *(Giai đoạn sau, khi có backend — Q2)* **Cloudflare Worker** làm proxy cache + AI sinh nghĩa, gắn nhãn "do AI soạn, có thể chưa chính xác". Giai đoạn này `lookup.js` chỉ cần thêm một nguồn, không đổi giao diện.
5. Không có: hiện "Chưa có từ này", nghĩa tiếng Anh nếu tìm được ở lớp 3, gợi ý từ gần giống (sai chính tả), nút "Báo thiếu từ" (lưu `localStorage` + hiện hướng dẫn gửi; ghi vào danh sách chờ khi có backend).

### 5b.1 Nguồn dữ liệu miễn phí (không cần backend) — Agent kiểm lại điều khoản/hạn mức từng nguồn trước khi dùng
| Vai trò | Nguồn | Phủ | Giấy phép | Cách dùng |
|---|---|---|---|---|
| Từ điển chính EN/JA/KO | **Wiktionary qua kaikki.org (Wiktextract)** | Nghĩa tiếng Anh, cách đọc, loại từ, ví dụ | CC BY-SA | Tải JSONL, `build-dict.js` lọc từ thông dụng + thêm các từ chủ đề, chia mảnh |
| Tiếng Nhật chi tiết | **JMdict** (bản `jmdict-simplified`) | Rất đầy đủ, kana/kanji, dạng chia | CC BY-SA | Gộp vào mảnh JA, chỉ có nghĩa tiếng Anh |
| Ví dụ + nghĩa tiếng Việt | **Tatoeba** | Câu EN/JA/KO có cặp dịch VI | CC BY 2.0 FR | Ghép câu chứa từ khoá → ví dụ có bản dịch tiếng Việt; lọc câu quá dài |
| IPA tiếng Anh | **CMU Pronouncing Dict** | Phát âm EN | Công khai | Đổi ARPAbet → IPA khi build |
| Dự phòng EN | **dictionaryapi.dev** | Tiếng Anh, phiên âm, ví dụ | Miễn phí, không key | Gọi trực tiếp từ trình duyệt |
| Dự phòng JA/KO/đa ngôn ngữ | **Wiktionary REST API** | Nhiều ngôn ngữ, nghĩa tiếng Anh | CC BY-SA | Gọi trực tiếp từ trình duyệt |
| Dự phòng nghĩa tiếng Việt | **MyMemory** (dịch máy) | Từ/cụm ngắn → VI | Miễn phí, hạn mức theo ngày | Chỉ khi các lớp trên không có nghĩa VI; cache mạnh; gắn nhãn "dịch tự động" |

- **Không dùng**: Jisho API (chặn gọi từ trình duyệt), Google Translate không chính thức, LibreTranslate công cộng (cần key), KRDict (cần key → cần máy chủ trung gian; chỉ cân nhắc ở giai đoạn có Worker). Không cào dữ liệu từ từ điển thương mại hay từ trang của đối thủ.
- **Nghĩa tiếng Việt**: kaikki/JMdict chủ yếu là nghĩa tiếng Anh. Với giao diện VI, thẻ từ hiện: nghĩa tiếng Anh (luôn có) + nghĩa/ví dụ tiếng Việt từ Tatoeba hoặc chủ đề tự soạn (nếu có) + dịch MyMemory gắn nhãn "dịch tự động" khi cần. Chủ đề tự soạn phải có nghĩa tiếng Việt do người kiểm.
- **Mức phủ kỳ vọng (nói thật với người dùng cuối)**: từ thông dụng của cả 3 ngôn ngữ có kết quả tức thì; từ rất hiếm có thể chỉ có nghĩa tiếng Anh hoặc gợi ý từ gần giống. Không hứa "từ nào cũng có" trong chữ quảng bá; dùng cách nói "tra hàng chục nghìn từ".
- **Kích thước**: mục tiêu gói offline tổng ≤ ~25 MB nén, chia mảnh tải lười; báo cáo kích thước thực sau khi build và đề xuất cắt nếu vượt.

**Tìm kiếm theo từng ngôn ngữ (`normalize.js`):**
- **EN**: không phân biệt hoa thường/dấu; đưa về dạng gốc (lemma: *running → run*, *children → child*); chịu lỗi chính tả nhẹ (khoảng cách sửa ≤ 2); hỗ trợ cụm từ.
- **JA**: tìm bằng kanji, hiragana, katakana hoặc romaji; chuyển katakana ↔ hiragana, nửa/toàn chiều rộng; xử lý biến cách động từ/tính từ về dạng từ điển (食べた → 食べる).
- **KO**: tìm bằng Hangul hoặc romanization; tách/ghép jamo để gợi ý khi đang gõ; bỏ đuôi ngữ pháp thường gặp (먹었어요 → 먹다); dùng `compositionend` để không tra khi IME còn đang ghép chữ.
- **Tra ngược theo nghĩa**: gõ tiếng Việt/Anh (ngôn ngữ giao diện) → ra từ EN/JA/KO tương ứng.
- Tự nhận biết ngôn ngữ của từ khoá theo bảng chữ (Latin / kana-kanji / Hangul); có bộ lọc "EN | JA | KO | Tất cả".
- Gợi ý ngay khi gõ (debounce ~150 ms), tối đa 8 gợi ý, điều hướng bằng bàn phím.

**Dữ liệu & hiệu năng:**
- Gói từ điển chia mảnh theo ký tự đầu/nhóm kana/Hangul, **tải lười từng mảnh**, mỗi mảnh ≤ ~1–2 MB nén; lưu cache bằng service worker; trang chủ KHÔNG tải gói từ điển cho đến khi người dùng bấm vào ô tìm.
- `data/dict/` là tệp SINH TỰ ĐỘNG (kèm `data/dict/LICENSES.txt` do bộ sinh ghi) (không tính giới hạn dòng, không sửa tay); bộ sinh nằm ở `scripts/ngoaingu/build-dict.js`.
- **Giấy phép** (CC BY-SA yêu cầu ghi công + chia sẻ tương tự cho phần dữ liệu từ điển được phân phối lại; mã nguồn trang không bị ràng buộc, nhưng gói `data/dict/` phải ghi rõ giấy phép): chỉ dùng nguồn cho phép dùng lại (kiểm điều khoản từng nguồn); thực hiện ghi công và "chia sẻ tương tự" nếu giấy phép yêu cầu; trang **Nguồn dữ liệu** liệt kê nguồn + giấy phép. Không cào dữ liệu từ từ điển thương mại hoặc từ trang của đối thủ.

**Kiểm thử bắt buộc (GĐ 4b):** bộ ≥ 300 từ thử cho mỗi ngôn ngữ (từ thông dụng, từ hiếm, dạng chia, sai chính tả, romaji/romanization, tiếng Việt tra ngược) → tỷ lệ có kết quả hoặc gợi ý ≥ 95%, không có lần nào lỗi trắng; đo độ trễ tìm kiếm trung vị < 200 ms sau khi mảnh đã tải.

## 6. Quy tắc nội dung & pháp lý
- Không bịa số liệu, đánh giá, logo đối tác, giá. Ví dụ điểm trong minh hoạ phải gắn nhãn "Mẫu minh hoạ".
- Nội dung JA/KO cần người bản ngữ duyệt: JA dùng thể です/ます, KO dùng 해요체 nhất quán; độ dài chữ khác nhau → layout không được vỡ.
- Quyền riêng tư: nói rõ micro chỉ dùng khi bấm, mặc định không gửi âm thanh đi đâu (nếu không có backend); liên kết Privacy Policy.

### 6.1 Ngôn ngữ giao diện EN/VI — giống landing có sẵn (`landing/index.html`, `landing/en/`, `landing/lp/landing.js`)
- **Hai bản HTML tĩnh đầy đủ** (VI ở `landing/ngoaingu/`, EN ở `landing/en/ngoaingu/`), KHÔNG dựng chữ bằng JS. Bản VI là mặc định.
- `<body data-lang="vi|en">`; `<html lang>` đúng từng bản; `hreflang` vi/en/x-default + `canonical`; title/description/`og:` riêng.
- Công tắc ngôn ngữ là **liên kết** `<a class="lang" hreflang href data-set-lang="en|vi">EN</a>` ở header và footer (hoạt động không cần JS).
- JS nhỏ (theo mẫu `landing.js`): bấm công tắc thì lưu `localStorage["lang"]` (`"vi"|"en"`); lần đầu vào bản khác với lựa chọn đã lưu thì tự `location.replace` sang bản đó (trừ `?nolang`); giữ vị trí cuộn khi đổi ngôn ngữ (`sessionStorage`).
- Nội dung hai bản **cùng thứ tự khối** (`main > section`, `footer.foot`) để giữ vị trí cuộn.
- Bài học (EN/JA/KO) tải bằng JS từ `data/`, nhưng chữ hướng dẫn/phản hồi lấy theo `data-lang`: `i18n/vi.json`, `i18n/en.json` (chỉ cho phần động trong khu học). Chữ tĩnh của trang nằm trong HTML.
- Bản dựng: viết khung `scripts/ngoaingu/tpl.html` + `i18n/*.json`, `node scripts/ngoaingu/build.js` sinh hai HTML; không sửa tay HTML sinh ra.

## 7. Thiết kế
### 7.1 Giao diện sáng/tối — giống landing có sẵn
- **Màu lấy từ `/shared/theme.css`**, không tự đặt bảng màu mới. Đặt `<html data-app="hub">` (trung tính, như landing Play Hub); token: `--bg --card --ink --ink2 --muted --accent --on-accent --panel --line --shadow`. Chỉ thêm tệp `ngoaingu.css` cho phần riêng, không lặp lại token.
- **Chống nháy theme**: đặt ngay trong `<head>` đoạn script như `landing/index.html`: đọc `localStorage["theme"]` (`"dark"|"light"`), nếu không có thì theo `prefers-color-scheme`; gán `document.documentElement.dataset.theme`. Dùng CHUNG khoá `"theme"` với toàn site.
- **Nút đổi**: `<button class="ico" id="themeBtn" aria-label=…>` (biểu tượng trăng) ở header + mục trong menu ☰ (`data-theme-toggle`); click đảo `data-theme` và lưu `localStorage`.
- Hai thẻ `<meta name="theme-color">` cho sáng (`#F6F4F1`) và tối (`#12141F`) theo `prefers-color-scheme`.
- Luật CSS tối: viết dạng `html[data-theme=dark] .x{…}`; thẻ trong tối dùng nền mờ `rgba(27,30,47,.72)` + `backdrop-filter`, nút chính chữ `#12141F` nền gradient accent, focus ring trắng; chữ trên nút accent sáng phải đạt tương phản ≥ 4.5:1 (xem ghi chú đầu `landing.css`).
- Phông: `/shared/fonts.css` (Inter, có tiếng Việt); thêm Noto Sans JP/KR **chỉ khi** trang có chữ JA/KO, tải lười.
- Bố cục/thành phần tái dùng từ `landing/lp/landing.css` (`.wrap`, `.top`, `.hero`, `.sec`, `.feat`, `.faq`, `.btn`, `.steps`): đọc tệp đó trước, nếu cần mở rộng thì viết `ngoaingu.css` riêng ≤ 400 dòng; không sao chép CSS dài.
- Menu mobile ☰ và thanh CTA dính: tái dùng `popMenu` trong `landing.js` hoặc dùng chung tệp, không viết lại.
- Mục tiêu kiểm: ảnh chụp trang mới cạnh `landing/index.html` (cả sáng và tối) nhìn cùng một họ giao diện.
- Font có CJK (Noto Sans JP/KR) qua `font-display: swap`; tránh chữ cắt dòng xấu (`word-break: keep-all` cho KO, `line-break: strict` cho JA).
- Mobile-first, không cuộn ngang; mục tiêu chạm ≥ 44px; hỗ trợ `prefers-reduced-motion`.
- Hiệu năng: Lighthouse Performance ≥ 90, A11y ≥ 95, ảnh SVG/WebP, không thư viện nặng.

## 8. Quy trình thực hiện (giai đoạn + cổng kiểm)
| GĐ | Việc | Cổng kiểm |
|---|---|---|
| 1 | Đọc kỹ mục 0 (độc lập), mục 1–2, hỏi lại Q1–Q5 nếu thiếu; lập `CHECKLIST.md` | Checklist có đủ mục 3–7 |
| 2 | Đọc `landing/index.html`, `lp/landing.css`, `lp/landing.js`, `shared/theme.css`; khung tệp + `build.js` + i18n en/vi chỉ có Header/Hero | Sinh đủ 2 trang VI/EN; nút sáng/tối + EN/VI chạy, không nháy theme; `check-i18n.js` pass; ảnh cạnh `landing/index.html` cùng họ giao diện (sáng + tối) |
| 3 | Dựng các section tĩnh (4→11 trừ khu học) | Xem ảnh chụp 2 bản (VI/EN) × 2 theme (sáng/tối) × (mobile 390px, desktop 1280px) |
| 4 | Khu học: engine + lessons EN/JA/KO + speech + scoring + progress | Chạy trọn 1 phiên cho MỖI ngôn ngữ bằng gõ chữ (có IME) và bằng micro; tải lại còn tiến độ từng ngôn ngữ |
| 4b | Từ vựng: duyệt chủ đề + tìm kiếm + build-dict + nguồn dữ liệu | Bộ thử ≥ 300 từ/ngôn ngữ đạt ngưỡng mục 5b; tìm được khi gõ bằng IME; tìm offline được sau lần tải đầu; từ hiếm gọi được API dự phòng và có cache; trang Nguồn dữ liệu có đủ giấy phép; báo cáo kích thước gói |
| 5 | SEO, hreflang, a11y, hiệu năng | Lighthouse đạt ngưỡng mục 7; điều hướng bằng bàn phím được |
| 6 | Tổng kiểm | Quét chuỗi cấm ở mục 0 = 0; không còn chuỗi cứng trong HTML/JS; không tệp vượt giới hạn dòng; báo cáo việc còn `TODO` |

Kiểm tra bằng trình duyệt thật (puppeteer + Chrome), **tự xem ảnh chụp** trước khi báo xong. Báo cáo cuối: danh sách tệp, ảnh chụp, các `TODO` (tên/linh vật cuối cùng, giá, backend AI, bài JA/KO cần người bản ngữ duyệt).

## 9. Ngoài phạm vi
Đăng nhập, thanh toán, backend AI thật (để giai đoạn sau, 5b lớp 4), app mobile, trang Terms/Privacy mới (dùng lại link cũ).
