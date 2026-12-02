/* Thả Bóng Vào Lỗ (Moving Hole Drop) — game canh nhịp: bóng lơ lửng ở trên, phía dưới có các lỗ đang CHUYỂN ĐỘNG (đảo chiều, chạy vòng, nhiều tốc độ, lỗ vàng nhỏ). Giữ + kéo ngang để canh, nhả tay để thả; bóng rơi có vật lý
   (nảy thanh chắn đang chạy, nảy mép lỗ, gió). Một ván = 10 bóng, 3 mạng. 12 level hữu hạn (level cuối không ai qua nổi) + lên level. Đề tất định theo hạt giống + thời gian → chơi hộ / thách đấu khôi phục chính xác.
   Mã client ở scripts/cozygame/parts/tha-bong/*.js (sân + vật lý, luật chơi, vẽ + nhập liệu) và được ghép vào gameJs khi sinh. */
const fs = require("fs"), path = require("path");
const part = f => fs.readFileSync(path.join(__dirname, "..", "parts", "tha-bong", f + ".js"), "utf8");
module.exports = {
  id: "tha-bong", prefix: "tx", title: { vi: "Thả Bóng Vào Lỗ", en: "Moving Hole Drop" }, maxScore: 3000,
  hero: "⚽🕳️", deco: ["⚽", "🎯", "⭐", "🕳️"],
  types: [["🎯", "Cổ điển", "Classic"], ["⏱️", "Đua giờ", "Time race"], ["💨", "Bóng xoáy", "Windy"], ["✨", "Lỗ nhấp nháy", "Blinking"]],
  catalog: [["basic", "Sân Hội Chợ", "Fair ground", "🎪"], ["claw", "Máy Gắp", "Arcade claw", "🧸"], ["golf", "Sân Golf", "Golf course", "⛳"], ["space", "Thiên Hà", "Galaxy", "🌌"]],
  rootCss: `:root{--bg:#e6f2ff;--panel:#ffffff;--ink:#12304f;--muted:#4f6c8c;--accent:#1f7ae0;--on:#ffffff;--good:#1a9a55;--bad:#d23b3b;--line:#bcd6f2;--pbg:linear-gradient(#cfe5fb,#f2f8ff);--field:#f2f8ff;--field2:#cfe5fb;
 --display:var(--font);--body:var(--font)}
:root[data-theme="dark"]{--bg:#0b1a30;--panel:#152e50;--ink:#e3f0ff;--muted:#93b4d8;--accent:#6db4ff;--on:#06182e;--good:#3ddc84;--bad:#ff6b6b;--line:#27476f;--pbg:linear-gradient(#10284a,#0b1a30);--field:#0f2444;--field2:#1b3b6a}`,
  extraCss: `canvas#cv{cursor:pointer;border:0;background:transparent;box-shadow:none;touch-action:none}#lvs{margin:0}.tys{grid-template-columns:repeat(4,1fr)}`,
  gameHtml: `{{STATS}}
    <div id="cvw"><canvas id="cv"></canvas></div>
    {{HINT}}`,
  consts: `const NICE=1200,CONF=["⚽","⭐","🎉"];`,
  i18n: {
    vi: { sub: "Bóng lơ lửng ở trên, các lỗ ở dưới cứ chạy mãi. Giữ và kéo ngang để canh, nhả tay đúng lúc để bóng rơi trúng lỗ — trúng liền tay là combo, lỗ vàng nhỏ được nhiều điểm!",
      note: "Mỗi ngày cả nước cùng một sân · khoe điểm để rủ bạn bè thử", sc: "Điểm", tm: "Bóng", tmT: "Giờ", ex: "Mạng", scL: "Điểm",
      hint0: "Giữ ngón tay rồi kéo ngang để canh, nhả tay để thả. Lỗ đang chạy — thả sớm hơn một chút để bóng rơi trúng lúc lỗ tới!",
      hint1: "Đua giờ: thả hết 10 bóng trước khi hết giờ. Đừng để lỡ nhịp quá lâu!",
      hint2: "Bóng xoáy: gió thổi bóng lệch khi rơi (xem mũi tên 💨). Canh bù ngược chiều gió nhé!",
      hint3: "Lỗ nhấp nháy: lỗ chỉ nuốt bóng khi đang sáng. Lỗ tắt là bóng lăn thẳng qua!",
      end: "Hết lượt!", win: "Hết bóng, giỏi lắm! 🎉", out: "Hết mạng rồi!", time: "Hết giờ!", endS: "Bạn đạt {n} điểm", rt: ["Tập sự", "Ngắm khá", "Tay thả khéo", "Cao thủ", "Bậc thầy thả bóng"],
      tx: "⚽ Thả Bóng Vào Lỗ · {t}\nMình được {n} điểm!\n{l}", ask: "Bạn thả bóng chuẩn hơn mình không?",
      lockP: "Loại Đua giờ, Bóng xoáy, Lỗ nhấp nháy và 3 giao diện (Máy Gắp, Sân Golf, Thiên Hà) là của Night Pass. Dùng thử 1 ván mỗi ngày hoặc mở khoá tất cả.",
      chP: "Bạn bè được {s} điểm với đúng sân này. Bạn thả giỏi hơn không?", rankHint: "Chơi “Thử thách hôm nay” để lên bảng điểm nhé!",
      tut: "Giữ rồi kéo ngang để canh, nhả tay để thả bóng. Lỗ đang chạy nên hãy thả trước một nhịp!", rule: "Giữ để canh · Nhả để thả" },
    en: { sub: "The ball hovers above while the holes below keep moving. Hold and drag sideways to line up, release at the right moment to drop it in — chain hits for combos, tiny gold holes pay big!",
      note: "Everyone gets the same course each day · share your score to dare friends", sc: "Score", tm: "Balls", tmT: "Time", ex: "Lives", scL: "Score",
      hint0: "Hold your finger and drag sideways to aim, release to drop. The holes move — drop a little early so the ball lands as the hole arrives!",
      hint1: "Time race: drop all 10 balls before time runs out. Don't wait too long!",
      hint2: "Windy: wind pushes the ball sideways as it falls (watch the 💨 arrow). Aim against the wind!",
      hint3: "Blinking: a hole only swallows the ball while lit. A dark hole lets the ball roll right past!",
      end: "Game over!", win: "All balls dropped, great! 🎉", out: "Out of lives!", time: "Time's up!", endS: "You scored {n}", rt: ["Rookie", "Fair aim", "Smooth dropper", "Expert", "Drop master"],
      tx: "⚽ Moving Hole Drop · {t}\nI scored {n}!\n{l}", ask: "Can you drop the ball better than me?",
      lockP: "Time race, Windy, Blinking and 3 themes (Arcade claw, Golf course, Galaxy) are for Night Pass. Try one round a day or unlock everything.",
      chP: "A friend scored {s} on this exact course. Can you do better?", rankHint: "Play “Today's challenge” to make the leaderboard!",
      tut: "Hold and drag sideways to aim, release to drop the ball. The holes move, so drop a beat early!", rule: "Hold to aim · Release to drop" }
  },
  sfx: `{ok:()=>tone(620,.06,"triangle",.08),tick:n=>tone(420+n*60,.05,"triangle",.06),bad:()=>tone(150,.22,"sawtooth",.07),bad2:()=>tone(250,.08,"sine",.06),end:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,"triangle",.09,i*.09)),up:()=>{[660,880].forEach((f,i)=>tone(f,.1,"triangle",.09,i*.06))},
 combo:n=>tone(500+n*20,.08,"triangle",.07),drop:()=>{tone(520,.12,"sine",.05);tone(330,.18,"sine",.04,.06)},bar:()=>tone(300,.05,"square",.04),rim:()=>{tone(210,.06,"triangle",.07);tone(260,.05,"triangle",.05,.05)},
 hit:n=>{[0,1].forEach(i=>tone(520+Math.min(8,n)*55+i*180,.11,"triangle",.09,i*.06))},miss:()=>[300,220,150].forEach((f,i)=>tone(f,.1,"sine",.07,i*.07))}`,
  gameJs: ["course", "logic", "render"].map(part).join("\n"),
  drawCard: "",
  wire: { dvi: "Bóng lơ lửng ở trên, các lỗ ở dưới chạy mãi: giữ + kéo ngang để canh, nhả tay đúng lúc để bóng rơi trúng lỗ. Combo, lỗ vàng nhỏ, thanh chắn và gió! 12 level (level 12 là thử thách không ai qua nổi), mỗi ván 10 bóng.", den: "The ball hovers above while the holes below keep moving: hold and drag to aim, release at the right moment to drop it in. Combos, tiny gold holes, moving bars and wind! 12 levels (level 12 is a challenge nobody clears), 10 balls a round.",
    c1: "#4ea6ff", c2: "#0e3a6e", emoji: "⚽", artKey: "holedrop",
    art: '<g><rect x="60" y="360" width="392" height="110" rx="26" fill="#8a5a2e"/><rect x="60" y="352" width="392" height="18" rx="9" fill="#d6a263"/><rect x="132" y="352" width="92" height="118" rx="14" fill="#1c0e05"/><rect x="296" y="352" width="58" height="118" rx="12" fill="#1c0e05"/><rect x="296" y="346" width="58" height="12" rx="6" fill="none" stroke="#ffd24a" stroke-width="8"/><rect x="150" y="226" width="150" height="22" rx="10" fill="#e2ae6c"/><circle cx="196" cy="116" r="42" fill="#ff7a1a"/><circle cx="196" cy="116" r="42" fill="none" stroke="#fff" stroke-width="6"/><ellipse cx="182" cy="100" rx="14" ry="9" fill="#fff" opacity=".85"/><path d="M196 172V330" stroke="#fff" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round" opacity=".8"/></g>' },
  test: String.raw`window.TX={get G(){return G},get DIF(){return DIF},set DIF(v){DIF=v},TX_MAX,LVC,BALLS,begin,newGame,scoreOf,parseCh,drawCard,shareText,shareLink,fnv,dayKey,dayNo,finish,drop,step,simDrop,hx,holeOn,fallStep,snapP,restoreP,
 bot(D,o){o=o||{};if(D.over||D.ball.st!=="ready")return false;const sg=o.sigma||0,xs=[];let run=null,runs=[];
  for(let x=Math.ceil(R);x<=W-R;x+=2){const r=simDrop(D,x,D.fr);if(r.hit){if(run&&run.b===x-2)run.b=x;else{run={a:x,b:x};runs.push(run)}}}
  D.bw=(D.bw||0)+1;if(!runs.length&&D.bw<(o.maxWait||360))return false;D.bw=0;
  let x=W/2;if(runs.length){runs.sort((p,q)=>(q.b-q.a)-(p.b-p.a));x=(runs[0].a+runs[0].b)/2}
  if(sg){const g=sub(D.seed,99+D.drops.length);x+=Math.sqrt(-2*Math.log(g()+1e-9))*Math.cos(TAU*g())*sg}
  return drop(D,x)},
 run(D,balls,o){D=D||G;o=o||{};const q=QUIET;QUIET=true;let n=0;try{while(!D.over&&n++<60*400){if(D.ball.st==="ready"&&D.used>=balls)break;if(D.ball.st==="ready")TX.bot(D,o);step(D,1/60)}
  while(!D.over&&D.ball.st!=="ready"&&n++<60*420)step(D,1/60)}finally{QUIET=q}return{over:D.over,reason:D.reason,hits:D.hits,used:D.used,lives:D.lives,score:scoreOf(D),fr:D.fr}},
 playTo(D,n){return TX.run(D||G,n)},
 finishNow(D){D=D||G;D.over=true;finish(D)}};`
};
