# Kế hoạch app iOS + Android (nhiều app)

Chốt ngày 2026-12-10: bọc web bằng **Capacitor**; **nhiều app**, mỗi app một đối tượng; **chưa có tài khoản** Apple/Google; **đồng ý IAP** cho Night Pass.

## Tách app (đề xuất, chờ duyệt)
| App | Nội dung | Đối tượng | Chính sách |
|---|---|---|---|
| Học Vui | learn/ (Vườn Thú, Khu Chợ, lớp học truyện) | Trẻ tiểu học + phụ huynh | Kids / Families, cổng phụ huynh, không quảng cáo/analytics bên thứ ba |
| Pop Play | popplay/ (game Pop) | Trẻ em | Kids / Families |
| Cozy & Night Play | cozyplay/, nightpass | 13+ / chung | IAP Night Pass, đăng nhập |
| Ngoại Ngữ AI | landing/ngoaingu/ | 13+ / người lớn | Mic, AI chat, IAP |

**Làm thử trước: Ngoại Ngữ AI** (không dính Kids policy) để rà quy trình build/ký/IAP; sau đó Học Vui, Pop Play, Cozy.

## Cấu trúc
- `apps/<id>/capacitor.config.ts` (appId, tên, webDir riêng), `apps/<id>/resources/` (icon, splash).
- `scripts/app/build-web.js <id>`: gom tệp web của app vào `apps/<id>/www` (nạp tĩnh, gọi API từ xa).
- `scripts/app/sync.js <id>`: build-web + `cap sync`.
- Mã ký/keystore để ngoài git.

## Giai đoạn
0. Tài khoản + chuẩn bị (xem CHECKLIST).
1. Khung Capacitor cho 1 app thử (Android trước, chưa cần Xcode).
2. Tính năng native: micro, âm thanh, push, haptics, safe-area, lưu bền vững.
3. Thanh toán: IAP/Play Billing qua RevenueCat + endpoint xác thực ở `server/`; Sign in with Apple; xóa tài khoản; ẩn nút trả tiền web trong app.
4. Tuân thủ store: Kids, Data Safety, Privacy Labels, parental gate, khai báo AI.
5. Test (TestFlight / Internal testing) → phát hành.
6. CI + cập nhật nội dung không qua store.

## Rủi ro
Apple từ chối "web wrapper" (4.2); luồng IAP thay Night Pass (phí 15–30%); hiệu năng WebView iPhone; Kids policy; dung lượng giọng mp3 (tải theo yêu cầu).
