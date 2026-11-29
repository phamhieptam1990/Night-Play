/* VẬT NUÔI ĐI LẠI TRONG VƯỜN: ban ngày mỗi con thỉnh thoảng đi dạo quanh chỗ của mình (bán kính nhỏ), quay mặt theo hướng đi, nhún nhảy khi bước, đứng nghỉ vài giây rồi đi tiếp.
   Ban đêm (vào chuồng), đang bị khoá, tab ẩn hoặc bé tắt hiệu ứng chuyển động (prefers-reduced-motion) thì không đi. Vị trí gốc s.pos (garden-animals.js) không đổi: sáng ra các bạn về đúng chỗ.
   Tốc độ ~ 16 đơn vị cảnh / giây; cỡ nhỏ (gà, thỏ, mèo…) đi xa hơn cỡ lớn (bò, ngựa…). */
var WAND = { R: { S: [72, 36], L: [46, 22] }, speed: 16, idle: [1.6, 6.5], on: true, timers: [] };
function wanderRun(s, i){
  clearTimeout(WAND.timers[i]);
  var wait = (WAND.idle[0] + Math.random() * (WAND.idle[1] - WAND.idle[0])) * 1000;
  WAND.timers[i] = setTimeout(function(){ wanderStep(s, i); }, wait);
}
function wanderStep(s, i){
  if(!WAND.on || document.hidden || s.inside || !s.el || s.el.classList.contains("lk") || s.el.classList.contains("in") || (typeof curPhase !== "undefined" && curPhase === "night")){ return wanderRun(s, i); }
  var cls = (typeof ACLS !== "undefined" && ACLS[s.t]) || "S", R = WAND.R[cls] || WAND.R.S, off = s.off || [0, 0];
  var nx = (Math.random() * 2 - 1) * R[0], ny = (Math.random() * 2 - 1) * R[1], dx = nx - off[0], dy = ny - off[1], dist = Math.hypot(dx, dy);
  if(dist < 14){ return wanderRun(s, i); }
  var t = Math.max(1.2, dist / WAND.speed), q = s.pos, e = s.el;
  s.f = dx < 0; e.style.setProperty("--fx", s.f ? -1 : 1);   /* ảnh gốc quay phải: đi sang trái thì lật */
  e.style.transitionDuration = t + "s," + t + "s,2.4s,.5s"; e.style.transitionTimingFunction = "linear,linear,ease,ease"; e.classList.add("wand");
  e.style.left = (q[0] + nx / W * 100) + "%"; e.style.top = (q[1] + ny / H * 100) + "%"; s.off = [nx, ny];
  setTimeout(function(){ e.classList.remove("wand"); e.style.transitionDuration = ""; e.style.transitionTimingFunction = ""; wanderRun(s, i); }, t * 1000 + 120);
}
function initWander(){
  try { if(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches){ WAND.on = false; return; } } catch (e) {}
  SLOTS.forEach(function(s, i){ s.off = [0, 0]; setTimeout(function(){ wanderRun(s, i); }, 800 + Math.random() * 3500); });
  /* sáng ra / chuyển buổi: aMove đưa các bạn về chỗ gốc → xoá độ lệch */
  var am = window.aMove; window.aMove = function(s, inside, instant, i){ s.off = [0, 0]; s.el.classList.remove("wand"); return am.apply(this, arguments); };
}
