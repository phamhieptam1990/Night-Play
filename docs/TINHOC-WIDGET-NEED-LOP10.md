# Nhu cầu widget Tin học lớp 10 (34 bài, từ docs/tinhoc-notes/lop10/bNN.md mục 6)

Ký hiệu: ĐC = đã có (pipe units bits divide2 binadd shapes star); ĐL = đang làm (sortmatch quiz-pick keyboard mouse maze pyrun trace); MỚI = cần viết. Quy ước: sortmatch = kéo thả phân loại/xếp thứ tự/ghép; quiz-pick = trắc nghiệm/chọn tình huống có giải thích.

## Bảng bài x widget
| Bài | Widget chính | Widget MỚI cần thêm |
|---|---|---|
| 1 | ĐC pipe, units; sortmatch (thiết bị số/không số) | calc (số ảnh vừa thẻ) |
| 2 | sortmatch (4 lĩnh vực), quiz-pick | timeline (4 cuộc CM, mốc 1957-1992), calc (thanh tỉ trọng tri thức), reveal |
| 3 | sortmatch (phân loại kiểu dữ liệu), quiz-pick | charcode (ASCII, UTF-8, 7/8 bit/Unicode) |
| 4 | ĐC bits, divide2, binadd | (mã thuận/bù 1/bù 2: thêm tab `twos` hoặc tham số bits; 1 bài) |
| 5 | quiz-pick | truth (bảng chân trị, mạch K1/K2, AND/OR 8 bit, vùng tô p/q) |
| 6 | quiz-pick, sortmatch | color (RGB, độ sâu màu), calc (bit-rate, CD), wave (lấy mẫu; 1 bài) |
| 7 | sortmatch, quiz-pick, mouse | stepguide (checklist thực hành), reveal (nút điện thoại, cây tệp) |
| 8 | sortmatch (LAN/Internet, SaaS/PaaS/IaaS), quiz-pick | netmap (HUB/Switch/Router, IoT), calc (thuê bao), reveal |
| 9 | quiz-pick (tình huống), sortmatch (virus/worm/trojan) | timeline (Melissa/WannaCry), reveal (quét Defender), pwcheck (mật khẩu; có thể gộp quiz-pick) |
| 10 | quiz-pick, keyboard | reveal (cây học liệu, thẻ học liệu), phần dịch/đếm ký tự: calc kiểu văn bản |
| 11 | sortmatch (vi phạm luật/đạo đức, quyền tác giả), quiz-pick | timeline (văn bản pháp luật), reveal |
| 12 | sortmatch (Inkscape/GIMP), quiz-pick | vecedit (bitmap vs vectơ phóng to, sắp lớp), stepguide (bông hoa, quốc kì), reveal |
| 13 | ĐC star, shapes | stepguide (logo, cây, quả cầu), color (gradient) |
| 14 | quiz-pick | vecedit (điểm neo, nút, chữ theo đường), stepguide |
| 15 | quiz-pick | stepguide (tờ rơi 7 bước), color (gradient), calc (px xuất PNG), vecedit (Union/Difference đã có ở shapes) |
| 16 | pyrun, quiz-pick | (không) |
| 17 | pyrun, trace | (không; tên biến hợp lệ: pyrun) |
| 18 | pyrun, quiz-pick | (không) |
| 19 | pyrun, trace, sortmatch (sơ đồ rẽ nhánh) | truth (and/or/not), calc (tiền điện theo bậc), |
| 20 | trace, pyrun | cells (lưới số bội/ước, thanh range) |
| 21 | trace, pyrun, sortmatch (3 cấu trúc) | cells (lưới chữ cái) |
| 22 | pyrun, trace | cells (ô chỉ số, append/del, IndexError) |
| 23 | trace, pyrun | cells (insert/remove/in) |
| 24 | pyrun, trace | cells (xâu như hàng ô, in) |
| 25 | pyrun | cells (split/join/find) |
| 26 | pyrun, trace | (không) |
| 27 | pyrun, sortmatch (tham số/đối số) | (không) |
| 28 | pyrun, trace | scope (bản đồ phạm vi biến; có thể mở rộng trace) |
| 29 | pyrun, sortmatch (loại lỗi) | reveal (bảng mã lỗi) |
| 30 | trace (bước, điểm dừng), pyrun | (không) |
| 31 | trace, pyrun | (không) |
| 32 | pyrun, sortmatch (sắp tên) | calc (trọng lượng hành tinh) |
| 33 | sortmatch, quiz-pick | reveal (phần mềm, kĩ năng, lộ trình) |
| 34 | sortmatch (7 bước quy trình, tố chất), quiz-pick | reveal (vị trí việc làm), flow vòng bảo trì (dùng sortmatch) |

Không cần cho lớp 10: sheet, doc, slides, html, web, sql, search, safety, blocks, flow riêng (các lớp khác).

## Widget MỚI xếp theo số bài dùng
| # | Widget | Bài | Số bài | Việc | Độ phức tạp |
|---|---|---|---|---|---|
| 1 | reveal [CÓ 2026-12-18] (danh sách thẻ chạm để xem chi tiết, có sự kiện "xem đủ") | 2,7,8,9,10,11,12,29,33,34 | 10 | chạm item -> hiện mô tả/ví dụ; nhiệm vụ "xem đủ n thẻ" | thấp |
| 2 | calc [CÓ 2026-12-18] (máy tính tham số: ô số/thanh trượt + công thức + bậc) | 1,2,6,8,10,15,19,32 | 8 | khai công thức trong params; hiện từng bước | thấp-vừa |
| 3 | stepguide [CÓ 2026-12-18] (thực hành từng bước, ảnh mô phỏng, tick) | 7,12,13,14,15 | 5 | danh sách bước + hình SVG mỗi bước + "làm xong" | thấp |
| 4 | cells [CÓ 2026-12-19] (ô có chỉ số cho danh sách/xâu/lưới + thao tác) | 20,21,22,23,24,25 | 6 | append/del/insert/remove/in/split/join, IndexError, tô sáng | vừa-cao |
| 5 | timeline [CÓ 2026-12-18] (trục mốc, đoán trước/xem sau) | 2,9,11 | 3 | trục chạm + đoán năm | thấp |
| 6 | truth [CÓ 2026-12-18] (bảng chân trị, mạch công tắc, AND/OR bit, vùng tô) | 5,19 | 2 | 3 tab con (bảng, mạch, vùng p/q) | vừa |
| 7 | color [CÓ 2026-12-19] (RGB 3 thanh + mã nhị phân, độ sâu, gradient) | 6,13,15 | 3 | thanh trượt + swatch + mã 8 bit | vừa |
| 8 | vecedit [CÓ 2026-12-19] (phóng to bitmap/vectơ, lớp, điểm neo/nút, chữ theo đường, xuất PNG px) | 12,14,15 | 3 | SVG thuần, chạm + nút to, 5 chế độ `tools` | cao |
| 9 | charcode (tra ASCII/UTF-8, 7/8 bit/Unicode) | 3 | 1 | ô gõ -> mã thập/nhị phân, số byte | thấp |
| 10 | netmap (sơ đồ mạng, gói tin LAN/Internet, IoT) | 8 | 1 | SVG tương tác + hoạt cảnh | vừa |
| 11 | scope (bản đồ phạm vi biến) | 28 | 1 | hoặc mở rộng trace | vừa |
| 12 | wave (lấy mẫu sóng âm) | 6 | 1 | canvas | vừa |

## Đề xuất làm tiếp (6-8 widget, thứ tự)
1. reveal (10 bài, thấp). 2. calc (8 bài, thấp-vừa). 3. stepguide (5 bài, thấp). 4. cells (6 bài lập trình, vừa-cao; phối hợp trace/pyrun để dùng chung bộ máy chạy Python). 5. timeline (3 bài, thấp). 6. color (3 bài, vừa). 7. truth (2 bài nhưng nền cho lớp khác, vừa). 8. vecedit (3 bài, cao; làm sau cùng, bài 12-15 tạm dùng shapes/star + stepguide + reveal).
Để sau/gộp: charcode, netmap, scope, wave (1 bài mỗi widget: B3 dùng sortmatch + quiz-pick tạm; B28 mở rộng trace; B8 sortmatch + reveal; B6 dùng color + calc).
Với 1-4 (tổng 29 lượt dùng) + ĐL, có thể viết xong ~28 bài; còn B5, B6, B12, B14 chờ truth/color/vecedit.
