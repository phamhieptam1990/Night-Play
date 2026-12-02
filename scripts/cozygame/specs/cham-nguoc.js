/* Chạm Theo Chiều Ngược — game phản xạ + kiềm chế: ô nào sáng thì chạm ô ĐỐI XỨNG qua tâm (ngược); đề cam "ĐẢO LUẬT" thì chạm CÙNG ô. Hết cửa sổ hoặc chạm sai mất 1 trong 3 mạng, chuỗi đúng = combo.
   10 level hữu hạn (trái/phải → trên/dưới → 4 hướng → 8 ô chéo, thêm đảo luật, nhiều đề cùng lúc, tốc độ tăng; level 10 phi nhân).
   Mã client ở scripts/cozygame/parts/cham-nguoc/*.js (luật + sinh đề, vòng chơi, vẽ) và được ghép vào gameJs khi sinh. */
const fs = require("fs"), path = require("path");
const part = f => fs.readFileSync(path.join(__dirname, "..", "parts", "cham-nguoc", f + ".js"), "utf8");
module.exports = {
  id: "cham-nguoc", prefix: "cg", title: { vi: "Chạm Theo Chiều Ngược", en: "Reverse Tap" }, maxScore: 3000,
  hero: "🐸↔️", deco: ["🐸", "↔️", "⚡", "🍃"],
  types: [["🐸", "Cổ điển", "Classic"], ["⏱️", "Đua giờ", "Time race"], ["🔀", "Đảo luật", "Flip rules"], ["👥", "Nhiều đề", "Multi-cue"]],
  catalog: [["basic", "Ao Sen", "Lily pond", "🪷"], ["astro", "Phi Hành Gia", "Astronaut", "🧑‍🚀"], ["neon", "Robot Neon", "Neon robot", "🤖"], ["forest", "Rừng Xanh", "Green forest", "🌲"]],
  rootCss: `:root{--bg:#e6f6df;--panel:#ffffff;--ink:#16341a;--muted:#4d7452;--accent:#23863a;--on:#ffffff;--good:#1a9a55;--bad:#d23b3b;--line:#bfe0b6;--pbg:linear-gradient(#cdeebf,#f2fbed);--field:#f2fbed;--field2:#cdeebf;
 --display:var(--font);--body:var(--font)}
:root[data-theme="dark"]{--bg:#0b1f10;--panel:#163a1d;--ink:#e4f8e2;--muted:#93bf98;--accent:#5fe07a;--on:#06240c;--good:#3ddc84;--bad:#ff6b6b;--line:#28572f;--pbg:linear-gradient(#12361a,#0b1f10);--field:#10301a;--field2:#1c4a26}`,
  extraCss: `canvas#cv{cursor:pointer;border:0;background:transparent;box-shadow:none;touch-action:none}#lvs{margin:0}.tys{grid-template-columns:repeat(4,1fr)}`,
  gameHtml: `{{STATS}}
    <div id="cvw"><canvas id="cv"></canvas></div>
    {{HINT}}`,
  consts: `const NICE=800,CONF=["🐸","⭐","🎉"];`,
  i18n: {
    vi: { sub: "Ô nào sáng, chạm ô ĐỐI DIỆN! Đề xanh: chạm ngược lại. Đề cam “ĐẢO LUẬT”: chạm đúng ô đó. Nhanh tay, nhớ kiềm chế — chạm sai hay chậm là mất mạng!",
      note: "Mỗi ngày cả nước cùng một chuỗi đề · khoe điểm để rủ bạn bè thử", sc: "Điểm", lv: "Mạng", wv: "Lượt", tm: "Giờ", ex: "Combo", scL: "Điểm", opp: "NGƯỢC", same: "CÙNG",
      hint0: "Ô sáng xanh ⇄ → chạm ô ĐỐI DIỆN qua tâm. Ô cam ＝ (đảo luật) → chạm đúng ô đó. 3 mạng, chuỗi đúng thành combo!",
      hint1: "Đua giờ: dọn hết các lượt trước khi đồng hồ về 0. Chạm ô đối diện với ô sáng; cam ＝ là chạm cùng ô.",
      hint2: "Đảo luật: một nửa số đề màu cam ＝ → chạm CÙNG ô, còn đề xanh ⇄ → chạm ô đối diện. Nhìn màu trước khi chạm!",
      hint3: "Nhiều đề: mỗi lượt sáng 2-3 ô cùng lúc, chạm đủ ô đáp án cho từng đề (thứ tự tuỳ ý) trước khi hết thanh thời gian.",
      end: "Hết lượt!", win: "Qua màn rồi! 🎉", lives: "Hết mạng!", time: "Hết giờ!", endS: "Bạn đạt {n} điểm", rt: ["Tập sự", "Nhanh tay", "Phản xạ tốt", "Cao thủ", "Bậc thầy chiều ngược"],
      tx: "🐸 Chạm Theo Chiều Ngược · {t}\nMình được {n} điểm!\n{l}", ask: "Bạn chạm ngược giỏi hơn mình không?",
      lockP: "Loại Đua giờ, Đảo luật, Nhiều đề và 3 giao diện (Phi Hành Gia, Robot Neon, Rừng Xanh) là của Night Pass. Dùng thử 1 ván mỗi ngày hoặc mở khoá tất cả.",
      chP: "Bạn bè được {s} điểm với đúng chuỗi đề này. Bạn chạm giỏi hơn không?", rankHint: "Chơi “Thử thách hôm nay” để lên bảng điểm nhé!",
      tut: "Ô nào sáng xanh, hãy chạm ô ĐỐI DIỆN. Đề cam ＝ thì chạm chính ô đó!" },
    en: { sub: "Whichever tile lights up, tap the OPPOSITE one! Blue cue: tap across. Orange “FLIP” cue: tap that very tile. Be quick, stay calm — a wrong or late tap costs a life!",
      note: "Everyone gets the same cue sequence each day · share your score to dare friends", sc: "Score", lv: "Lives", wv: "Round", tm: "Time", ex: "Combo", scL: "Score", opp: "OPPOSITE", same: "SAME",
      hint0: "Blue ⇄ tile → tap the tile OPPOSITE through the center. Orange ＝ (flip) → tap that very tile. 3 lives, streaks build combos!",
      hint1: "Time race: clear every round before the clock hits 0. Tap the tile opposite the lit one; orange ＝ means tap the same tile.",
      hint2: "Flip rules: half the cues are orange ＝ → tap the SAME tile, blue ⇄ → tap the opposite. Check the color before you tap!",
      hint3: "Multi-cue: 2-3 tiles light up at once; tap the answer tile for each cue (any order) before the time bar runs out.",
      end: "Game over!", win: "Level cleared! 🎉", lives: "Out of lives!", time: "Time's up!", endS: "You scored {n}", rt: ["Rookie", "Quick hands", "Sharp reflexes", "Expert", "Reverse master"],
      tx: "🐸 Reverse Tap · {t}\nI scored {n}!\n{l}", ask: "Can you reverse-tap better than me?",
      lockP: "Time race, Flip rules, Multi-cue and 3 themes (Astronaut, Neon robot, Green forest) are for Night Pass. Try one round a day or unlock everything.",
      chP: "A friend scored {s} on this exact cue sequence. Can you do better?", rankHint: "Play “Today's challenge” to make the leaderboard!",
      tut: "When a tile lights up blue, tap the OPPOSITE tile. Orange ＝ means tap that very tile!" }
  },
  sfx: `{ok:n=>tone(520+Math.min(n,12)*40,.07,"triangle",.08),tick:n=>tone(420+n*60,.05,"triangle",.06),bad:()=>tone(150,.22,"sawtooth",.07),bad2:()=>tone(250,.08,"sine",.06),end:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,"triangle",.09,i*.09)),up:()=>{[660,880].forEach((f,i)=>tone(f,.1,"triangle",.09,i*.06))},
 cue:fl=>tone(fl?760:340,.05,"sine",.04),combo:n=>{[0,1,2].forEach(i=>tone(660+i*180+Math.min(n,20)*8,.09,"triangle",.08,i*.05))}}`,
  gameJs: ["rules", "logic", "render"].map(part).join("\n"),
  drawCard: "",
  wire: { dvi: "Ô nào sáng, chạm ô đối diện qua tâm! Đề cam “đảo luật” thì chạm cùng ô. 10 level (level 10 là thử thách không ai qua nổi), 3 mạng, chuỗi đúng thành combo — nhanh tay mà vẫn phải kiềm chế!", den: "Whichever tile lights up, tap the opposite one through the center! Orange “flip” cues mean tap the same tile. 10 levels (level 10 is a challenge nobody clears), 3 lives, streaks build combos — fast hands and self-control!",
    c1: "#7fd45a", c2: "#14501f", emoji: "🐸", artKey: "reversetap",
    art: '<g><rect x="50" y="130" width="196" height="252" rx="38" fill="#2b7de0" stroke="#fff" stroke-width="8"/><rect x="266" y="130" width="196" height="252" rx="38" fill="#fdfbe9" stroke="#5f9a45" stroke-width="10"/><path d="M190 256H104M134 222L100 256L134 290" fill="none" stroke="#fff" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><path d="M342 256H428M398 222L432 256L398 290" fill="none" stroke="#2fbf6a" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><circle cx="256" cy="256" r="52" fill="#8edc5a" stroke="#2f6e14" stroke-width="9"/><circle cx="236" cy="244" r="12" fill="#fff"/><circle cx="276" cy="244" r="12" fill="#fff"/><circle cx="238" cy="246" r="6" fill="#2a3a14"/><circle cx="274" cy="246" r="6" fill="#2a3a14"/><path d="M234 272Q256 290 278 272" fill="none" stroke="#2f6e14" stroke-width="7" stroke-linecap="round"/></g>' },
  test: String.raw`window.CG={get G(){return G},get DIF(){return DIF},set DIF(v){DIF=v},CG_MAX,LVC,LAY,begin,newGame,scoreOf,parseCh,drawCard,shareText,shareLink,fnv,dayKey,dayNo,finish,tap,step,spawn,genWaves,snapP,restoreP,
 playTo(D,n){D=D||G;for(let i=0;i<n&&!D.over;i++){D.gap=0;let g=0;while(!D.cur&&g++<5)step(D,.02);if(D.over||!D.cur)break;D.cur.t=D.cur.win*.4;D.cur.w.c.forEach(q=>tap(D,q.a));step(D,.25)}return{wi:D.wi,over:D.over,score:scoreOf(D)}},
 bot(D,rt,ex){D=D||G;for(let s=0;s<60*600&&!D.over;s++){const c=D.cur;if(c&&!c.res){const nd=c.done.filter(x=>x).length,nx=c.done.indexOf(0);if(nx>=0&&c.t>=rt+nd*ex)tap(D,c.w.c[nx].a)}step(D,1/60)}return{over:D.over,reason:D.reason,wi:D.wi,lives:D.lives,ok:D.ok,tot:D.tot,score:scoreOf(D),time:D.time}},
 finishNow(D){D=D||G;D.over=true;finish(D)}};`
};
