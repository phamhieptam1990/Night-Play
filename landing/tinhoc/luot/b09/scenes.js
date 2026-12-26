/* Tám cảnh: tin nhắn hiện trên máy, lựa chọn và hậu quả. Mọi tên người, trang, ứng dụng đều bịa; đuôi .example không mở được ở đâu cả. */
const them = (text, name) => ({ from: "them", text, name });
const me = (text) => ({ from: "me", text });
const sys = (text) => ({ from: "sys", text });
const link = (text) => ({ from: "them", link: text });
const file = (text, name) => ({ from: "them", file: text, name });
const dots = (text) => ({ from: "sys", dots: text });
const pick = (label, k, cap, add = [], o = {}) => ({ label, k, cap, add, ...o });

export const SCENES = [
  { title: "Quà từ trên trời", app: "Tin nhắn", who: "SHOPVUI-QUA", vig: "phish", intro: "Trúng tai nghe? Làm gì giờ?",
    msgs: [them("Chúc mừng! Bạn trúng TAI NGHE. Nhận trong 10 phút, hết là mất:"), link("shopvui-qua.example/nhan")],
    choices: [
      pick("Bấm nhận luôn", "bad", "Lưỡi câu! Mật khẩu bị kéo đi mất.",
        [me("*bấm link*"), sys("Trang lạ: \"Gõ mật khẩu để nhận quà\""), dots("tự điền, rồi gửi đi"), sys("Không có tai nghe nào cả.")], { tag: "Lừa đảo" }),
      pick("Soi địa chỉ", "good", "Đuôi lạ, tên na ná. Đồ giả.", [sys("Shop thật là shopvui.example, không có chữ -qua"), me("Xoá.")], { tag: "Kiểm tra người gửi", art: "look" }),
      pick("Xoá luôn", "good", "Khỏi cắn câu. Gọn.", [sys("Đã xoá tin nhắn")], { tag: "Không bấm link lạ", art: "bin" }),
    ] },
  { title: "Ảnh dìm của Khánh", app: "Chat", who: "Khánh (bạn thân)", vig: "worm", intro: "Khánh gửi file. Mở không?",
    msgs: [them("ê có ảnh dìm mày nè, xem lẹ trước khi tao xoá", "Khánh"), file("anh_dim.zip", "Khánh")],
    choices: [
      pick("Mở liền", "bad", "Sâu tự bò sang cả lớp!",
        [me("*mở file*"), sys("Máy em đang tự gửi anh_dim.zip cho Linh, Tú, ..."), them("mày gửi tao cái gì vậy??", "Linh")], { tag: "Worm: tự lây qua mạng" }),
      pick("Gọi hỏi Khánh", "good", "Một cuộc gọi cứu cả lớp.",
        [sys("Đang gọi Khánh…"), them("Hả? Tao đâu gửi! Máy tao bị gì rồi", "Khánh")], { tag: "Hỏi lại cách khác", art: "call" }),
      pick("Kệ, không mở", "good", "Không mở, sâu đứng chờ hoài.", [me("Không mở nha. Máy mày sao rồi?")], { tag: "Cả bạn bè cũng kiểm tra", art: "keep" }),
    ] },
  { title: "Game bản bẻ khoá", app: "Kho lạ", who: "Đua Xe PRO", vig: "trojan", intro: "Game xịn, miễn phí. Tải không?",
    msgs: [{ from: "app", name: "Đua Xe PRO", text: "Bản bẻ khoá, miễn phí 100%" }, them("Full xe, khỏi nạp. 5 sao (chắc thiệt)")],
    choices: [
      pick("Tải bản này", "bad", "Game là vỏ. Bên trong đang chép phím.",
        [sys("Đã cài. Game chạy ngon lành."), sys("Có thứ gì đó ghi lại từng phím em gõ"), dots("gửi đi mỗi tối")], { tag: "Trojan · keylogger" }),
      pick("Lên kho chính thức", "good", "Chính hãng: không khách đi kèm.",
        [sys("Kho chính thức: Đua Xe (có quảng cáo, không bẻ khoá)"), me("Tải bản này.")], { tag: "Không tải bẻ khoá", art: "store" }),
    ] },
  { title: "USB bài nhóm", app: "Ổ đĩa rời", who: "USB: BaiNhom", vig: "virus", intro: "USB đi qua năm máy. Làm gì?",
    msgs: [sys("Đã cắm ổ đĩa rời"), { from: "files", list: ["thuyettrinh.pptx", "danhsach.xlsx", "tro_choi.exe", "anh_lop.jpg"] }],
    choices: [
      pick("Mở file luôn", "bad", "Virus bám từ file này sang file khác.",
        [me("*mở file*"), sys("Mở file nào, virus gắn vào file đó rồi mới lây")], { tag: "Virus: phải gắn mới lây" }),
      pick("Quét trước đã", "more", "Quét kiểu nào?", [sys("Phần mềm diệt mã độc đã sẵn sàng")], { next: [
        pick("Quick scan", "more", "Chỉ soi chỗ hay dính. USB còn nguyên.",
          [sys("Quick scan: nơi nguy cơ cao. Ổ USB chưa được soi.")], { vig: "quick", tag: "Quick scan", stay: true }),
        pick("Custom: ổ USB", "good", "Chọn đúng USB: tóm được ngay.", [sys("Custom scan: thư mục em chọn. Diệt 1 virus.")], { vig: "custom", tag: "Custom scan" }),
        pick("Full scan", "good", "Soi mọi ổ, chắc cú. Hơi lâu.", [sys("Full scan: mọi ổ đĩa, có thể hơn 1 giờ. Diệt 1 virus.")], { vig: "full", tag: "Full scan" }),
      ] }),
    ] },
  { title: "Wi-Fi quán nước", app: "Cài đặt Wi-Fi", who: "QuanNuoc_Free", vig: "wifi", intro: "Wi-Fi free. Đăng nhập ví không?",
    msgs: [{ from: "wifi", name: "QuanNuoc_Free", text: "Mạng mở, không mật khẩu" }, them("Mẹ: kiểm tra ví HeoĐất xem còn tiền đóng học không con")],
    choices: [
      pick("Đăng nhập luôn", "bad", "Mật khẩu bay ngang quán. Có khách nhặt.",
        [me("*mở HeoĐất, đăng nhập*"), dots("đi qua Wi-Fi chung"), sys("Bàn bên có người đang cười")], { tag: "Wi-Fi công cộng" }),
      pick("Tắt Wi-Fi, dùng 4G", "good", "Đường riêng của mình. Yên.", [sys("Đang dùng 4G"), me("Mẹ ơi còn đủ nha.")], { tag: "Không nhập mật khẩu ở Wi-Fi lạ", art: "4g" }),
      pick("Về nhà rồi xem", "good", "Chờ xíu, chắc ăn.", [me("Tối con xem rồi nhắn mẹ.")], { tag: "Tránh Wi-Fi công cộng", art: "home" }),
    ] },
  { title: "Người lạ xin kết bạn", app: "Kết bạn", who: "Idol_BaoAn_real", vig: "stranger", intro: "Idol xin kết bạn với em?!",
    msgs: [{ from: "profile", name: "Idol_BaoAn_real", text: "Tạo 2 giờ trước · 0 bạn chung" }, them("Chị thấy em dễ thương, kết bạn nha", "Bảo An")],
    choices: [
      pick("Nhận ngay", "bad", "Nick ảo lấy ảnh, xin số, giả làm em.",
        [me("Dạ em nhận rồi!"), them("Cho chị số điện thoại nha", "Bảo An"), sys("Một nick mới xuất hiện, dùng ảnh của em")], { tag: "Giả mạo tài khoản" }),
      pick("Soi trang trước", "good", "Nick mới toanh, ảnh đi mượn. Thôi.",
        [sys("Tạo hôm nay · 0 bạn · ảnh lấy trên mạng"), sys("Đã từ chối và báo cáo")], { tag: "Kiểm tra trước khi kết bạn", art: "check" }),
      pick("Từ chối", "good", "Không quen thì thôi.", [sys("Đã từ chối")], { tag: "Không kết bạn dễ dãi", art: "no" }),
    ] },
  { title: "Nhóm lớp nổi sóng", app: "Nhóm 10A", who: "10A (không có cô)", vig: "bully", intro: "Ảnh em bị đem ra cười. Sao giờ?",
    msgs: [them("nhìn cái mặt kìa kkk", "Ẩn danh"), them("lưu làm sticker đi tụi bây", "Ẩn danh 2")],
    choices: [
      pick("Chửi lại cho bõ", "bad", "Cãi càng hăng, tụi nó càng khoái.",
        [me("tụi bây ngon nói trước mặt tao nè!!!"), them("ơ nó quạu kìa, chụp lẹ", "Ẩn danh"), them("thêm 37 tin mới…", "Nhóm")], { tag: "Đừng đáp trả" }),
      pick("Chụp màn hình lại", "more", "Có bằng chứng rồi. Rồi sao?", [sys("Đã lưu ảnh chụp: tên, giờ, nội dung")], { tag: "Lưu bằng chứng", art: "shot", vig: "more", next: [
        pick("Kể mẹ hoặc cô", "good", "Người lớn vào. Đám kia im re.",
          [me("Mẹ ơi, con gửi mẹ cái này"), them("Mẹ đây. Nặng nữa thì mình báo công an.", "Mẹ")], { tag: "Nhờ người lớn", art: "mom" }),
        pick("Chặn, rồi kể cô", "good", "Chặn cho yên, kể cô cho xong.",
          [sys("Đã chặn 2 tài khoản"), them("Cô đã thấy. Để cô lo.", "Cô chủ nhiệm")], { tag: "Nhờ người lớn", art: "block" }),
      ] }),
    ] },
  { title: "Khiên của em", app: "Khiên của tớ", who: "Chọn 3 miếng giáp", vig: "shield", final: true, intro: "Ghép khiên cho máy em. Chọn 3!",
    msgs: [], choices: [] },
];

export const RULES = [
  "Soi người gửi rồi mới bấm", "File lạ: hỏi lại bằng cách khác", "Không tải bản bẻ khoá", "Quét USB trước khi mở",
  "Wi-Fi lạ: không nhập mật khẩu", "Không kết bạn dễ dãi", "Bị bắt nạt: lưu bằng chứng, kể người lớn", "Giữ kín mật khẩu",
  "Cài phần mềm diệt mã độc",
];
