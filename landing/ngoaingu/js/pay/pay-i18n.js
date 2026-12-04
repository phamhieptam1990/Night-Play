/* Chữ trang mua gói AI Ngoại Ngữ (vi/en). Giá/số phút lấy từ server (GET /api/ngai/plans); đây chỉ là chữ giao diện. */
export const I18N = {
  vi: {
    title: "Gói AI luyện nói", sub: "Nói chuyện với linh vật AI mỗi ngày. Chọn số phút luyện phù hợp, mua theo tháng hoặc năm.",
    back: "Quay lại", step1: "Chọn gói", step2: "Thanh toán", stepsL: "Các bước", month: "Tháng", year: "Năm", cycleL: "Chu kỳ thanh toán",
    minDay: "{n} phút/ngày", best: "Phổ biến nhất", perMonth: "/tháng", perYear: "/năm", save: "Tiết kiệm", about: "≈ {p}/tháng",
    inc1: "{n} phút nói chuyện với AI mỗi ngày", inc2: "Nhận xét chi tiết cuối mỗi phiên", inc3: "Không quảng cáo, không theo dõi cá nhân", valid: "Hiệu lực {n} ngày",
    compareH: "Miễn phí và Gói AI", feat: "Tính năng", free: "Miễn phí", pass: "Gói AI", f1: "AI mỗi ngày (phút)", f1a: "10", f2: "Nhận xét cuối phiên", f2a: "Có", f3: "Kịch bản khi hết giờ", f3a: "Có",
    toPay: "Thanh toán", change: "Đổi gói", acctH: "Tài khoản", email: "Email (để nhận hoá đơn và khôi phục gói)", emailBad: "Vui lòng nhập email hợp lệ.",
    methodH: "Phương thức thanh toán", orderH: "Đơn hàng", plan: "Gói", dur: "Thời hạn", expires: "Hết hạn", total: "Tổng cộng", days: "ngày", payWith: "Thanh toán", buy: "Xác nhận thanh toán", renew: "Gia hạn",
    fine: "Quyền lợi được cấp tự động khi tiền về.", terms2: "Điều khoản & hoàn tiền", extra: "Mua thêm sẽ được cộng dồn vào hạn hiện tại.", active: "Gói AI đang hoạt động đến", expired: "Gói AI đã hết hạn. Gia hạn để tiếp tục.",
    payTitle: "Quét mã để thanh toán", scanTxt: "Quét mã QR bằng app ngân hàng hoặc chuyển khoản đúng nội dung.", bankL: "Ngân hàng", accL: "Số tài khoản", holdL: "Chủ tài khoản", amtL: "Số tiền", codeL: "Nội dung CK",
    keep: "Giữ nguyên nội dung chuyển khoản để hệ thống nhận đúng đơn.", waiting: "Đang chờ thanh toán…", left: "Còn", copy: "Chép", copied: "Đã chép", cancel: "Huỷ", close: "Đóng",
    orderExp: "Đơn đã hết hạn", again: "Tạo đơn mới", okTitle: "Thanh toán thành công", okTxt: "Gói AI của bạn có hiệu lực đến", play: "Luyện ngay", paidOther: "Đã nhận thanh toán nhưng gói được cấp cho thiết bị khác. Hãy mở trang này trên thiết bị đã bắt đầu đơn.",
    err: "Có lỗi, vui lòng thử lại.", slow: "Bạn thao tác hơi nhanh, hãy thử lại sau ít phút.", off: "Gói AI sắp ra mắt. Bạn vẫn dùng 10 phút AI miễn phí mỗi ngày.", loadFail: "Không tải được bảng giá. Kiểm tra mạng rồi thử lại.",
  },
  en: {
    title: "AI Speaking Plan", sub: "Talk with the AI mascot every day. Pick your daily practice minutes, billed monthly or yearly.",
    back: "Back", step1: "Choose plan", step2: "Payment", stepsL: "Steps", month: "Monthly", year: "Yearly", cycleL: "Billing cycle",
    minDay: "{n} min/day", best: "Most popular", perMonth: "/month", perYear: "/year", save: "Save", about: "≈ {p}/month",
    inc1: "{n} minutes with the AI every day", inc2: "Detailed feedback after each session", inc3: "No ads, no personal tracking", valid: "Valid for {n} days",
    compareH: "Free vs AI Plan", feat: "Feature", free: "Free", pass: "AI Plan", f1: "AI per day (min)", f1a: "10", f2: "End-of-session feedback", f2a: "Yes", f3: "Script after time is up", f3a: "Yes",
    toPay: "Pay", change: "Change plan", acctH: "Account", email: "Email (for receipt and restoring your plan)", emailBad: "Please enter a valid email.",
    methodH: "Payment method", orderH: "Order", plan: "Plan", dur: "Duration", expires: "Expires", total: "Total", days: "days", payWith: "Pay with", buy: "Confirm payment", renew: "Extend",
    fine: "Your plan is activated automatically when payment arrives.", terms2: "Terms & refunds", extra: "Buying more adds to your current expiry.", active: "AI Plan active until", expired: "Your AI Plan has expired. Renew to continue.",
    payTitle: "Scan to pay", scanTxt: "Scan the QR with your banking app or transfer with the exact reference.", bankL: "Bank", accL: "Account no.", holdL: "Account holder", amtL: "Amount", codeL: "Reference",
    keep: "Keep the transfer reference unchanged so we can match your order.", waiting: "Waiting for payment…", left: "Left", copy: "Copy", copied: "Copied", cancel: "Cancel", close: "Close",
    orderExp: "Order expired", again: "New order", okTitle: "Payment successful", okTxt: "Your AI Plan is active until", play: "Practise now", paidOther: "We received payment but the plan went to another device. Open this page on the device that started the order.",
    err: "Something went wrong, please try again.", slow: "You are going a bit fast, please try again in a few minutes.", off: "The AI Plan is coming soon. You still get 10 free AI minutes every day.", loadFail: "Could not load prices. Check your connection and try again.",
  },
};
export const makeT = (lang) => (k, v) => String((I18N[lang] || I18N.vi)[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => (v && v[x] != null ? v[x] : ""));
