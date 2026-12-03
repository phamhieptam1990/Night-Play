"use strict";
/* Mã BẢN TRẢ PHÍ của game Đấu Từ Đánh Quái (Pop Play): 3 giao diện Night Pass (cùng bản free "Lớp Học Vui" = "basic" trong trang game) đổi HẲN hình khối + màu + nền:
   Võ Đài Neon (sân tối lưới neon, bảng và nút viền sáng), Xứ Kẹo Ngọt (bảng bo tròn chấm bi, nút kẹo sọc, nền kem hồng),
     Hang Rồng Chữ (hang đá lửa, bảng đá vuông, nút phiến đá lục giác). Hero đổi màu theo giao diện.
   Chỉ giao cho người có Night Pass qua GET /api/pro/dau-tu-danh-quai.js (hoặc dùng thử 1 ván). main() chạy trong TRÌNH DUYỆT: không dùng biến ngoài hàm. Mỗi giao diện = { vars (biến
   CSS đặt lên #play),
     css, deco (emoji nền), hero }. */
function main(PF, OPTS) {
  "use strict";
  const S = {
    arcade: { vars: { "--sb": "linear-gradient(#1a0b3d,#3a1480)", "--accent": "#00E5FF", "--on-accent": "#06122a",
      "--hc1": "#5EE8FF", "--hc2": "#2A9BD6", "--hst": "#0B4A78" }, deco: ["🕹️", "⚡", "👾"],
      css: "#play .bt::before{height:34%;background:repeating-linear-gradient(90deg,rgba(0,229,255,.5) 0 .5cqw,transparent .5cqw 7cqw),repeating-linear-gradient(0deg,rgba(255,0,200,.45) "
        + "0 .5cqw,transparent .5cqw 6cqw),#12062e;border-radius:0;border-top:1cqw solid #ff3df2;box-shadow:0 -2cqw 5cqw rgba(255,61,242,.55)}" +
        "#play .qp{background:rgba(10,4,34,.9);border:.9cqw solid #00E5FF;border-radius:1.4cqw;color:#e8fbff;box-shadow:0 0 4cqw rgba(0,229,255,.7),inset 0 0 4cqw rgba(0,229,255,.25)}#play "
          + ".qpr,#play .qvi{color:#9fe9ff}#play .qbig{font-family:ui-monospace,Menlo,monospace;color:#fff;text-shadow:0 0 2cqw #00E5FF}" +
        "#play .ans{background:#0a0422;border:.8cqw solid #ff3df2;border-radius:1.4cqw;box-shadow:0 0 4cqw rgba(255,61,242,.65)}#play .ab{background:#12062e;color:#00E5FF;border:.7cqw "
          + "solid #00E5FF;border-radius:1cqw;box-shadow:0 0 3cqw rgba(0,229,255,.7),inset 0 0 2cqw rgba(0,229,255,.3);font-family:ui-monospace,Menlo,monospace}" +
        "#play .ab.ok{background:#04361e;color:#6bff9c;border-color:#6bff9c;box-shadow:0 0 4cqw #6bff9c}#play .ab.bad{background:#3a0614;color:#ff6b8a;border-color:#ff3d6a;box-shadow:0 "
          + "0 4cqw #ff3d6a}#play .mhp{border-radius:.6cqw;border-color:#00E5FF}#play .mhp i{border-radius:0}#play .mnm{background:#12062e;color:#00E5FF;border:.4cqw solid "
          + "#00E5FF;border-radius:.8cqw}" },
    candy: { vars: { "--sb": "linear-gradient(#ffd6ec,#c8f5e6)", "--accent": "#ff5ea8", "--on-accent": "#fff", "--hc1": "#FFB5D8", "--hc2": "#FF7AB6", "--hst": "#A8266B" }, deco: ["🍭", "🍬", "🧁"],
      css: "#play .bt::before{height:32%;background:radial-gradient(circle at 10% 0,#fff 0 5cqw,transparent 5.2cqw) 0 0/16cqw 8cqw repeat-x,linear-gradient(#ffb3d9,#ff86c2);border-radius:0}" +
        "#play .qp{background:#fff radial-gradient(circle,#ffd6ec 1.1cqw,transparent 1.2cqw) 0 0/6cqw 6cqw;border:1.2cqw dashed #ff86c2;border-radius:9cqw;color:#7a2a5a}#play "
          + ".qpr,#play .qvi{color:#b0508a}" +
        "#play .ans{background:#fff3fa;border:1cqw solid #fff;border-radius:9cqw;box-shadow:var(--sh),inset 0 0 0 .8cqw #ffb3d9}#play .ab{border-radius:99px;background:repeating-linear-gradient(135deg,#ff86c2 "
          + "0 3cqw,#ffd0e8 3cqw 6cqw);color:#fff;text-shadow:0 .4cqw 0 #b02a70,0 0 1cqw #b02a70;box-shadow:0 1cqw 0 #c43a86,inset 0 .7cqw 0 rgba(255,255,255,.6)}" +
        "#play .ab.ok{background:repeating-linear-gradient(135deg,#4fd6a0 0 3cqw,#b6f2da 3cqw 6cqw);box-shadow:0 1cqw 0 #1b8a62}#play .ab.bad{background:repeating-linear-gradient(135deg,#ff6b6b "
          + "0 3cqw,#ffc0c0 3cqw 6cqw);box-shadow:0 1cqw 0 #a82a2a}#play .mhp{border-color:#ff86c2;background:#ffe0f0}#play .mnm{background:#fff;color:#a8266b}" },
    cave: { vars: { "--sb": "linear-gradient(#2a1208,#6e2c10)", "--accent": "#ff8a2a", "--on-accent": "#2a1004", "--hc1": "#FFD08A", "--hc2": "#E8923A", "--hst": "#7A3E0C" }, deco: ["🔥", "🌋", "🪨"],
      css: "#play .bt::before{height:30%;background:linear-gradient(#ff5a1a 0 1.2cqw,#5a4a40 1.2cqw 40%,#3b2e28);border-radius:0;box-shadow:0 -2cqw 4cqw rgba(255,90,26,.6)}" +
        "#play .qp{background:linear-gradient(#cdbfa8,#a8987e);border:1.4cqw solid #5a4a40;border-radius:1cqw;color:#2a1a10;box-shadow:inset 0 0 0 .6cqw #e6dac4,0 1.4cqw 0 "
          + "#3b2e28}#play .qpr,#play .qvi{color:#5a3a20}" +
        "#play .ans{background:#3b2e28;border:1cqw solid #5a4a40;border-radius:1cqw;box-shadow:0 0 4cqw rgba(255,90,26,.5)}#play .ab{border-radius:0;clip-path:polygon(9% 0,91% "
          + "0,100% 50%,91% 100%,9% 100%,0 50%);background:linear-gradient(#b8a88e,#8a7a62);color:#2a1a10;box-shadow:none;font-family:Georgia,serif;text-shadow:0 .3cqw 0 #d8caa8}" +
        "#play .ab.ok{background:linear-gradient(#ffd75a,#ff9a1a);color:#3a1a00}#play .ab.bad{background:linear-gradient(#a8483a,#6e2418);color:#ffe0d0}#play .mhp{border-radius:.6cqw;border-color:#d8caa8}#play "
          + ".mhp i{border-radius:0}#play .mnm{background:#d8caa8;color:#2a1a10;border-radius:.6cqw}" }
  };
  for (const id in S) PF.skins[id] = S[id];
  PF.pro = { trial: !!OPTS.trial };
}
exports.source = function (opts) { return "(" + main.toString() + ")(PF," + JSON.stringify({ trial: !!(opts && opts.trial) }) + ");"; };
