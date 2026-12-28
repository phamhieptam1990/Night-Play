/* Cấu hình Tin học lớp 1 "Nhà của Bit": chương trình làm quen do Học Vui biên soạn (Bộ GD bắt đầu môn Tin học từ lớp 3).
   Bài nằm ở be/bNN/ (không dùng lessons/). READY chỉ gồm bài đã làm xong. Kế hoạch: docs/PLAN-TINHOC-LOP1.md; cách dựng bài: docs/TINHOC-BE-KIT.md. */
TH.registerClass({
  id: "lop-1",
  grade: 1,
  name: "Tin học 1",
  profile: "kid",
  book: "Chương trình làm quen do Học Vui biên soạn",
  defaultMascot: "cyber-fox",
  /* trang lớp là căn nhà 3D (be/core/house.js), không dùng khung Phòng Lab */
  house: true,
  luot: "/tinhoc/be/",
  seo: {
    title: "Tin học lớp 1: Nhà của Bit | Học Vui",
    description: "Bé 6-7 tuổi làm quen máy tính bằng đồ chơi 3D có giọng đọc. Chương trình làm quen do Học Vui biên soạn.",
  },
  widgets: [],
  READY: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
  tracks: null,
  topics: [
    { n: 1, id: "t1", short: "Máy tính của em", obj: "chip", t: "Chiếc máy tính của em", room: "Góc bàn học", lessons: [
      { n: 1, t: "Đồ nào là máy tính?" }, { n: 2, t: "Máy tính có những gì?" }, { n: 3, t: "Bật và tắt đúng cách" }, { n: 4, t: "Ngồi khỏe, mắt sáng" }] },
    { n: 2, id: "t2", short: "Bàn tay khéo", obj: "palette", t: "Bàn tay khéo", room: "Phòng vẽ", lessons: [
      { n: 5, t: "Chạm, kéo, thả" }, { n: 6, t: "Chú chuột máy tính" }, { n: 7, t: "Bàn phím biết hát" }, { n: 8, t: "Họa sĩ nhí" }] },
    { n: 3, id: "t3", short: "Bit nghe lệnh", obj: "terminal", t: "Bit nghe lệnh", room: "Sân vườn robot", lessons: [
      { n: 9, t: "Từng bước một" }, { n: 10, t: "Chỉ đường cho robot" }, { n: 11, t: "Làm lại nhiều lần" }, { n: 12, t: "Nếu... thì..." }, { n: 13, t: "Bắt bọ" }] },
    { n: 4, id: "t4", short: "Bé an toàn", obj: "shield", t: "Bé an toàn", room: "Phòng khách", lessons: [
      { n: 14, t: "Bí mật của em" }, { n: 15, t: "Dừng lại, gọi người lớn" }, { n: 16, t: "Bạn tốt và giờ chơi" }] },
  ],
  copyright: "Tin học lớp 1 là chương trình làm quen do Học Vui biên soạn; hình minh họa tự vẽ.",
});
