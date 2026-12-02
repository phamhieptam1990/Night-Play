/* Giữ Chấm Trong Đường Hẹp — kéo ngón tay (kéo tương đối, ngón không che đường) đưa một chấm sáng dọc đường hẹp uốn lượn tới đích mà KHÔNG chạm thành. 3 mạng, điểm kiểm tra, sao, chướng ngại trượt,
   đoạn thành khép mở / rung, đường hẹp dần. 12 level hữu hạn (level 12 bất khả). Mã client ở scripts/cozygame/parts/giu-cham/*.js (đường + sinh đề, luật chơi, vẽ). */
const fs = require("fs"), path = require("path");
const part = f => fs.readFileSync(path.join(__dirname, "..", "parts", "giu-cham", f + ".js"), "utf8");
module.exports = {
  id: "giu-cham", prefix: "gk", title: { vi: "Giữ Chấm Trong Đường Hẹp", en: "Dot in the Lane" }, maxScore: 2100,
  hero: "🟡🛣️", deco: ["🟡", "⭐", "🛣️", "🚩"],
  types: [["🛣️", "Cổ điển", "Classic"], ["⏱️", "Đua giờ", "Time race"], ["🧱", "Thành khép mở", "Closing walls"], ["🌑", "Đường tối", "Dark lane"]],
  catalog: [["basic", "Đường Đất", "Dirt path", "🌿"], ["tube", "Ống Thuỷ Tinh", "Glass tube", "🧪"], ["rail", "Ray Neon", "Neon rail", "🚄"], ["wire", "Dây Điện", "Live wire", "⚡"]],
  rootCss: `:root{--bg:#e8f6df;--panel:#ffffff;--ink:#17361d;--muted:#52724f;--accent:#2f8f3a;--on:#ffffff;--good:#1a9a55;--bad:#d23b3b;--line:#bfdcb5;--pbg:linear-gradient(#d3f0c2,#f3fbec);--field:#f3fbec;--field2:#d3f0c2;
 --display:var(--font);--body:var(--font)}
:root[data-theme="dark"]{--bg:#0c1f10;--panel:#173a20;--ink:#e6f8e3;--muted:#98c49a;--accent:#6fe07a;--on:#06240c;--good:#3ddc84;--bad:#ff6b6b;--line:#2a5a33;--pbg:linear-gradient(#143a1e,#0c1f10);--field:#10301a;--field2:#1c4a28}`,
  extraCss: `canvas#cv{cursor:grab;border:0;background:transparent;box-shadow:none;touch-action:none;user-select:none;-webkit-user-select:none}#gkBar{flex:none;gap:2cqw}#gkBar .btn{flex:1;min-width:0;white-space:nowrap;padding-left:2cqw;padding-right:2cqw}#lvs{margin:0}.tys{grid-template-columns:repeat(4,1fr)}`,
  gameHtml: `{{STATS}}
    <div id="cvw"><canvas id="cv"></canvas></div>
    <div class="row" id="gkBar"><button class="btn alt" id="gkH" type="button"></button><button class="btn alt" id="gkU" type="button"></button></div>
    {{HINT}}`,
  consts: `const NICE=1500,CONF=["🟡","⭐","🎉"];`,
  i18n: {
    vi: { sub: "Kéo ngón tay để đưa chấm sáng đi dọc đường hẹp từ vạch xuất phát tới đích — KHÔNG được chạm thành! Đặt ngón ở bất kỳ đâu, chấm đi theo, ngón không che đường.",
      note: "Mỗi ngày cả nước cùng một đường · khoe điểm để rủ bạn bè thử", sc: "Điểm", tm: "Giờ", ex: "Mạng", scL: "Điểm",
      hint0: "Đặt ngón tay ở bất kỳ đâu (dưới đường cho khỏi che) rồi kéo: chấm đi theo. Chạm thành hoặc chướng ngại là mất 1 mạng và quay về điểm kiểm tra 🚩.",
      hint1: "Đua giờ: tới đích trước khi hết giờ. Làm lại bị trừ 4 giây. Chạm thành là mất 1 mạng.",
      hint2: "Thành khép mở: hai thành đường liên tục khép lại rồi mở ra — canh lúc đường rộng để lách qua, đi sát giữa đường.",
      hint3: "Đường tối: chỉ thấy đường quanh chấm. Nhớ hướng rẽ, các chấm trắng mờ là dấu đường đã đi, đích nhấp nháy ở cuối.",
      end: "Hết lượt!", win: "Tới đích rồi! 🎉", time: "Hết giờ!", lives: "Hết mạng!", endS: "Bạn đạt {n} điểm", rt: ["Tập sự", "Tay vững", "Tay khéo", "Cao thủ", "Bậc thầy giữ chấm"],
      tx: "🟡 Giữ Chấm Trong Đường Hẹp · {t}\nMình được {n} điểm!\n{l}", ask: "Bạn giữ chấm vững hơn mình không?",
      lockP: "Loại Đua giờ, Thành khép mở, Đường tối và 3 giao diện (Ống Thuỷ Tinh, Ray Neon, Dây Điện) là của Night Pass. Dùng thử 1 ván mỗi ngày hoặc mở khoá tất cả.",
      chP: "Bạn bè được {s} điểm với đúng con đường này. Bạn giữ chấm vững hơn không?", rankHint: "Chơi “Thử thách hôm nay” để lên bảng điểm nhé!",
      tut: "Đặt ngón tay ở đâu cũng được rồi kéo — chấm đi theo. Đừng chạm thành đường nhé!", hint: "Gợi ý", redo: "Làm lại", rule: "Kéo để giữ chấm · đừng chạm thành", start: "Chạm và kéo để bắt đầu", cpt: "Điểm kiểm tra!" },
    en: { sub: "Drag your finger to guide the glowing dot along the narrow lane from the start line to the finish — never touch the walls! Put your finger anywhere: the dot follows, and your finger never hides the lane.",
      note: "Everyone gets the same lane each day · share your score to dare friends", sc: "Score", tm: "Time", ex: "Lives", scL: "Score",
      hint0: "Put your finger anywhere (below the lane so it doesn't cover it) and drag: the dot follows. Touching a wall or obstacle costs a life and sends you back to the checkpoint 🚩.",
      hint1: "Time race: reach the finish before time runs out. Resetting costs 4 s. A wall hit costs a life.",
      hint2: "Closing walls: the lane walls keep squeezing shut and opening up — time it, and stay near the middle.",
      hint3: "Dark lane: you only see the lane around the dot. Remember the turns — faint white dots mark where you've been, the finish blinks at the end.",
      end: "Game over!", win: "Finish line! 🎉", time: "Time's up!", lives: "Out of lives!", endS: "You scored {n}", rt: ["Rookie", "Steady hand", "Smooth hand", "Expert", "Dot master"],
      tx: "🟡 Dot in the Lane · {t}\nI scored {n}!\n{l}", ask: "Can you keep the dot steadier than me?",
      lockP: "Time race, Closing walls, Dark lane and 3 themes (Glass tube, Neon rail, Live wire) are for Night Pass. Try one round a day or unlock everything.",
      chP: "A friend scored {s} on this exact lane. Can you do better?", rankHint: "Play “Today's challenge” to make the leaderboard!",
      tut: "Put your finger anywhere and drag — the dot follows. Don't touch the walls!", hint: "Hint", redo: "Restart", rule: "Drag to guide the dot · avoid walls", start: "Touch and drag to start", cpt: "Checkpoint!" }
  },
  sfx: `{ok:()=>tone(620,.06,"triangle",.08),tick:n=>tone(420+n*60,.05,"triangle",.06),bad:()=>tone(150,.22,"sawtooth",.07),bad2:()=>tone(250,.08,"sine",.06),end:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,"triangle",.09,i*.09)),up:()=>{[660,880].forEach((f,i)=>tone(f,.1,"triangle",.09,i*.06))},
 go:()=>tone(520,.07,"triangle",.07),hit:()=>{tone(130,.16,"square",.07);tone(90,.2,"sawtooth",.05,.04)},gem:n=>{[0,1].forEach(i=>tone(740+n*90+i*220,.1,"triangle",.09,i*.06))},cp:()=>[660,880,1100].forEach((f,i)=>tone(f,.1,"triangle",.08,i*.07))}`,
  gameJs: ["lane", "logic", "render"].map(part).join("\n"),
  drawCard: "",
  wire: { dvi: "Kéo ngón tay đưa chấm sáng đi dọc đường hẹp uốn lượn, không được chạm thành! 12 level (level 12 là thử thách không ai qua nổi), điểm kiểm tra, sao, chướng ngại trượt, thành khép mở — đi nhanh và sát giữa đường để được nhiều điểm!", den: "Drag your finger to guide a glowing dot along a winding narrow lane without touching the walls! 12 levels (level 12 is a challenge nobody clears), checkpoints, stars, sliding obstacles and closing walls — go fast and stay near the middle for more points!",
    c1: "#7fd06a", c2: "#1f5a2a", emoji: "🟡", artKey: "dotlane",
    art: '<g><rect x="56" y="56" width="400" height="400" rx="40" fill="#2b6b35"/><path d="M110 410H402V310H110V210H402V110" fill="none" stroke="#173f1e" stroke-width="84" stroke-linecap="round" stroke-linejoin="round"/><path d="M110 410H402V310H110V210H402V110" fill="none" stroke="#f6e3b6" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/><path d="M110 410H402V310H110V210H402V110" fill="none" stroke="#c99a5c" stroke-width="5" stroke-dasharray="3 14" stroke-linecap="round" stroke-linejoin="round"/><circle cx="196" cy="410" r="24" fill="#f08a1c"/><circle cx="188" cy="402" r="8" fill="#fff6b0"/><path d="M290 316l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3z" fill="#ffd24a" stroke="#7a4a22" stroke-width="4"/><path d="M386 84h52v26h-52zM386 110h52v26h-52z" fill="#fff"/><path d="M412 84h26v13h-26zM386 97h26v13h-26zM412 110h26v13h-26zM386 123h26v13h-26z" fill="#111"/></g>' },
  test: String.raw`window.GK={get G(){return G},get DIF(){return DIF},set DIF(v){DIF=v},GK_MAX,LVC,DR,begin,newGame,scoreOf,parseCh,drawCard,shareText,shareLink,fnv,dayKey,dayNo,finish,genLane,probe,hwAt,offAt,obsPos,step,grab,setTarget,release,restart,useHint,loseNow,snapP,restoreP,touching,
 playTo(D,n){D=D||G;grab(D,0,0);const A=D.lane;n=Math.min(n,A.N-6);for(let i=D.ci;i<=n&&!D.over;i+=2){D.tx=A.px[i]+A.nx[i]*offAt(D,i,D.clock);D.ty=A.py[i]+A.ny[i]*offAt(D,i,D.clock);moveDot(D,1/60,true);D.clock+=.03}release(D);return{ci:D.ci,over:D.over,score:scoreOf(D)}},
 finishNow(D){D=D||G;D.over=true;finish(D)}};`
};
