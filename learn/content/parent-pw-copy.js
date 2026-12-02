/* Chữ cho mật khẩu phụ huynh (cổng + Cài đặt + quên mật khẩu bằng mã email). vi/en. Dùng bởi learn/parent/js/pw.js (+ pw-reset.js) */
window.PARENT_PW = {
  vi: {
    gateP: "Nhập mật khẩu phụ huynh để vào.", pwLabel: "Mật khẩu", enter: "Vào", forgot: "Quên mật khẩu?", wrong: "Mật khẩu chưa đúng.",
    wait: function (s) { return "Nhập sai nhiều lần. Chờ " + s + " giây rồi thử lại."; },
    recT: "Đặt lại mật khẩu", recP1: function (h) { return "Nhập email phụ huynh đã đăng ký (" + h + "). Mình sẽ gửi mã 6 số."; },
    recP2: function (e) { return "Đã gửi mã tới " + e + ". Mã có hiệu lực 10 phút."; }, recP3: "Đặt mật khẩu mới cho trang phụ huynh.",
    emailLabel: "Email phụ huynh", sendCode: "Gửi mã", sending: "Đang gửi…", codeLabel: "Mã 6 số", verify: "Xác nhận mã", resend: "Gửi lại mã", newLabel: "Mật khẩu mới",
    new2: "Nhập lại mật khẩu mới", recGo: "Đặt lại và vào", back: "Quay lại",
    nomatch: "Email này không khớp với email đã đăng ký.", emailBad: "Email chưa đúng định dạng.", mailFail: "Chưa gửi được thư. Kiểm tra mạng rồi thử lại.",
    mailDown: "Chưa gửi được thư lúc này. Thử lại sau nhé.", rate: "Đã yêu cầu quá nhiều lần. Chờ vài phút rồi thử lại.", badCode: "Mã chưa đúng hoặc đã hết hạn.", unverified: "Cần xác nhận mã trước.",
    setH: "Mật khẩu phụ huynh", setNone: "Hiện đang dùng phép tính để vào trang này. Đặt mật khẩu để vào nhanh và an toàn hơn.",
    setOn: function (h) { return "Đã bật mật khẩu. Email lấy lại mật khẩu: " + h + "."; },
    p1: "Mật khẩu mới (từ 4 ký tự)", p2: "Nhập lại mật khẩu", emailL: "Email phụ huynh (để lấy lại mật khẩu khi quên)", emailPh: "ten@email.com",
    setGo: "Đặt mật khẩu", curr: "Mật khẩu hiện tại", chg: "Đổi mật khẩu", chgGo: "Lưu mật khẩu mới", off: "Tắt mật khẩu (dùng lại phép tính)", offGo: "Tắt mật khẩu",
    hint: "Mật khẩu và email chỉ lưu trên máy này (dạng đã mã hoá), không nằm trong tệp sao lưu. Email chỉ dùng để gửi mã khi bạn quên mật khẩu. Đừng chọn mật khẩu ai cũng đoán được.",
    short: "Mật khẩu cần từ 4 đến 40 ký tự.", mismatch: "Hai mật khẩu chưa giống nhau.", saved: "Đã đặt mật khẩu.", changed: "Đã đổi mật khẩu.", removed: "Đã tắt mật khẩu.",
    cwrong: "Mật khẩu hiện tại chưa đúng.", nosupport: "Trình duyệt này chưa hỗ trợ đặt mật khẩu (cần kết nối an toàn https). Trang vẫn dùng phép tính.", err: "Chưa lưu được, thử lại nhé."
  },
  en: {
    gateP: "Enter the parent password to continue.", pwLabel: "Password", enter: "Enter", forgot: "Forgot password?", wrong: "Wrong password.",
    wait: function (s) { return "Too many tries. Wait " + s + " s and try again."; },
    recT: "Reset password", recP1: function (h) { return "Enter the parent email you registered (" + h + "). We will send a 6-digit code."; },
    recP2: function (e) { return "Code sent to " + e + ". It is valid for 10 minutes."; }, recP3: "Choose a new password for the parent page.",
    emailLabel: "Parent email", sendCode: "Send code", sending: "Sending…", codeLabel: "6-digit code", verify: "Confirm code", resend: "Send again", newLabel: "New password",
    new2: "Repeat new password", recGo: "Reset and enter", back: "Back",
    nomatch: "This email does not match the one registered.", emailBad: "That email does not look right.", mailFail: "Could not send the email. Check your connection and try again.",
    mailDown: "Email cannot be sent right now. Please try later.", rate: "Too many requests. Wait a few minutes and try again.", badCode: "The code is wrong or has expired.", unverified: "Confirm the code first.",
    setH: "Parent password", setNone: "This page currently uses a sum to open. Set a password for quicker, safer access.",
    setOn: function (h) { return "Password is on. Recovery email: " + h + "."; },
    p1: "New password (4+ characters)", p2: "Repeat password", emailL: "Parent email (to recover the password if you forget it)", emailPh: "name@email.com",
    setGo: "Set password", curr: "Current password", chg: "Change password", chgGo: "Save new password", off: "Turn off password (use the sum again)", offGo: "Turn off password",
    hint: "The password and email stay on this device (encrypted) and are not in backup files. The email is only used to send a code if you forget the password. Avoid anything easy to guess.",
    short: "Password must be 4 to 40 characters.", mismatch: "The two passwords differ.", saved: "Password set.", changed: "Password changed.", removed: "Password turned off.",
    cwrong: "Current password is wrong.", nosupport: "This browser cannot set a password (needs a secure https connection). The sum is used instead.", err: "Could not save, please try again."
  }
};
