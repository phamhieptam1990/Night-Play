/* Xếp Chồng Thăng Bằng — thả các khối hình lạ (bánh, mèo, sao, trứng, gỗ…) lên nhau cho tháp cao nhất mà không đổ. Vật lý 2D tự viết (đa giác lồi, tất định). 12 level hữu hạn + lên level.
   Mã client nằm ở scripts/cozygame/parts/xep-chong/*.js (vật lý, kho khối + level, luật chơi, vẽ) và được ghép vào gameJs khi sinh. */
const fs = require("fs"), path = require("path");
const part = f => fs.readFileSync(path.join(__dirname, "..", "parts", "xep-chong", f + ".js"), "utf8");
module.exports = {
  id: "xep-chong", prefix: "xt", title: { vi: "Xếp Chồng Thăng Bằng", en: "Balance Stack" }, maxScore: 3000,
  hero: "🧱🐱", deco: ["🧱", "⭐", "🥚", "🍰"],
  types: [["🧱", "Cổ điển", "Classic"], ["🌬️", "Gió mạnh", "Strong wind"], ["🎡", "Bàn lắc", "Rocking table"], ["🎯", "Ít khối", "Few blocks"]],
  catalog: [["basic", "Xếp Gỗ", "Wooden blocks", "🧱"], ["sweet", "Bánh Kẹo", "Sweet treats", "🍬"], ["toy", "Đồ Chơi", "Toy box", "🧸"], ["cat", "Mèo Đêm", "Night cats", "🐱"]],
  rootCss: `:root{--bg:#fff1dc;--panel:#ffffff;--ink:#3a2418;--muted:#7a5a46;--accent:#d9701a;--on:#ffffff;--good:#1a9a55;--bad:#d23b3b;--line:#f0d2a8;--pbg:linear-gradient(#ffe3b8,#fff8ec);--field:#fff8ec;--field2:#ffe3b8;
 --display:var(--font);--body:var(--font)}
:root[data-theme="dark"]{--bg:#1c1530;--panel:#2c2348;--ink:#fbeedd;--muted:#c3b3d6;--accent:#ffb060;--on:#2a1606;--good:#3ddc84;--bad:#ff6b6b;--line:#4a3d70;--pbg:linear-gradient(#2c2348,#1c1530);--field:#241c3d;--field2:#322857}`,
  extraCss: `canvas#cv{cursor:pointer;border:0;background:transparent;box-shadow:none;touch-action:none}#xtBar{flex:none;gap:2cqw}#xtBar .btn{flex:1;min-width:0;white-space:nowrap;padding-left:2cqw;padding-right:2cqw}#lvs{margin:0}.tys{grid-template-columns:repeat(4,1fr)}`,
  gameHtml: `{{STATS}}
    <div id="cvw"><canvas id="cv"></canvas></div>
    <div class="row" id="xtBar"><button class="btn alt" id="xtR" type="button"></button><button class="btn" id="xtD" type="button"></button></div>
    {{HINT}}`,
  consts: `const NICE=700,CONF=["🧱","⭐","🎉"];`,
  i18n: {
    vi: { sub: "Thả các khối hình lạ lên nhau để tháp CAO NHẤT mà không đổ! Chạm để thả, kéo ngang để chọn chỗ, nút ↻ để xoay khối.",
      note: "Mỗi ngày cả nước cùng một dãy khối · khoe điểm để rủ bạn bè thử", sc: "Điểm", tm: "Khối", ex: "Cao", scL: "Điểm",
      hint0: "Chạm để thả khối (kéo ngang để chọn chỗ, ↻ để xoay). Xếp đủ {n} khối mà tháp không đổ là thắng!",
      hint1: "Gió mạnh: gió thổi khối đang rơi lệch đi, nhìn mũi tên 💨 ở góc rồi canh lúc thả. Xếp đủ {n} khối!",
      hint2: "Bàn lắc: bàn đung đưa và rung, tháp cứ chao đảo. Xếp thấp và chắc, đủ {n} khối là thắng!",
      hint3: "Ít khối: chỉ có {n} khối nhưng mỗi cm chiều cao được tính 1,5 lần điểm. Đặt thật khéo!",
      end: "Hết lượt!", win: "Tháp đứng vững! 🎉", fall: "Tháp đổ rồi!", endS: "Bạn đạt {n} điểm", rt: ["Tập sự", "Xếp khá", "Tay xếp khéo", "Cao thủ", "Bậc thầy thăng bằng"],
      tx: "🧱 Xếp Chồng Thăng Bằng · {t}\nMình được {n} điểm!\n{l}", ask: "Bạn xếp tháp cao hơn mình không?",
      lockP: "Loại Gió mạnh, Bàn lắc, Ít khối và 3 giao diện (Bánh Kẹo, Đồ Chơi, Mèo Đêm) là của Night Pass. Dùng thử 1 ván mỗi ngày hoặc mở khoá tất cả.",
      chP: "Bạn bè được {s} điểm với đúng dãy khối này. Bạn xếp cao hơn không?", rankHint: "Chơi “Thử thách hôm nay” để lên bảng điểm nhé!",
      tut: "Chạm để thả khối, kéo ngang để chọn chỗ. Tháp đổ là thua!", rot: "Xoay", drp: "Thả", rule: "Còn {n} khối" },
    en: { sub: "Drop odd-shaped blocks on top of each other to build the TALLEST tower without it falling! Tap to drop, drag sideways to aim, ↻ to rotate.",
      note: "Everyone gets the same blocks each day · share your score to dare friends", sc: "Score", tm: "Blocks", ex: "Height", scL: "Score",
      hint0: "Tap to drop the block (drag sideways to aim, ↻ to rotate). Place all {n} blocks without the tower falling to win!",
      hint1: "Strong wind: wind pushes the falling block sideways — watch the 💨 arrows and time your drop. Place all {n} blocks!",
      hint2: "Rocking table: the table sways and shakes, so the tower wobbles. Build low and steady — place all {n} blocks!",
      hint3: "Few blocks: only {n} blocks, but every cm of height counts 1.5× points. Place them carefully!",
      end: "Game over!", win: "The tower stands! 🎉", fall: "The tower fell!", endS: "You scored {n}", rt: ["Rookie", "Decent stacker", "Smooth stacker", "Expert", "Balance master"],
      tx: "🧱 Balance Stack · {t}\nI scored {n}!\n{l}", ask: "Can you build a taller tower than me?",
      lockP: "Strong wind, Rocking table, Few blocks and 3 themes (Sweet treats, Toy box, Night cats) are for Night Pass. Try one round a day or unlock everything.",
      chP: "A friend scored {s} with this exact block sequence. Can you stack higher?", rankHint: "Play “Today's challenge” to make the leaderboard!",
      tut: "Tap to drop a block, drag sideways to aim. If the tower falls, you lose!", rot: "Rotate", drp: "Drop", rule: "{n} blocks left" }
  },
  sfx: `{ok:()=>tone(620,.06,"triangle",.08),tick:n=>tone(420+n*50,.04,"triangle",.05),bad:()=>[300,220,150,100].forEach((f,i)=>tone(f,.14,"sawtooth",.07,i*.07)),end:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,"triangle",.09,i*.09)),
 up:()=>{[660,880].forEach((f,i)=>tone(f,.1,"triangle",.09,i*.06))},drop:()=>tone(330,.07,"sine",.05),hit:v=>tone(120+v*60,.08,"square",.03+v*.05),star:n=>{[0,1].forEach(i=>tone(740+Math.min(n,6)*70+i*220,.1,"triangle",.09,i*.06))},
 combo:n=>{[0,1,2].forEach(i=>tone(520+i*130,.09,"triangle",.08,i*.05))}}`,
  gameJs: ["physics", "shapes", "logic", "render"].map(part).join("\n"),
  drawCard: "",
  wire: { dvi: "Thả các khối hình lạ (bánh, mèo, sao, trứng, gỗ) lên nhau cho tháp cao nhất mà không đổ — vật lý thật, chạm để thả, ↻ để xoay. 12 level (level 12 là thử thách không ai qua nổi), có gió, bàn lắc ở level cao!", den: "Drop odd-shaped blocks (cakes, cats, stars, eggs, wood) on top of each other for the tallest tower that doesn't fall — real physics, tap to drop, ↻ to rotate. 12 levels (level 12 is a challenge nobody clears), with wind and a rocking table at high levels!",
    c1: "#ffb347", c2: "#3a2a5a", emoji: "🧱", artKey: "balancestack",
    art: '<g><rect x="96" y="408" width="320" height="30" rx="12" fill="#c08a4c" stroke="#6b4420" stroke-width="8"/><rect x="244" y="438" width="24" height="60" fill="#9a6a38"/><rect x="136" y="338" width="240" height="70" rx="10" fill="#f2c88a" stroke="#6b4420" stroke-width="8"/><path d="M196 338L256 232L316 338Z" fill="#7cd0ff" stroke="#6b4420" stroke-width="8" stroke-linejoin="round"/><rect x="170" y="268" width="80" height="70" rx="8" fill="#ff8a8a" stroke="#6b4420" stroke-width="8" transform="rotate(-8 210 303)"/><ellipse cx="262" cy="170" rx="42" ry="56" fill="#fff6e0" stroke="#6b4420" stroke-width="8" transform="rotate(8 262 170)"/><circle cx="246" cy="168" r="6" fill="#3a2418"/><circle cx="278" cy="170" r="6" fill="#3a2418"/><path d="M250 190Q262 202 276 192" fill="none" stroke="#3a2418" stroke-width="6" stroke-linecap="round"/></g>' },
  test: String.raw`window.XT={get G(){return G},get DIF(){return DIF},set DIF(v){DIF=v},XT_MAX,LVC,SHAPES,begin,newGame,scoreOf,parseCh,drawCard,shareText,shareLink,fnv,dayKey,dayNo,finish,dropNow,rotate,step,snapP,restoreP,loseNow,heightOf,pickSeq,PHY,
 settleAll(D,max){D.q=true;let n=0;while(!D.over&&D.state==="fall"&&n++<(max||400))step(D,1/60);D.q=false},
 playTo(D,n,fn){D=D||G;D.q=true;while(!D.over&&D.placed<n){if(D.state==="ready")dropNow(D,fn?fn(D):D.tb.x);let k=0;while(!D.over&&D.state==="fall"&&k++<400)step(D,1/60)}D.q=false;D.cam=Math.min(0,D.topY-215);return{placed:D.placed,over:D.over,reason:D.reason,score:scoreOf(D),h:D.hMax}},
 finishNow(D){D=D||G;D.over=true;finish(D)}};`
};
