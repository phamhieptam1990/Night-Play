/* 6 bạn linh vật-theme của trang Tin học 10 (một chỗ duy nhất cho khung + các đợt sau). Bộ chọn RIÊNG của Tin học, KHÔNG nằm trong lưới 9 bạn Ngoại Ngữ
   (js/persona-theme.js giữ nguyên). Trang Tin học đặt cứng html[data-persona="<id>"]; token màu ở css/persona-neon.css, bảng --p* ở css/persona-theme.css + rp-call-skin.css.
   Bảng màu/lý do: docs/NGOAINGU-PERSONA-NEON.md mục "Tin học 10". status: "done" = đã có SVG linh vật + vật thể hero + token; "todo" = mới chốt màu + ý tưởng.
   Dùng: window.TH10_PERSONAS (mảng) hoặc require() trong Node. Đường dẫn svg (bản thân đầy đủ, có lớp biểu cảm cho RpMascot) / head (bản đầu, <img>) / poses (tĩnh). */
(function (root) {
  var RP = "/ngoaingu/assets/rp/", ISO = "/ngoaingu/assets/iso/";
  function pose(id, ps) { var o = {}; ps.forEach(function (p) { o[p] = RP + id + "-" + p + ".svg"; }); return o; }
  var LIST = [
    { id: "cyber-fox", name: "Bit", topic: 1, topicVi: "Máy tính và xã hội tri thức", trait: "Thân thiện, hay tò mò (chim cánh cụt tai nghe)", hero: "Chip / bo mạch có mạch phát sáng",
      nx: "#4cb2fa", nk: "#122d3f", hue: 205, status: "done", svg: RP + "cyber-fox.svg", head: RP + "cyber-fox-head.svg", bg: RP + "bg-cyber-fox.svg",
      iso: ISO + "cyber-fox.svg", poses: pose("cyber-fox", ["idle", "happy", "think", "talk"]) },
    { id: "mang", name: "Lưới", topic: 2, topicVi: "Mạng máy tính và Internet", trait: "Nhanh nhẹn, kết nối (nhện đeo kính)", hero: "Router phát sóng tín hiệu",
      nx: "#cd42f0", nk: "#380a45", hue: 290, status: "done", svg: RP + "mang.svg", head: RP + "mang-head.svg", bg: RP + "bg-mang.svg",
      iso: ISO + "mang.svg", poses: pose("mang", ["idle", "happy", "think", "talk"]) },
    { id: "ho-phap", name: "Hộ Pháp", topic: 3, topicVi: "Đạo đức, pháp luật, văn hoá trong môi trường số", trait: "Điềm đạm, che chở (rùa ôm khiên)", hero: "Khiên và ổ khoá",
      nx: "#f5493d", nk: "#450e0b", hue: 3, status: "done", svg: RP + "ho-phap.svg", head: RP + "ho-phap-head.svg", bg: RP + "bg-ho-phap.svg",
      iso: ISO + "ho-phap.svg", poses: pose("ho-phap", ["idle", "happy", "think", "talk"]) },
    { id: "hoa-si", name: "Hoạ Sĩ", topic: 4, topicVi: "Ứng dụng tin học: đồ hoạ, xử lí ảnh", trait: "Sáng tạo, vui nhộn (mèo đội mũ nồi, đeo kính)", hero: "Bảng màu và cây bút",
      nx: "#f1e022", nk: "#3d3a05", hue: 56, status: "done", svg: RP + "hoa-si.svg", head: RP + "hoa-si-head.svg", bg: RP + "bg-hoa-si.svg",
      iso: ISO + "hoa-si.svg", poses: pose("hoa-si", ["idle", "happy", "think", "talk"]) },
    { id: "lap-trinh", name: "Pi", topic: 5, topicVi: "Giải quyết vấn đề với Python", trait: "Logic, gọn gàng (rắn Python đeo kính)", hero: "Màn hình dòng lệnh",
      nx: "#0ff09d", nk: "#043d2a", hue: 158, status: "done", svg: RP + "lap-trinh.svg", head: RP + "lap-trinh-head.svg", bg: RP + "bg-lap-trinh.svg",
      iso: ISO + "lap-trinh.svg", poses: pose("lap-trinh", ["idle", "happy", "think", "talk"]) },
    { id: "huong-nghiep", name: "La Bàn", topic: 6, topicVi: "Hướng nghiệp với tin học", trait: "Điềm tĩnh, định hướng (cáo cầm la bàn)", hero: "La bàn",
      nx: "#4bf906", nk: "#143d06", hue: 107, status: "done", svg: RP + "huong-nghiep.svg", head: RP + "huong-nghiep-head.svg", bg: RP + "bg-huong-nghiep.svg",
      iso: ISO + "huong-nghiep.svg", poses: pose("huong-nghiep", ["idle", "happy", "think", "talk"]) },
  ];
  root.TH10_PERSONAS = LIST;
  if (typeof module !== "undefined" && module.exports) module.exports = LIST;
})(typeof window !== "undefined" ? window : globalThis);
