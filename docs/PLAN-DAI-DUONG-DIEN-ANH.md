# PLAN: Đại Dương điện ảnh (nhánh `daiduong`)

User 2026-12-24: "cần điện ảnh mà nhìn giống như đồ chơi trẻ con". Mục tiêu: mỗi khung hình trông như một cảnh phim tài liệu biển.
**Chỉ làm trên nhánh `daiduong`. KHÔNG commit, push, deploy khi user chưa duyệt.**

## 1. Vì sao đang giống đồ chơi (nhìn ảnh thật 24/12)
1. Không có đáy biển: san hô, hải quỳ lơ lửng giữa nước.
2. Mọi con xếp nghiêng cùng một mặt phẳng, cỡ gần bằng nhau, như hình dán.
3. Nước là gradient CSS sau canvas trong suốt; sương không nuốt màu theo khoảng cách. Tia nắng là 7 tấm phẳng.
4. Không có vân sáng (caustics), bóng đổ, HDR, bloom; vật tối đen hoặc sáng phẳng.
5. Camera đứng yên nhìn ngang, không có khung hình chủ đích.
6. Vùng sâu: vật chồng nhau ở đáy khung (2.500 m), hoặc trống hoàn toàn (9.000 m chỉ có 462 tam giác).
7. Theme tối làm nước tối theo. Cảnh 3D không được phụ thuộc theme.
8. Linh vật hoạt hình và viên nhãn to nằm đè lên cảnh.

## 2. Năm cảnh (1 đơn vị = 1 m)
| Vùng | Cảnh | Ánh sáng | Nhân vật chính |
|---|---|---|---|
| 0–200 m | ≤40 m: rạn san hô dày, cát gợn sóng, vách đá lùi xa; sâu hơn: xanh thẳm, rạn mờ phía dưới | mặt nước nhìn từ dưới (cửa sổ Snell), tia nắng thể tích, vân sáng chạy trên đáy và lưng cá | rùa, manta, đàn cá; cá voi xanh ở xa |
| 200–1.000 m | nước mở, vệt sáng yếu từ trên, bóng đen ngược sáng | xanh đơn sắc, tắt dần | cá nhà táng, sứa |
| 1.000–4.000 m | đen; đèn tàu lặn rọi nón sáng có hạt bụi; ống khói thuỷ nhiệt quanh ~2.500 m | đèn tàu + phát quang | cá đèn lồng, mực khổng lồ |
| 4.000–6.000 m | đồng bằng bùn phẳng tới mất hút, củ mangan | đèn tàu thấp, quét sát đáy | cá ba chân, bạch tuộc dumbo |
| 6.000 m+ | hai vách rãnh dựng đứng, tảng đá, bùn | đèn tàu, vách hiện lờ mờ | cá ốc Mariana, amphipod |

## 3. Luật hình ảnh
- Màu nước theo vật lý: hấp thụ mũ theo khoảng cách VÀ độ sâu, đỏ mất trước, rồi xanh lá, còn xanh lam. Vật xa tan vào màu nước, không bao giờ có viền sắc ở xa.
- Mỗi khung có ba lớp: tiền cảnh tối/mờ, chủ thể rõ, hậu cảnh tan trong nước. Chỉ MỘT chủ thể chính; còn lại nhỏ, xa.
- Đúng tỉ lệ thật giữa các loài trong cùng khung. Muốn thấy loài nhỏ thì đưa máy quay lại gần, không phóng to con vật.
- Vật đáy đứng trên đáy, có bóng tiếp xúc. Không vật nào lơ lửng hay chồng lên nhau.
- Hậu kỳ vừa phải: HDR + tone map kiểu ACES, bloom ngưỡng cao, tối góc nhẹ, hạt phim rất nhẹ. Không lạm dụng.
- Chuyển độ sâu mượt; loài mới bơi vào từ xa trong sương, không bật ra.
- Giảm chuyển động (`S.reduceMotion`): máy quay gần đứng yên.
- Không thêm tuyên bố khoa học mới nếu không có nguồn. Tài nguyên chỉ CC0/CC BY/CC BY-SA, ghi nguồn.

## 4. Ngân sách
- Điện thoại (`q.mobile`): ≤150k tam giác, ≤60 lệnh vẽ, hậu kỳ ≤3 lượt ở độ phân giải thấp, không shadow map lớn. Máy tính: ≤500k.
- `q=low` và mỗi lần `degrade`: tắt dần tia thể tích, bloom, độ dày rạn. Không WebGL2/float target thì vẽ thẳng, không trắng màn.
- Tải thêm tối đa 6 MB cả trang, theo vùng.

## 5. Chia việc
- **P1 Look** (`js/look/`): nước, mặt nước, tia thể tích, vân sáng, đèn tàu, hậu kỳ. Giữ `dd-scene.js`, `dd-light.js`.
- **P2 Env** (`js/env/`): địa hình, rạn, thuỷ nhiệt, đồng bằng, rãnh; tài nguyên trong `env/`.
- **P3 Đạo diễn** (sau P1+P2): máy quay điện ảnh, dàn cảnh loài, tiêu đề vùng, giao diện tự ẩn, linh vật thu vào chỗ không đè cảnh. Giữ `dd-crowd/lanes/whale`, `dd-ui`.
- **P4** Opus duyệt ảnh 5 vùng × máy tính/điện thoại, cổng docs/MOBILE-AGENT-GATE.md mục D.

### Hợp đồng ghép P1–P2
```js
// look/index.js
createLook({ THREE, R, scene, camera, quality }) → { patch(material) → material, setDepth(m), update(dt, t), render() }
//   patch: gắn hấp thụ nước + vân sáng + đèn tàu vào MeshStandard/Lambert (giữ onBeforeCompile có sẵn, dùng được với InstancedMesh, SkinnedMesh)
// env/index.js
createEnv({ THREE, scene, quality, patch }) → { setDepth(m), update(dt, t), heightAt(x, z) → y | null, ready: Promise }
//   heightAt = null khi vùng không có đáy. Máy quay mặc định (0, 0, 16) nhìn về -z; vùng hành động x∈[-12,12], z∈[-30,8]; đáy vùng rạn quanh y = -3.6
```

## 6. Phim từng loài (user yêu cầu 2026-12-24)
User: "khi click vào từng loài thì quay điện ảnh loài đó rồi giới thiệu, khi nào user muốn về đại dương mới về".
- **Mọi lối vào đều mở phim:** chạm con vật trong cảnh, chọn ở tab Loài, Sổ tay, link `#id`. Không mở thẳng thẻ thông tin nữa.
- **Trình tự:** lặn mượt tới độ sâu của loài → con vật bơi ra từ sương → các cú máy cắt nối nhau (toàn cảnh có môi trường → lướt dọc thân → cận mắt/đầu → chi tiết đặc trưng → ngước nhìn ngược sáng hoặc đèn tàu) → tiếp tục bay vòng chậm.
- **Cú xoay khám phá lúc xuất hiện (user yêu cầu thêm):** con vật vừa hiện ra từ sương thì máy quay lượn một vòng quanh nó (đủ 360°, khoảng 8–12 giây, vừa xoay vừa đổi độ cao và tiến gần dần) để thấy mặt, lưng, bụng, đuôi; tên loài hiện trong lúc xoay. Xong mới vào các cú cắt cận cảnh. Người dùng kéo để tự xoay bất cứ lúc nào, kể cả trong cú này.
- **Giới thiệu:** tên lớn kiểu phim tài liệu + tên khoa học, lời kể sẵn có phát cùng phụ đề; 3–4 dữ kiện hiện lần lượt khớp cú máy. Chỉ dùng dữ kiện có trong species.json.
- **Ở lại tới khi người dùng muốn về:** hết lời kể vẫn quay tiếp, KHÔNG tự thoát. Chỉ về khi bấm "Về đại dương" (hoặc Esc/nút Back). Về đúng độ sâu và góc máy trước đó.
- Trong phim: ẩn thanh tab, thanh độ sâu, linh vật; dải đen mỏng trên/dưới. Nút: Về đại dương, Thông tin (mở thẻ đầy đủ), Kể lại/Dừng, loài trước/sau. Kéo để tự xoay quanh con vật, buông vài giây thì máy quay tiếp.

## 7. Trạng thái
- [x] P1 Look (Opus xem ảnh 24/12: đạt nền; còn tinh chỉnh vân sáng, 600 m; giao tiếp cho P3b)
- [x] P2 Env (2,9 MB; bản đầu. Còn: san hô gần hơi thô, ống khói đơn giản, vùng sâu thưa)
- [x] P3a Phim từng loài (`js/cine/`, `dd-ui.js`)
- [x] P3b Đạo diễn cảnh chung (`dd-crowd/lanes/whale`)
- [ ] P4 Duyệt (vòng cuối xong 24/12, Opus đã xem ảnh `final2/`; chờ user duyệt)

## 8. Việc tiếp theo (mục 1–6 xong 24/12, chờ duyệt: docs/state-dai-duong/P5.md; 7–8 chưa làm)
- [x] 1. **Rạn thành mảng đen ở góc máy thấp** (rùa, cá heo, hải cẩu, chim cánh cụt): mờ dần vật rạn gần máy khi quay phim, thêm ánh nước hắt cho mặt khuất sáng.
- [x] 2. **Chữ chìm vào ảnh** ở phim chỉ có ảnh thật (rõ nhất: tôm mù thủy nhiệt; kiểm cả tảo bẹ, cá mắt thùng, amphipod): lớp phủ tối ở component chung, tương phản ≥4,5:1.
- [x] 3. **Loài vùng cực đang bơi giữa san hô nhiệt đới** (cánh cụt hoàng đế, Adélie, hải cẩu Weddell, hải cẩu báo): sai khoa học. Nước xanh lạnh, bỏ san hô; đánh dấu bằng dữ liệu.
- [x] 4. **Cá heo trắng Trung Hoa đang xám**: con trưởng thành phải trắng hồng.
- [x] 5. **Cá thiên thần hoàng đế lem vân ở mặt** khi quay gần.
- [x] 6. **Cá nhà táng, cá lươn pelican quá tối, đơn sắc**: thêm sáng viền và chi tiết da.
- [ ] 7. Để sau: cá ốc hơi nhẵn; bò biển như đất nặn; cánh cụt hoàng đế ít tam giác; 4 loài chỉ có ảnh; đo fps trên iPhone thật.
- [ ] 8. Giọng kể mới + viết lại lời: xem PLAN-GIONG-KE-TUY-CHON.md.

Cách làm khi được bảo: 1 agent sonnet, chụp lại loài liên quan + 3 loài đối chứng (cá hề, cá mập trắng, cá ốc Mariana), chạy check-cine-flow và check-theme bản mobile. Ngân sách mobile ≤130k tam giác, ≤40 lệnh vẽ.
