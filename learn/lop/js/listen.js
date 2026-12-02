/* "NGHE THẬT" cho câu chọn (k:"choose" hoặc câu thử cùng) trong bài học.
   Trường mới (tùy chọn, tương thích ngược): listen
     listen:"Hello!"  -> chữ tiếng Anh cần đọc; trong đề chữ này bị ẩn
     listen:true      -> đọc chính chữ của đề (t / q) rồi ẩn nó
   Bé thấy nút 🔊 lớn + "Nghe và chọn", chạm nút để nghe lại, chọn đáp án; xong mới hiện chữ.
   Câu không có listen giữ nguyên như cũ. */
(function(){
  "use strict";
  const LL={};
  LL.text=function(s,title){ if(!s||!s.listen) return ""; return typeof s.listen==="string"?s.listen:(title||""); };
  /* dựng nút nghe; trả {reveal} để gọi khi bé đã trả lời. env: {sayEn, bub, stage, hearLabel} */
  LL.mount=function(env,en){
    const b=document.createElement("button"); b.type="button"; b.className="lsn-btn"; b.setAttribute("aria-label","Nghe lại");
    b.innerHTML='<span class="lsn-ic">🔊</span><span class="lsn-tx">Nghe và chọn</span>';
    b.onclick=function(){ env.sayEn(en); b.classList.remove("pulse"); void b.offsetWidth; b.classList.add("pulse"); };
    env.stage.appendChild(b); env.bub.textContent="Nghe và chọn đáp án đúng nhé!";
    setTimeout(function(){ env.sayEn(en); },350);
    return { reveal:function(){ if(b.dataset.r) return; b.dataset.r="1"; b.querySelector(".lsn-tx").textContent=en; b.classList.add("shown"); } };
  };
  window.LearnListen=LL;
})();
