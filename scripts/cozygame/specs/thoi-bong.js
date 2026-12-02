/* Thổi Bóng Bay Sắp Nổ — trò "liều": giữ tay để thổi bóng to dần (điểm = độ to), thả tay đúng lúc để chốt trước khi bóng nổ. Ngưỡng nổ ẩn, tất định theo hạt giống. 12 level hữu hạn + lên level.
   Mã client nằm ở scripts/cozygame/parts/thoi-bong/*.js (bóng + sinh đề, luật chơi, hình vẽ, khung vẽ) và được ghép vào gameJs khi sinh. */
const fs = require("fs"), path = require("path");
const part = f => fs.readFileSync(path.join(__dirname, "..", "parts", "thoi-bong", f + ".js"), "utf8");
const ART = '<g><rect x="76" y="96" width="360" height="360" rx="34" fill="#bfe6ff"/><g fill="#fff" opacity=".85"><circle cx="130" cy="150" r="26"/><circle cx="162" cy="146" r="32"/><circle cx="196" cy="152" r="24"/></g>' +
  '<g stroke="#5a4a6a" stroke-width="4" fill="none" stroke-linecap="round"><path d="M200 330Q186 372 214 420"/><path d="M330 300Q344 350 322 410"/></g>' +
  '<ellipse cx="200" cy="262" rx="74" ry="82" fill="#ff3d5a"/><path d="M190 340l10-8 10 8z" fill="#b01234"/><ellipse cx="172" cy="232" rx="16" ry="26" fill="#fff" opacity=".6" transform="rotate(-24 172 232)"/>' +
  '<circle cx="180" cy="266" r="7" fill="#2a1530"/><circle cx="222" cy="266" r="7" fill="#2a1530"/><path d="M186 296q14 12 28 0" fill="none" stroke="#2a1530" stroke-width="5" stroke-linecap="round"/>' +
  '<path d="M330 150l12 26 28-4-18 22 16 24-27-8-16 22-4-28-26-10 24-14z" fill="#ffd24a" stroke="#c98a00" stroke-width="5" stroke-linejoin="round"/>' +
  '<ellipse cx="352" cy="318" rx="42" ry="48" fill="#2f8cff"/><path d="M346 362l6-6 6 6z" fill="#1348b0"/><ellipse cx="338" cy="300" rx="9" ry="15" fill="#fff" opacity=".6"/></g>';
module.exports = {
  id: "thoi-bong", prefix: "bb", title: { vi: "Thổi Bóng Bay Sắp Nổ", en: "Balloon Pop Luck" }, maxScore: 3000,
  hero: "🎈💥", deco: ["🎈", "🎉", "💥", "🎀"],
  types: [["🎈", "Cổ điển", "Classic"], ["⏱️", "Đua giờ", "Time race"], ["🫣", "Bóng giả", "Decoy"], ["🌬️", "Gió thổi", "Windy"]],
  catalog: [["basic", "Bầu Trời Bóng Bay", "Balloon sky", "🎈"], ["party", "Tiệc Sinh Nhật", "Birthday party", "🎂"], ["ocean", "Đại Dương Bóng Nước", "Water-bubble ocean", "🫧"], ["space", "Vũ Trụ", "Outer space", "🪐"]],
  rootCss: `:root{--bg:#ffeaf4;--panel:#ffffff;--ink:#3a1a4a;--muted:#7a5a8a;--accent:#c71f68;--on:#ffffff;--good:#1a9a55;--bad:#d23b3b;--line:#f2c4dc;--pbg:linear-gradient(#ffd0e6,#fff3fa);--field:#fff3fa;--field2:#ffd0e6;
 --display:var(--font);--body:var(--font)}
:root[data-theme="dark"]{--bg:#1d1038;--panel:#35205a;--ink:#fbe9ff;--muted:#c3a4dc;--accent:#ff7ab8;--on:#2a0f3a;--good:#3ddc84;--bad:#ff6b6b;--line:#563a80;--pbg:linear-gradient(#3a2068,#1d1038);--field:#2a1850;--field2:#3a2468}`,
  extraCss: `canvas#cv{cursor:pointer;border:0;background:transparent;box-shadow:none;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}#lvs{margin:0}.tys{grid-template-columns:repeat(4,1fr)}`,
  gameHtml: `{{STATS}}
    <div id="cvw"><canvas id="cv"></canvas></div>
    {{HINT}}`,
  consts: `const NICE=700,CONF=["🎈","🎉","⭐"];`,
  i18n: {
    vi: { sub: "Giữ tay để thổi bóng to dần — bóng càng to điểm càng cao, nhưng bóng sắp nổ là BÙM! Thả tay đúng lúc để chốt điểm. Dám liều tới đâu?",
      note: "Mỗi ngày cả nước cùng một bộ bóng · khoe điểm để rủ bạn bè thử", sc: "Điểm", bl: "Bóng", cb: "Combo", tm: "Giờ", scL: "Điểm",
      hint0: "Giữ để thổi, thả để chốt. Bóng rung, đỏ mặt, kêu cót két là sắp nổ! Cần {n} điểm để qua màn.",
      hint1: "Đua giờ: tổng thời gian có hạn, giữ lâu quá là hết giờ. Cần {n} điểm để qua màn.",
      hint2: "Bóng giả: có quả rung nhầm từ sớm mà chưa nổ. Chỉ quả ĐỎ MẶT + mặt sợ hãi mới sắp nổ thật! Cần {n} điểm.",
      hint3: "Gió thổi: bóng đảo qua đảo lại, không có thước đo — nhìn mặt bóng và nghe tiếng cót két. Cần {n} điểm.",
      end: "Hết bóng rồi!", win: "Qua màn! 🎉", time: "Hết giờ!", endS: "Bạn đạt {n} điểm", rt: ["Tập sự", "Biết thổi", "Tay thổi khéo", "Cao thủ", "Vua bóng bay"],
      tx: "🎈 Thổi Bóng Bay Sắp Nổ · {t}\nMình được {n} điểm!\n{l}", ask: "Bạn dám thổi liều hơn mình không?",
      lockP: "Loại Đua giờ, Bóng giả, Gió thổi và 3 giao diện (Tiệc Sinh Nhật, Đại Dương Bóng Nước, Vũ Trụ) là của Night Pass. Dùng thử 1 ván mỗi ngày hoặc mở khoá tất cả.",
      chP: "Bạn bè được {s} điểm với đúng bộ bóng này. Bạn dám liều hơn không?", rankHint: "Chơi “Thử thách hôm nay” để lên bảng điểm nhé!",
      tut: "Giữ tay để thổi bóng, thả tay để chốt điểm. Bóng rung và đỏ mặt là sắp nổ — thả ngay!", close: "Sát nút! ×{n}", boom: "BÙM!", safe: "An toàn", risk: "Mạo hiểm",
      goal: "Mục tiêu {n}", hold: "GIỮ ĐỂ THỔI", release: "THẢ ĐỂ CHỐT" },
    en: { sub: "Hold to inflate the balloon — the bigger it gets the more it scores, but push too far and BOOM! Let go at the right moment to bank your points. How brave are you?",
      note: "Everyone gets the same balloons each day · share your score to dare friends", sc: "Score", bl: "Balloon", cb: "Combo", tm: "Time", scL: "Score",
      hint0: "Hold to blow, release to bank. A shaking, red-faced, creaking balloon is about to pop! Reach {n} points to clear the level.",
      hint1: "Time race: total time is limited, hold too long and time runs out. Reach {n} points to clear the level.",
      hint2: "Decoy: some balloons shake early but are fine. Only a RED, scared-faced balloon is really about to pop! Reach {n} points.",
      hint3: "Windy: the balloon sways and there is no gauge — watch its face and listen for the creaks. Reach {n} points.",
      end: "Out of balloons!", win: "Level clear! 🎉", time: "Time's up!", endS: "You scored {n}", rt: ["Rookie", "Blower", "Smooth blower", "Expert", "Balloon king"],
      tx: "🎈 Balloon Pop Luck · {t}\nI scored {n}!\n{l}", ask: "Dare you push your luck further than me?",
      lockP: "Time race, Decoy, Windy and 3 themes (Birthday party, Water-bubble ocean, Outer space) are for Night Pass. Try one round a day or unlock everything.",
      chP: "A friend scored {s} on this exact set of balloons. Dare you go further?", rankHint: "Play “Today's challenge” to make the leaderboard!",
      tut: "Hold to inflate the balloon, release to bank the points. When it shakes and turns red it's about to pop — let go!", close: "Close call! ×{n}", boom: "BOOM!", safe: "Safe", risk: "Risky",
      goal: "Goal {n}", hold: "HOLD TO BLOW", release: "RELEASE TO BANK" }
  },
  sfx: `{start:()=>tone(240,.08,"triangle",.07),blow:s=>tone(170+s*620,.07,"triangle",.045),creak:q=>{tone(300+q*320,.05,"square",.045);tone(190+q*200,.07,"sawtooth",.035,.02)},
 bank:s=>{[0,1,2].forEach(i=>tone(520+s*300+i*140,.1,"triangle",.09,i*.06))},pop:()=>{tone(110,.28,"sawtooth",.13);tone(1500,.05,"square",.09);tone(700,.12,"sawtooth",.08,.02);tone(70,.35,"sine",.12,.03)},
 combo:n=>[0,1,2,3].forEach(i=>tone(520*Math.pow(1.122,i*2+n%5),.12,"triangle",.09,i*.05)),bad:()=>tone(150,.22,"sawtooth",.07),end:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,"triangle",.09,i*.09))}`,
  gameJs: ["balloons", "logic", "shapes", "render"].map(part).join("\n"),
  drawCard: "",
  wire: { dvi: "Giữ tay để thổi bóng to dần, thả tay đúng lúc để chốt điểm trước khi bóng nổ. Bóng rung, đỏ mặt, kêu cót két là sắp nổ! 12 level (level 12 là thử thách không ai qua nổi), bóng sao điểm ×2, combo khi chốt sát nút!",
    den: "Hold to inflate the balloon, release at the right moment to bank points before it pops. A shaking, red, creaking balloon is about to burst! 12 levels (level 12 is a challenge nobody clears), star balloons worth ×2, combos for close calls!",
    c1: "#ff6fa8", c2: "#5a2a8a", emoji: "🎈", artKey: "balloonpop", art: ART },
  test: String.raw`window.BB={get G(){return G},get DIF(){return DIF},set DIF(v){DIF=v},BB_MAX,LVC,KINDS,CFG,begin,newGame,scoreOf,parseCh,drawCard,shareText,shareLink,fnv,dayKey,dayNo,finish,genDeck,perfectOf,ptsOf,settle,press,release,step,cueOf,decoyOf,snapP,restoreP,nextBalloon,endReason,
 playTo(D,k,f){D=D||G;while(D.i<k&&!D.over){D.st=1;press(D);D.s=D.deck[D.i].b*(f||.8);release(D);nextBalloon(D)}return{i:D.i,score:scoreOf(D),over:D.over}},
 quiet(){const nop=()=>{};for(const k in sfx)sfx[k]=nop;window.NPJuice={text:nop,confetti:nop,shake:nop,flash:nop};burst=nop},
 finishNow(D){D=D||G;D.over=true;finish(D)}};`
};
