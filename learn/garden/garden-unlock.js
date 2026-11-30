/* VƯỜN MỞ DẦN BẰNG NHIỆM VỤ. Lúc mới (hoặc sau khi xoá tiến độ ở trang phụ huynh) khu vườn là MỘT BÃI CỎ XANH TRỐNG HOÀN TOÀN.
   Mỗi nhiệm vụ bé làm xong (Farm.missionDone, ghi ở learn/farm.js khi bé hoàn thành bài trong trang học) mở thêm MỘT PHẦN ĐẤT, theo số nhiệm vụ đã xong n:
     n = 0  bãi cỏ trống              n = 4  nhà tường
     n = 1  ĐẤT NỀN cất nhà (bé "mua" được đất bằng nhiệm vụ đầu tiên)   n = 5  NHÀ CẤP 4 HOÀN THIỆN (mục tiêu đầu tiên)
     n = 2  dựng lều lá               n = 6  thêm ruộng 12 ô đất trống để trồng
     n = 3  nhà tranh                 n >= 7 toàn cảnh (kho, ao, cối xay…); từ đây cây ăn trái và vật nuôi mọc dần theo SAO (UNL bên dưới).
   Cảnh nền cho n = 0..6 là "scene-0X-xay-<n>-na.svg" (sinh ở scripts/learn/gen-scene-art.js); n >= 7 dùng cảnh đầy đủ.
   Phần chưa mở bị ẩn và không bấm được (class .lk). Mỗi lần mở thêm, vườn báo một dòng. */
var UNL = { full: 7, treeFirst: 15, treeStep: 5, animFirst: 12, animStep: 3, KINDS: ["chicken", "rabbit", "duck", "sheep", "pig", "cow"] };
function unlockCount(stars, first, step, max){ return stars < first ? 0 : Math.min(max, 1 + Math.floor((stars - first) / step)); }
var UNL_ORDER = null;
function unlockOrder(){
  if(UNL_ORDER) return UNL_ORDER;
  var treePlots = PLOTS.filter(function(p){ return p.tree; }), dp = function(p){ return p.td != null ? p.td : p.planted; }, withTree = treePlots.filter(dp), empty = treePlots.filter(function(p){ return !dp(p); });   /* p.td = có cây sẵn trong dữ liệu cảnh (không đổi khi bé trồng) */
  var tp = withTree.concat(empty), by = {};
  SLOTS.forEach(function(s){ (by[s.k] = by[s.k] || []).push(s); });
  var rr = [], more = true, r = 0; while(more){ more = false; UNL.KINDS.forEach(function(k){ if(by[k] && by[k][r]){ rr.push(by[k][r]); more = true; } }); r++; }
  SLOTS.forEach(function(s){ if(rr.indexOf(s) < 0) rr.push(s); });   /* loài lạ (nếu có) xếp cuối */
  return (UNL_ORDER = { plots: tp, animals: rr });
}
/* cây ảnh (TREES) nằm ngay dưới ô cây của nó (x trùng, y + 10) */
function treeOfPlot(p){ for(var i = 0; i < TREES.length; i++) if(TREES[i].x === p.x && Math.abs(TREES[i].y - p.y - 10) <= 3) return TREES[i]; return null; }
function stars0(){ return window.Farm ? Farm.stars() : 0; }
function missionsDone(){ return window.Farm ? (Farm.get().build.n | 0) : 0; }
function stageOf(n){ return n >= UNL.full ? UNL.full : n; }
function stageNow(){ return stageOf(missionsDone()); }
var PIMG_XAY = { day: "01", dusk: "05", night: "06" };
/* mỗi MÔN một cảnh: Toán = Vườn Số, Tiếng Việt = Rừng Chữ, Tiếng Anh = Vịnh Từ (thư mục scene/<toan|viet|anh>/); vườn cũ (không môn) dùng cảnh gốc */
function sceneDir(){ var p = window.LearnSlot && LearnSlot.parts && LearnSlot.parts(), m = {}; /* CHỈ bật môn nào đã có LAYOUT riêng được duyệt (vd { tviet: "viet", tanh: "anh" }); hiện cả 3 môn dùng cảnh gốc */ return (p && m[p.subj] ? m[p.subj] + "/" : "") + (p && p.grade > 1 ? "g" + p.grade + "/" : ""); }   /* MÀU THEO LỚP (chủ site chốt 5 màu): lớp 1 = cảnh gốc, lớp 2–5 = scene/g<lớp>/ (sinh bởi scripts/learn/gen-garden-grades.js) */
function scenePath(ph){ var st = stageNow(), full = st >= UNL.full && (typeof khoOn !== "function" || khoOn()); return GardenLayout.ART + "scene/" + sceneDir() + "scene-" + (full ? PIMG[ph] + "-na" : PIMG_XAY[ph] + "-xay-" + st + "-na") + ".svg"; }   /* bước 7 = có ao; cảnh đầy đủ (kho, cối xay…) chỉ khi đã MUA kho */
var STAGE_TOAST = Farm.BUILD.got;
function applyUnlock(stage, stars, aCap, tCap){
  var o = unlockOrder(), full = stage >= UNL.full;
  var sm = window.Farm && Farm.starter && Farm.starter();   /* vườn khởi đầu (vào thẳng lớp cao): có sẵn vài cây và vài bạn vật nuôi dù chưa mở cả vườn */
  var rc = typeof rewardCounts === "function" ? rewardCounts() : null, sn0 = rc ? (seenRead() || {}) : null;
  var nt = rc ? Math.min(o.plots.length, Math.max(stage >= RW.minStage && khoOn() ? rc.trees + (sm ? sm.trees : 0) + (sn0.bt | 0) : 0, sn0.t | 0)) : (full ? unlockCount(stars, UNL.treeFirst, UNL.treeStep, o.plots.length) : 0);
  var na = rc ? Math.min(o.animals.length, Math.max(stage >= RW.minStage && animalsGate(rc.trees + (sn0.bt | 0)) ? rc.animals + (sm ? sm.animals : 0) + (sn0.ba | 0) : 0, sn0.a | 0)) : (full ? unlockCount(stars, UNL.animFirst, UNL.animStep, o.animals.length) : 0);   /* vườn Toán theo lớp: quà từ BÀI HỌC / KIỂM TRA, chỉ mở sau khi mua kho; phần ĐÃ CÓ (gardenSeen) luôn được giữ */
  if(sm){ nt = Math.max(nt, Math.min(sm.trees, o.plots.length)); na = Math.max(na, Math.min(sm.animals, o.animals.length)); }
  var earnedA = na, earnedT = nt; if(aCap != null) na = Math.min(na, aCap); if(tCap != null) nt = Math.min(nt, tCap);   /* mảnh đất cây ăn trái cũng tặng TỪNG MẢNH một */   /* vật nuôi hiện ra TỪNG CON: chỉ hiện đủ số bé đã nhận quà (aCap); phần còn lại chờ được tặng lần lượt */
  PLOTS.forEach(function(p){ if(!p.tree){ var lk = stage < 6; p.locked = lk; if(p.el) p.el.classList.toggle("lk", lk); } });   /* 12 ô ruộng: mở ở bước 6 */
  o.plots.forEach(function(p, i){
    var lock = i >= nt; p.locked = lock; if(p.el) p.el.classList.toggle("lk", lock);
    var t = treeOfPlot(p); if(t){ if(t.el) t.el.classList.toggle("lk", lock); if(t.sh) t.sh.classList.toggle("lk", lock); }
  });
  if(typeof treeSoilSync === "function") treeSoilSync();   /* đất dưới cây khi nền chưa phải cảnh đầy đủ (garden-tree-soil.js) */
  o.animals.forEach(function(s, i){ s.locked = i >= na; if(s.el) s.el.classList.toggle("lk", s.locked); });
  /* nhà bấm được khi xong nhà (bước 5); kho, ao khi mở toàn cảnh. Khoá theo TÊN công trình, không theo thứ tự trong danh sách (Chuồng thú được thêm trước nên từng làm Trong nhà bị ẩn tới bước 7). */
  var OPEN_AT = { "Trong nhà": 5, "Chuồng thú": 5, "Nhà của Bi": 5, "Quán kem": 5, "Ao cá": 7, "Kho nông sản": 7 };   /* bước xây mở từng công trình: Ao cá từ bước 4, Kho từ bước 5 (ảnh cảnh xay-4/xay-5 đã có ao/kho: gen-scene-art.js AO_AT/KHO_AT) */
  document.querySelectorAll(".bld").forEach(function(a){ var lk = stage < (OPEN_AT[a.dataset.n] != null ? OPEN_AT[a.dataset.n] : UNL.full); if(a.dataset.n === "Chuồng thú" && typeof animalsGate === "function" && !animalsGate(rc ? rc.trees + ((seenRead() || {}).bt | 0) : 99)) lk = true; a.classList.toggle("lk", lk); a.classList.toggle("nobuy", !lk && a.dataset.n === "Kho nông sản" && typeof khoOn === "function" && !khoOn()); });   /* chuồng thú mở sau khi đã có đất/cây; kho chưa mua = ô chờ mua */
  return { trees: nt, animals: na, earnedA: earnedA, earnedT: earnedT, stage: stage };
}
/* BẢNG "CHĂM VƯỜN HÔM NAY" cho bé (nút ☰ và 📅 cùng mở): một màn duy nhất, ngắn gọn.
   1) Mục tiêu hiện tại (biểu tượng lớn + hai dòng)  2) Đường đi 6 bước  3) Ba nhiệm vụ hôm nay  4) Lối vào nhà (khi nhà xong). */
var STAGE_ICONS = ["📍", "⛺", "🏡", "🧱", "🏠", "🌱", "🎉"];
function goalImg(g){ return GardenLayout.ART + "scene/scene-12-muc-tieu-" + g.img + ".svg"; }
function gardenerImg(n){ var b = typeof buddyNow === "function" ? buddyNow() : { w: "chung", a: "nho" }; return GardenLayout.ART + "mascot_gardener_" + b.w + "_" + b.a + "_l" + Farm.BUILD.tier(n) + ".svg"; }
/* chip nhỏ góc dưới trái: Bác Rễ (đúng dáng theo cấp của bé) + mục tiêu và tiến độ, bấm mở bảng Chăm vườn */
function renderGoalChip(){
  var c = document.getElementById("goalChip"); if(!c) return; var n = missionsDone(), g = Farm.BUILD.goal(n), t = Farm.BUILD.tier(n);
  var img = "<img src='" + gardenerImg(n) + "' alt=''>";
  if(!g){ c.style.display = ""; c.innerHTML = img + "Cấp " + t; c.setAttribute("aria-label", "Cấp " + t + ": " + Farm.BUILD.TIER_NAMES[t]); return; }
  var a = g.done - g.from, b = g.at - g.from; c.style.display = ""; c.innerHTML = img + "<img class='gcg' src='" + goalImg(g) + "' alt=''><b>" + a + "/" + b + "</b>"; c.setAttribute("aria-label", "Cấp " + t + ". Mục tiêu: " + g.name + ", đã xong " + a + " trên " + b + " nhiệm vụ. Bấm để xem.");
}
/* 3 ô to đi tới Nhà / Kho / Ao cá (chỉ hiện khi đã mở); không còn nút Hướng dẫn / Đóng ở đáy (? ở header, ✕ ở góc) */
function places(u){
  if(u.stage < 5) return "";
  var A = GardenLayout.ART, h = "<a href='" + A + "preview-house.html' aria-label='Nhà'><i>🏠</i></a>";
  if(u.stage >= UNL.full) h += (khoOn() ? "<a href='" + A + "preview-barn.html' aria-label='Kho'><i>📦</i></a>" : "<button type='button' class='gd-buy' id='gdBuyKho' aria-label='Mua kho'><i>📦</i><em>Mua</em></button>") + "<a href='" + A + "preview-pond.html' aria-label='Ao cá'><i>🐟</i></a>";
  return "<div class='gd-act'><div class='gd-places'>" + h + "</div></div>";
}
function renderGuide(u){
  var g = document.getElementById("guide"); if(!g) return;
  var n = missionsDone(), goal = Farm.BUILD.goal(n), t = Farm.BUILD.tier(n), hero;
  var who = "<div class='gd-who'><div class='gd-mas'><img src='" + gardenerImg(n) + "' alt='Bác Rễ'><span>Cấp " + t + " · " + Farm.BUILD.TIER_NAMES[t] + "</span></div><p class='gd-say'>" + Farm.BUILD.sayAt(n) + "</p></div>";
  if(goal){
    var pct = Math.round((goal.done - goal.from) / (goal.at - goal.from) * 100), left = goal.at - goal.done;
    hero = "<div class='gd-goal'><img src='" + goalImg(goal) + "' alt=''><div><small>🎯 MỤC TIÊU</small><b>" + goal.name + "</b><div class='gd-bar' role='img' aria-label='" + pct + "%'><i style='width:" + pct + "%'></i></div><span>Còn " + left + (goal.unit ? " " + goal.unit : window.LearnSlot && window.LearnSlot.id ? " bài học" : " nhiệm vụ") + " · xong là có " + goal.prize + "</span></div></div>";
  } else hero = "<div class='gd-goal done'><div class='gd-ic' aria-hidden='true'>🎉</div><div><b>Cả vườn đã mở!</b><span>" + (window.GardenItems ? "Mở thêm đồ sưu tầm của lớp: bấm 🎒 Bộ sưu tập" : "Kiếm ⭐ để mở thêm hạt giống, bạn vật nuôi và cây") + "</span></div></div>";
  /* một màn, không cuộn: Bác Rễ nói (trái trên) · mục tiêu · nhiệm vụ hôm nay (phải ở màn ngang) · hàng nút */
  var many = u.stage >= UNL.full;
  g.innerHTML = "<div class='gd-a'>" + who + hero + "</div>" +
    "<div class='gd-m'><h4>📅 Nhiệm vụ hôm nay <small>xong 1 = mở thêm đất</small></h4><div class='gdc-list' id='gdMis'></div></div>" +
    places(u);
  /* nút ? nằm ở HEADER của bảng (cạnh ✕), không còn ở hàng nút cuối */
  var hd = document.querySelector("#mncard .hd"), old = document.getElementById("gdIntro"); if(old) old.remove();
  if(hd){ var q = document.createElement("button"); q.type = "button"; q.id = "gdIntro"; q.className = "rq"; q.setAttribute("data-noicon", ""); q.setAttribute("aria-label", many ? "Hướng dẫn" : "Giới thiệu"); q.textContent = "?"; hd.appendChild(q); }
  var mi = g.querySelector(".gd-mas img"); if(mi){ mi.style.cursor = "pointer"; mi.setAttribute("role", "button"); mi.setAttribute("tabindex", "0"); mi.setAttribute("aria-label", "Đổi bạn làm vườn"); var again = function(){ if(typeof closeMn === "function") closeMn(); if(typeof openBuddy === "function") openBuddy(null, true); }; mi.onclick = again; mi.onkeydown = function(e){ if(e.key === "Enter" || e.key === " "){ e.preventDefault(); again(); } }; }
  var b = document.getElementById("gdIntro"); if(b) b.onclick = function(){ if(typeof closeMn === "function") closeMn(); if(typeof openIntro === "function") openIntro(); };
  if(typeof renderMis === "function") renderMis();
  renderGoalChip();
}
function openGuide(){ if(typeof openMn === "function") openMn(); }
var UNL_STAGE = null;
/* nhận quà: bé CHẠM hộp quà 3 lần (hiệu ứng pháo giấy) rồi mới thấy món mới; không có UnlockFx thì báo như cũ */
function giftOpen(emoji, text, cb){ if(window.UnlockFx) UnlockFx.celebrate({ emoji: emoji, title: text.replace(/^[^\p{L}\s]+\s/u, ""), done: cb }); else { toast(text); if(cb) cb(); } }
function seenRead(){ try { return JSON.parse(localStorage.getItem("gardenSeen") || "null") || null; } catch (e) { return null; } }
function seenWrite(o){ try { localStorage.setItem("gardenSeen", JSON.stringify(o)); } catch (e) {} }
/* TẶNG VẬT NUÔI TỪNG CON MỘT: học xong có thể được nhiều bạn cùng lúc, nhưng mỗi lần chỉ mở MỘT hộp quà (hiện đúng loài đó); bé nhận xong con này mới tới con kế (tối đa 6 con mỗi lần vào vườn, phần còn lại tặng lần sau). */
var UNL_WHY = { l: "", t: "", any: "" };
function whyTxt(k){ var n = UNL_WHY[k] || UNL_WHY.any; return n ? " Quà từ bài «" + n + "»." : ""; }
var ANI_IC = { chicken: "🐔", rabbit: "🐰", duck: "🦆", sheep: "🐑", pig: "🐷", cow: "🐮" }, ANI_NM = { chicken: "Gà", rabbit: "Thỏ", duck: "Vịt", sheep: "Cừu", pig: "Heo", cow: "Bò" };
function giftNext(n){
  if(n >= 6) return; var sn = seenRead() || {}, u = applyUnlock(stageNow(), stars0(), sn.a | 0, sn.t | 0);
  if(u.earnedT > u.trees){   /* một MẢNH ĐẤT mới + 1 hạt giống để bé tự trồng */
    giftOpen("🌱", "Mảnh vườn mới! Tặng em 1 hạt giống, em tự trồng cây nhé!" + whyTxt("t"), function(){
      var s2 = seenRead() || {}; s2.t = (s2.t | 0) + 1; seenWrite(s2); if(typeof bumpNum === "function") bumpNum("nSeed", 1);
      renderGuide(applyUnlock(stageNow(), stars0(), s2.a | 0, s2.t)); setTimeout(function(){ giftNext(n + 1); }, 500); });
    return;
  }
  var nxt = u.earnedA > u.animals ? unlockOrder().animals[sn.a | 0] : null; if(!nxt) return;
  giftOpen(ANI_IC[nxt.k] || "🐣", "Bạn " + (ANI_NM[nxt.k] || "vật nuôi") + " mới đến vườn!" + whyTxt("l"), function(){
    var s2 = seenRead() || {}; s2.a = (s2.a | 0) + 1; seenWrite(s2);
    renderGuide(applyUnlock(stageNow(), stars0(), s2.a, s2.t | 0)); setTimeout(function(){ giftNext(n + 1); }, 500); });
}
function refreshUnlock(announce){
  var prev = UNL_STAGE, seen = seenRead(), capA = seen && seen.a != null ? (seen.a | 0) : null, capT = seen && seen.t != null ? (seen.t | 0) : null;
  var rcOn = typeof rewardOn === "function" && rewardOn(), evs = rcOn ? rewardEvents() : [], oldEv = seen && seen.ev ? seen.ev : (seen ? evs.map(function(e){ return e.id; }) : []);   /* chưa có ev (người chơi cũ): coi các bài đã xong là đã nhận, không tặng lại */
  if(rcOn && !seen){ var sm0 = window.Farm && Farm.starter && Farm.starter(); capA = sm0 ? sm0.animals : 0; capT = sm0 ? sm0.trees : 0; }   /* vườn mới: chỉ bộ khởi đầu, còn lại tặng từng cái */
  var newEv = evs.filter(function(e){ return oldEv.indexOf(e.id) < 0; }); newEv.forEach(function(e){ UNL_WHY[e.kind] = e.name; UNL_WHY.any = e.name; });
  if(rcOn && seen && seen.kv == null && (seen.s | 0) >= 7 && window.Farm && !Farm.hasKho()) Farm.giveKho();   /* vườn cũ đã có toàn cảnh (bản trước): coi như đã mua kho */
  var u = applyUnlock(stageNow(), stars0(), capA, capT); UNL_STAGE = u.stage;
  if(prev !== null && prev !== u.stage && typeof setPhase === "function"){ curPhase = null; setPhase(PHASE, true); }   /* đổi cảnh nền khi mở thêm đất */
  /* ti = ranh giới cây CŨ: cây trước ranh giới vẫn đã lớn sẵn (người chơi cũ); từ ranh giới trở đi là đất trống bé tự trồng (garden-crops.js) */
  seenWrite({ s: u.stage, t: u.trees, a: u.animals, ti: seen ? (seen.ti != null ? seen.ti | 0 : seen.t | 0) : 0, kv: 1, bt: seen ? seen.bt : undefined, ba: seen ? seen.ba : undefined, ev: rcOn ? evs.map(function(e){ return e.id; }) : undefined });
  var chain = function(){ if(announce && (u.earnedA > u.animals || u.earnedT > u.trees)) giftNext(0); };
  if(announce && seen && u.stage > (seen.s | 0)) giftOpen(STAGE_ICONS[u.stage] || "🎁", (STAGE_TOAST[u.stage] || "") + whyTxt("any"), chain); else chain();
  renderGuide(u);
}
function initUnlock(){
  var dt = document.getElementById("devTabs"); if(dt) dt.style.display = (/[?&](dev=1|edit)\b/.test(location.search) && /^(localhost|127\.|192\.168\.|10\.|.*\.local)/.test(location.hostname)) ? "" : "none";   /* tab thử nghiệm (sự kiện, màu, giờ) chỉ hiện khi ?dev=1 hoặc ?edit */
  if(typeof drainMisFx === "function") drainMisFx();   /* chăm cây từ nhiệm vụ làm bên trang học */
  refreshUnlock(true);
  /* lần đầu vào vườn (hoặc sau khi xoá tiến độ): tự mở SLIDE GIỚI THIỆU một lần (garden-intro.js) */
  /* lần đầu: bé CHỌN BẠN LÀM VƯỜN (garden-buddy.js) rồi xem slide giới thiệu */
  var showIntro = function(){ try { if(!localStorage.getItem("gardenHelp")){ localStorage.setItem("gardenHelp", "1"); if(typeof openIntro === "function") openIntro(); else openGuide(); } } catch (e) {} };
  setTimeout(function(){ if(typeof buddyGet === "function" && !buddyGet()){ var pp = window.LearnSlot && LearnSlot.parts && LearnSlot.parts(); if(pp && +pp.grade === 1 && typeof buddySave === "function"){ buddySave(buddyNow()); showIntro(); } else openBuddy(showIntro, false); } else showIntro();   /* B6: lớp 1 vào vườn ngay với Bác Rễ 5–7 tuổi; đổi bạn sau bằng cách bấm hình bạn làm vườn */ }, 500);
}
