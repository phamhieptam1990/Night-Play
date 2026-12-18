# Mẫu bài Tin học chuẩn (rút từ lớp 10: B1, B4, B13)

Đọc cùng docs/TINHOC-FORMAT.md. Kiểm: `node scripts/ngoaingu/check-tinhoc-lessons.js [lớp|all] [--warn]` (phải ra "✓"), rồi `check-tinhoc-config.js`.

## Trường bắt buộc (`lessons/bNN.js`)
| Trường | Quy tắc | Giới hạn (bộ kiểm) |
|---|---|---|
| dòng 1 | Chú thích: số bài, chủ đề, "Diễn đạt lại theo SGK…; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md" | tệp <= 400 dòng |
| `TH.defineLesson("bNN", {…})` | id trùng tên tệp | |
| `head: [đậm, nhấn]` | đậm = chủ đề kết thúc bằng ":", nhấn = ý chính | mỗi phần <= 40 ký tự |
| `hero` | `/tinhoc/lop-N/img/hero/bNN.webp` (có tệp) | WebP <= 60KB |
| `title` | GIỐNG HỆT tên bài trong `config.js` | <= 90 |
| `fox` | 1 câu rủ làm, kết thúc bằng "nào!" hoặc câu mời thử | <= 100 |
| `tabs` | 1-3 widget; mỗi tab `{name, label, params, info}`; `name` có `engine/widgets/<name>.js` và có trong `config.widgets` | label <= 16 (bắt buộc khi > 1 tab) |
| `tabs[i].info` | 2-3 thẻ huy hiệu `{t, x, sel}`; `sel` là bộ chọn CSS có thật trong widget | t <= 8 chữ, x <= 90 |
| `missions` | 3-9 nhiệm vụ, tăng dần: thao tác -> thao tác có thẻ -> 1-2 câu hỏi nhanh | xem dưới |
| `cards` | `[]` được; thẻ bật khi chạm đúng thứ `{when:{type,…}, title, text}` | title <= 40, text <= 180 |

## Nhiệm vụ
`{ tab, text, hint, when | ask, say, card? }` (đúng MỘT trong `when`/`ask`).
- `tab`: chỉ số trong `tabs`. `text` <= 90 (câu lệnh việc làm, không giảng), `hint` <= 90 (chỉ nơi thao tác), `say` <= 80 (lời cáo khi xong).
- `when`: khớp sự kiện widget phát (xem mục "Sự kiện hiện có" trong FORMAT; bộ kiểm chặn `when.type` sai cho 7 widget cũ). Dạng: `{type:"value", v:19}`, `{type:"change", key:"r", r:{gte:0.5}}`.
- `ask`: `{type:"num", label, answer:"110101"}` (answer là CHUỖI); `{type:"choice", options:[2-5 chuỗi khác nhau], answer:<CHỈ SỐ từ 0>}`; `{type:"tf", answer:true|false}`. label <= 30, option <= 40.
- `card` (tùy chọn): `{title <= 40, text <= 180}`; mỗi bài 2-4 thẻ, mỗi thẻ 1-2 câu, diễn đạt lại bằng lời mình.
- Bài mẫu: B1 = 6 nhiệm vụ (3 chạy ví dụ, 1 chạm bậc, 2 hỏi số); B4 = 6 (2 công tắc, 2 chia 2, 1 cộng, 1 hỏi số) + 2 `cards`; B13 = 7 (2 kéo thanh, 1 kéo hình, 3 nút chế độ, 1 hỏi choice) + 3 `cards`.

## Hero
Mỗi bài có `img/hero/bNN.svg` (nguồn) + `bNN.webp` (<= 60KB, dùng trong thẻ chiến thắng). Dùng đường tuyệt đối `/tinhoc/lop-N/img/hero/bNN.webp`.

## Lỗi hay gặp
- `answer` choice là chữ thay vì chỉ số; `num` viết số thay vì chuỗi.
- `tab` nhiệm vụ lệch sau khi thêm/bớt tab; widget dùng trong bài nhưng quên khai trong `config.widgets` (và `READY` chưa thêm số bài).
- `title` không khớp mục lục; quên `head`/`hero`; `info.sel` trỏ selector không tồn tại (thẻ huy hiệu không hiện).
- `when.type` gõ sai tên sự kiện (nhiệm vụ không bao giờ xong); nhiệm vụ cuối là câu hỏi mà tab cần thao tác trước đó mà hint không nói.
- Chép nguyên văn SGK (phải diễn đạt lại); dùng đoạn lí thuyết dài thay vì 1 câu cáo + thẻ; nhiều trắc nghiệm chữ thay vì làm trên widget.
- Dòng dài > 200 ký tự (B1/B4/B13 đang vi phạm ở chú thích dòng 1, `info`, `tabs`; bộ kiểm chỉ cảnh báo với `--warn`): bài mới nên xuống dòng từng thẻ `info`.
