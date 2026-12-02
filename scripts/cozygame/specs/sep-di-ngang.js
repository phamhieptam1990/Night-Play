/* Sếp Đi Ngang — game phản xạ + gan: ngồi bàn làm việc, lén "chơi" (lướt điện thoại, ăn vặt, ngủ gật…) để tích điểm thư giãn, nhưng sếp đi ngang hành lang sau lưng theo lịch bất ngờ.
   Thấy dấu hiệu báo trước (tiếng bước chân, đồng nghiệp ho) thì phải kịp quay lại làm việc trước khi sếp đứng nhìn màn hình; bị bắt gặp 3 lần là bị mời lên phòng.
   12 level hữu hạn (level 12 báo trước 0,12 giây, người thường không thể qua). Mã client ở scripts/cozygame/parts/sep-di-ngang/*.js (lịch sếp + level, luật chơi, cảnh, khung vẽ). */
const fs = require("fs"), path = require("path");
const part = f => fs.readFileSync(path.join(__dirname, "..", "parts", "sep-di-ngang", f + ".js"), "utf8");
module.exports = {
  id: "sep-di-ngang", prefix: "sn", title: { vi: "Sếp Đi Ngang", en: "Boss Walking By" }, maxScore: 3000,
  hero: "🕶️💼", deco: ["💼", "📊", "☕", "🕶️"],
  types: [["🕶️", "Cổ điển", "Classic"], ["⏱️", "Đua giờ", "Time race"], ["👥", "Sếp kép", "Twin bosses"], ["🖥️", "Phòng họp mở", "Open office"]],
  catalog: [["basic", "Văn Phòng Xanh", "Blue office", "🏢"], ["cafe", "Quán Cà Phê", "Coffee shop", "☕"], ["ufo", "Tàu Vũ Trụ", "Spaceship", "🛸"], ["pixel", "Văn Phòng Pixel", "Pixel office", "👾"]],
  rootCss: `:root{--bg:#e4ecfb;--panel:#ffffff;--ink:#16213f;--muted:#51608a;--accent:#2f56c4;--on:#ffffff;--good:#1a9a55;--bad:#d23b3b;--line:#bccae8;--pbg:linear-gradient(#cfdcf6,#f1f5fd);--field:#f1f5fd;--field2:#cfdcf6;
 --display:var(--font);--body:var(--font)}
:root[data-theme="dark"]{--bg:#0d1430;--panel:#1b2650;--ink:#e7ecfb;--muted:#9fb0dd;--accent:#7ea0ff;--on:#0a1230;--good:#3ddc84;--bad:#ff6b6b;--line:#2c3b73;--pbg:linear-gradient(#18234d,#0d1430);--field:#131c3f;--field2:#233267}`,
  extraCss: `canvas#cv{cursor:pointer;border:0;background:transparent;box-shadow:none;touch-action:none;user-select:none;-webkit-user-select:none}#lvs{margin:0}.tys{grid-template-columns:repeat(4,1fr)}`,
  gameHtml: `{{STATS}}
    <div id="cvw"><canvas id="cv"></canvas></div>
    {{HINT}}`,
  consts: `const NICE=1500,CONF=["💼","⭐","🎉"];`,
  i18n: {
    vi: { sub: "Ngồi bàn làm việc mà lén chơi cho sướng! Chạm màn hình để lén chơi, thấy sếp lại gần (tiếng bước chân, đồng nghiệp ho) thì kịp quay lại làm việc trước khi sếp đứng nhìn — bị bắt gặp 3 lần là bị mời lên phòng!",
      note: "Mỗi ngày cả nước cùng một lịch sếp đi ngang · khoe điểm để rủ bạn bè thử", sc: "Điểm", tr: "Tin cậy", tm: "Giờ", scL: "Điểm",
      hint0: "Chạm màn hình để lén chơi (điểm chạy, càng chơi liền càng nhiều), chạm lại để về làm việc. Sếp đứng nhìn mà màn hình còn trò chơi = bị bắt gặp. Đạt mục tiêu {n} điểm trước khi hết giờ!",
      hint1: "Đua giờ: ca làm ngắn, sếp đi ngang dày, điểm chạy nhanh. Nghe bước chân là về làm việc ngay. Mục tiêu {n} điểm!",
      hint2: "Sếp kép: sếp đi ngang từ cả hai phía hành lang, lượt này chưa qua lượt kia đã tới. Mục tiêu {n} điểm!",
      hint3: "Phòng họp mở: hai màn hình, sếp chọn một màn để nhìn. Chạm từng màn để lén chơi hoặc về làm; nút 💼 đưa cả hai về làm việc. Mục tiêu {n} điểm!",
      end: "Hết giờ làm!", win: "Qua ca an toàn! 🎉", fired: "Bị mời lên phòng!", endS: "Bạn đạt {n} điểm", rt: ["Nhân viên mới", "Lén lút", "Cáo già", "Bậc thầy né sếp", "Huyền thoại văn phòng"],
      tx: "🕶️ Sếp Đi Ngang · {t}\nMình được {n} điểm!\n{l}", ask: "Bạn lén chơi mà không bị sếp bắt được không?",
      lockP: "Loại Đua giờ, Sếp kép, Phòng họp mở và 3 giao diện (Quán Cà Phê, Tàu Vũ Trụ, Văn Phòng Pixel) là của Night Pass. Dùng thử 1 ván mỗi ngày hoặc mở khoá tất cả.",
      chP: "Bạn bè được {s} điểm với đúng lịch sếp này. Bạn lén giỏi hơn không?", rankHint: "Chơi “Thử thách hôm nay” để lên bảng điểm nhé!",
      tut: "Chạm màn hình để lén chơi. Nghe bước chân sếp thì chạm lại để về làm việc kịp!", goal: "Mục tiêu {n}", work: "Làm việc", cough: "Khụ khụ!", scoldT: "Làm việc đi!", caughtT: "Bị bắt gặp!", nearT: "Suýt soát!",
      sk: { basic: ["Văn Phòng Xanh", "Blue office"], cafe: ["Quán Cà Phê", "Coffee shop"], ufo: ["Tàu Vũ Trụ", "Spaceship"], pixel: ["Văn Phòng Pixel", "Pixel office"] } },
    en: { sub: "Sit at your desk and sneak in some fun! Tap the screen to slack off; when the boss approaches (footsteps, a coworker coughing) get back to work before he stops to look — get caught 3 times and you're called in!",
      note: "Everyone gets the same boss schedule each day · share your score to dare friends", sc: "Score", tr: "Trust", tm: "Time", scL: "Score",
      hint0: "Tap the screen to slack off (points tick up, faster the longer you keep going), tap again to go back to work. If the boss stops to look while the game is still on screen, you're caught. Reach {n} points before time is up!",
      hint1: "Time race: a short shift, the boss passes often, points come fast. Hear footsteps and get back to work at once. Target {n} points!",
      hint2: "Twin bosses: bosses walk by from both ends of the corridor, and the next arrives before the last has gone. Target {n} points!",
      hint3: "Open office: two screens, and the boss picks one to look at. Tap each screen to slack or work; the 💼 button sends both back to work. Target {n} points!",
      end: "Shift over!", win: "Safe shift! 🎉", fired: "Called into the office!", endS: "You scored {n}", rt: ["New hire", "Sneaky", "Old fox", "Boss-dodging master", "Office legend"],
      tx: "🕶️ Boss Walking By · {t}\nI scored {n}!\n{l}", ask: "Can you slack off without getting caught?",
      lockP: "Time race, Twin bosses, Open office and 3 themes (Coffee shop, Spaceship, Pixel office) are for Night Pass. Try one round a day or unlock everything.",
      chP: "A friend scored {s} on this exact boss schedule. Can you slack better?", rankHint: "Play “Today's challenge” to make the leaderboard!",
      tut: "Tap the screen to slack off. When you hear the boss's footsteps, tap again to get back to work in time!", goal: "Target {n}", work: "Work", cough: "Ahem!", scoldT: "Back to work!", caughtT: "Caught!", nearT: "Phew!",
      sk: { basic: ["Blue office", "Blue office"], cafe: ["Coffee shop", "Coffee shop"], ufo: ["Spaceship", "Spaceship"], pixel: ["Pixel office", "Pixel office"] } }
  },
  sfx: `{ok:()=>tone(620,.06,"triangle",.08),tick:n=>tone(420+n*60,.05,"triangle",.06),bad:()=>tone(150,.22,"sawtooth",.07),bad2:()=>tone(250,.08,"sine",.06),end:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,"triangle",.09,i*.09)),up:()=>{[660,880].forEach((f,i)=>tone(f,.1,"triangle",.09,i*.06))},
 start:()=>tone(540,.06,"triangle",.06),back:()=>tone(380,.07,"triangle",.06),pick:k=>tone(480+k*70,.05,"sine",.06),near:()=>[700,940].forEach((f,i)=>tone(f,.09,"triangle",.08,i*.06)),
 caught:()=>{tone(140,.25,"sawtooth",.08);tone(95,.3,"square",.05,.05)},step:p=>tone(150+p*120,.05,"square",.03),cough:()=>tone(210,.12,"sawtooth",.04),look:()=>tone(300,.14,"square",.05),
 combo:n=>{[0,1,2].forEach(i=>tone(660+i*180+Math.min(n,20)*8,.09,"triangle",.08,i*.05))}}`,
  gameJs: ["schedule", "logic", "scene", "render"].map(part).join("\n"),
  drawCard: "",
  wire: { dvi: "Ngồi bàn làm việc mà lén chơi cho sướng, thấy sếp đi ngang thì kịp quay lại làm việc! 12 level (level 12 là thử thách không ai qua nổi), 3 điểm tin cậy, 4 loại chơi — lén lút mà tỉnh táo!", den: "Sit at your desk and slack off, but get back to work before the boss walks by! 12 levels (level 12 is a challenge nobody clears), 3 trust points, 4 modes — sneaky but alert!",
    c1: "#5b86e8", c2: "#16254f", emoji: "🕶️", artKey: "bosswalk", art: "" },
  test: String.raw`window.SN={get G(){return G},get DIF(){return DIF},set DIF(v){DIF=v},SN_MAX,LVC,CFG,ACT,begin,newGame,scoreOf,parseCh,drawCard,shareText,shareLink,fnv,dayKey,dayNo,finish,step,tapMon,tapWork,tapChip,genVisit,goalOf,snapP,restoreP,
 playTo(D,n){D=D||G;for(let i=0;i<n*60&&!D.over;i++)step(D,1/60);return{over:D.over,score:scoreOf(D),time:D.time}},
 bot(D,rt){D=D||G;let seen=0;for(let s=0;s<60*400&&!D.over;s++){const warn=D.S.some(S=>S.v&&!S.v.fake&&S.v.segs[S.k][0]==="warn"&&S.t>=rt),back=D.S.some(S=>S.v&&!S.v.fake&&["back","look"].includes(S.v.segs[S.k][0]));
  if(D.stun<=0){if(warn||back){D.mons.forEach((m,i)=>{if(m.ms===1||m.ms===2)tapMon(D,i)})}else if(!D.S.some(S=>S.v&&!S.v.fake&&["warn","look","back","away"].includes(S.v.segs[S.k][0]))&&D.S.every(S=>!S.v||S.v.fake||S.v.segs[S.k][0]==="leave"||S.v.segs[S.k][0]==="away"))D.mons.forEach((m,i)=>{if(m.ms===0)tapMon(D,i)})}step(D,1/60)}
  return{over:D.over,reason:D.reason,lives:D.lives,caught:D.caught,score:scoreOf(D),goal:D.goal,time:D.time}},
 finishNow(D){D=D||G;D.over=true;finish(D)}};`
};
