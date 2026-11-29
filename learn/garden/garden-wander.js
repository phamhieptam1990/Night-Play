/* VẬT NUÔI ĐI LẠI TRONG VƯỜN: ban ngày mỗi con thỉnh thoảng đi dạo quanh chỗ của mình (bán kính nhỏ), quay mặt theo hướng đi, nhún nhảy khi bước, đứng nghỉ vài giây rồi đi tiếp.
   Ban đêm (vào chuồng), đang bị khoá, tab ẩn hoặc bé tắt hiệu ứng chuyển động (prefers-reduced-motion) thì không đi. Vị trí gốc s.pos (garden-animals.js) không đổi: sáng ra các bạn về đúng chỗ.
   Tốc độ ~ 16 đơn vị cảnh / giây; cỡ nhỏ (gà, thỏ, mèo…) đi xa hơn cỡ lớn (bò, ngựa…). */
var WAND = { R: { S: [72, 36], L: [46, 22] }, speed: 16, idle: [1.6, 6.5], on: true, timers: [], rad: { S: 15, L: 27 }, gap: 6, obst: null };
/* NÉ NHAU VÀ NÉ NHÀ: bước đi chỉ được chọn nếu (1) điểm đến cách các bạn khác (vị trí hiện tại hoặc điểm đến của họ) đủ xa, (2) điểm đến và cả quãng đường không chạm nhà, kho, ao, chuồng thú, ô đất, cây (toạ độ cảnh).
   Thử tối đa 14 lần, không chỗ nào hợp lệ thì đứng nghỉ thêm. */
function wanderObst(){
  if(WAND.obst) return WAND.obst; var o = { rects: [], circ: [] }, m = 14;
  BLD.forEach(function(d){ o.rects.push([d.x - d.w / 2 - m, d.y - d.h / 2 - m, d.x + d.w / 2 + m, d.y + d.h / 2 + m]); });
  o.rects.push([150 - 95 - m, 766 - 75 - m, 150 + 95 + m, 766 + 75 + m]);   /* chuồng thú */
  PLOTS.forEach(function(p){ if(p.x != null) o.circ.push([p.x, p.y, 34]); });
  TREES.forEach(function(t){ o.circ.push([t.x, t.y, 24]); });
  return (WAND.obst = o);
}
function wanderHit(x, y, r){
  var o = wanderObst(), i;
  for(i = 0; i < o.rects.length; i++){ var q = o.rects[i]; if(x + r > q[0] && x - r < q[2] && y + r * .5 > q[1] && y - r * .5 < q[3]) return true; }
  for(i = 0; i < o.circ.length; i++){ var c = o.circ[i]; if(Math.hypot(x - c[0], y - c[1]) < c[2] + r * .6) return true; }
  return false;
}
function wanderFoot(s){ var f = s.tgt || s.off || [0, 0]; return [s.x + f[0], s.y + f[1]]; }
function wanderPick(s, i){
  var cls = (typeof ACLS !== "undefined" && ACLS[s.t]) || "S", R = WAND.R[cls] || WAND.R.S, r = WAND.rad[cls] || 15, off = s.off || [0, 0];
  for(var n = 0; n < 14; n++){
    var nx = (Math.random() * 2 - 1) * R[0], ny = (Math.random() * 2 - 1) * R[1], fx = s.x + nx, fy = s.y + ny;
    if(Math.hypot(nx - off[0], ny - off[1]) < 14 || fx < 30 || fx > W - 30 || fy < 90 || fy > H - 30) continue;
    var ok = true, k;
    for(k = 0; k <= 6 && ok; k++){ var t = k / 6; if(wanderHit(s.x + off[0] + (nx - off[0]) * t, s.y + off[1] + (ny - off[1]) * t, r)) ok = false; }   /* cả quãng đường */
    if(!ok) continue;
    for(k = 0; k < SLOTS.length && ok; k++){ var o = SLOTS[k]; if(o === s || o.inside || (o.el && (o.el.classList.contains("lk") || o.el.classList.contains("in")))) continue;
      var ro = WAND.rad[(ACLS[o.t] || "S")] || 15, f = wanderFoot(o); if(Math.hypot(fx - f[0], fy - f[1]) < r + ro + WAND.gap) ok = false; }
    if(ok) return [nx, ny];
  }
  return null;
}
function wanderRun(s, i){
  clearTimeout(WAND.timers[i]);
  var wait = (WAND.idle[0] + Math.random() * (WAND.idle[1] - WAND.idle[0])) * 1000;
  WAND.timers[i] = setTimeout(function(){ wanderStep(s, i); }, wait);
}
function wanderStep(s, i){
  if(!WAND.on || document.hidden || s.inside || !s.el || s.el.classList.contains("lk") || s.el.classList.contains("in") || (typeof curPhase !== "undefined" && curPhase === "night")){ return wanderRun(s, i); }
  var off = s.off || [0, 0], pk = wanderPick(s, i); if(!pk){ return wanderRun(s, i); }
  var nx = pk[0], ny = pk[1], dx = nx - off[0], dy = ny - off[1], dist = Math.hypot(dx, dy); s.tgt = [nx, ny];
  var t = Math.max(1.2, dist / WAND.speed), q = s.pos, e = s.el;
  s.f = dx < 0; e.style.setProperty("--fx", s.f ? -1 : 1);   /* ảnh gốc quay phải: đi sang trái thì lật */
  e.style.transitionDuration = t + "s," + t + "s,2.4s,.5s"; e.style.transitionTimingFunction = "linear,linear,ease,ease"; e.classList.add("wand");
  e.style.left = (q[0] + nx / W * 100) + "%"; e.style.top = (q[1] + ny / H * 100) + "%"; s.off = [nx, ny];
  setTimeout(function(){ s.tgt = null; e.classList.remove("wand"); e.style.transitionDuration = ""; e.style.transitionTimingFunction = ""; wanderRun(s, i); }, t * 1000 + 120);
}
function initWander(){
  try { if(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches){ WAND.on = false; return; } } catch (e) {}
  SLOTS.forEach(function(s, i){ s.off = [0, 0]; setTimeout(function(){ wanderRun(s, i); }, 800 + Math.random() * 3500); });
  /* sáng ra / chuyển buổi: aMove đưa các bạn về chỗ gốc → xoá độ lệch */
  var am = window.aMove; window.aMove = function(s, inside, instant, i){ s.off = [0, 0]; s.tgt = null; s.el.classList.remove("wand"); return am.apply(this, arguments); };
}
