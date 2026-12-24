# PLAN: người 3D thật trên tàu Titanic (user yêu cầu 25/12/2026)

User: "tàu titanic v2 làm con người 3D được không nhìn giống người gỗ quá".
Bỏ quyết định cũ "bóng người không mặt" ở PLAN-TITANIC-V2 mục B. Vẫn giữ: không dựng mặt người có thật, không tái hiện cảnh chết chóc, nhân vật là người đại diện.

## Hiện trạng
`landing/titanic/js/tt-crowd-mesh.js` `figure()`: khối trụ + quả cầu, không tay, không mặt, không xương; đi = trượt. 6 kiểu: m f c s k p.
Lịch người theo khu và giờ (`tt-crowd-data.js`), chỗ đứng, số người: GIỮ NGUYÊN, chỉ thay thân người.

## Hướng làm
1. Nguồn thân người (ưu tiên mô hình thật, miễn phí): MakeHuman/MPFB (CC0), Sketchfab CC0/CC BY (tìm: edwardian, victorian, 1910s, suit, maid, sailor, officer, worker), Smithsonian, Quaternius/OpenGameArt CC0.
   Không lấy: NC/ND, bản rip game/phim, mặt người nổi tiếng, dáng đồ chơi. Mixamo: không đăng ký tài khoản, không dùng.
2. Trang phục 1912 đúng vai, đối chiếu ảnh tư liệu: nam hạng nhất (com lê ba mảnh, mũ quả dưa; áo đuôi tôm buổi tối), nữ hạng nhất (váy dài, mũ rộng vành),
   hạng ba (mũ vải, khăn choàng, áo khoác len), sĩ quan/thuỷ thủ White Star, phục vụ, thợ đốt lò, đầu bếp. Có trẻ em ở boong và hạng ba.
3. Động tác: đứng thở, nói chuyện (tay cử động), đi bộ thật (chân bước khớp tốc độ, không trượt), ngồi ở bàn/ghế (phòng ăn, phòng khách), xúc than, cầm bánh lái, gõ Morse.
   Nguồn: CMU mocap (tự do), Quaternius Universal Animation Library (CC0), hoặc tự viết.
4. Hiệu năng: nướng động tác vào texture (vertex animation texture) + InstancedMesh, mỗi kiểu 2-3 biến thể màu áo/tóc/da; LOD gần/xa; thêm ≤ 25 lệnh vẽ, ≤ 80k tam giác/khung ở điện thoại,
   glb + texture người ≤ 3 MB, chỉ tải khi vào khu có người; nấc thấp / tiết kiệm pin vẫn tắt như cũ. Tải lỗi thì ẩn người, KHÔNG quay lại người gỗ.
5. Người không chồng đồ đạc, không xuyên nhau, không nhìn chằm chằm người chơi; reduceMotion thì đứng yên ở dáng tự nhiên.

## Pha (dừng duyệt ở P1)
- [ ] P1: tìm nguồn + dựng 4 người mẫu (nam hạng nhất, nữ hạng nhất, thợ đốt lò, sĩ quan) có đứng/đi, đặt trong một khu; ảnh cận cảnh + video ngắn cho Opus duyệt.
- [ ] P2: đủ 8-10 kiểu, ngồi, động tác nghề, trẻ em.
- [ ] P3: VAT + LOD + nối mọi khu, kiểm fps và cổng giao diện mọi thiết bị; ghi công ở trang nguồn.

Thư mục: worktree riêng `/Users/lap60775/a4b/game-titanic-nguoi`, nhánh `titanic-nguoi` tách từ `vu-tru-dien-anh`. Mốc: docs/STATE-TITANIC-NGUOI.md.
