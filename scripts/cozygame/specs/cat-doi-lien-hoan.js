/* Cắt Đôi Liên Hoàn — cắt ĐÔI một cái bánh ĐÚNG GIỮA (1/2), rồi cắt đôi tiếp NỬA CÒN LẠI (1/4, 1/8, 1/16…); phần cắt rời xếp vào khay ghi phân số, phần còn lại trượt vào giữa khung (không phóng to).
   Lệch quá dung sai = mất 1 trong 3 mạng. 10 level hữu hạn (dung sai hẹp dần (và tính theo từng phần đang cắt), bỏ vạch giữa, giới hạn giây, lưỡi rung; level 10 phi nhân). Mã client ở scripts/cozygame/parts/cat-doi-lien-hoan/*.js (luật + sinh đề, vòng chơi, vẽ). */
const fs = require("fs"), path = require("path");
const part = f => fs.readFileSync(path.join(__dirname, "..", "parts", "cat-doi-lien-hoan", f + ".js"), "utf8");
module.exports = {
  id: "cat-doi-lien-hoan", prefix: "cd", title: { vi: "Cắt Đôi Liên Hoàn", en: "Chain Halves" }, maxScore: 3000,
  hero: "🦀✂️", deco: ["🍰", "✂️", "🧀", "🍞"],
  types: [["🍰", "Cắt đôi", "Halving"], ["⏱️", "Đua giờ", "Time race"], ["🙈", "Không vạch", "No guide"], ["🌀", "Lưỡi rung", "Shaky blade"]],
  catalog: [["basic", "Bàn Bếp", "Kitchen", "🍰"], ["jade", "Ngọc Bích", "Jade", "💎"], ["neon", "Laser Neon", "Neon laser", "⚡"], ["wood", "Xưởng Mộc", "Woodshop", "🪵"]],
  rootCss: `:root{--bg:#fbeedb;--panel:#ffffff;--ink:#3b2210;--muted:#7c5a3a;--accent:#d2561f;--on:#ffffff;--good:#1a9a55;--bad:#d23b3b;--line:#ecd0a6;--pbg:linear-gradient(#f8dcae,#fff4e2);--field:#fff4e2;--field2:#f2d8a8;
 --display:var(--font);--body:var(--font)}
:root[data-theme="dark"]{--bg:#25150a;--panel:#3a2412;--ink:#fdebd2;--muted:#d4b088;--accent:#ff8a4d;--on:#2a1204;--good:#3ddc84;--bad:#ff6b6b;--line:#5e3d1e;--pbg:linear-gradient(#3e2712,#25150a);--field:#2e1d0e;--field2:#4a3018}`,
  extraCss: `canvas#cv{cursor:ew-resize;border:0;background:transparent;box-shadow:none;touch-action:none;user-select:none;-webkit-user-select:none}#lvs{margin:0}.tys{grid-template-columns:repeat(4,1fr)}`,
  gameHtml: `{{STATS}}
    <div id="cvw"><canvas id="cv"></canvas></div>
    {{HINT}}`,
  consts: `const NICE=1500,CONF=["🍰","⭐","🎉"];`,
  i18n: {
    vi: { sub: "Cắt đôi cái bánh ĐÚNG GIỮA, rồi cắt đôi tiếp nửa còn lại, rồi nửa của nửa… 1/2, 1/4, 1/8! Phần càng nhỏ càng khó cắt chuẩn, lệch nhiều là mất mạng.",
      note: "Mỗi ngày cả nước cùng một miếng bánh · khoe điểm để rủ bạn bè thử", sc: "Điểm", lv: "Mạng", wv: "Nhát", tm: "Giờ", ex: "Combo", scL: "Điểm", perf: "Chuẩn!",
      hint0: "Đặt ngón ở đâu cũng được rồi kéo: lưỡi dao đi theo. Nhả tay để cắt ĐÚNG GIỮA phần đang cắt (mũi tên đỏ chỉ giữa); phần cắt rời xuống khay, phần còn lại vào giữa để cắt tiếp. Lệch quá dung sai ± là mất 1 mạng.",
      hint1: "Đua giờ: cắt đôi liên hoàn đủ các nhát trước khi đồng hồ về 0. Vẫn phải cắt đúng giữa — cắt ẩu là mất mạng.",
      hint2: "Không vạch: không có mũi tên chỉ giữa. Nhìn kỹ hai đầu miếng bánh và canh bằng mắt!",
      hint3: "Lưỡi rung: lưỡi dao run qua lại, nhả tay đúng lúc nó lướt qua giữa nhé.",
      end: "Hết lượt!", win: "Cắt xong rồi! 🎉", lives: "Hết mạng!", time: "Hết giờ!", endS: "Bạn đạt {n} điểm", rt: ["Tập sự", "Tay dao ổn", "Tay dao khéo", "Cao thủ", "Bậc thầy cắt đôi"],
      tx: "✂️ Cắt Đôi Liên Hoàn · {t}\nMình được {n} điểm!\n{l}", ask: "Bạn cắt đúng giữa giỏi hơn mình không?",
      lockP: "Loại Đua giờ, Không vạch, Lưỡi rung và 3 giao diện (Ngọc Bích, Laser Neon, Xưởng Mộc) là của Night Pass. Dùng thử 1 ván mỗi ngày hoặc mở khoá tất cả.",
      chP: "Bạn bè được {s} điểm với đúng miếng bánh này. Bạn cắt chuẩn hơn không?", rankHint: "Chơi “Thử thách hôm nay” để lên bảng điểm nhé!",
      tut: "Kéo để đặt lưỡi dao, nhả tay để cắt ĐÔI đúng giữa — rồi cắt tiếp nửa còn lại nhé!" },
    en: { sub: "Cut the cake in half dead CENTER, then halve the remaining half, then half of that… 1/2, 1/4, 1/8! The smaller the piece, the harder to cut true — big misses cost lives.",
      note: "Everyone gets the same cake each day · share your score to dare friends", sc: "Score", lv: "Lives", wv: "Cut", tm: "Time", ex: "Combo", scL: "Score", perf: "Perfect!",
      hint0: "Put your finger anywhere and drag: the blade follows. Release to cut the current piece dead center (red arrows mark it); the cut-off part drops into the tray and the rest slides to the middle for the next cut. Missing by more than ± costs a life.",
      hint1: "Time race: finish the whole chain of halvings before the clock hits 0. You still need centered cuts — sloppy cuts cost lives.",
      hint2: "No guide: no arrows marking the middle. Eyeball the ends of the piece!",
      hint3: "Shaky blade: the blade jitters side to side — release just as it sweeps past the middle.",
      end: "Game over!", win: "All cut! 🎉", lives: "Out of lives!", time: "Time's up!", endS: "You scored {n}", rt: ["Rookie", "Steady knife", "Skilled knife", "Expert", "Halving master"],
      tx: "✂️ Chain Halves · {t}\nI scored {n}!\n{l}", ask: "Can you cut closer to the middle than me?",
      lockP: "Time race, No guide, Shaky blade and 3 themes (Jade, Neon laser, Woodshop) are for Night Pass. Try one round a day or unlock everything.",
      chP: "A friend scored {s} on this exact cake. Can you cut it cleaner?", rankHint: "Play “Today's challenge” to make the leaderboard!",
      tut: "Drag to place the blade, release to cut in half dead center — then halve what is left!" }
  },
  sfx: `{ok:n=>tone(520+Math.min(n,12)*40,.07,"triangle",.08),tick:n=>tone(420+n*60,.05,"triangle",.06),bad:()=>tone(150,.22,"sawtooth",.07),bad2:()=>tone(250,.08,"sine",.06),end:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,"triangle",.09,i*.09)),up:()=>{[660,880].forEach((f,i)=>tone(f,.1,"triangle",.09,i*.06))},
 chuan:n=>{[0,1,2].forEach(i=>tone(880+i*220+Math.min(n,20)*8,.09,"triangle",.08,i*.05))}}`,
  gameJs: ["rules", "logic", "render"].map(part).join("\n"),
  drawCard: "",
  wire: { dvi: "Cắt đôi cái bánh ĐÚNG GIỮA rồi cắt tiếp nửa còn lại: 1/2, 1/4, 1/8… liên hoàn, phần càng nhỏ càng khó! 10 level (level 10 là thử thách không ai qua nổi), 3 mạng, combo — canh thật chuẩn, lệch là mất mạng!", den: "Halve the cake dead center, then keep halving what is left: 1/2, 1/4, 1/8… the smaller, the harder! 10 levels (level 10 is a challenge nobody clears), 3 lives, combos — aim true, big misses cost lives!",
    c1: "#ffb86b", c2: "#7a3a14", emoji: "✂️", artKey: "chainhalves",
    art: '<g><rect x="96" y="150" width="320" height="212" rx="34" fill="#f0c987" stroke="#8a5a2b" stroke-width="10"/><rect x="96" y="150" width="320" height="60" rx="30" fill="#fff3d6"/><path d="M256 110V402" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M256 110V402" stroke="#b9c6d8" stroke-width="4" stroke-linecap="round"/><path d="M244 120L256 96L268 120Z" fill="#e04848"/><path d="M244 392L256 416L268 392Z" fill="#e04848"/><circle cx="176" cy="268" r="18" fill="#e8454f"/><circle cx="332" cy="288" r="14" fill="#e8454f"/></g>' },
  test: String.raw`window.CD={get G(){return G},get DIF(){return DIF},set DIF(v){DIF=v},CD_MAX,LVC,begin,newGame,scoreOf,parseCh,drawCard,shareText,shareLink,fnv,dayKey,dayNo,finish,genRounds,cut,step,startRound,snapP,restoreP,bladeAt,rectOf,tolOf,
 playTo(D,n){D=D||G;for(let i=0;i<n&&!D.over;i++){D.rd.b=.5;D.time=0;cut(D);step(D,1)}return{ri:D.ri,over:D.over,score:scoreOf(D)}},
 bot(D,sd){D=D||G;const R=sub(D.seed,99);for(let s=0;s<60*900&&!D.over;s++){if(D.rd&&!D.an){const e=(R()-.5)*2*sd;D.wob=0;D.rd.b=.5+e;cut(D)}step(D,1/60)}return{over:D.over,reason:D.reason,ri:D.ri,lives:D.lives,ok:D.ok,score:scoreOf(D)}},
 finishNow(D){D=D||G;D.over=true;finish(D)}};`
};
