"use strict";
/* Mã BẢN TRẢ PHÍ của game Đấu Toán Đánh Quái (Pop Play): 3 giao diện Night Pass đổi HẲN sân đấu + bảng phép tính + nút đáp án + màu hiệu ứng đánh (bản free = "basic" trong trang game,
  sân phòng thí nghiệm xanh):
   Võ Đài Neon (nền tối lưới neon, nút khung neon, vòng xung kích hồng/lam), Xứ Kẹo Ngọt (nền kẹo sọc, sàn kem, nút tròn viên kẹo), Trạm Vũ Trụ (sao + hành tinh, sàn kim loại, nút lục giác).
Chỉ giao cho người có Night Pass qua GET /api/pro/dau-toan-danh-quai.js (hoặc dùng thử 1 ván). main() chạy trong TRÌNH DUYỆT: không dùng biến ngoài hàm. Giao diện = { vars, css,
     deco }. */
function main(PF, OPTS) {
  "use strict";
  const S = {
arcade: { vars: { "--sb": "linear-gradient(#1a0b3d,#3b1a8a)", "--accent": "#19e6ff", "--on-accent": "#06222a", "--panel": "#1b1240", "--ink": "#eaf8ff", "--fld1": "#1a0b3d",
"--fld2": "#3b1a8a", "--floor": "#2a1068", "--btn1": "#2b1d6e", "--btn2": "#150c40", "--btxt": "#19e6ff", "--qpn": "#120a33", "--qpn2": "#0b0624", "--qcd": "#1c1250",
        "--qtx": "#ff5cf0",
      "--hit": "#19e6ff", "--hit2": "#ff2ea6" }, deco: ["🕹️", "💥", "⚡"],
      css: "#play .field .bg{background:linear-gradient(#2a1068 0 0) 0 100%/100% 26% no-repeat,repeating-linear-gradient(90deg,rgba(25,230,255,.25) 0 .5cqw,transparent .5cqw 8cqw),repeating-linear-gradient(0deg,rgba(255,46,166,.22) 0 .5cqh,transparent .5cqh 9cqh)}#play .field .bg::after{background:repeating-linear-gradient(90deg,transparent 0 10cqw,rgba(25,230,255,.5) 10cqw 10.6cqw)}#play .field .fighter .sh{background:rgba(25,230,255,.35)}#play .ab{border:.7cqmin solid #19e6ff;box-shadow:0 0 3cqmin #19e6ff88,inset 0 0 2cqmin #19e6ff55;border-radius:1.6cqmin;text-shadow:0 0 1.4cqmin #19e6ff}#play .ab::before{display:none}#play .qcard{border:.7cqmin solid #ff5cf0;box-shadow:0 0 3cqmin #ff5cf099;border-radius:1.4cqmin}#play .qpanel{border-top-color:#19e6ff}#play .fx.ring{border-color:#19e6ff}#play .hearts,#play .foeHud b{background:rgba(27,18,64,.8);color:#eaf8ff}" },
candy: { vars: { "--sb": "linear-gradient(#ffd1e8,#b8f0e0)", "--accent": "#ff4fa3", "--on-accent": "#fff", "--fld1": "#ffe1f0", "--fld2": "#c9f3ea", "--floor": "#fff3d6",
      "--btn1": "#ff9ccb", "--btn2": "#ff4fa3", "--btxt": "#fff", "--qpn": "#9be8d2", "--qpn2": "#6fd6bd", "--qcd": "#fff8fc", "--qtx": "#d6338a", "--hit": "#ffe6f4", "--hit2": "#ff4fa3" },
      deco: ["🍭", "🍬", "🧁"],
      css: "#play .field .bg{background:linear-gradient(#fff3d6 0 0) 0 100%/100% 26% no-repeat,repeating-linear-gradient(135deg,rgba(255,255,255,.55) 0 5cqw,transparent 5cqw 10cqw)}#play .field .bg::after{height:26%;background:radial-gradient(circle at 5cqw 0,#fff 0 4cqw,transparent 4.2cqw) 0 0/10cqw 100%}#play .ab{border-radius:50%;aspect-ratio:1;max-height:100%;justify-self:center;border:1cqmin dashed #fff;color:#fff;text-shadow:0 .5cqmin 0 #c2347f}#play .qcard{border-radius:99px}#play .hearts,#play .foeHud b,#play .bar{border-radius:99px}#play .fighter.foe svg.mon{filter:drop-shadow(0 .8cqh .8cqh #ff4fa355) saturate(1.15)}#play .fx.pt.dot{border-radius:50% 50% 50% 0}" },
space: { vars: { "--sb": "linear-gradient(#0c1030,#3a2a8a)", "--accent": "#ffd23d", "--on-accent": "#2a1c00", "--panel": "#1a2150", "--ink": "#f2f4ff", "--fld1": "#070a26",
"--fld2": "#2a2a78", "--floor": "#5d6aa8", "--btn1": "#c9d3ff", "--btn2": "#7a8bd6", "--btxt": "#10163f", "--qpn": "#3a4690", "--qpn2": "#252e6a", "--qcd": "#e8ecff",
        "--qtx": "#1b2760",
      "--hit": "#fff1a8", "--hit2": "#ffb000" }, deco: ["🪐", "⭐", "🚀"],
      css: "#play .field .bg{background:radial-gradient(circle at 12% 20%,#fff 0 .35cqh,transparent .5cqh),radial-gradient(circle at 70% 14%,#fff 0 .3cqh,transparent .45cqh),radial-gradient(circle at 40% 36%,#ffe9a0 0 .35cqh,transparent .5cqh),radial-gradient(circle at 86% 58%,#8f7cff 0 12cqh,#5b49c8 12.2cqh 16cqh,transparent 16.4cqh),linear-gradient(#5d6aa8 0 0) 0 100%/100% 26% no-repeat}#play .field .bg::after{background:repeating-linear-gradient(90deg,transparent 0 9cqw,rgba(255,255,255,.35) 9cqw 9.6cqw)}#play .ab{clip-path:polygon(25% 3%,75% 3%,98% 50%,75% 97%,25% 97%,2% 50%);border:0;border-radius:0;box-shadow:none;filter:drop-shadow(0 1.2cqmin 0 #3a4690)}#play .qcard{border-radius:1cqmin;clip-path:polygon(3% 0,97% 0,100% 18%,100% 82%,97% 100%,3% 100%,0 82%,0 18%)}#play .fx.ring{border-color:#ffd23d}#play .fighter.foe svg.mon{filter:drop-shadow(0 0 1.6cqh #7a8bff)}" }
  };
  for (const id in S) PF.skins[id] = S[id];
  PF.pro = { trial: !!OPTS.trial };
}
exports.source = function (opts) { return "(" + main.toString() + ")(PF," + JSON.stringify({ trial: !!(opts && opts.trial) }) + ");"; };
