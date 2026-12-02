/* Chia Ruộng — chia mảnh ruộng thành các vùng liền nhau, MỖI VÙNG ĐÚNG n ô (kiểu "Precision"). Kéo ngón tay qua các ô để vẽ vùng, chạm vùng để xoá. Có 3 độ khó + lên level.
   Mã client nằm ở scripts/cozygame/parts/chia-ruong/*.js (bàn + sinh đề, luật chơi, vẽ) và được ghép vào gameJs khi sinh. */
const fs = require("fs"), path = require("path");
const part = f => fs.readFileSync(path.join(__dirname, "..", "parts", "chia-ruong", f + ".js"), "utf8");
module.exports = {
  id: "chia-ruong", prefix: "cr", title: { vi: "Chia Ruộng", en: "Field Split" }, maxScore: 8000,
  hero: "🌾🐄", deco: ["🌾", "🐄", "🌻", "🦆"],
  types: [["🌾", "Cổ điển", "Classic"], ["⏱️", "Đua giờ", "Time race"], ["✋", "Ít nước", "Few moves"], ["🔄", "Xoay bàn", "Spinning field"]],
  catalog: [["basic", "Giấy Ruộng", "Paper field", "🌾"], ["terrace", "Ruộng Bậc Thang", "Rice terraces", "⛰️"], ["ink", "Thuỷ Mặc", "Ink wash", "🖌️"], ["glow", "Đồng Đom Đóm", "Firefly field", "✨"]],
  rootCss: `:root{--bg:#fbf1da;--panel:#ffffff;--ink:#3a2410;--muted:#7b5b3a;--accent:#c0661a;--on:#ffffff;--good:#1a9a55;--bad:#d23b3b;--line:#ecd6a8;--pbg:linear-gradient(#f9e3b4,#fff6e2);--field:#fff7e6;--field2:#f2dcaa;
 --display:var(--font);--body:var(--font)}
:root[data-theme="dark"]{--bg:#1d1308;--panel:#33220f;--ink:#fdeed2;--muted:#d2b183;--accent:#ffa24d;--on:#2a1604;--good:#3ddc84;--bad:#ff6b6b;--line:#5a3d1c;--pbg:linear-gradient(#3a2610,#1d1308);--field:#2a1b0b;--field2:#43301a}`,
  extraCss: `canvas#cv{cursor:crosshair;border:0;background:transparent;box-shadow:none;touch-action:none}#crBar{flex:none;gap:2cqw}#crBar .btn{flex:1;min-width:0;white-space:nowrap;padding-left:2cqw;padding-right:2cqw}#lvs{margin:0}.tys{grid-template-columns:repeat(4,1fr)}`,
  gameHtml: `{{STATS}}
    <div id="cvw"><canvas id="cv"></canvas></div>
    <div class="row" id="crBar"><button class="btn alt" id="crH" type="button"></button><button class="btn alt" id="crU" type="button"></button></div>
    {{HINT}}`,
  consts: `const NICE=700,CONF=["🌾","⭐","🎉"];`,
  i18n: {
    vi: { sub: "Chia mảnh ruộng thành các vùng liền nhau, MỖI VÙNG ĐÚNG số ô quy định. Kéo ngón tay qua các ô để vẽ vùng — phủ kín ruộng càng nhanh càng nhiều điểm!",
      note: "Mỗi ngày cả nước cùng một mảnh ruộng · khoe điểm để rủ bạn bè thử", sc: "Điểm", tm: "Giờ", ex: "Vùng còn", scL: "Điểm",
      hint0: "Kéo qua các ô kề nhau để vẽ một vùng đúng {n} ô (được rẽ nhánh để ra hình chữ T, dấu cộng…). Chạm vào vùng đã vẽ để xoá. Phủ kín mọi ô!",
      hint1: "Đua giờ: chia xong trước khi hết giờ. Xoá vùng bị trừ 2 giây, làm lại cả ruộng trừ 4 giây. Mỗi vùng đúng {n} ô!",
      hint2: "Ít nước: số nét vẽ và lần xoá có hạn (✋ là số còn lại). Nghĩ kỹ trước khi kéo — mỗi vùng đúng {n} ô!",
      hint3: "Xoay bàn: cứ 25 giây mảnh ruộng xoay 90°. Nhìn lại hình rồi vẽ tiếp — mỗi vùng đúng {n} ô!",
      end: "Hết lượt!", win: "Chia xong ruộng! 🎉", time: "Hết giờ!", moves: "Hết nước!", endS: "Bạn đạt {n} điểm", rt: ["Tập sự", "Mắt tinh", "Tay khéo", "Cao thủ", "Bậc thầy chia ruộng"],
      tx: "🌾 Chia Ruộng · {t}\nMình được {n} điểm!\n{l}", ask: "Bạn chia ruộng khéo hơn mình không?",
      lockP: "Loại Đua giờ, Ít nước, Xoay bàn và 3 giao diện (Ruộng Bậc Thang, Thuỷ Mặc, Đồng Đom Đóm) là của Night Pass. Dùng thử 1 ván mỗi ngày hoặc mở khoá tất cả.",
      chP: "Bạn bè được {s} điểm với đúng mảnh ruộng này. Bạn chia khéo hơn không?", rankHint: "Chơi “Thử thách hôm nay” để lên bảng điểm nhé!",
      tut: "Kéo ngón tay qua các ô kề nhau để vẽ một vùng — mỗi vùng phải đủ số ô ghi ở trên!", hint: "Gợi ý", redo: "Làm lại", rule: "Mỗi vùng đúng {n} ô", rulem: "Ghép đúng các hình trong khay", hintm: "Kéo qua các ô kề nhau để vẽ vùng KHỚP một hình trong khay (cỡ khác nhau, rẽ nhánh được). Chạm vào vùng đã vẽ để xoá. Phủ kín mọi ô!", rot: "🔄 Ruộng xoay rồi!", shp: "Đề có khay hình: chỉ ghép đúng các hình trong khay (xoay/lật được), mỗi hình dùng đủ số lần.", badshape: "Hình này không có trong khay!", sets: "{n}/{k} vùng",
      sk: { basic: ["Giấy Ruộng", "Paper field"], terrace: ["Ruộng Bậc Thang", "Rice terraces"], ink: ["Thuỷ Mặc", "Ink wash"], glow: ["Đồng Đom Đóm", "Firefly field"] } },
    en: { sub: "Split the field into connected regions, EACH with exactly the given number of cells. Drag across cells to draw a region — fill the field fast for more points!",
      note: "Everyone gets the same field each day · share your score to dare friends", sc: "Score", tm: "Time", ex: "Left", scL: "Score",
      hint0: "Drag across neighbouring cells to draw a region of exactly {n} cells (you may branch to make T or plus shapes). Tap a region to erase it. Cover every cell!",
      hint1: "Time race: finish before time runs out. Erasing a region costs 2 s, clearing the field costs 4 s. Each region is exactly {n} cells!",
      hint2: "Few moves: strokes and erases are limited (✋ is how many you have left). Think before you drag — each region is exactly {n} cells!",
      hint3: "Spinning field: every 25 seconds the field turns 90°. Look again, then keep drawing — each region is exactly {n} cells!",
      end: "Game over!", win: "Field split! 🎉", time: "Time's up!", moves: "Out of moves!", endS: "You scored {n}", rt: ["Rookie", "Sharp eyes", "Skilled hands", "Expert", "Field-splitting master"],
      tx: "🌾 Field Split · {t}\nI scored {n}!\n{l}", ask: "Can you split the field better than me?",
      lockP: "Time race, Few moves, Spinning field and 3 themes (Rice terraces, Ink wash, Firefly field) are for Night Pass. Try one round a day or unlock everything.",
      chP: "A friend scored {s} on this exact field. Can you do better?", rankHint: "Play “Today's challenge” to make the leaderboard!",
      tut: "Drag across neighbouring cells to draw a region — each one needs the number of cells shown above!", hint: "Hint", redo: "Reset", rule: "Each region = {n} cells", rulem: "Fit the shapes from the tray", hintm: "Drag across neighbouring cells to draw a region that MATCHES a shape in the tray (different sizes, branching allowed). Tap a region to erase it. Cover every cell!", rot: "🔄 The field turned!", shp: "This field has a tray of shapes: only use those shapes (turn/flip allowed), each as many times as shown.", badshape: "That shape is not in the tray!", sets: "{n}/{k} regions",
      sk: { basic: ["Paper field", "Paper field"], terrace: ["Rice terraces", "Rice terraces"], ink: ["Ink wash", "Ink wash"], glow: ["Firefly field", "Firefly field"] } }
  },
  sfx: `{ok:()=>tone(620,.06,"triangle",.08),tick:n=>tone(420+n*60,.05,"triangle",.06),bad:()=>tone(150,.22,"sawtooth",.07),bad2:()=>tone(250,.08,"sine",.06),end:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,"triangle",.09,i*.09)),combo:n=>{const b=440*Math.pow(1.122,Math.min(n,10));[0,1,2].forEach(i=>tone(b*(1+i*.25),.1,"triangle",.09,i*.05))},up:()=>{[660,880].forEach((f,i)=>tone(f,.1,"triangle",.09,i*.06))}}`,
  gameJs: ["board", "fixed", "logic", "render"].map(part).join("\n"),
  drawCard: "",
  wire: { dvi: "Chia mảnh ruộng thành các vùng liền nhau, mỗi vùng đúng số ô quy định: kéo ngón tay qua các ô để vẽ. 3 độ khó + lên level, phủ kín ruộng càng nhanh càng nhiều điểm!", den: "Split the field into connected regions, each with exactly the given number of cells: drag across cells to draw. 3 difficulty levels plus level-ups — fill the field fast for more points!",
    c1: "#f2b441", c2: "#7a3b12", emoji: "🌾", artKey: "fieldsplit",
    art: '<g><path d="M96 112H336V192H416V432H256V352H176V272H96Z" transform="translate(0 12)" fill="#3a1a08" opacity=".35"/><rect x="96" y="112" width="80" height="80" fill="#2fa593" stroke="#1b1410" stroke-opacity=".35" stroke-width="3"/><rect x="176" y="112" width="80" height="80" fill="#2fa593" stroke="#1b1410" stroke-opacity=".35" stroke-width="3"/><rect x="96" y="192" width="80" height="80" fill="#2fa593" stroke="#1b1410" stroke-opacity=".35" stroke-width="3"/><rect x="256" y="112" width="80" height="80" fill="#e9694a" stroke="#1b1410" stroke-opacity=".35" stroke-width="3"/><rect x="256" y="192" width="80" height="80" fill="#e9694a" stroke="#1b1410" stroke-opacity=".35" stroke-width="3"/><rect x="336" y="192" width="80" height="80" fill="#e9694a" stroke="#1b1410" stroke-opacity=".35" stroke-width="3"/><rect x="176" y="192" width="80" height="80" fill="#ee7b8d" stroke="#1b1410" stroke-opacity=".35" stroke-width="3"/><rect x="176" y="272" width="80" height="80" fill="#ee7b8d" stroke="#1b1410" stroke-opacity=".35" stroke-width="3"/><rect x="256" y="272" width="80" height="80" fill="#ee7b8d" stroke="#1b1410" stroke-opacity=".35" stroke-width="3"/><rect x="336" y="272" width="80" height="80" fill="#44c4e6" stroke="#1b1410" stroke-opacity=".35" stroke-width="3"/><rect x="256" y="352" width="80" height="80" fill="#44c4e6" stroke="#1b1410" stroke-opacity=".35" stroke-width="3"/><rect x="336" y="352" width="80" height="80" fill="#44c4e6" stroke="#1b1410" stroke-opacity=".35" stroke-width="3"/><path d="M96 112H336V192H416V432H256V352H176V272H96Z" fill="none" stroke="#1b1410" stroke-width="14" stroke-linejoin="round"/></g><text x="216" y="170" font-size="58" text-anchor="middle">🌾</text>' },
  test: String.raw`window.CR={skey,FIX,fixField,set DIF(v){DIF=v},get DIF(){return DIF},CR_MAX,loseNow,get G(){return G},PF,LVC,begin,newGame,scoreOf,parseCh,drawCard,shareText,shareLink,fnv,dayKey,dayNo,finish,strokeStart,strokeMove,strokeEnd,clearAll,useHint,genField,doneCount,
 playTo(D,n){D=D||G;for(let i=0;i<n&&i<D.sol.length;i++){const s=D.sol[i];if(s.some(c=>D.reg[c]>=0))continue;strokeStart(D,s[0]);for(let j=1;j<s.length;j++)strokeMove(D,s[j]);strokeEnd(D)}return{done:doneCount(D),over:D.over,score:scoreOf(D)}},
 solve(D){D=D||G;this.playTo(D,D.sol.length);return{over:D.over,reason:D.reason,score:scoreOf(D)}},
 finishNow(D){D=D||G;D.over=true;finish(D)}};`
};
