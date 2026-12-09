# Kiểm kê từ vựng tiếng Anh + CEFR (D3) — 2026-12-09

## Trước D3
- Từ điển tra cứu `data/dict/en-*.json`: 57.925 từ EN (IPA + nghĩa Anh, từ Wiktionary/kaikki.org, CC BY-SA 4.0; chọn từ theo google-10000-english). KHÔNG có nghĩa Việt, KHÔNG có cấp CEFR. Ví dụ Việt: Tatoeba (CC BY 2.0 FR).
- Chủ đề tự soạn `data/vocab/topics.json`: 24 chủ đề × 20–25 từ = 540 từ EN, có nghĩa Việt, không có cấp.
- Từ vựng bài học `data/course/en/{a1,a2,b1,b2}.json`: 120/100/100/100 từ có nghĩa Việt + IPA + ví dụ (theo cấp của khoá); prep IELTS/TOEIC 60+60.
- Tức là ~1.100 từ có nghĩa Việt, chỉ ~420 gắn cấp (theo bài học).

## Sau D3 (dữ liệu mới)
| Cấp | Số từ | Mục tiêu |
|---|---|---|
| A1 | 600 | ~500 |
| A2 | 1.000 | ~1.000 |
| B1 | 1.400 | ~1.500 |
| B2 | 1.000 | ~1.000 |
| C1 | 700 | phần còn lại |
| C2 | 300 | — |
| Tổng | 5.000 | 5.000 |
Chủ đề IELTS: 25 chủ đề, 1.154 từ/cụm band 6–8 (≥44/chủ đề), mỗi chủ đề 4–6 ý tưởng + 6 câu mở đoạn (3 Nói, 3 Viết).

## Nguồn và giấy phép
- Cấp CEFR: CEFR-J Vocabulary Profile 1.5 (Tono Lab, TUFS; dùng thương mại được nếu ghi nguồn) + Octanove Vocabulary Profile C1/C2 1.0 (CC BY-SA 4.0). Chép nguyên tệp nguồn ở `scripts/ngoaingu/vocab-src/`. Không dùng Oxford 3000/5000, Kelly (NC).
- Thứ tự trong cấp: google-20k tần suất. IPA: dict (Wiktionary, tự động).
- Nghĩa Việt, ví dụ, chủ đề IELTS: soạn mới bằng AI (`vocab-src/en-vi/*.tsv`, `vocab-src/ielts/*.json`), nhãn `review:"draft"`. Từ có sẵn nghĩa Việt từ bài học thì dùng lại.
- Cần ghi công trang "Nguồn dữ liệu" (CEFR-J, Octanove) — CHƯA thêm vào trang đó (tệp đang bị làn khác sửa).

## Bộ sinh / kiểm
`node scripts/ngoaingu/build-vocab-cefr.js work|build` · `build-vocab-ielts.js` · `check-vocab-cefr.js` → `data/vocab/en-cefr/` (mảnh 250 từ, index.json) và `ielts-topics/`.
Chọn từ: mỗi cấp lấy theo hạng tần suất, chỉ từ có IPA trong dict; 1 mục/từ (cấp thấp nhất, loại từ theo CEFR-J).

## Việc còn lại / cần người rà
- Rà nghĩa Việt + ví dụ (đặc biệt từ nhạy cảm/hiếm: gay, sex, slave, terrorist…, pos lệch như enviable/slack), IPA tự động (Anh/Mỹ lẫn).
- Chưa có thêm cụm/từ nhiều chữ (CEFR-J có cụm, bỏ vì không có IPA); có thể thêm ~3.000 từ B2–C2 còn lại trong danh sách nguồn (tổng nguồn ~8.500).
- Chưa nối với "+ Ôn tập" (làn B), chưa nối sang từ điển tra (gắn nhãn cấp trên thẻ).
