"use strict";
/* Tháp Vòng Màu — hạn giờ của level cuối (cấp 10, BẤT KHẢ): chỉ 0,15 giây cho mỗi nước đi tối ưu (tối thiểu 6 giây), người thường không kịp. Hết giờ = ván kết thúc "chưa xong". */
let limitTm = 0;
const limitMs = g => (g.lv >= 10 ? Math.max(6000, Math.round(g.P.opt * 150)) : 0);
function limitText() { return G && G.limit && !G.over ? " · ⏱ " + Math.max(0, Math.ceil(G.left / 1000)) : ""; }
function limitStop() { clearInterval(limitTm); limitTm = 0; }
function limitStart() {
  limitStop(); G.limit = limitMs(G); if (!G.limit) return; G.left = G.limit; let t0 = performance.now(); const me = G;
  limitTm = setInterval(() => {
    const now = performance.now(), dt = now - t0; t0 = now; if (G !== me || G.over) return limitStop(); if (paused) return;
    const before = Math.ceil(G.left / 1000); G.left -= dt; if (Math.ceil(G.left / 1000) !== before) updHud(); if (G.left <= 0) limitFail();
  }, 100);
}
function limitFail() {
  limitStop(); G.over = true; G.failed = true; G.stars = 0; G.score = 0; updHud(); sfx.no(); renderEnd();
  $("enH").textContent = LANG === "vi" ? "Hết giờ!" : "Time's up!"; $("enR").textContent = "☆☆☆"; $("enV").innerHTML = "⏱ 0";
  $("enP").textContent = LANG === "vi" ? "Level này nhanh tới mức gần như không ai kịp. Thử level thấp hơn nhé!" : "This level is so fast almost nobody makes it. Try a lower level!";
  $("enN").hidden = true; $("retryBtn").hidden = true; $("enL").hidden = true; if (window.NP) NP.result({ score: 0, extra: { t: G.t, lv: G.lv, stars: 0 } });
}
