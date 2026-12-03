"use strict";
/* Đấu Từ Đánh Quái — thanh LEVEL cuối ván (shared/levelup.js: 10 level hữu hạn, level 10 bất khả) + thẻ hero ở màn chọn (dạng tiến hoá theo level đã mở). */
if (window.NPLevel) NPLevel.attach({
  levels: 10, cur: () => (Q_API.G ? Q_API.G.idx : 0), dupe: "#againBtn",
  go: i => { FORCE_IDX = i; const g = Q_API.G; begin(g ? g.t : 0, { lv: Math.min(3, i + 1) }); },
  won: () => !!(Q_API.G && !Q_API.G.lost && Q_API.G.stars > 0), skip: () => !!(Q_API.G && (Q_API.G.daily || Q_API.G.ch))
});
const _renderHome = renderHome;
renderHome = function () {
  _renderHome(); const u = unlockedIdx(), f = formOfIdx(u), s = document.createElement("div"); s.className = "hstrip f" + f;
  s.innerHTML = '<div class="hero">' + heroSvg(f) + '</div><div class="ht2"><b>' + T("frm")[f] + "</b><span>" + T("lvl", { n: u + 1 }) + '</span><i class="pips">' +
    [0, 1, 2, 3, 4].map(k => '<u class="' + (k <= f ? "on" : "") + '"></u>').join("") + "</i></div>";
  $("home").insertBefore(s, $("home").firstChild);
};
