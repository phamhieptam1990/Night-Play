/* Bắn Bi Qua Khe Hẹp (Marble Through the Gap) — kéo ngược như ná rồi nhả để bắn bi qua KHE trên bức tường; mỗi viên lọt thì khe khép hẹp lại, level cao khe còn lắc ngang. Một ván = 10 viên, đập tường mất mạng.
   12 level hữu hạn (level cuối không ai qua nổi) + lên level. Đề tất định theo hạt giống + khung hình → chơi hộ / thách đấu khôi phục chính xác.
   Mã client ở scripts/cozygame/parts/ban-bi-khe-hep/*.js (sân + vật lý, luật chơi, vẽ + nhập liệu) và được ghép vào gameJs khi sinh. */
const fs = require("fs"), path = require("path");
const part = f => fs.readFileSync(path.join(__dirname, "..", "parts", "ban-bi-khe-hep", f + ".js"), "utf8");
module.exports = {
  id: "ban-bi-khe-hep", prefix: "bk", title: { vi: "Bắn Bi Qua Khe Hẹp", en: "Marble Through the Gap" }, maxScore: 3000,
  hero: "🔵🧱", deco: ["🔵", "🧱", "🎯", "⭐"],
  types: [["🎯", "Cổ điển", "Classic"], ["⏱️", "Đua giờ", "Time race"], ["🗜️", "Khép nhanh", "Fast close"], ["↔️", "Khe lắc", "Wobbly gap"]],
  catalog: [["basic", "Sân Bi Làng", "Village yard", "🔵"], ["castle", "Tường Thành", "Castle wall", "🏰"], ["ice", "Tường Băng", "Ice wall", "❄️"], ["neon", "Cổng Sao", "Star gate", "🌌"]],
  rootCss: `:root{--bg:#e6f2ff;--panel:#ffffff;--ink:#12304f;--muted:#4f6c8c;--accent:#1f6fe0;--on:#ffffff;--good:#1a9a55;--bad:#d23b3b;--line:#bcd6f2;--pbg:linear-gradient(#cfe5fb,#f2f8ff);--field:#f2f8ff;--field2:#cfe5fb;
 --display:var(--font);--body:var(--font)}
:root[data-theme="dark"]{--bg:#0b1a30;--panel:#152e50;--ink:#e3f0ff;--muted:#93b4d8;--accent:#6db4ff;--on:#06182e;--good:#3ddc84;--bad:#ff6b6b;--line:#27476f;--pbg:linear-gradient(#10284a,#0b1a30);--field:#0f2444;--field2:#1b3b6a}`,
  extraCss: `canvas#cv{cursor:pointer;border:0;background:transparent;box-shadow:none;touch-action:none}#lvs{margin:0}.tys{grid-template-columns:repeat(4,1fr)}`,
  gameHtml: `{{STATS}}
    <div id="cvw"><canvas id="cv"></canvas></div>
    {{HINT}}`,
  consts: `const NICE=1200,CONF=["🔵","⭐","🎉"];`,
  i18n: {
    vi: { sub: "Kéo ngược như ná rồi nhả tay để bắn bi qua khe trên bức tường. Mỗi viên lọt là khe KHÉP HẸP LẠI, các viên sau càng khó — liền tay thì combo, trúng giữa khe được thưởng thêm!",
      note: "Mỗi ngày cả nước cùng một bức tường · khoe điểm để rủ bạn bè thử", sc: "Điểm", tm: "Viên", tmT: "Giờ", ex: "Mạng", scL: "Điểm",
      hint0: "Kéo ngược ra sau như ná (kéo xa = bắn mạnh), nhả để bắn. Bi đập tường là mất 1 mạng; lọt khe là khe hẹp lại!",
      hint1: "Đua giờ: bắn hết 10 viên trước khi hết giờ. Ngắm nhanh nhưng đừng ẩu!",
      hint2: "Khép nhanh: khe tự khép dần theo thời gian và khép mạnh sau mỗi viên lọt. Đừng đứng ngắm quá lâu!",
      hint3: "Khe lắc: khe lắc ngang liên tục. Bắn lệch trước một nhịp để bi tới đúng lúc khe tới!",
      end: "Hết lượt!", win: "Bắn hết 10 viên, giỏi lắm! 🎉", out: "Hết mạng rồi!", time: "Hết giờ!", endS: "Bạn đạt {n} điểm", rt: ["Tập sự", "Ngắm khá", "Tay bắn khéo", "Cao thủ", "Bậc thầy bắn bi"],
      tx: "🔵 Bắn Bi Qua Khe Hẹp · {t}\nMình được {n} điểm!\n{l}", ask: "Bạn bắn chuẩn hơn mình không?",
      lockP: "Loại Đua giờ, Khép nhanh, Khe lắc và 3 giao diện (Tường Thành, Tường Băng, Cổng Sao) là của Night Pass. Dùng thử 1 ván mỗi ngày hoặc mở khoá tất cả.",
      chP: "Bạn bè được {s} điểm với đúng bức tường này. Bạn bắn giỏi hơn không?", rankHint: "Chơi “Thử thách hôm nay” để lên bảng điểm nhé!",
      tut: "Kéo ngược ra sau như ná rồi nhả tay để bắn. Bi lọt khe thì khe khép lại — đập tường là mất mạng!", rule: "Kéo ngược · Nhả để bắn" },
    en: { sub: "Pull back like a slingshot and let go to shoot the marble through the gap in the wall. Every marble that gets through makes the gap SHRINK, so each shot is harder — chain hits for combos, hit the middle for a bonus!",
      note: "Everyone gets the same wall each day · share your score to dare friends", sc: "Score", tm: "Shots", tmT: "Time", ex: "Lives", scL: "Score",
      hint0: "Pull back like a slingshot (further = stronger), release to shoot. Hitting the wall costs a life; getting through makes the gap smaller!",
      hint1: "Time race: shoot all 10 marbles before time runs out. Aim fast but don't rush!",
      hint2: "Fast close: the gap creeps shut over time and shrinks more after every hit. Don't aim for too long!",
      hint3: "Wobbly gap: the gap keeps sliding sideways. Shoot a beat early so the marble arrives as the gap does!",
      end: "Game over!", win: "All 10 shot, great! 🎉", out: "Out of lives!", time: "Time's up!", endS: "You scored {n}", rt: ["Rookie", "Fair aim", "Sharp shooter", "Expert", "Marble master"],
      tx: "🔵 Marble Through the Gap · {t}\nI scored {n}!\n{l}", ask: "Can you shoot better than me?",
      lockP: "Time race, Fast close, Wobbly gap and 3 themes (Castle wall, Ice wall, Star gate) are for Night Pass. Try one round a day or unlock everything.",
      chP: "A friend scored {s} on this exact wall. Can you do better?", rankHint: "Play “Today's challenge” to make the leaderboard!",
      tut: "Pull back like a slingshot, then let go to shoot. A marble through the gap shrinks it — hitting the wall costs a life!", rule: "Pull back · Release to shoot" }
  },
  sfx: `{ok:()=>tone(620,.06,"triangle",.08),tick:n=>tone(420+n*60,.05,"triangle",.06),bad:()=>tone(150,.22,"sawtooth",.07),bad2:()=>tone(250,.08,"sine",.06),end:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,"triangle",.09,i*.09)),up:()=>{[660,880].forEach((f,i)=>tone(f,.1,"triangle",.09,i*.06))},
 combo:n=>tone(500+n*20,.08,"triangle",.07),shoot:p=>{tone(260+p*200,.1,"triangle",.06);tone(180+p*120,.14,"sine",.04,.04)},bump:()=>tone(330,.04,"triangle",.04),wall:()=>{tone(120,.12,"square",.07);tone(90,.14,"sawtooth",.05,.05)},
 hit:n=>{[0,1].forEach(i=>tone(520+Math.min(8,n)*55+i*180,.11,"triangle",.09,i*.06))},miss:()=>[300,220,150].forEach((f,i)=>tone(f,.1,"sine",.07,i*.07))}`,
  gameJs: ["field", "logic", "render"].map(part).join("\n"),
  drawCard: "",
  wire: { dvi: "Kéo ngược như ná rồi nhả để bắn bi qua khe trên bức tường: bi lọt thì khe khép hẹp lại, level cao khe còn lắc ngang! Combo, thưởng trúng giữa khe. 12 level (level 12 là thử thách không ai qua nổi), mỗi ván 10 viên.", den: "Pull back like a slingshot and shoot the marble through the gap in the wall: every hit makes the gap shrink, and at higher levels it wobbles sideways! Combos and a bonus for the middle. 12 levels (level 12 is a challenge nobody clears), 10 marbles a round.",
    c1: "#4ea6ff", c2: "#0e3a6e", emoji: "🔵", artKey: "marblegap",
    art: '<g><rect x="30" y="170" width="190" height="64" rx="12" fill="#c98f4e"/><rect x="292" y="170" width="190" height="64" rx="12" fill="#c98f4e"/><g stroke="#7a4a22" stroke-width="6" stroke-linecap="round"><path d="M80 170V234M140 170V234M200 170V234M330 170V234M390 170V234M450 170V234"/></g><rect x="214" y="160" width="14" height="84" rx="7" fill="#ffd24a"/><rect x="284" y="160" width="14" height="84" rx="7" fill="#ffd24a"/><circle cx="256" cy="96" r="34" fill="#1f6fe0"/><circle cx="256" cy="96" r="34" fill="none" stroke="#fff" stroke-width="6"/><ellipse cx="243" cy="82" rx="12" ry="8" fill="#fff" opacity=".85"/><path d="M256 140V204" stroke="#fff" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round" opacity=".85"/><path d="M200 420L256 372L312 420" fill="none" stroke="#7a4a22" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><circle cx="256" cy="396" r="30" fill="#1f6fe0"/><ellipse cx="246" cy="386" rx="10" ry="7" fill="#fff" opacity=".85"/></g>' },
  test: String.raw`const gauss=s=>s?Math.sqrt(-2*Math.log(Math.random()+1e-9))*Math.cos(TAU*Math.random())*s:0;
window.BK={get G(){return G},get DIF(){return DIF},set DIF(v){DIF=v},BM_MAX,LVC,SHOTS,begin,newGame,scoreOf,parseCh,drawCard,shareText,shareLink,fnv,dayKey,dayNo,finish,fire,step,simShot,gapW,gapC,snapP,restoreP,
 plan(D,o){o=o||{};const p=o.p||.8;for(let w=0;w<(o.maxWait||240);w++){const fr=D.fr+w,runs=[];let run=null;
  for(let a=-1.2;a<=1.2;a+=.02){if(simShot(D,a,p,fr).pass){if(run&&a-run.b<.021)run.b=a;else{run={a,b:a};runs.push(run)}}}
  if(runs.length){runs.sort((x,y)=>(y.b-y.a)-(x.b-x.a));return{fr,a:(runs[0].a+runs[0].b)/2}}}return null},
 run(D,shots,o){D=D||G;o=o||{};const q=QUIET;QUIET=true;let n=0,pl=null;try{
  while(!D.over&&n++<60*500){if(D.ball.st==="ready"){if(D.used>=shots)break;
    if(!pl){const r=BK.plan(D,o);pl=r?{fr:Math.max(D.fr,r.fr+Math.round(gauss(o.st))),a:r.a+gauss(o.sa)}:{fr:D.fr+60,a:0}}
    if(D.fr>=pl.fr){fire(D,pl.a,o.p||.8);pl=null}}
   step(D,1/60)}
  while(!D.over&&D.ball.st!=="ready"&&n++<60*520)step(D,1/60)}finally{QUIET=q}
  return{over:D.over,reason:D.reason,hits:D.hits,used:D.used,lives:D.lives,score:scoreOf(D),fr:D.fr,gw:Math.round(gapW(D,D.fr))}},
 playTo(D,n){return BK.run(D||G,n)},
 finishNow(D){D=D||G;D.over=true;finish(D)}};`
};
