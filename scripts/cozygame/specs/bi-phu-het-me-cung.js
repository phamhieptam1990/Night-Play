/* Bi Phủ Hết Mê Cung — viên bi CHỈ đi đường thẳng: vuốt chọn hướng, bi lăn tới khi đụng đá/viền; mọi ô bi lăn qua đều được TÔ, tô kín mọi ô trống là thắng (không có lỗ). 12 level + lên level, càng lên càng NHIỀU TẦNG (1→6) nối bằng ống chuyển tầng.
   Mã client ở scripts/cozygame/parts/bi-phu-het-me-cung/*.js (board: bàn nhiều tầng + sinh đề, solver: BFS/DFS/verify, logic: luật, layers: vẽ tầng/ống, ui: HUD/level, render: vẽ). Đề luôn giải được (sinh bằng bi lăn thử xuyên tầng + bot kiểm). */
const fs = require("fs"), path = require("path");
const part = f => fs.readFileSync(path.join(__dirname, "..", "parts", "bi-phu-het-me-cung", f + ".js"), "utf8");
module.exports = {
  id: "bi-phu-het-me-cung", prefix: "bp", title: { vi: "Bi Phủ Hết Mê Cung", en: "Marble Paint Maze" }, maxScore: 3000,
  hero: "🎨🔵", deco: ["🎨", "🔵", "⭐", "🧩"],
  types: [["🧭", "Cổ điển", "Classic"], ["⏱️", "Đua giờ", "Time race"], ["👣", "Ít nước", "Few moves"], ["🌫️", "Sương mù", "Fog"]],
  catalog: [["basic", "Sàn Gỗ", "Wooden floor", "🪵"], ["ice", "Sân Băng", "Ice rink", "❄️"], ["lava", "Hầm Dung Nham", "Lava vault", "🌋"], ["space", "Mê Cung Sao", "Star maze", "🪐"]],
  rootCss: `:root{--bg:#e4f3f1;--panel:#ffffff;--ink:#12353a;--muted:#4f7377;--accent:#0b7f8c;--on:#ffffff;--good:#1a9a55;--bad:#d23b3b;--line:#b9dcd8;--pbg:linear-gradient(#cdeeea,#f1fbf9);--field:#f1fbf9;--field2:#cdeeea;
 --display:var(--font);--body:var(--font)}
:root[data-theme="dark"]{--bg:#0b1d20;--panel:#15343a;--ink:#e3f8f6;--muted:#92bcc0;--accent:#4fd8e6;--on:#062428;--good:#3ddc84;--bad:#ff6b6b;--line:#27545b;--pbg:linear-gradient(#123238,#0b1d20);--field:#102a2f;--field2:#1c444b}`,
  extraCss: `canvas#cv{cursor:pointer;border:0;background:transparent;box-shadow:none;touch-action:none}#bpBar{flex:none;gap:2cqw}#bpBar .btn{flex:1;min-width:0;white-space:nowrap;padding-left:2cqw;padding-right:2cqw}#lvs{margin:0}.tys{grid-template-columns:repeat(4,1fr)}`,
  gameHtml: `{{STATS}}
    <div id="cvw"><canvas id="cv"></canvas></div>
    <div class="row" id="bpBar"><button class="btn alt" id="bpH" type="button"></button><button class="btn alt" id="bpD" type="button"></button><button class="btn alt" id="bpU" type="button"></button></div>
    {{HINT}}`,
  consts: `const NICE=800,CONF=["🎨","⭐","🎉"];`,
  i18n: {
    vi: { sub: "Viên bi CHỈ lăn thẳng: vuốt một hướng, bi lăn cho tới khi đụng đá. Bi lăn qua ô nào là tô ô đó. Mê cung có NHIỀU TẦNG nối bằng ống tím: lăn vào ống là chui sang tầng khác. Tô kín MỌI ô của TẤT CẢ các tầng để thắng. Càng ít lần lăn càng nhiều điểm!",
      note: "Mỗi ngày cả nước cùng một mê cung · khoe điểm để rủ bạn bè thử", sc: "Điểm", tm: "Giờ", ex: "Ô tô", scL: "Điểm",
      hint0: "Vuốt để chọn hướng — bi lăn thẳng tới khi đụng đá. Vòng tím ▲▼ là ống sang tầng khác; chạm tầng nhỏ phía dưới để xem tầng đó. Tô kín mọi ô mọi tầng. Ngắn nhất {n} lần lăn!",
      hint1: "Đua giờ: tô kín mọi ô trước khi hết giờ. Hoàn tác trừ 2 giây, làm lại trừ 4 giây. Ngắn nhất {n} lần lăn!",
      hint2: "Ít nước: số lần lăn có hạn (👣 là số còn lại), làm lại tốn 1 lần, lần đã hoàn tác vẫn tính. Ngắn nhất {n} lần lăn!",
      hint3: "Sương mù: chỉ thấy ô gần viên bi và những ô đã tô. Vừa lăn vừa nhớ đường — ngắn nhất {n} lần lăn!",
      end: "Hết lượt!", win: "Tô kín hết rồi! 🎉", time: "Hết giờ!", moves: "Hết nước!", endS: "Bạn đạt {n} điểm", rt: ["Tập sự", "Lăn khá", "Tay lăn khéo", "Cao thủ", "Bậc thầy phủ mê cung"],
      tx: "🎨 Bi Phủ Hết Mê Cung · {t}\nMình được {n} điểm!\n{l}", ask: "Bạn tô kín mê cung giỏi hơn mình không?",
      lockP: "Loại Đua giờ, Ít nước, Sương mù và 3 giao diện (Sân Băng, Hầm Dung Nham, Mê Cung Sao) là của Night Pass. Dùng thử 1 ván mỗi ngày hoặc mở khoá tất cả.",
      chP: "Bạn bè được {s} điểm với đúng mê cung này. Bạn tô giỏi hơn không?", rankHint: "Chơi “Thử thách hôm nay” để lên bảng điểm nhé!",
      tut: "Vuốt một hướng — bi lăn thẳng tới khi đụng đá và tô mọi ô đi qua. Vòng tím ▲▼ là ống chuyển tầng. Tô kín mọi ô của mọi tầng để thắng!", lay: "Tầng {n}/{z}", hint: "Gợi ý", undo: "Hoàn tác", redo: "Làm lại", rule: "Tô kín mọi ô · ngắn nhất {n}" },
    en: { sub: "The marble ONLY rolls in straight lines: swipe a direction and it rolls until it hits a rock. The maze has MULTIPLE FLOORS linked by purple pipes: roll into one and you pop out on another floor. Every tile it rolls over gets painted — paint EVERY tile on ALL floors to win. Fewer rolls, more points!",
      note: "Everyone gets the same maze each day · share your score to dare friends", sc: "Score", tm: "Time", ex: "Painted", scL: "Score",
      hint0: "Swipe to pick a direction — it rolls straight until it hits a rock. Purple ▲▼ rings are pipes to another floor; tap a small floor below to look at it. Paint every tile on every floor. Shortest: {n} rolls!",
      hint1: "Time race: paint every tile before time runs out. Undo costs 2 s, reset costs 4 s. Shortest: {n} rolls!",
      hint2: "Few moves: rolls are limited (👣 is how many are left), reset costs one, undone rolls still count. Shortest: {n} rolls!",
      hint3: "Fog: you only see tiles near the marble and tiles you have painted. Remember the way as you roll — shortest: {n} rolls!",
      end: "Game over!", win: "All painted! 🎉", time: "Time's up!", moves: "Out of moves!", endS: "You scored {n}", rt: ["Rookie", "Rolling along", "Smooth roller", "Expert", "Maze paint master"],
      tx: "🎨 Marble Paint Maze · {t}\nI scored {n}!\n{l}", ask: "Can you paint the whole maze better than me?",
      lockP: "Time race, Few moves, Fog and 3 themes (Ice rink, Lava vault, Star maze) are for Night Pass. Try one round a day or unlock everything.",
      chP: "A friend scored {s} on this exact maze. Can you do better?", rankHint: "Play “Today's challenge” to make the leaderboard!",
      tut: "Swipe a direction — the marble rolls straight until it hits a rock, painting every tile on the way. Purple ▲▼ rings are pipes between floors. Paint every tile on every floor to win!", lay: "Floor {n}/{z}", hint: "Hint", undo: "Undo", redo: "Reset", rule: "Paint every tile · best {n}" }
  },
  sfx: `{ok:()=>tone(620,.06,"triangle",.08),tick:n=>tone(420+n*60,.05,"triangle",.06),bad:()=>tone(150,.22,"sawtooth",.07),bad2:()=>tone(250,.08,"sine",.06),end:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,"triangle",.09,i*.09)),up:()=>{[660,880].forEach((f,i)=>tone(f,.1,"triangle",.09,i*.06))},
 roll:n=>{tone(180,.08+n*.05,"sine",.05);tone(240,.06+n*.05,"triangle",.03)},stop:()=>tone(140,.07,"square",.05),bump:()=>tone(110,.09,"square",.05),star:n=>{[0,1].forEach(i=>tone(740+n*110+i*220,.1,"triangle",.09,i*.06))},fall:()=>[520,390,260,170].forEach((f,i)=>tone(f,.1,"sine",.08,i*.08))}`,
  gameJs: ["board", "solver", "logic", "layers", "ui", "render"].map(part).join("\n"),
  drawCard: "",
  wire: { dvi: "Viên bi chỉ lăn thẳng: vuốt một hướng, bi lăn tới khi đụng đá và tô mọi ô đi qua. Tô kín MỌI ô của mê cung để thắng! 12 level, từ 1 tầng lên 6 tầng nối bằng ống (level 12 là thử thách không ai qua nổi), càng ít lần lăn càng nhiều điểm!", den: "The marble only rolls in straight lines: swipe a direction, it rolls until it hits a rock and paints every tile on the way. Paint EVERY tile of the maze to win! 12 levels, from 1 floor up to 6 (level 12 is a challenge nobody clears) — fewer rolls, more points!",
    c1: "#3fb59a", c2: "#0b3a34", emoji: "🎨", artKey: "marblepaint",
    art: '<g><rect x="76" y="96" width="360" height="360" rx="30" fill="#f6e3b6"/><g fill="#f0a63c"><rect x="76" y="96" width="90" height="90"/><rect x="166" y="96" width="90" height="90"/><rect x="256" y="96" width="90" height="90"/><rect x="256" y="186" width="90" height="90"/><rect x="256" y="276" width="90" height="90"/><rect x="166" y="276" width="90" height="90"/><rect x="76" y="276" width="90" height="90"/><rect x="76" y="186" width="90" height="90"/></g><g fill="#7a4a22"><rect x="346" y="96" width="90" height="90" rx="14"/><rect x="166" y="186" width="90" height="90" rx="14"/><rect x="346" y="276" width="90" height="90" rx="14"/><rect x="76" y="366" width="90" height="90" rx="14"/></g><g fill="#b27a42" opacity=".7"><rect x="354" y="104" width="74" height="22" rx="8"/><rect x="174" y="194" width="74" height="22" rx="8"/></g><path d="M121 141H301V321H121V231" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/><rect x="76" y="96" width="360" height="360" rx="30" fill="none" stroke="#7a4a22" stroke-width="20"/><circle cx="121" cy="231" r="32" fill="#1d6fc4"/><circle cx="110" cy="219" r="9" fill="#fff" opacity=".85"/><g fill="#7a4a22" opacity=".45"><circle cx="211" cy="411" r="9"/><circle cx="301" cy="411" r="9"/><circle cx="391" cy="411" r="9"/><circle cx="211" cy="321" r="9" opacity="0"/></g></g>' },
  test: String.raw`window.BP={get G(){return G},get DIF(){return DIF},set DIF(v){DIF=v},BP_MAX,LVC,begin,newGame,scoreOf,parseCh,drawCard,shareText,shareLink,fnv,dayKey,dayNo,finish,roll,undo,restart,useHint,genMaze,verify,solveFrom,dfsFrom,slidePath,snapP,restoreP,loseNow,
 playTo(D,n){D=D||G;n=Math.min(n,D.sol.length-1);for(let i=D.dirs.length;i<n;i++)roll(D,D.sol[i],true);return{moves:D.moves,over:D.over,score:scoreOf(D)}},
 solve(D){D=D||G;for(let i=D.dirs.length;i<D.sol.length;i++)roll(D,D.sol[i],true);return{over:D.over,reason:D.reason,score:scoreOf(D)}},
 finishNow(D){D=D||G;D.over=true;finish(D)}};`
};
