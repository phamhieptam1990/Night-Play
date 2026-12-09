# CHỐT CUỐI: Từ vựng theo cấp JLPT (Nhật) + TOPIK (Hàn)

Bản này thắng mọi chỗ khác nhau giữa hai plan chi tiết: [PLAN-NGOAINGU-JLPT.md](PLAN-NGOAINGU-JLPT.md) và [PLAN-NGOAINGU-TOPIK.md](PLAN-NGOAINGU-TOPIK.md). Hai plan đó vẫn là tài liệu chi tiết (dữ liệu, nguồn, quy trình); chỉ khi mâu thuẫn mới theo bản này. Người chốt: Claude (quản lý), theo yêu cầu "không hỏi lại".

## Quyết định hợp nhất

1. **Một khung chung, không hai module riêng.** Làm `js/vocab/level-pack.js` (cấu hình theo bộ cấp: id tab, nhãn, danh sách cấp, đường dẫn dữ liệu, ngôn ngữ giọng đọc, hàm dựng một dòng từ). CEFR (en), JLPT (ja), TOPIK (ko) đều là cấu hình của khung này. `vocab-cefr.js` chỉ giữ phần riêng IELTS + cấu hình CEFR. Bỏ đề xuất `vocab-jlpt.js` riêng của plan JLPT; giữ `ruby.js` và `level-info-ja/ko.js`, `css/vocab-jlpt.css` / `vocab-topik.css` nhỏ cho chữ riêng.
2. **Sửa `vocab-ui.js` MỘT lần, theo bảng tab theo ngôn ngữ:** en → cefr + ielts; ja → jlpt; ko → topik; all → cefr + ielts (như cũ). Khi đổi bộ lọc mà tab hiện tại không thuộc bảng mới thì về "Tổng quan". Hiện tại (đã deploy) chỉ ẩn cefr/ielts khi ja/ko; việc bật lại là bước của giai đoạn giao diện.
3. **Số từ:** JLPT N5 700 / N4 700 / N3 1.100 / N2 1.000 / N1 1.000 (4.500). TOPIK 1 700 / 2 1.000 / 3 1.000 / 4 1.000 / 5 700 / 6 600 (5.000). Nhãn luôn ghi "cấp tham khảo/ước lượng", không dùng logo hay tên chính thức như danh sách chính thức.
4. **Dữ liệu:** `data/vocab/ja-jlpt/` và `data/vocab/ko-topik/`, cùng dạng index.json + shard 250 mục như `en-cefr/`, toàn bộ `review:"draft"`. Trường theo từng plan (ja: w, r, ro, lvl, pos, vi, ex, exF, exVi; ko: w, lvl, pos, rom, vi, ex, exVi, hanja?). Romaji/romanization do thuật toán sinh, không để AI viết.
5. **Giấy phép là cổng cứng:** giai đoạn 0 của mỗi ngôn ngữ phải xác minh nguồn (Tanos/Waller cho Nhật; 국립국어원 cho Hàn) TRƯỚC khi viết mã. Nếu không rõ → dùng phương án B (cắt cấp theo tần suất JMdict / OpenSubtitles ko). Ghi công vào `nguon-du-lieu` và `data/dict/LICENSES.txt`; kiểm `git status` tệp đó trước khi sửa.
6. **Giọng đọc:** Nhật đọc trường kana `r`, Hàn đọc `w`; chỉ phát khi người dùng bấm (không tự phát; xem quy tắc arcade/TTS).
7. **Giao diện/tương phản:** thẻ cấp dùng lại `.vcf-lvcard` nên `css/active-light.css` đã phủ trạng thái đang chọn ở theme sáng; không viết màu `.on` riêng. Chạy `scripts/check-contrast.js` đến khi ✓; chụp 390×844 và 1280×800, sáng + tối.
8. **Tệp:** JS/CSS ≤ 400 dòng; tệp sinh có bộ sinh ở `scripts/ngoaingu/` (build-vocab-jlpt.js, build-vocab-topik.js, check-*, vocab-*-lib.js, romanize-ko.js + test).

## Thứ tự làm (chốt)

| Bước | Việc | Xong khi |
|---|---|---|
| A | Khung `level-pack.js` + chuyển CEFR sang khung, KHÔNG đổi hành vi (tab EN y như cũ) | Trang EN giống hệt trước, 2 theme |
| B0 | Xác minh giấy phép nguồn Nhật và Hàn (làm song song) | Ghi kết luận + phương án A/B vào đầu mỗi plan |
| B1 | Bộ sinh + N5 (700) và TOPIK 1 (700) thử nghiệm | check-*.js ✓, mẫu 30 từ/ngôn ngữ đọc hợp lý |
| C | Bật tab "Theo cấp JLPT"/"Theo cấp TOPIK" trong vocab-ui.js (bảng tab theo ngôn ngữ) | Lọc ja/ko thấy tab; đổi bộ lọc không văng |
| D | Kiểm trình duyệt thật + tương phản, rồi deploy đợt 1 (N5 + TOPIK 1) | Ảnh đã tự xem, không lỗi |
| E | Soạn các cấp còn lại theo đợt: JLPT N4,N3 → N2,N1; TOPIK 2 → 3-4 → 5-6 | Mỗi đợt qua check + deploy |
| F | Ghi công, rà người bản ngữ (xuất tsv), nối sổ từ/ôn tập; TOPIK nối khoá luyện thi (tuỳ chọn) | Gỡ nhãn nháp CHỈ khi có người bản ngữ duyệt |

## Kết luận giấy phép (B0, xem [LICENSE-CHECK-JLPT-TOPIK.md](LICENSE-CHECK-JLPT-TOPIK.md))
- **Nhật: chọn phương án B** (cắt 5 cấp theo cờ tần suất JMdict nf01–nf48/news/ichi, CC BY-SA 4.0). Lý do: trang gốc Tanos/Waller đã chết, chỉ xác minh gián tiếp, nên không dựa vào. Hệ quả: tệp từ vựng sinh từ JMdict (w, r, pos, nghĩa gốc) phải công bố CC BY-SA 4.0 + ghi công; nghĩa Việt và ví dụ AI soạn tách thành trường riêng. Mã app không bị lây share-alike.
- **Hàn: chọn phương án A** với danh sách 한국어 학습용 어휘 (국립국어원, 2003, 5.965 từ, 3 mức, KOGL loại 1: dùng thương mại + phái sinh được nếu ghi nguồn). Chia 3 mức thành 6 cấp TOPIK bằng tần suất trong mỗi mức. **KHÔNG dùng** bộ 한국어교수학습샘터 trên data.go.kr (cấm thương mại). Sửa PLAN-TOPIK: danh sách là 3 mức (không phải 초/중/고 A/B/C), giấy phép KOGL 1 (không phải CC BY-SA).
- **Tatoeba** chỉ dùng câu (CC BY 2.0 FR), lọc giấy phép, ghi tên tác giả từng câu. **Tần suất OpenSubtitles ko**: không phụ thuộc, thay bằng tự đếm từ Tatoeba/Wiktionary nếu cần.
- Đây là kiểm tra kỹ thuật, không phải tư vấn pháp lý.

## Việc cần người thật (agent không làm thay được)
- Xác nhận giấy phép nếu điều khoản mơ hồ.
- Người bản ngữ Nhật/Hàn rà bản nháp trước khi bỏ nhãn "nháp".

## Checklist
- [x] A. Khung level-pack.js, CEFR chuyển sang khung (đã thử Chrome thật, 6 cấp + 60 từ; chưa deploy)
- [x] B0. Xác minh giấy phép Nhật → phương án B (JMdict)
- [x] B0. Xác minh giấy phép Hàn → phương án A (학습용 어휘, KOGL 1)
- [x] B1. Bộ sinh + N5
- [x] B1. Bộ sinh + TOPIK 1
- [x] C. Bật tab theo ngôn ngữ
- [x] D. Kiểm + deploy đợt 1 (v2026.12.09-3)
- [ ] E. Các cấp còn lại (Nhật)
- [ ] E. Các cấp còn lại (Hàn)
- [ ] F. Ghi công + rà + nối sổ từ
