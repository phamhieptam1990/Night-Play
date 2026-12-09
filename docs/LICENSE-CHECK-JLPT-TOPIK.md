# Kiểm giấy phép nguồn JLPT / TOPIK (2026-12-09)

Chỉ là kiểm tra kỹ thuật, không phải tư vấn pháp lý. Mục "không rõ" cần người quyết định.

## 1. Tanos / Jonathan Waller (danh sách JLPT N5-N1)
- URL đã thử: http://www.tanos.co.uk/jlpt/ và https://www.tanos.co.uk/jlpt/jlpt3 -> **DNS không phân giải (trang gốc đã chết)**; không đọc được điều khoản gốc, web.archive.org bị chặn.
- Nguồn gián tiếp: https://git.pvv.ntnu.no/oysteikt/tanos-japanese-word-books/raw/branch/main/README.md: "The data is licensed as CC-BY by Jonathan Waller." Kho https://github.com/Bluskyo/JLPT_Vocabulary: "licenced under Creative Commons "BY" by Jonathan Waller". Không nêu phiên bản (3.0? 4.0?).
- Trang N3 (qua tìm kiếm): "There's no official JLPT N3 vocabulary list" -> danh sách ước lượng.
- Kết luận: **dùng được kèm điều kiện** — CC BY (không share-alike), thương mại được nếu ghi công "Jonathan Waller, tanos.co.uk/jlpt" + link giấy phép. Nhưng không xác minh được từ trang gốc (chỉ qua bên thứ ba); nên lưu bản chụp/ghi ngày và đường dẫn kho trung gian vào vocab-src/ja/SOURCES.md. Cấp mang nhãn "tham khảo", không phải chính thức.

## 2. 국립국어원
- (a) 한국어 학습용 어휘 목록 (2003, 3 mức 982/2.111/2.872 = 5.965 từ). URL: https://www.korean.go.kr/front_eng/down/down_02V.do?etc_seq=70. Trích: "공공저작물 자유이용허락 표시 기준(공공누리, KOGL) 제1 유형 조건에 따라 저작물의 출처를 구체적으로 표시한 후 이용할 수 있습니다." KOGL type 1 = ghi nguồn, thương mại và tạo phái sinh đều được. **Dùng được kèm ghi nguồn cụ thể.** Lưu ý: đây là bản 2003 với 3 mức (không phải 초급/중급/고급 A/B/C như PLAN-TOPIK nói) — cần sửa plan.
- (b) 한국어기초사전 (krdict). URL: https://krdict.korean.go.kr/kor/kboardPolicy/copyRightTermsInfo. Trích: "누구나 상업적 용도까지 포함하여 자유롭게 이용할 수 있으며..."; CC BY-SA 2.0 KR (mặc định, đa phương tiện từng tệp riêng). **Dùng được kèm điều kiện: ghi nguồn + share-alike.** Chưa tìm thấy tệp "danh sách cấp độ 초급/중급/고급" gắn riêng với giấy phép này.
- (c) 한국어교수학습샘터 "어휘 기본정보" trên data.go.kr (https://www.data.go.kr/biz/dcat/metadata/15152177.do): "출처표시, 상업적 이용금지, 변경금지 (제 4유형)". **KHÔNG dùng** cho sản phẩm thương mại. Một số bộ data.go.kr khác ghi "제한 없음" -> kiểm từng bộ.
- (d) 우리말샘: không kiểm được trong đợt này (không rõ; theo hiểu biết chung là CC BY-SA 2.0 KR nhưng chưa xác minh).
- PLAN-TOPIK nói "danh sách cấp ... phát hành theo CC BY-SA 2.0 KR": chưa chứng minh; thực tế là KOGL 1 (a) hoặc CC BY-SA (b) tuỳ tệp. Ghi đúng tệp nào lấy từ đâu.

## 3. Nguồn dùng chung
- **JMdict/EDRDG** — https://www.edrdg.org/edrdg/licence.html. Trích: "made available under a Creative Commons Attribution-ShareAlike Licence (V4.0)"; "there is NO restriction placed on commercial use"; "Software using these files does not have to be under any form of open-source licence"; sửa dữ liệu thì chỉ phát hành dưới giấy phép tương tự/tương thích; phải ghi nhận trong tài liệu/quảng bá; phải có quy trình cập nhật định kỳ. **Dùng được kèm điều kiện.** Cảnh báo share-alike: áp lên *dữ liệu phái sinh* (tệp từ vựng có nghĩa/kana trích hoặc chỉnh từ JMdict) -> các tệp JSON ja đó phải công bố CC BY-SA 4.0 (có thể vẫn đóng gói trong app đóng; mã nguồn không bị lây). Tránh trộn nội dung độc quyền (nghĩa Việt do AI soạn) vào cùng tệp dữ liệu phái sinh; tách tệp nghĩa Việt riêng để giữ quyền.
- **Tatoeba** — https://tatoeba.org/en/terms_of_use. Trích: "default Creative Commons Attribution 2.0 France license (CC-BY 2.0 FR)"; "only allowed if the name of the author is cited"; một số câu do người đóng góp đặt điều kiện khác (nhất là audio). **Dùng được kèm điều kiện:** ghi tên tác giả từng câu (hoặc trang ghi công trỏ tới danh sách), chỉ dùng câu, không dùng audio; lọc câu có giấy phép khác. Không share-alike.
- **OpenSubtitles frequency ko (hermitdave/FrequencyWords)** — https://github.com/hermitdave/FrequencyWords. Trích: "MIT License for code. CC-by-sa-4.0 for content." Dữ liệu sinh từ OpenSubtitles2016/2018 (OPUS). Bản thân phụ đề không có giấy phép rõ (HF dataset card: "unknown"; OPUS chỉ có thủ tục takedown). **Không rõ ở mức gốc; chỉ dùng được kèm điều kiện** vì danh sách tần suất (số đếm từ) là dữ liệu thống kê, rủi ro thấp, nhưng CC BY-SA 4.0 áp lên tệp tần suất và phái sinh. Phương án thay thế sạch hơn: tự đếm tần suất từ Tatoeba/Wikipedia ko (CC BY-SA) hoặc dùng Wiktionary Frequency list ko.

## Cảnh báo CC BY-SA tổng hợp
Share-alike áp lên dữ liệu phái sinh, không lây sang mã app. Hệ quả: bộ dữ liệu từ vựng (tệp tsv/json sinh từ JMdict, krdict, FrequencyWords) phải công bố công khai cùng giấy phép + ghi công, tách thành tệp riêng trong data/dict/ và liệt kê ở nguon-du-lieu + LICENSES.txt. Nội dung độc quyền (nghĩa Việt, ví dụ AI soạn) để tệp khác, không trộn.

## Đề xuất
- **Nhật: Phương án A** (danh sách Waller CC BY, nhãn "cấp tham khảo") — điều kiện: ghi công, lưu SOURCES.md với bằng chứng giấy phép vì trang gốc đã chết; nghĩa/kana từ JMdict theo CC BY-SA. Nếu chủ dự án ngại nguồn gián tiếp -> B (cắt theo cờ tần suất JMdict, cũng CC BY-SA).
- **Hàn: Phương án A với danh sách 학습용 어휘 2003 (KOGL 1, 5.965 từ, 3 mức)**, tách thành 6 cấp bằng tần suất (B) trong từng mức. Không dùng bộ data.go.kr loại 4. Cần sửa PLAN-TOPIK (3 mức, không phải 초/중/고 A/B/C; giấy phép KOGL 1 chứ không CC BY-SA). Xác minh thêm tệp thật khi tải và ghi URL + ngày.
