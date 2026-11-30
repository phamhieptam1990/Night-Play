# TRẠNG THÁI: Khu Chợ Tiếng Anh (learn/khu-cho/) — XONG, chưa commit
Vào: learn/khu-cho/index.html. Garden chưa chuyển hướng (chủ phiên tự đổi).
- Tranh: `node scripts/art/gen-khu-cho.js` -> art/ (bg-p 390x680, bg-l 800x360, stall-back/front-1..5, tree, fountain). Biển/mái/cún/khách tái dùng learn/quan-kem/art/g<N>/.
- Mã: js/10-core (đọc tiến độ, không ghi), 20-scene (dựng DOM), 30-hud (WorldKit, popup khoá), guide.js, 60-boot; css 10-base/20-shop/30-fx/40-landscape.
- Mở khoá: lớp N mở khi learn:pf:<hồ sơ>:lp:N:tanh có l>0 hoặc N = learn:grade. Khoá: mái cuốn + ổ khoá + vòng tiến độ; chạm -> popup sách ../lop/index.html?subj=tanh&grade=N.
- Huy hiệu xu = QuanKemGift.pending(N).coins; 5 chấm = cấp quán (đọc learn:quankem:save[:N], công thức giống QK.points).
- Nối: quan-kem/js/52-world.js: ?from=market -> sessionStorage learn:from=market -> ← về ../khu-cho/index.html; khu chợ xoá khoá khi mở. Không from = hành vi cũ.
- sw.js: đã thêm tệp (chưa bump cache). Chưa làm: bố cục máy tính rộng còn dải trống dưới cảnh (lát gạch lặp), chưa có hoạt cảnh khách vào quán.

## 2026-11-30 · Tự mở quán (xong, chưa commit)
- Nút 🏪 ở HUD → "My shop": hạng quán (theo số khách), quà ngày + chuỗi, Open shop, Souvenirs. Ví: `kc:pf:<pf>:wal`.
- js/70-store (ví, nước, đêm, sự kiện) · 72-order (đơn tiếng Anh theo hạng) · 74-serve (phục vụ, xếp hàng, kiên nhẫn, giờ cao điểm mỗi 5 khách) · 76-hub; css/50-serve.css; sw v763.
- Khách nước thứ k mở khi đã học k-1 chủ đề Tiếng Anh. Chợ đêm 18–22h: khách VIP, tip ×2.
- Chưa: tranh khách riêng từng nước (đang dùng 4 thú + cờ), bàn/nhân viên hiển thị trong cảnh, bếp kéo thả theo công thức, thu ngân/đổi đồ/hỏi đường, hoạt cảnh khách đi vào quán.
- [x] (cùng ngày) Trang phục từng nước (73-garb.js), khách bước vào có hiệu ứng, diorama quán theo hạng (bàn, đầu bếp), 4 hoạt động 78-acts.js: Kitchen · Cashier · Directions · Swap stall. sw v764.
- [x] Tranh khách riêng từng nước (tint + mũ + khăn) + hàng khách bước vào sạp ngay trong cảnh chợ (75-queue.js). sw v765.
