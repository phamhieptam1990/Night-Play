# Trượt nước (Khu Chợ, đài phun nước) — checklist
Ý user (2026-12-01): game trượt nước khéo léo, không thì rớt xuống đường trượt; ăn sao, v.v. Chạm đài phun nước ngoài cảnh Khu Chợ để chơi.
- [x] Thiết kế: kéo ngang để lái, đường trượt cong, hố = rớt (mất tim), sao = +xu, cổng từ vựng (nghe "Catch the apple!" → lái qua đúng hình)
- [x] js/80-slide-track.js (sinh đường + vật thể), 81-slide-play.js (vòng lặp canvas), 82-slide-ui.js (khung + kết thúc + lối vào), css/62-slide.css
- [x] Chụp ảnh thật dọc 390×760; tự nhìn (đã ổn). Còn: màn ngang
- [x] Chạy thử vòng chơi bằng puppeteer (kéo, ăn sao, cổng từ vựng, rớt hố đều chạy)
- [ ] Bump sw.js + commit + deploy khi user nói

## Đợt 2 (2026-12-01): "game đơn giản, cảnh đơn điệu"
- [x] Nhảy (chạm nhanh), ván tăng tốc, bóng đu đưa, phao khiên, nam châm, combo x2..x5, sao rắn/vòng cung trên hố, cổng từ vựng, âm thanh WebAudio
- [x] Cảnh 3 vùng (bãi hồ bơi → rừng → đêm tiệc + pháo hoa), khán giả cổ vũ, vòm cầu vồng, vệt tốc độ, bọt nước, rung màn hình (js/83-slide-draw.js)
- [ ] Màn ngang, cân bằng độ khó khi chơi thật, linh vật riêng, nhạc nền
