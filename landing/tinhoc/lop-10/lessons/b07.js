/* Bài 7. Thực hành sử dụng thiết bị số thông dụng (Tin học 10, Chủ đề 1). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var PH = [{ k: "rect", x: 56, y: 6, w: 48, h: 80, r: 8, f: "p", s: "i" }];
TH.defineLesson("b07", {
  head: ["Thiết bị số:", "điện thoại và quản lí tệp"],
  hero: "/tinhoc/lop-10/img/hero/b07.webp",
  title: "Thực hành sử dụng thiết bị số thông dụng",
  fox: "Khám phá điện thoại rồi làm theo từng bước nào!",
  tabs: [
    {
      name: "reveal",
      label: "Điện thoại",
      info: [
        { t: "Các vùng", x: "Mỗi thẻ là một nút hoặc vùng trên điện thoại.", sel: ".rv-list" },
        { t: "Chi tiết", x: "Chạm thẻ để đọc tác dụng.", sel: ".rv-det" },
      ],
      params: {
        need: 4,
        items: [
          { t: "Nút khóa", x: "Bật máy hoặc tắt màn hình.", tag: "Thân máy" },
          { t: "Âm lượng", x: "Nút tăng, giảm âm lượng; vài máy có nút bật/tắt âm.", tag: "Thân máy" },
          { t: "Trạng thái", x: "Thanh đầu màn hình: kết nối, giờ, phần trăm pin.", tag: "Màn hình" },
          { t: "Ứng dụng", x: "Biểu tượng để chạm mở; thanh truy cập nhanh nằm ở cuối.", tag: "Màn hình" },
          { t: "Quay lại", x: "Nút điều hướng Android, quay về màn hình trước.", tag: "Điều hướng" },
          { t: "Tổng quan", x: "Nút điều hướng hiện các ứng dụng đang chạy.", tag: "Điều hướng" },
        ],
      },
    },
    {
      name: "sortmatch",
      label: "Ứng dụng",
      info: [
        { t: "Ba nhóm", x: "Có sẵn, học trực tuyến và lưu trữ đám mây.", sel: ".sm-bins" },
        { t: "Thẻ ứng dụng", x: "Chạm một thẻ rồi chạm nhóm phù hợp.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "cs", label: "Có sẵn" },
          { id: "ht", label: "Học online" },
          { id: "dm", label: "Đám mây" },
        ],
        items: [
          { id: "anh", label: "Máy ảnh", bin: "cs" },
          { id: "bt", label: "Báo thức", bin: "cs" },
          { id: "zoom", label: "Zoom", bin: "ht" },
          { id: "meet", label: "Meet", bin: "ht" },
          { id: "od", label: "OneDrive", bin: "dm" },
          { id: "gd", label: "Google Drive", bin: "dm" },
        ],
      },
    },
    {
      name: "stepguide",
      label: "Làm thử",
      info: [
        { t: "Các bước", x: "Bốn việc theo thứ tự.", sel: ".sg-pips" },
        { t: "Hình minh họa", x: "Vòng nhấp nháy chỉ chỗ cần chạm.", sel: ".sg-art" },
      ],
      params: {
        doneLabel: "Em làm xong",
        steps: [
          {
            t: "Chụp một ảnh",
            x: "Mở Máy ảnh, chạm nút chụp.",
            tip: "Ảnh nằm trong kho ảnh.",
            art: PH.concat([{ k: "circle", x: 80, y: 70, r: 7, f: "a" }, { k: "hot", x: 80, y: 70, r: 11 }]),
          },
          {
            t: "Tìm thư mục ảnh",
            x: "Mở Tệp, vào DCIM rồi Camera.",
            tip: "Thư mục gốc là thư mục đầu tiên.",
            art: PH.concat([{ k: "rect", x: 62, y: 18, w: 36, h: 10, r: 3, f: "m" }, { k: "rect", x: 62, y: 32, w: 36, h: 10, r: 3, f: "m" }, { k: "hot", x: 80, y: 37, r: 9 }]),
          },
          {
            t: "Xem rồi xóa ảnh thử",
            x: "Xem ảnh, chạm giữ rồi Xóa (ảnh của em).",
            tip: "Chạm giữ cũng để chọn nhiều tệp.",
            art: PH.concat([{ k: "rect", x: 64, y: 18, w: 32, h: 36, r: 3, f: "a" }, { k: "hot", x: 80, y: 36, r: 12 }]),
          },
          {
            t: "Sao lưu lên đám mây",
            x: "Chia sẻ lên OneDrive hoặc Google Drive.",
            tip: "Cần có mạng và tài khoản.",
            art: PH.concat([{ k: "icon", n: "plus", x: 72, y: 30, size: 16 }, { k: "hot", x: 80, y: 38, r: 11 }]),
          },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Xem 2 thẻ trên điện thoại",
      hint: "Chạm vào các thẻ trong danh sách.",
      when: { type: "view", seen: 2 },
      say: "Mỗi nút một việc riêng!",
      card: { title: "Nút bên thân máy", text: "Nút khóa bật máy hoặc tắt màn hình; nút âm lượng chỉnh to nhỏ." },
    },
    {
      tab: 0,
      text: "Xem đủ 4 thẻ",
      hint: "Thử các thẻ Màn hình và Điều hướng.",
      when: { type: "all" },
      say: "Em biết đường quanh điện thoại rồi!",
      card: { title: "Hai hệ điều hành", text: "Phần lớn điện thoại và máy tính bảng chạy iOS của Apple hoặc Android của Google." },
    },
    {
      tab: 1,
      text: "Xếp 3 ứng dụng vào nhóm",
      hint: "Chạm thẻ, rồi chạm nhóm em chọn.",
      when: { type: "value", v: 3 },
      say: "Mỗi ứng dụng có một việc riêng!",
    },
    {
      tab: 1,
      text: "Xếp nốt ứng dụng còn lại",
      hint: "Sai thì thử nhóm khác.",
      when: { type: "done" },
      say: "Đủ ba nhóm rồi!",
      card: { title: "Lưu trữ đám mây", text: "Tệp được lưu trên Internet, như OneDrive hay Google Drive; mở được từ nhiều thiết bị." },
    },
    {
      tab: 2,
      text: "Làm xong 2 bước đầu",
      hint: "Chạm Em làm xong ở mỗi bước.",
      when: { type: "step", done: 2 },
      say: "Tốt lắm, còn hai bước nữa!",
    },
    {
      tab: 2,
      text: "Hoàn thành cả 4 bước",
      hint: "Chạm Em làm xong ở hai bước cuối.",
      when: { type: "all" },
      say: "Em đã tự quản lí được ảnh trên điện thoại!",
      card: { title: "Cây thư mục", text: "Bộ nhớ trong, thẻ nhớ SD và đám mây đều tổ chức thành cây thư mục, bắt đầu từ thư mục gốc." },
    },
    {
      tab: 2,
      text: "Kết nối nào ít gặp ở PDA?",
      hint: "Nhớ lại các cổng và kết nối đã học.",
      ask: { type: "choice", options: ["Wifi", "Bluetooth", "Cổng USB", "Hồng ngoại"], answer: 3 },
      say: "Đúng, hồng ngoại ít gặp hơn!",
    },
    {
      tab: 2,
      text: "Điện thoại thông minh khác ở?",
      hint: "Một điểm liên quan phần mềm.",
      ask: {
        type: "choice",
        options: ["Có hệ điều hành, chạy được ứng dụng", "Chỉ gọi điện được", "Không có màn hình", "Không cần pin"],
        answer: 0,
      },
      say: "Chuẩn rồi!",
    },
  ],
  cards: [],
});
})();
