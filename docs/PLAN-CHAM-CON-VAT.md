# Plan: chạm vào con vật thì nó phản ứng (4 thế giới động vật)
User đồng ý 2026-12-24 ("oki bạn cứ ghi vào plan"). Trạng thái: CHƯA LÀM, xếp hàng sau B2 (tiêu đề + phụ đề Đại Dương).
Vì sao: bé khám phá bằng cách chạm. Hiện ngoài biển chạm là mở phim ngay (dd-ui.js, scene.pick); trong phim chạm không có gì.

## Luật
- Phản ứng theo tập tính thật, có nguồn (trường dữ liệu trong species.json: `react:{kind, text{vi,en}, source}`), không hardcode id. Chưa có nguồn thì chỉ quay lại nhìn.
- Không làm bé sợ: cá mập, cá quỷ đen, mực khổng lồ KHÔNG lao vào máy quay; chỉ lượn vòng/nháy sáng.
- Không dạy sờ thú hoang: linh vật nhắc một lần "Ngoài biển thật, mình chỉ ngắm thôi nhé!".
- Đáp lại trong ≤100 ms; tiếng nhỏ, vào dần; tôn trọng giảm chuyển động (chỉ đổi sáng + phụ đề). Không chen ngang lời kể: phụ đề phản ứng chờ hoặc bỏ qua khi đang kể.

## Thao tác
- Cảnh chung: chạm lần 1 = phản ứng + hiện tên nhỏ + nút "Xem phim"; chạm lần 2 vào cùng con (hoặc bấm nút) = mở phim. Kéo vẫn là xoay/di chuyển.
- Trong phim: chạm vào con vật = phản ứng, 2–3 kiểu xoay vòng, nghỉ ≥1,5 s; kéo vẫn xoay máy quay.
- Có cách bằng bàn phím: nút "Chào bạn ấy" khi focus vào loài.

## Bộ phản ứng dùng chung (mô hình không có khung xương: uốn cả thân, không cử động từng chi)
dart (lách nhanh), look (quay nhìn), roll (lộn/xoay mình), ink (phun mực + lùi), color (đổi màu), glow (nháy sáng), scatter (đàn tản rồi tụ), call (tiếng thật + bong bóng), hide (nép vào vật che).

## Đợt 1: 6 loài thử (Đại Dương)
| Loài | Phản ứng | Cần kiểm nguồn |
|---|---|---|
| Cá hề | dart + hide vào hải quỳ rồi ló ra | có |
| Bạch tuộc thường | color, ink | có |
| Cá heo mũi chai | roll + call | có |
| Rùa biển xanh | look rồi bơi tiếp | có |
| Cá quỷ đen | glow, đứng xa | có |
| Đàn cá | scatter quanh ngón tay | có |

## Các bước
- [ ] C0. Tra nguồn tập tính 6 loài, viết câu phụ đề vi/en (≤12 từ)
- [ ] C1. Module chung kham-pha/engine/fauna/kp-react.js + dữ liệu
- [ ] C2. Gắn cảnh chung + phim Đại Dương, 6 loài → USER CHO BÉ THỬ, thích mới làm tiếp
- [ ] C3. Đủ 40 loài Đại Dương
- [ ] C4. Rừng Xanh, Bầu Trời, Lòng Đất
- [ ] C5. Kiểm: chạm thật trên phone, kéo không bị nhầm thành chạm, ngân sách ≤130k tam giác/≤40 lệnh vẽ, giảm chuyển động, iPhone thật
Làm cùng đợt với docs/PLAN-DAI-DUONG-AM-THANH-BE.md vì chung câu nói linh vật và luật không làm bé sợ.
