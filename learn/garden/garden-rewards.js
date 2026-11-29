/* QUÀ GẮN BÀI HỌC / KIỂM TRA (vườn Toán theo lớp): mỗi BÀI HỌC học xong → tặng vật nuôi; mỗi BÀI KIỂM TRA qua (>= 3 sao) → tặng mảnh đất cây ăn trái + 1 hạt giống. Không tính ⭐ chung nữa.
   Mức xây (nhà, ruộng, kho, ao) đi theo số bài học + kiểm tra (LearnSlot.buildN). Đổi số quà mỗi bài ở RW. Chỉ áp dụng cho vườn có ngăn (lớp × môn Toán); vườn cũ giữ cách tính theo ⭐.
   rewardOn() · rewardCounts() → { trees, animals } · rewardEvents() → [{ id, kind: "l"|"t", name }] (các bài đã xong, theo thứ tự chủ đề). */
var RW = { animalsPerLesson: 3, plotsPerTest: 3, minStage: 7, animalsAfterPlots: 3 };   /* minStage 7: có ao rồi mới tặng đất/cây (kho còn phải mua); chuồng + vật nuôi sau khi đã có >= animalsAfterPlots mảnh đất */
function rewardOn(){ var p = window.LearnSlot && LearnSlot.id && LearnSlot.parts && LearnSlot.parts(); return !!(p && p.subj === "toan" && window.LearnPath); }
function rewardEvents(){
  if(!rewardOn()) return []; var p = LearnSlot.parts(), out = [];
  LearnPath.topics(p.subj, p.grade).forEach(function(t){ var r = LearnPath.get(p.grade, p.subj, t.id);
    if(r.l) out.push({ id: "l:" + t.id, kind: "l", name: t.name }); if(r.b >= 3) out.push({ id: "t:" + t.id, kind: "t", name: t.name }); });
  return out;
}
function rewardCounts(){
  if(!rewardOn()) return null; var ev = rewardEvents(), L = 0, T = 0; ev.forEach(function(e){ if(e.kind === "l") L++; else T++; });
  return { trees: T * RW.plotsPerTest, animals: L * RW.animalsPerLesson, lessons: L, tests: T };
}
/* kho đã mua chưa (vườn cũ: luôn có). Đất/cây ăn trái chỉ tặng SAU KHI MUA KHO; chuồng + vật nuôi sau đó nữa (đã có vài mảnh đất cây). */
function khoOn(){ return !rewardOn() || !window.Farm || Farm.hasKho(); }
function animalsGate(rcTrees){ return !rewardOn() || (khoOn() && rcTrees >= RW.animalsAfterPlots); }
