"use strict";
/* Đấu Toán Đánh Quái — nối thanh level cuối ván (shared/levelup.js): 10 level hữu hạn (xem LEVELS ở 20-math.js), level 10 bất khả. Chip cấp 1-3 ở màn chọn = level 1-3. */
function heroCard() {      /* thẻ hero ở màn chọn: dạng tiến hoá hiện tại theo level đã mở */
  const h = $("home"), tl = h.querySelector(".tiles"), f = heroForm(); if (!tl) return; const old = h.querySelector(".hcard"); if (old) old.remove();
const c = document.createElement("div"); c.className = "hcard";
    c.innerHTML = '<div class="hbx">' + heroHTML(f) + '</div><div class="tx"><b>' + formName(f) + "</b><small>" + T("form", { n: f + 1 }) + '</small></div><div class="dts">' + [0, 1, 2, 3,
    4].map(i => '<i class="' + (i <= f ? "on" : "") + '"></i>').join("") + "</div>";
  h.insertBefore(c, tl);
}
{ const oh = openHow; openHow = function (t) { oh(t); const f = heroForm();
  $("hwArt").innerHTML = '<div class="hbx big">' + heroHTML(f) + "</div><span class=\"hwIc\">" + Q.tyIcons[t] + "</span><b class=\"hfn\">" + formName(f) + "</b>"; }; }
{ const orig = renderHome; renderHome = function () { orig(); heroCard(); }; renderHome(); }
(function () {
  const reset = () => { UPL = 0; };
  $("home").addEventListener("click", e => { if (e.target.closest(".lvb")) reset(); });
  $("homeBtn").addEventListener("click", reset); $("homeBtn2").addEventListener("click", reset);
  window.NPLevel && NPLevel.attach({
    levels: LEVELS.length, dupe: "#againBtn", cur: () => G ? G.li : -1, won: () => !!G && G.won === true, skip: () => !!(G && (G.daily || G.ch)),
    go: i => { UPL = Math.max(0, i - 2); LVL = Math.min(3, i + 1); LS.set(K("lv"), LVL); Q_API.begin(G ? G.t : 0, { lv: LVL }); }
  });
})();
