/* MUA KHO (vườn Toán theo lớp): kho không tự có, bé phải THU HOẠCH nông sản rồi MUA (Farm.KHO_COST). Bấm kho trên vườn hoặc nút 📦 trong bảng Chăm vườn → thẻ mua. Mua xong cảnh đổi sang đầy đủ (có kho)
   và bắt đầu tặng từng mảnh đất / cây ăn trái. Cần: garden-rewards.js (khoOn), garden-unlock.js (refreshUnlock), Farm. */
function openKhoBuy(){
  var F = window.Farm, cost = F.KHO_COST, have = F.cropTotal(), ok = have >= cost; lastFocus = document.activeElement;
  showCardH("<div class='hd'><div class='pi' style='font-size:60px'>📦</div><div><h2 id='ptitle'>Mua kho</h2><span class='chip'>🧺 " + have + "/" + cost + " nông sản</span></div></div><!--B-->" +
    "<div class='sec'><p style='margin:0 0 8px'>Trong kho có các <b>bạn linh vật</b>: mỗi bạn <b>kể truyện</b> và <b>chơi hỏi đáp</b> cùng em. Kho cũng <b>chứa nông sản</b> em thu hoạch. Có kho rồi, Bác Rễ còn tặng thêm đất, cây ăn trái và bạn vật nuôi.</p>" +
    "<div class='bar" + (ok ? " full" : "") + "'><i style='width:" + Math.min(100, have / cost * 100) + "%'></i></div><p class='sm'>" + (ok ? "Đủ nông sản rồi! Bấm mua nhé." : "Còn thiếu " + (cost - have) + " nông sản. Gieo hạt, chăm cây rồi thu hoạch thêm nhé!") + "</p></div>" +
    "<div class='acts'><button class='btn g' type='button' id='cl'>Để sau</button><button class='btn' type='button' id='kb'" + (ok ? "" : " disabled") + ">📦 Mua kho (" + cost + " 🧺)</button></div>");
  var b = document.getElementById("kb"); if(b) b.onclick = function(){
    var r = F.buyKho(); if(!r.ok){ toast("Chưa đủ nông sản, thu hoạch thêm nhé!"); return; }
    closeCard(); var n = document.getElementById("nCrop"); if(n) n.textContent = F.cropTotal();
    curPhase = null; if(typeof setPhase === "function") setPhase(PHASE, true);   /* đổi sang cảnh có kho */
    var done = function(){ if(typeof refreshUnlock === "function") refreshUnlock(true); };
    if(window.UnlockFx) UnlockFx.celebrate({ emoji: "📦", title: "Em đã mua kho!", done: done }); else { toast("📦 Em đã mua kho!"); done(); }
  };
}
document.addEventListener("click", function(e){
  if(typeof khoOn !== "function" || khoOn()) return; var t = e.target.closest && e.target.closest(".bld, #gdBuyKho");
  if(!t || (t.classList.contains("bld") && t.dataset.n !== "Kho nông sản")) return;
  e.preventDefault(); e.stopPropagation(); if(typeof closeMn === "function") closeMn(); openKhoBuy();
}, true);
