/* Nhiệm vụ trong ngày. */
var DAYS = new Date().toISOString().slice(0, 10);
function getDaily(){ try { var d = JSON.parse(localStorage.getItem("gardenDaily") || "null"); if(d && d.day === DAYS) return d; } catch (e) {} return { day: DAYS, water: 0, fert: 0, fish: 0 }; }
function saveDaily(d){ try { localStorage.setItem("gardenDaily", JSON.stringify(d)); } catch (e) {} }
var MIS = [{ k: "water", ic: "💧", t: "Toán", sk: "toan" }, { k: "fert", ic: "🧪", t: "Tiếng Việt", sk: "tviet" }, { k: "fish", ic: "🐟", t: "Tiếng Anh", sk: "tanh" }];
/* thẻ nhiệm vụ trong bảng "Chăm vườn hôm nay" (đổ vào #gdMis do garden-unlock.js dựng); luôn cập nhật số đỏ trên nút 📅 */
function renderMis(){ if(SLOTMODE) return renderQuest(); var d = getDaily(), el = document.getElementById("gdMis");
  if(el) el.innerHTML = MIS.map(function(m){ var done = d[m.k]; return "<div class='gdc" + (done ? " dn" : "") + "'><i aria-hidden='true'>" + m.ic + "</i><div><b>" + m.t + "</b><small>5 câu, đúng 3 câu</small></div>" + (done ? "<span class='gdc-ok'>✓ Xong</span>" : "<a class='gdc-go' href='../index.html?subj=" + m.sk + "&mission=" + m.k + "'>Làm</a>") + "</div>"; }).join("");
  var left = MIS.filter(function(m){ return !d[m.k]; }).length, bg = document.getElementById("bdg"), bm = document.getElementById("bMis"); if(bg){ bg.textContent = left; bg.style.display = left ? "block" : "none"; } if(bm) bm.classList.toggle("blink", left > 0); }
/* hiệu ứng chăm cây của một nhiệm vụ (nhiệm vụ do trang học ghi: Farm.missionDone; vườn áp dụng lần mở tới) */
function drainMisFx(){ var fx = window.Farm ? Farm.get().build.fx : []; if(!fx.length) return; var list = fx.slice(); Farm.get().build.fx = []; Farm.save(); list.forEach(doneMis); }
function doneMis(k){ var d = getDaily(); d[k] = 1; saveDaily(d);
  if(k === "water"){ PLOTS.forEach(function(p){ if(p.planted && !p.locked && !p.hurt && p.got < p.need){ p.got++; badge(p, p.el); } }); toast("💧 Đã tưới nước: cả vườn lớn thêm 1 bước!"); }
  if(k === "fert"){ var n = 0; PLOTS.forEach(function(p){ if(n < 3 && p.planted && !p.locked && !p.hurt && p.got < p.need - 1){ p.got = Math.min(p.need, p.got + 2); badge(p, p.el); n++; } }); toast("🧪 Đã bón phân: 3 cây lớn thêm 2 bước!"); }
  if(k === "fish"){ if(window.Farm && Farm.feedFish) Farm.feedFish(); toast("🐟 Cá được ăn no rồi! Bấm ao cá để xem và mua thêm bạn mới."); }
  renderMis(); }
/* ---- VƯỜN THEO LỚP × MÔN: nhiệm vụ đến từ BÀI HỌC. Mỗi chủ đề xong (học hết hoặc kiểm tra đạt) = 3 nhiệm vụ (tưới, bón, cho cá) + 2 hạt giống.
   Hết nhiệm vụ thì vườn chỉ đường sang chủ đề kế tiếp; xong chủ đề đó mới có nhiệm vụ mới. Dữ liệu: LearnPath.quest (khoá gardenQuest của vườn). Vườn cũ (không ngăn) giữ nhiệm vụ hằng ngày như trước. ---- */
var SLOTMODE = !!(window.LearnSlot && window.LearnSlot.id && window.LearnPath), QP = SLOTMODE ? window.LearnSlot.parts() : null;
/* biểu tượng SVG riêng cho nút LÀM nhiệm vụ chăm vườn (giọt nước / bình phân / cá): KHÔNG dùng ▶ vì ▶ là nút đi học (bé tưởng bấm sẽ sang trang học) */
var QICO = { water: '<path d="M12 3.500C9 8 6.500 11 6.500 14.500a5.500 5.500 0 0 0 11 0C17.500 11 15 8 12 3.500z" fill="currentColor"/><path d="M9.500 15a2.600 2.600 0 0 0 2 2.500" stroke="#fff" stroke-width="1.800" stroke-linecap="round" fill="none"/>',
  fert: '<path d="M9 3.500h6M10 3.500v5L5.500 17a2.500 2.500 0 0 0 2.200 3.500h8.600A2.500 2.500 0 0 0 18.500 17L14 8.500v-5" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round" fill="none"/><path d="M7.500 15h9l1.200 2.200a1.200 1.200 0 0 1-1 1.800H7.300a1.200 1.200 0 0 1-1-1.800z" fill="currentColor"/>',
  fish: '<path d="M3 12c3-4.500 7-5.500 11-4l5-2.500v13L14 16c-4 1.500-8 .5-11-4z" fill="currentColor"/><circle cx="8" cy="11" r="1.300" fill="#fff"/>' };
function qIcon(k){ return '<svg class="gi" viewBox="0 0 24 24" aria-hidden="true">' + (QICO[k] || QICO.water) + "</svg>"; }
var QT = [{ k: "water", ic: "💧", t: "Tưới nước", d: "Cả vườn lớn thêm 1 bước" }, { k: "fert", ic: "🧪", t: "Bón phân", d: "3 cây lớn thêm 2 bước" }, { k: "fish", ic: "🐟", t: "Cho cá ăn", d: "Có thức ăn cho cá" }];
function applyFx(k){
  if(k === "water"){ PLOTS.forEach(function(p){ if(p.planted && !p.locked && !p.hurt && p.got < p.need){ p.got++; badge(p, p.el); } }); toast("💧 Đã tưới nước: cả vườn lớn thêm 1 bước!"); }
  if(k === "fert"){ var n = 0; PLOTS.forEach(function(p){ if(n < 3 && p.planted && !p.locked && !p.hurt && p.got < p.need - 1){ p.got = Math.min(p.need, p.got + 2); badge(p, p.el); n++; } }); toast("🧪 Đã bón phân: 3 cây lớn thêm 2 bước!"); }
  if(k === "fish"){ if(window.Farm && Farm.feedFish) Farm.feedFish(); toast("🐟 Cá được ăn no rồi! Bấm ao cá để xem và mua thêm bạn mới."); }
}
/* Nhiệm vụ chăm vườn chỉ làm được khi vườn CÓ thứ để chăm: tưới/bón cần ruộng/cây đã gieo (ruộng mở ở bước 6), cho cá ăn cần ao (bước 7). Chưa có thì thẻ ghi rõ phải xây gì trước; nhiệm vụ vẫn giữ lại. */
function questReady(k){
  var st = typeof stageNow === "function" ? stageNow() : 7;
  if(k === "fish") return st >= 7 ? "" : "Chờ có ao cá (học thêm bài để mở vườn)";
  if(st < 6) return "Chờ có ruộng (học thêm bài để cất nhà, mở ruộng)";
  var n = PLOTS.filter(function(p){ return p.planted && !p.locked && !p.hurt && p.got < p.need; }).length;
  return n ? "" : "Gieo hạt xuống ruộng trước đã";
}
function doQuest(){ var q = LearnPath.quest(QP.grade, QP.subj); if(q.left <= 0) return; var k = this && this.dataset && this.dataset.k ? this.dataset.k : QT[q.done % 3].k; if(questReady(k)) return; q.left--; q.done++; LearnPath.saveQuest(QP.grade, QP.subj, q); applyFx(k); renderQuest(); }
function nextLessonCard(){
  var nx = LearnPath.next(QP.subj, QP.grade), prm = "grade=" + QP.grade + "&subj=" + QP.subj;
  if(!nx){
    /* hết bài để HỌC mà mục tiêu vườn chưa đạt (điểm = bài đã học + bài kiểm tra đã qua): việc tiếp theo là LÀM KIỂM TRA một chủ đề đã học nhưng chưa qua (≥ 3 sao), ngay trong môn này */
    var goalNow = window.Farm && Farm.BUILD && Farm.BUILD.goal ? Farm.BUILD.goal(Farm.get().build.n | 0) : null;
    if(goalNow && !goalNow.unit){
      var ts = LearnPath.topics(QP.subj, QP.grade), k, rec;
      for(k = 0; k < ts.length; k++){ rec = LearnPath.get(QP.grade, QP.subj, ts[k].id); if(rec.b < 3 && LearnPath.canTest(QP.subj, QP.grade, ts[k].id)){
        return "<div class='gdc nx'><i aria-hidden='true'>📝</i><div><b>Làm bài kiểm tra</b><small>Qua bài này là có " + goalNow.name + " · " + ts[k].name + "</small></div><a class='gdc-go' href='../index.html?" + prm + "&topic=" + encodeURIComponent(ts[k].id) + "'>Kiểm tra</a></div>"; } }
    }
    return "<div class='gdc dn'><i aria-hidden='true'>🎉</i><div><b>Xong chương trình lớp này!</b><small>Em đã học hết các chủ đề</small></div></div>";
  }

  var href = (nx.hasLesson ? "../lop/bai.html?" : "../index.html?") + prm + "&topic=" + encodeURIComponent(nx.id);
  return "<div class='gdc nx'><i aria-hidden='true'>📖</i><div><b>Học bài mới</b><small>Chủ đề " + (nx.index + 1) + "/" + nx.total + ": " + nx.name + "</small></div><a class='gdc-go' href='" + href + "'>" + (nx.hasLesson ? "Học" : "Kiểm tra") + "</a></div>";
}
function renderQuest(){
  var q = LearnPath.quest(QP.grade, QP.subj), el = document.getElementById("gdMis"), h = document.querySelector(".gd-m h4");
  if(h) h.innerHTML = "👉 Việc tiếp theo";
  if(el){ var out = [];
    var act = 0;
    for(var i = 0; i < Math.min(q.left, 3); i++){ var t = QT[(q.done + i) % 3], why = questReady(t.k);
      if(why) continue;   /* gọn: nhiệm vụ còn bị khoá thì không hiện, chỉ hiện việc bé làm được ngay */
      act++; out.push("<div class='gdc'><i aria-hidden='true'>" + t.ic + "</i><div><b>" + t.t + "</b><small>" + t.d + "</small></div><button type='button' class='gdc-go act' data-noicon data-q='1' data-k='" + t.k + "' aria-label='" + t.t + "' title='" + t.t + "'>" + qIcon(t.k) + "</button></div>"); }
    if(!act && q.left > 0){ var nx0 = nextLessonCard(); out.push(nx0.replace("Học bài mới</b><small>", "Học bài tiếp</b><small>Học xong sẽ mở ruộng, ao để chăm vườn · ")); }
    if(q.left > 3) out.push("<div class='gdc dn'><i aria-hidden='true'>🎁</i><div><b>Còn " + (q.left - 3) + " nhiệm vụ nữa</b><small>Làm xong mới học bài mới</small></div></div>");
    if(q.left === 0) out.push(nextLessonCard());
    el.innerHTML = out.join("");
    var bs = el.querySelectorAll("button[data-q]"); for(var j = 0; j < bs.length; j++) bs[j].onclick = doQuest; }
  var bg = document.getElementById("bdg"), bm = document.getElementById("bMis"), left = q.left || (LearnPath.next(QP.subj, QP.grade) ? 1 : 0);
  if(bg){ bg.textContent = q.left || "📖"; bg.style.display = left ? "block" : "none"; } if(bm) bm.classList.toggle("blink", left > 0);
}
function drainQuestRewards(){ var q = LearnPath.quest(QP.grade, QP.subj); if(q.seeds > 0 && window.Farm && Farm.addSeeds){ Farm.addSeeds(q.seeds); toast("🌱 +" + q.seeds + " hạt giống từ bài vừa học!"); q.seeds = 0; LearnPath.saveQuest(QP.grade, QP.subj, q); } }
function initMissions(){
if(SLOTMODE) drainQuestRewards();
renderMis();
}

