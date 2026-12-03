/* Bi Trượt Mê Cung — viên bi CHỈ đi đường thẳng: vuốt chọn hướng, bi lăn tới khi đụng tường; lăn qua hố đích là thắng. Ăn 3 sao, ít lần lăn hơn lời giải ngắn nhất thì điểm cao. 12 level, mê cung 1→6 tầng nối bằng ô thang + ô bẫy.
   Mã client nằm ở scripts/cozygame/parts/bi-me-cung/*.js (bàn + sinh đề, luật chơi, vẽ) và được ghép vào gameJs khi sinh. */
const fs = require("fs"), path = require("path");
const part = f => fs.readFileSync(path.join(__dirname, "..", "parts", "bi-me-cung", f + ".js"), "utf8");
module.exports = {
  id: "bi-me-cung", prefix: "bm", title: { vi: "Bi Trượt Mê Cung", en: "Marble Slide Maze" }, maxScore: 3000,
  hero: "🔵🌀", deco: ["🔵", "⭐", "🌀", "🧭"],
  types: [["🧭", "Cổ điển", "Classic"], ["⏱️", "Đua giờ", "Time race"], ["👣", "Ít nước", "Few moves"], ["🌫️", "Sương mù", "Fog"]],
  catalog: [["basic", "Mê Cung Gỗ", "Wooden maze", "🪵"], ["ice", "Hang Băng", "Ice cave", "❄️"], ["lava", "Hầm Dung Nham", "Lava vault", "🌋"], ["space", "Mê Cung Sao", "Star maze", "🪐"]],
  rootCss: `:root{--bg:#e4f3f1;--panel:#ffffff;--ink:#12353a;--muted:#4f7377;--accent:#0b7f8c;--on:#ffffff;--good:#1a9a55;--bad:#d23b3b;--line:#b9dcd8;--pbg:linear-gradient(#cdeeea,#f1fbf9);--field:#f1fbf9;--field2:#cdeeea;
 --display:var(--font);--body:var(--font)}
:root[data-theme="dark"]{--bg:#0b1d20;--panel:#15343a;--ink:#e3f8f6;--muted:#92bcc0;--accent:#4fd8e6;--on:#062428;--good:#3ddc84;--bad:#ff6b6b;--line:#27545b;--pbg:linear-gradient(#123238,#0b1d20);--field:#102a2f;--field2:#1c444b}`,
  extraCss: `canvas#cv{cursor:pointer;border:0;background:transparent;box-shadow:none;touch-action:none}#bmBar{flex:none;gap:2cqw}#bmBar .btn{flex:1;min-width:0;white-space:nowrap;padding-left:2cqw;padding-right:2cqw}#lvs{margin:0}.tys{grid-template-columns:repeat(4,1fr)}`,
  gameHtml: `{{STATS}}
    <div id="cvw"><canvas id="cv"></canvas></div>
    <div class="row" id="bmBar"><button class="btn alt" id="bmH" type="button"></button><button class="btn alt" id="bmU" type="button"></button></div>
    {{HINT}}`,
  consts: `const NICE=800,CONF=["🔵","⭐","🎉"];`,
  i18n: {
    vi: { sub: "Viên bi CHỈ lăn thẳng: vuốt một hướng, bi lăn cho tới khi đụng tường. Mê cung nhiều tầng nối bằng ô thang. Lăn qua hố đen là thắng — ăn đủ 3 sao và đi ít lần lăn nhất để được nhiều điểm!",
      note: "Mỗi ngày cả nước cùng một mê cung · khoe điểm để rủ bạn bè thử", sc: "Điểm", tm: "Giờ", ex: "Sao", scL: "Điểm",
      hint0: "Vuốt (hoặc chạm cạnh viên bi) để chọn hướng — bi lăn thẳng tới khi đụng tường. Lăn qua hố đen để thắng. Ngắn nhất {n} lần lăn!",
      hint1: "Đua giờ: tới hố đen trước khi hết giờ. Làm lại bị trừ 4 giây. Ngắn nhất {n} lần lăn!",
      hint2: "Ít nước: số lần lăn có hạn (👣 là số còn lại), làm lại tốn 1 lần. Nghĩ kỹ trước khi vuốt — ngắn nhất {n} lần lăn!",
      hint3: "Sương mù: chỉ thấy tường gần viên bi và những ô đã đi qua. Vừa lăn vừa nhớ đường — ngắn nhất {n} lần lăn!",
      end: "Hết lượt!", win: "Bi vào hố rồi! 🎉", time: "Hết giờ!", moves: "Hết nước!", endS: "Bạn đạt {n} điểm", rt: ["Tập sự", "Lăn khá", "Tay lăn khéo", "Cao thủ", "Bậc thầy mê cung"],
      tx: "🔵 Bi Trượt Mê Cung · {t}\nMình được {n} điểm!\n{l}", ask: "Bạn lăn bi giỏi hơn mình không?",
      lockP: "Loại Đua giờ, Ít nước, Sương mù và 3 giao diện (Hang Băng, Hầm Dung Nham, Mê Cung Sao) là của Night Pass. Dùng thử 1 ván mỗi ngày hoặc mở khoá tất cả.",
      chP: "Bạn bè được {s} điểm với đúng mê cung này. Bạn lăn giỏi hơn không?", rankHint: "Chơi “Thử thách hôm nay” để lên bảng điểm nhé!",
      tut: "Vuốt một hướng — bi lăn thẳng tới khi đụng tường. Lăn qua hố đen để thắng!", hint: "Gợi ý", redo: "Làm lại", rule: "Chỉ lăn thẳng · ngắn nhất {n}", fl: "Tầng",
      stairs: "Lăn vào ô thang ▲/▼ để lên/xuống tầng khác (số là tầng đến); tránh ô bẫy ✕ kẻo rơi về điểm xuất phát. Chạm số tầng để xem tầng khác." },
    en: { sub: "The marble ONLY rolls in straight lines: swipe a direction and it rolls until it hits a wall. The maze has several floors linked by stair tiles. Roll over the black hole to win — grab all 3 stars with the fewest rolls for more points!",
      note: "Everyone gets the same maze each day · share your score to dare friends", sc: "Score", tm: "Time", ex: "Stars", scL: "Score",
      hint0: "Swipe (or tap beside the marble) to pick a direction — it rolls straight until it hits a wall. Roll over the black hole to win. Shortest: {n} rolls!",
      hint1: "Time race: reach the black hole before time runs out. Resetting costs 4 s. Shortest: {n} rolls!",
      hint2: "Few moves: rolls are limited (👣 is how many are left), resetting costs one. Think before you swipe — shortest: {n} rolls!",
      hint3: "Fog: you only see walls near the marble and cells you have passed. Remember the way as you roll — shortest: {n} rolls!",
      end: "Game over!", win: "In the hole! 🎉", time: "Time's up!", moves: "Out of moves!", endS: "You scored {n}", rt: ["Rookie", "Rolling along", "Smooth roller", "Expert", "Maze master"],
      tx: "🔵 Marble Slide Maze · {t}\nI scored {n}!\n{l}", ask: "Can you roll the marble better than me?",
      lockP: "Time race, Few moves, Fog and 3 themes (Ice cave, Lava vault, Star maze) are for Night Pass. Try one round a day or unlock everything.",
      chP: "A friend scored {s} on this exact maze. Can you do better?", rankHint: "Play “Today's challenge” to make the leaderboard!",
      tut: "Swipe a direction — the marble rolls straight until it hits a wall. Roll over the black hole to win!", hint: "Hint", redo: "Reset", rule: "Straight lines only · best {n}", fl: "Floor",
      stairs: "Roll onto a stair tile ▲/▼ to change floor (the number is the floor you reach); avoid ✕ trap tiles or you fall back to the start. Tap a floor number to peek at it." }
  },
  sfx: `{ok:()=>tone(620,.06,"triangle",.08),tick:n=>tone(420+n*60,.05,"triangle",.06),bad:()=>tone(150,.22,"sawtooth",.07),bad2:()=>tone(250,.08,"sine",.06),end:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,"triangle",.09,i*.09)),up:()=>{[660,880].forEach((f,i)=>tone(f,.1,"triangle",.09,i*.06))},
 roll:n=>{tone(180,.08+n*.05,"sine",.05);tone(240,.06+n*.05,"triangle",.03)},stop:()=>tone(140,.07,"square",.05),bump:()=>tone(110,.09,"square",.05),star:n=>{[0,1].forEach(i=>tone(740+n*110+i*220,.1,"triangle",.09,i*.06))},fall:()=>[520,390,260,170].forEach((f,i)=>tone(f,.1,"sine",.08,i*.08))}`,
  gameJs: ["maze", "logic", "render"].map(part).join("\n"),
  drawCard: "",
  wire: { dvi: "Viên bi chỉ lăn thẳng, mê cung nhiều tầng nối bằng ô thang (càng lên level càng nhiều tầng): vuốt một hướng, bi lăn tới khi đụng tường, lăn qua hố đen là thắng. 12 level (level 12 là thử thách không ai qua nổi), ăn đủ 3 sao và đi ít lần lăn nhất để được nhiều điểm!", den: "The marble only rolls in straight lines through multi-floor mazes linked by stair tiles (more floors every level): swipe a direction, it rolls until it hits a wall, roll over the black hole to win. 12 levels (level 12 is a challenge nobody clears) — grab 3 stars with the fewest rolls for more points!",
    c1: "#2fb5c4", c2: "#0b3a44", emoji: "🔵", artKey: "marblemaze",
    art: '<g><rect x="76" y="96" width="360" height="360" rx="30" fill="#f6e3b6"/><g fill="#efd6a0"><rect x="76" y="96" width="90" height="90"/><rect x="256" y="96" width="90" height="90"/><rect x="166" y="186" width="90" height="90"/><rect x="346" y="186" width="90" height="90"/><rect x="76" y="276" width="90" height="90"/><rect x="256" y="276" width="90" height="90"/><rect x="166" y="366" width="90" height="90"/><rect x="346" y="366" width="90" height="90"/></g><g fill="none" stroke="#7a4a22" stroke-width="16" stroke-linecap="round"><path d="M166 96V186M256 186H346M346 276V366M166 276H256M256 366V456M76 366H166"/><rect x="76" y="96" width="360" height="360" rx="30" stroke-width="20"/></g><circle cx="391" cy="141" r="34" fill="#2a1608"/><circle cx="391" cy="141" r="34" fill="none" stroke="#fff" stroke-width="5"/><circle cx="121" cy="411" r="30" fill="#1d6fc4"/><circle cx="110" cy="399" r="9" fill="#fff" opacity=".85"/><path d="M211 321l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3z" fill="#ffd24a" stroke="#7a4a22" stroke-width="4"/></g>' },
  test: String.raw`window.BM={get G(){return G},get DIF(){return DIF},set DIF(v){DIF=v},BM_MAX,LVC,begin,newGame,scoreOf,parseCh,drawCard,shareText,shareLink,fnv,dayKey,dayNo,finish,roll,restart,useHint,genMaze,bfs,slidePath,snapP,restoreP,loseNow,
 playTo(D,n){D=D||G;n=Math.min(n,D.sol.length-1);for(let i=D.dirs.length;i<n;i++)roll(D,D.sol[i],true);return{moves:D.moves,over:D.over,score:scoreOf(D)}},
 solve(D){D=D||G;for(let i=D.dirs.length;i<D.sol.length;i++)roll(D,D.sol[i],true);return{over:D.over,reason:D.reason,score:scoreOf(D)}},
 finishNow(D){D=D||G;D.over=true;finish(D)}};`
};
