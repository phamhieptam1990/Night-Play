/* Bài 7. Thực hành sử dụng thiết bị số thông dụng (Tin học 10, Chủ đề 1). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var PH = [{ k: "rect", x: 56, y: 6, w: 48, h: 80, r: 8, f: "p", s: "i" }];
TH.defineLesson("b07", {
  head: ["Thiết bị số:", "điện thoại và quản lí tệp"],
  hero: "/tinhoc/lop-10/img/hero/b07.webp",
  title: "Thực hành sử dụng thiết bị số thông dụng",
  fox: "Khám phá điện thoại rồi làm theo từng bước nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b07-1.svg", alt: "Điện thoại khối nổi toả sóng, bên cạnh bóng đèn", t: "Điện thoại **thông minh**", x: "Máy có **hệ điều hành** và chạy được nhiều ứng dụng, khác điện thoại chỉ nghe gọi. Phần lớn chạy iOS hoặc Android.", ex: "Nút khóa bật máy hoặc tắt màn hình." },
    { img: "/tinhoc/lop-10/img/learn/b07-2.svg", alt: "Điện thoại mổ xẻ lộ ra pin, camera, loa và SIM", t: "**Linh kiện** bên trong", x: "**Pin** cấp điện, **camera** chụp ảnh, **loa** phát âm thanh, **SIM** nối mạng di động. Thiếu một món là máy mất một việc.", ex: "Thanh trạng thái cho biết sóng, giờ và pin." },
    { img: "/tinhoc/lop-10/img/learn/b07-3.svg", alt: "Ba khối ứng dụng cạnh một đám mây", t: "Ba nhóm **ứng dụng**", x: "Ứng dụng **có sẵn** như Máy ảnh, **học trực tuyến** như Zoom, Meet và **đám mây** như OneDrive, Google Drive.", ex: "Android có nút Quay lại và Tổng quan." },
    { img: "/tinhoc/lop-10/img/learn/b07-4.svg", alt: "Cây thư mục nhiều tầng nối lên đám mây", t: "**Tệp** và thư mục", x: "Tệp xếp thành **cây thư mục**, bắt đầu từ thư mục gốc. **Sao lưu** lên đám mây để ảnh không mất khi hỏng máy.", ex: "Ảnh chụp nằm trong DCIM, rồi Camera." },
  ],
  tabs: [
    {
      name: "assemble",
      label: "Lắp máy",
      icon: "mobile",
      info: [
        { t: "Bản vẽ máy", x: "Bốn ô nét đứt là chỗ của **pin**, **camera**, **loa** và **SIM**.", sel: ".as-stage" },
        { t: "Khay linh kiện", x: "Chạm một linh kiện rồi chạm ô muốn lắp. Có một món **không** thuộc điện thoại.", sel: ".as-dock" },
      ],
      params: {
        scene: "phone",
        prompt: "Lắp **4 linh kiện** vào máy.",
        done: "Điện thoại đã bật!",
        parts: [
          { id: "bat", label: "Pin", slot: "bat", why: "**Pin** cấp điện cho cả máy hoạt động.", hint: "Pin là khối to nhất, cần chỗ rộng." },
          { id: "cam", label: "Camera", slot: "cam", why: "**Camera** chụp ảnh và quay phim.", hint: "Camera cần nằm ở góc để nhìn ra ngoài." },
          { id: "spk", label: "Loa", slot: "spk", why: "**Loa** phát ra âm thanh và tiếng gọi.", hint: "Loa phát tiếng, thường gần mép máy." },
          { id: "sim", label: "SIM", slot: "sim", why: "Thẻ **SIM** nối máy vào mạng di động.", hint: "Thẻ SIM là thẻ nhỏ nối mạng di động." },
        ],
        decoys: [{ id: "hdd", label: "Ổ cứng", icon: "database", hint: "**Ổ cứng** thuộc máy tính để bàn; điện thoại dùng bộ nhớ trong." }],
      },
    },
    {
      name: "sortmatch",
      label: "Ứng dụng",
      icon: "cloud",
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
      icon: "step",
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
      text: "Lắp 2 linh kiện vào điện thoại",
      hint: "Chạm linh kiện, rồi chạm ô nét đứt.",
      when: { type: "value", v: 2 },
      say: "Mỗi linh kiện một việc riêng!",
      card: { title: "Bên trong điện thoại", text: "Pin cấp điện, camera chụp ảnh, loa phát âm thanh, thẻ SIM nối mạng di động." },
    },
    {
      tab: 0,
      text: "Lắp đủ 4 linh kiện để bật máy",
      hint: "Không lắp ổ cứng: đó là của máy tính.",
      when: { type: "done" },
      say: "Máy sáng rồi, em lắp đúng hết!",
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
