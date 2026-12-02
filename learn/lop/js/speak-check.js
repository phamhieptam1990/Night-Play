/* "NÓI THEO MẪU" có chấm phát âm nhẹ (màn k:"speak" trong bài học).
   Trường màn:  { k:"speak", t:"lời dẫn tiếng Việt", say:"Hello! I am Nam.", art:"👋" }
   Cách chạy: bé nghe mẫu (🔊), bấm 🎤 nói lại; Web Speech API (SpeechRecognition, en-US) nhận chữ, so từ với câu mẫu
   (chữ thường, bỏ dấu câu, mở rộng "I'm" -> "i am", số -> chữ), cho 1–3 sao + lời khuyến khích; từ nào bé nói thiếu được tô đỏ.
   RƠI VỀ êm: không có SpeechRecognition (nhiều Safari/iPhone, Firefox), bé từ chối mic, máy không có mic -> hiện nút
   "Em đã nói rồi" để bé tự đánh giá, không báo lỗi gắt. Nút Tiếp luôn bật: nói là phần luyện thêm, không bao giờ chặn bài.
   QUYỀN RIÊNG TƯ: mã của ta KHÔNG ghi âm, KHÔNG lưu và KHÔNG gửi âm thanh lên máy chủ nào của ta; chỉ nhận chuỗi chữ kết quả
   trong bộ nhớ rồi bỏ. (Lưu ý trung thực: bộ nhận giọng có sẵn của một số trình duyệt, vd Chrome, có thể tự xử lý ở dịch vụ
   của hãng trình duyệt; đó là việc của trình duyệt, ta không kiểm soát. Trình duyệt luôn hỏi quyền mic trước khi nghe.)
   Hàm thuần LearnSpeak.score(mẫu, nghe) dùng được trong Node để kiểm thử. */
(function(root){
  "use strict";
  const CON={"i'm":"i am","you're":"you are","he's":"he is","she's":"she is","it's":"it is","we're":"we are","they're":"they are","that's":"that is",
    "what's":"what is","where's":"where is","who's":"who is","let's":"let us","isn't":"is not","aren't":"are not","don't":"do not","doesn't":"does not",
    "can't":"can not","cannot":"can not","didn't":"did not","wasn't":"was not","i'll":"i will","i'd":"i would"};
  const NUM={"0":"zero","1":"one","2":"two","3":"three","4":"four","5":"five","6":"six","7":"seven","8":"eight","9":"nine","10":"ten","11":"eleven","12":"twelve"};
  function words(s){
    s=String(s||"").toLowerCase().replace(/[‘’`]/g,"'").replace(/[^a-z0-9' ]+/g," ").replace(/\s+/g," ").trim();
    return s.split(" ").filter(Boolean).map(w=>CON[w]||w).join(" ").split(" ").filter(Boolean).map(w=>NUM[w]||w);
  }
  /* LCS theo từ: bé nói đúng thứ tự mới được tính trọn; trả {ratio, hit:[true/false cho từng từ mẫu]} */
  function lcs(a,b){
    const n=a.length,m=b.length,d=[]; for(let i=0;i<=n;i++){d.push(new Array(m+1).fill(0));}
    for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)d[i][j]=a[i-1]===b[j-1]?d[i-1][j-1]+1:Math.max(d[i-1][j],d[i][j-1]);
    const hit=new Array(n).fill(false); let i=n,j=m;
    while(i>0&&j>0){ if(a[i-1]===b[j-1]){hit[i-1]=true;i--;j--;} else if(d[i-1][j]>=d[i][j-1]) i--; else j--; }
    return {ratio:n?d[n][m]/n:0,hit};
  }
  /* chấm một chuỗi nghe được; nhiều phương án (alternatives) thì lấy phương án tốt nhất. stars: 0 (chưa khớp) | 1 | 2 | 3 */
  function score(target,heard){
    const T=words(target), list=Array.isArray(heard)?heard:[heard]; let best={ratio:0,hit:T.map(()=>false),heard:""};
    list.forEach(h=>{ const H=words(h); if(!H.length) return; const r=lcs(T,H);
      r.ratio*=Math.min(1,T.length/Math.max(H.length,1)+0.15);   /* nói thừa nhiều từ thì giảm nhẹ */
      if(r.ratio>best.ratio||!best.heard) best={ratio:Math.min(1,r.ratio),hit:r.hit,heard:H.join(" ")}; });
    const r=best.ratio, stars=r>=0.85?3:r>=0.6?2:r>=0.3?1:0;
    return {stars,ratio:r,words:T,hit:best.hit,heard:best.heard};
  }
  const MSG=["Chưa nghe rõ lắm. Em nghe mẫu rồi thử lại nhé!",
    "Cố lên! Em đã nói được một phần rồi.","Giỏi lắm! Gần giống mẫu rồi.","Tuyệt vời! Em nói rất chuẩn! 🎉"];
  const SR=root.SpeechRecognition||root.webkitSpeechRecognition;
  function mk(tag,cls,txt){ const e=document.createElement(tag); if(cls) e.className=cls; if(txt!==undefined) e.textContent=txt; return e; }
  /* dựng màn nói. env: {sayEn, setNext, mood, ding}; nl: nhãn nút Tiếp */
  function mount(env,stage,s,nl){
    const card=mk("div","spk-card"), line=mk("div","spk-line"), res=mk("div","spk-res"), msg=mk("div","spk-msg");
    const listen=mk("button","spk-ear","🔊 Nghe mẫu"), mic=mk("button","spk-mic","🎤 Bấm và nói"), self=mk("button","spk-self","Em đã nói rồi ✓");
    listen.type=mic.type=self.type="button"; mic.setAttribute("aria-label","Bấm để nói"); self.hidden=true;
    const spans=words(s.say).map(w=>mk("span","spk-w",w)); spans.forEach(x=>line.appendChild(x));
    const row=mk("div","spk-row"); row.appendChild(listen); row.appendChild(mic);
    card.appendChild(line); card.appendChild(row); card.appendChild(res); card.appendChild(msg); card.appendChild(self); stage.appendChild(card);
    env.setNext(true,nl);   /* không bao giờ chặn bài */
    let rec=null, busy=false, tries=0;
    listen.onclick=()=>{ env.sayEn(s.say); };
    function showStars(n){ res.textContent=n?"⭐".repeat(n)+"☆".repeat(3-n):""; res.className="spk-res"+(n?" on":""); }
    function fallback(note,off){ self.hidden=false; mic.classList.remove("on"); if(!SR||off) mic.disabled=true;   /* off: bị từ chối/không có mic -> khoá nút, khỏi hỏi lại */
      mic.textContent=(SR&&!off)?"🎤 Thử nói lại":"🎤 Chưa dùng được micro"; if(note) msg.textContent=note; }
    self.onclick=()=>{ self.hidden=true; showStars(2); msg.textContent="Em nói được rồi! Giỏi lắm! (Em tự chấm)"; env.mood("happy"); env.ding("ok"); };
    if(!SR){ fallback("Máy này chưa nghe được giọng nói. Em nghe mẫu rồi nói to lên, xong bấm “Em đã nói rồi” nhé!"); return; }
    card.appendChild(mk("div","spk-note","🔒 Máy chỉ nghe khi em bấm 🎤. Bài học không ghi âm, không lưu giọng em. "+
      "(Phụ huynh: một số trình duyệt như Chrome có thể gửi âm thanh tới dịch vụ nhận giọng của hãng trình duyệt; Học Vui thì không.)"));
    mic.onclick=()=>{
      if(busy){ try{rec.stop();}catch(e){} return; }
      try{ rec=new SR(); rec.lang="en-US"; rec.interimResults=false; rec.maxAlternatives=3; rec.continuous=false; }
      catch(e){ fallback("Chưa bật được micro. Em nói to rồi bấm “Em đã nói rồi” nhé!"); return; }
      busy=true; mic.classList.add("on"); mic.textContent="🎤 Đang nghe… nói đi em!"; msg.textContent=""; showStars(0);
      let got=false;
      rec.onresult=ev=>{ got=true; const alts=[]; const r=ev.results[0]; for(let i=0;i<r.length;i++) alts.push(r[i].transcript);
        const sc=score(s.say,alts); tries++; spans.forEach((x,i)=>{ x.className="spk-w "+(sc.hit[i]?"ok":"miss"); });
        showStars(sc.stars); msg.textContent=MSG[sc.stars]+(sc.heard?"  (Máy nghe: “"+sc.heard+"”)":"");
        if(sc.stars>=2){ env.mood("happy"); env.ding("ok"); } if(sc.stars===0&&tries>=2) self.hidden=false; };
      rec.onerror=ev=>{ got=true; const e=ev&&ev.error;
        if(e==="not-allowed"||e==="service-not-allowed"||e==="audio-capture"||e==="language-not-supported")
          fallback("Em chưa cho dùng micro (hoặc máy không có micro). Không sao! Nói to rồi bấm “Em đã nói rồi” nhé.",true);
        else if(e==="no-speech"){ msg.textContent="Chưa nghe thấy giọng em. Bấm 🎤 rồi nói to hơn nhé!"; if(++tries>=2) self.hidden=false; }
        else if(e!=="aborted") fallback("Mạng hoặc máy đang bận. Em thử lại, hoặc bấm “Em đã nói rồi”."); };
      rec.onend=()=>{ busy=false; mic.classList.remove("on"); if(!mic.disabled&&mic.textContent.indexOf("Đang")===0) mic.textContent="🎤 Nói lại";
        if(!got&&!msg.textContent) msg.textContent="Chưa nghe thấy gì. Thử lại nhé!"; };
      try{ rec.start(); }catch(e){ busy=false; fallback("Chưa bật được micro. Em nói to rồi bấm “Em đã nói rồi” nhé!"); return; }
      const w=setInterval(()=>{ if(!busy){ clearInterval(w); } else if(!card.isConnected){ clearInterval(w); try{rec.abort();}catch(e){} } },400);   /* sang màn khác -> tắt micro */
    };
  }
  const API={score,words,mount,supported:!!SR};
  if(typeof module!=="undefined"&&module.exports) module.exports=API;
  root.LearnSpeak=API;
})(typeof window!=="undefined"?window:globalThis);
