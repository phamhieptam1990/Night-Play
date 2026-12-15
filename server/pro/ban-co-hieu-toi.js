"use strict";
/* Mã BẢN TRẢ PHÍ của game Bạn Có Hiểu Tôi Không? (Cozy Play): TỰ VIẾT CÂU HỎI (tối đa 3),
   rerolled không giới hạn, BẢNG KẾT QUẢ KHÔNG GIỚI HẠN + thống kê "câu khó nhất" + trung bình nhóm, ảnh đại diện mở rộng và 4 giao diện (Trà sữa, Đêm neon, Nhật ký giấy, Hoàng hôn)
   có bảng màu, hình nền, thẻ chia sẻ và kiểu thẻ câu hỏi riêng. Link gửi đi mang giao diện của người gửi.
   Chỉ giao cho người có Night Pass qua GET /api/pro/ban-co-hieu-toi.js (hoặc dùng thử 1 lần / vé chơi hộ), KHÔNG nằm trong thư mục công khai.
   main() chạy trong TRÌNH DUYỆT: không dùng biến ngoài hàm. PF do lõi game cung cấp. */
function main(PF, OPTS) {
  "use strict";
  PF.custom = true; PF.unlimited = true;
  const v = (h) => ({
    vl: { "--pbg": "linear-gradient(hsl(" + h + " 75% 90%),hsl(" + h + " 60% 97%))", "--panel": "#ffffff", "--ink": "hsl(" + h + " 45% 14%)", "--muted": "hsl(" + h + " 20% 40%)", "--accent": "hsl(" + h + " 85% 38%)", "--on": "#ffffff", "--line": "hsl(" + h + " 40% 80%)", "--field": "hsl(" + h + " 70% 95%)", "--field2": "hsl(" + h + " 55% 86%)" },
    vd: { "--pbg": "linear-gradient(hsl(" + h + " 45% 17%),hsl(" + h + " 55% 7%))", "--panel": "hsl(" + h + " 32% 22%)", "--ink": "#ffffff", "--muted": "hsl(" + h + " 25% 72%)", "--accent": "hsl(" + h + " 95% 62%)", "--on": "hsl(" + h + " 60% 10%)", "--line": "hsl(" + h + " 30% 34%)", "--field": "hsl(" + h + " 35% 15%)", "--field2": "hsl(" + h + " 40% 24%)" }
  });
  const S = {
    /* Trà sữa: bốn "viên trân châu" tròn lớn, thẻ câu hỏi là chiếc ly có ống hút */
    boba: { h: 335, deco: ["🧋", "🫧", "💗", "🍓"], hero: "🧋💬", cg: ["#ff9ec7", "#c75aa0"], css: [
      "#qs .qcard{border-radius:10cqw 10cqw 16cqw 16cqw;border:.8cqw solid #ff7ab5;background:color-mix(in srgb,#ff9ec7 30%,var(--panel));margin-top:3cqw;overflow:visible}",
      "#qs .qcard::after{content:'';position:absolute;right:11cqw;top:-8cqw;width:2.2cqw;height:12cqw;background:#ff5fa2;border-radius:2cqw;transform:rotate(12deg)}",
      "#qs .opts,#qs .opts.f-g,#qs .opts.f-e,#qs .opts.f-s{grid-template-columns:1fr 1fr;gap:3.4cqw;grid-auto-rows:auto;justify-items:center}",
      "#qs .opts .opt{aspect-ratio:1;width:min(100%,37cqw);border-radius:50%;border:.8cqw solid #ff7ab5;background:radial-gradient(circle at 32% 28%,#fff8 0 12%,transparent 13%),radial-gradient(circle,color-mix(in srgb,#ff9ec7 34%,var(--panel)),color-mix(in srgb,#ff7ab5 52%,var(--panel)));flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:.6cqw;padding:2cqw;font-size:3.7cqw;box-shadow:inset 0 -1.6cqw 0 rgba(120,20,70,.18),0 1cqw 0 rgba(0,0,0,.2)}",
      "#qs .opts .opt i{width:5.6cqw;height:5.6cqw;font-size:3cqw;background:#fff;color:#c2185b}#qs .opts .opt .em{font-size:11cqw}",
      "#qs .opts .opt:active{transform:scale(.94)}"].join("") },
    /* Đêm neon: bảng điều khiển arcade — thẻ vát góc, lựa chọn là các thanh lệnh nằm ngang có thanh sáng bên trái */
    neon: { h: 285, deco: ["⚡", "💠", "🌃", "🔮"], hero: "🌃💬", cg: ["#2a0a5a", "#ff2fd0"], css: [
      "#qs .qcard{border:.5cqw solid #35f0ff;border-radius:0;clip-path:polygon(0 0,94% 0,100% 22%,100% 100%,6% 100%,0 78%);background:repeating-linear-gradient(0deg,rgba(53,240,255,.07) 0 .5cqw,transparent .5cqw 1.2cqw),var(--panel);box-shadow:0 0 5cqw rgba(53,240,255,.5);text-align:left;align-items:flex-start}",
      "#qs .qcard .qn::before{content:'> ';color:#ff2fd0}#qs .qcard .qt{text-shadow:0 0 2cqw #35f0ff;font-size:5.6cqw;letter-spacing:.02em}",
      "#qs .opts,#qs .opts.f-g,#qs .opts.f-e,#qs .opts.f-s{grid-template-columns:1fr;gap:2.2cqw;grid-auto-rows:minmax(10cqw,13.5cqw)}",
      "#qs .opts .opt{flex-direction:row;justify-content:flex-start;align-items:center;text-align:left;gap:3cqw;border-radius:0;border:0;border-left:1.6cqw solid #35f0ff;border-bottom:.3cqw solid #7a5cff;background:linear-gradient(90deg,rgba(53,240,255,.2),transparent 70%),var(--panel);clip-path:polygon(0 0,100% 0,97% 100%,0 100%);padding:1.6cqw 4cqw;font-size:4.2cqw;box-shadow:none;text-transform:uppercase;letter-spacing:.04em}",
      "#qs .opts .opt .em{font-size:7.5cqw}#qs .opts .opt i{border-radius:0;background:#ff2fd0;color:#fff;width:6cqw;height:6cqw}",
      "#qs .opts .opt:active{background:linear-gradient(90deg,#35f0ff55,transparent),var(--panel)}"].join("") },
    /* Nhật ký giấy: tờ giấy kẻ dòng dán băng keo, lựa chọn là các mảnh giấy note nghiêng lệch như dán lên trang */
    kraft: { h: 30, deco: ["📔", "✏️", "📎", "🔖"], hero: "📔✏️", cg: ["#c9a26a", "#7a5a30"], css: [
      "#qs .qcard{border-radius:1cqw;transform:rotate(-1.6deg);border:0;background:#f6e7c1 repeating-linear-gradient(transparent 0 6.2cqw,rgba(120,80,30,.25) 6.2cqw 6.5cqw);color:#3a2410;box-shadow:.8cqw 1.4cqw 0 rgba(0,0,0,.28);margin:2cqw 1cqw 0}",
      "#qs .qcard .qn,#qs .qcard .qt{color:#3a2410;font-family:'Comic Sans MS','Bradley Hand',cursive}",
      "#qs .qcard::after{content:'';position:absolute;left:50%;top:-3.4cqw;width:22cqw;height:6.6cqw;margin-left:-11cqw;background:rgba(240,200,90,.78);transform:rotate(3deg);box-shadow:0 .4cqw 0 rgba(0,0,0,.15)}",
      "#qs .opts,#qs .opts.f-g,#qs .opts.f-e,#qs .opts.f-s{grid-template-columns:1fr 1fr;gap:3.2cqw;grid-auto-rows:minmax(24cqw,32cqw)}",
      "#qs .opts .opt{flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:1cqw;border:0;border-radius:.6cqw;background:#fff0a8;color:#3a2410;font-family:'Comic Sans MS','Bradley Hand',cursive;font-size:3.9cqw;box-shadow:.7cqw 1.2cqw 0 rgba(0,0,0,.28);transform:rotate(1.8deg)}",
      "#qs .opts .opt:nth-child(2){transform:rotate(-2deg);background:#ffd1dc}#qs .opts .opt:nth-child(3){transform:rotate(-1.2deg);background:#c9f0d4}#qs .opts .opt:nth-child(4){transform:rotate(2.2deg);background:#c9e0ff}",
      "#qs .opts .opt i{background:#3a2410;color:#fff6d8;border-radius:50%}#qs .opts .opt .em{font-size:10cqw}#qs .opts .opt:active{transform:rotate(0) scale(.96)}",
      "#qs .opts .opt::before{content:'📌';position:absolute;right:1.6cqw;top:.6cqw;font-size:4cqw}#qs .opts .opt{position:relative}"].join("") },
    /* Hoàng hôn: thẻ câu hỏi là cả khung trời chiều có mặt trời, lựa chọn là các dải màu xếp bậc như dải mây */
    sunset: { h: 18, deco: ["🌅", "🌇", "🕊️", "☁️"], hero: "🌅💬", cg: ["#ff8a4a", "#7a3a9a"], css: [
      "#qs .qcard{border:0;border-radius:7cqw;min-height:38cqw;overflow:hidden;color:#fff;background:radial-gradient(circle at 50% 118%,#ffe27a 0 22%,#ff9a4a 23% 36%,transparent 37%),linear-gradient(#5b2a86,#d4527a 62%,#ff9a4a);box-shadow:0 1.6cqw 0 rgba(60,10,70,.4)}",
      "#qs .qcard .qn,#qs .qcard .qt{color:#fff;text-shadow:0 .4cqw 1.4cqw rgba(60,10,70,.7)}",
      "#qs .opts,#qs .opts.f-g,#qs .opts.f-e,#qs .opts.f-s{grid-template-columns:1fr;gap:2cqw;grid-auto-rows:minmax(11cqw,14cqw)}",
      "#qs .opts .opt{flex-direction:row;justify-content:flex-start;align-items:center;text-align:left;gap:3cqw;border:0;border-radius:99cqw;padding:1.4cqw 5cqw;font-size:4.2cqw;color:#fff;box-shadow:0 .8cqw 0 rgba(60,10,70,.35);background:linear-gradient(90deg,#8a3fb0,#d4527a)}",
      "#qs .opts .opt:nth-child(2){background:linear-gradient(90deg,#c0457f,#ff7a59);margin-left:4cqw}#qs .opts .opt:nth-child(3){background:linear-gradient(90deg,#ee6a5a,#ffa23a);margin-left:8cqw}#qs .opts .opt:nth-child(4){background:linear-gradient(90deg,#ff9248,#ffcf5a);margin-left:12cqw;color:#4a1a00}",
      "#qs .opts .opt .em{font-size:7cqw}#qs .opts .opt i{background:#fff;color:#7a2a8a}#qs .opts .opt:nth-child(4) i{background:#4a1a00;color:#ffe27a}"].join("") }
  };
  for (const id in S) { const d = S[id], b = v(d.h); PF.skins[id] = { vl: b.vl, vd: b.vd, deco: d.deco, hero: d.hero, cg: d.cg, css: d.css }; }
  PF.pro = { trial: !!OPTS.trial };
}
exports.source = function (opts) { return "(" + main.toString() + ")(PF," + JSON.stringify({ trial: !!(opts && opts.trial) }) + ");"; };
