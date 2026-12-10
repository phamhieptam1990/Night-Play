/* Bài kiểm tra: nạp trước giọng của CẢ VÒNG (mọi câu hỏi + mảnh số) ngay lúc hiện màn bật loa; vòng tròn tiến độ quanh linh vật (js/voice-load.js).
   Dùng speakTxt() của js/speak.js. Gọi warmRound() sau buildRound(). */
function warmRound(){
  if(!window.Voice || !Voice.prefetch || !window.VoiceLoad) return;
  const vi = lang === "vi", items = [];
  (bank || []).forEach(b => { try{
    const txt = speakTxt(b); if(!txt) return;
    if((subj === "tanh" ? vi : subj === "tviet" && !vi) && !b.speakLang && Voice.splitMix) Voice.splitMix(txt, vi ? "vi" : "en").forEach(s => items.push({ t: s.t, l: s.l }));
    else items.push({ t: txt, l: b.speakLang || (subj === "tanh" ? "en" : (vi ? "vi" : "en")) });
  }catch(e){} });
  if(items.length) VoiceLoad.watch(items);
}
