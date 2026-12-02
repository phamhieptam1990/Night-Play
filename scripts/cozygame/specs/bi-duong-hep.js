/* Bi Lăn Trên Đường Hẹp — viên bi TỰ LĂN tiến trên một con đường hẹp lơ lửng (nhìn 2.5D từ phía sau): kéo ngón tay sang trái/phải để lái giữ bi trên đường, chạm để nhảy qua khe. Ra khỏi mép là rơi.
   Nhặt đá quý, tới cổng đích để thắng. 10 level hữu hạn (level cuối là thử thách không ai qua nổi) + lên level. Khác Bi Trượt Mê Cung (lưới, vuốt chọn hướng, bi trượt tới tường): đây là game thời gian thực.
   Mã client nằm ở scripts/cozygame/parts/bi-duong-hep/*.js (con đường + sinh đề, luật chơi, vẽ) và được ghép vào gameJs khi sinh. */
const fs = require("fs"), path = require("path");
const part = f => fs.readFileSync(path.join(__dirname, "..", "parts", "bi-duong-hep", f + ".js"), "utf8");
module.exports = {
  id: "bi-duong-hep", prefix: "bh", title: { vi: "Bi Lăn Trên Đường Hẹp", en: "Narrow Path Roller" }, maxScore: 2000,
  hero: "🔮🌉", deco: ["🔮", "💎", "☁️", "🌉"],
  types: [["🌉", "Cổ điển", "Classic"], ["⚡", "Tốc độ", "Speed"], ["💨", "Gió mạnh", "Strong wind"], ["🌊", "Ván lắc", "Swaying"]],
  catalog: [["basic", "Cầu Ván Gỗ", "Plank bridge", "🪵"], ["stone", "Cầu Đá Cổ", "Ancient stone", "🗿"], ["candy", "Đường Kẹo", "Candy road", "🍭"], ["neon", "Neon Vũ Trụ", "Cosmic neon", "🪐"]],
  rootCss: `:root{--bg:#e3eefc;--panel:#ffffff;--ink:#112a4a;--muted:#4c6a8e;--accent:#1f6fd1;--on:#ffffff;--good:#1a9a55;--bad:#d23b3b;--line:#b7d0ee;--pbg:linear-gradient(#c9e1fb,#f0f7ff);--field:#f0f7ff;--field2:#c9e1fb;
 --display:var(--font);--body:var(--font)}
:root[data-theme="dark"]{--bg:#0a1730;--panel:#152a4d;--ink:#e3efff;--muted:#93b0d6;--accent:#6db4ff;--on:#06182e;--good:#3ddc84;--bad:#ff6b6b;--line:#27456f;--pbg:linear-gradient(#10264a,#0a1730);--field:#0f2242;--field2:#1b3a68}`,
  extraCss: `canvas#cv{cursor:pointer;border:0;background:transparent;box-shadow:none;touch-action:none}#lvs{margin:0}.tys{grid-template-columns:repeat(4,1fr)}`,
  gameHtml: `{{STATS}}
    <div id="cvw"><canvas id="cv"></canvas></div>
    {{HINT}}`,
  consts: `const NICE=1100,CONF=["🔮","💎","🎉"];`,
  i18n: {
    vi: { sub: "Viên bi TỰ LĂN tiến trên con đường hẹp lơ lửng: kéo ngón tay sang trái/phải để lái, chạm để nhảy qua khe. Ra khỏi mép là rơi — nhặt đá quý và tới cổng đích!",
      note: "Mỗi ngày cả nước cùng một con đường · khoe điểm để rủ bạn bè thử", sc: "Điểm", tm: "Đường", ex: "Đá quý", scL: "Điểm",
      hint0: "Kéo ngón tay sang trái/phải để lái bi giữ trên đường. Chạm nhẹ để nhảy qua khe. Đường càng xa càng hẹp!",
      hint1: "Tốc độ: bi lăn nhanh hơn 30%. Nhìn xa về phía trước, lái sớm và nhảy đúng lúc nhé!",
      hint2: "Gió mạnh: gió thổi bi lệch ngang (xem mũi tên 💨). Kéo ngược chiều gió để giữ bi trên đường!",
      hint3: "Ván lắc: con đường lắc lư như sóng. Đừng chạy theo từng nhịp — hãy lái nhẹ và đều tay.",
      end: "Hết lượt!", win: "Tới đích rồi! 🎉", fall: "Bi rơi mất rồi!", endS: "Bạn đạt {n} điểm", rt: ["Tập sự", "Lăn khá", "Tay lái lụa", "Cao thủ", "Bậc thầy đường hẹp"],
      tx: "🔮 Bi Lăn Trên Đường Hẹp · {t}\nMình được {n} điểm!\n{l}", ask: "Bạn giữ bi trên đường giỏi hơn mình không?",
      lockP: "Loại Tốc độ, Gió mạnh, Ván lắc và 3 giao diện (Cầu Đá Cổ, Đường Kẹo, Neon Vũ Trụ) là của Night Pass. Dùng thử 1 ván mỗi ngày hoặc mở khoá tất cả.",
      chP: "Bạn bè được {s} điểm với đúng con đường này. Bạn lăn giỏi hơn không?", rankHint: "Chơi “Thử thách hôm nay” để lên bảng điểm nhé!",
      tut: "Kéo ngón tay sang trái/phải để lái, chạm để nhảy qua khe. Đừng để bi rơi khỏi đường!", rule: "Kéo để lái · Chạm để nhảy" },
    en: { sub: "The marble ROLLS ON ITS OWN along a narrow floating path: drag left/right to steer, tap to jump over gaps. Slip off the edge and you fall — grab gems and reach the finish gate!",
      note: "Everyone gets the same path each day · share your score to dare friends", sc: "Score", tm: "Path", ex: "Gems", scL: "Score",
      hint0: "Drag your finger left/right to keep the marble on the path. Tap to jump over gaps. The farther, the narrower!",
      hint1: "Speed: the marble rolls 30% faster. Look far ahead, steer early and jump on time!",
      hint2: "Strong wind: wind pushes the marble sideways (watch the 💨 arrow). Drag against the wind to stay on the path!",
      hint3: "Swaying: the path wobbles like a wave. Don't chase every swing — steer gently and steadily.",
      end: "Game over!", win: "Finish line! 🎉", fall: "The marble fell!", endS: "You scored {n}", rt: ["Rookie", "Rolling along", "Smooth steerer", "Expert", "Narrow-path master"],
      tx: "🔮 Narrow Path Roller · {t}\nI scored {n}!\n{l}", ask: "Can you keep the marble on the path better than me?",
      lockP: "Speed, Strong wind, Swaying and 3 themes (Ancient stone, Candy road, Cosmic neon) are for Night Pass. Try one round a day or unlock everything.",
      chP: "A friend scored {s} on this exact path. Can you do better?", rankHint: "Play “Today's challenge” to make the leaderboard!",
      tut: "Drag left/right to steer, tap to jump over gaps. Don't let the marble fall off!", rule: "Drag to steer · Tap to jump" }
  },
  sfx: `{ok:()=>tone(620,.06,"triangle",.08),tick:n=>tone(420+n*60,.05,"triangle",.06),bad:()=>tone(150,.22,"sawtooth",.07),bad2:()=>tone(250,.08,"sine",.06),end:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,"triangle",.09,i*.09)),up:()=>{[660,880].forEach((f,i)=>tone(f,.1,"triangle",.09,i*.06))},
 combo:n=>tone(500+n*20,.08,"triangle",.07),jump:()=>{tone(300,.09,"sine",.06);tone(460,.1,"triangle",.05,.04)},land:()=>tone(130,.07,"square",.04),gem:n=>{[0,1].forEach(i=>tone(760+(n%8)*70+i*260,.09,"triangle",.08,i*.05))},fall:()=>[520,390,260,170].forEach((f,i)=>tone(f,.12,"sine",.08,i*.09))}`,
  gameJs: ["track", "logic", "render"].map(part).join("\n"),
  drawCard: "",
  wire: { dvi: "Viên bi tự lăn trên con đường hẹp lơ lửng: kéo ngón tay để lái, chạm để nhảy qua khe, ra khỏi mép là rơi. Nhặt đá quý và tới cổng đích! 10 level (level 10 là thử thách không ai qua nổi), đường xa càng hẹp, càng nhanh.", den: "The marble rolls on its own along a narrow floating path: drag to steer, tap to jump over gaps, slip off the edge and you fall. Grab gems and reach the finish gate! 10 levels (level 10 is a challenge nobody clears) — the farther, the narrower and faster.",
    c1: "#4da3ff", c2: "#10305e", emoji: "🔮", artKey: "narrowpath",
    art: '<g><path d="M236 96H276L330 456H182Z" fill="#e0b36a"/><path d="M236 96H276L284 150H228Z" fill="#cf9f55"/><path d="M226 190H286L296 244H216Z" fill="#cf9f55"/><path d="M206 296H306L322 360H190Z" fill="#cf9f55"/><path d="M236 96L182 456M276 96L330 456" stroke="#f4d79a" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M180 456H332V488H178Z" fill="#8a5a2a"/><rect x="214" y="196" width="84" height="20" fill="#7cc8ff"/><circle cx="256" cy="372" r="46" fill="#1d6fc4"/><circle cx="256" cy="372" r="46" fill="none" stroke="#fff" stroke-width="5"/><ellipse cx="240" cy="354" rx="16" ry="10" fill="#fff" opacity=".85"/><path d="M262 238l22 -26l22 26l-22 26z" fill="#8ff0ff" stroke="#1d9bd6" stroke-width="5"/></g>' },
  test: String.raw`window.BH={get G(){return G},get DIF(){return DIF},set DIF(v){DIF=v},BH_MAX,LVC,GEMS,AIR_T,begin,newGame,scoreOf,parseCh,drawCard,shareText,shareLink,fnv,dayKey,dayNo,finish,genTrack,centerAt,hwAt,inGap,onPath,snapP,restoreP,steer,jump,step,
 bot(D,o){o=o||{};const look=D.v*(o.look==null?.07:o.look);D.tx=centerAt(D,D.s+look,look/D.v)+(o.bias||0);if(!D.air&&!D.jbuf){for(const g of D.T.gaps){if(g.b<D.s)continue;if(D.s>=(g.a+g.b)/2-D.v*AIR_T/2&&D.s<g.a+4&&!(o.noJump))jump(D);break}}},
 run(D,sec,o){D=D||G;let i=0;while(!D.over&&i<60*sec){BH.bot(D,o);step(D,1/60);i++}return{over:D.over,reason:D.reason,s:Math.round(D.s),gems:D.got.size,score:scoreOf(D),t:Math.round(D.time*10)/10}},
 playTo(D,n){return BH.run(D||G,n)},
 finishNow(D){D=D||G;D.over=true;finish(D)}};`
};
