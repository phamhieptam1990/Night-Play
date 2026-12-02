"use strict";
/* ---------- báo cáo tuần theo chủ đề (tính ở week-calc.js, chữ ở content/parent-week-copy.js) ---------- */
const PW = window.PARENT_WEEK, WC = window.ParentWeek;
const wU = () => PW.UI[lang];
function wDelta(a, b, unit){   /* so tuần này với tuần trước bằng lời */
  const w = wU(); if(a == null) return ""; if(b == null) return w.noPrev;
  const d = a - b; return d === 0 ? w.same : (d > 0 ? "▲ " + w.up : "▼ " + w.down) + " " + Math.abs(d) + unit;
}
function weekReport(){
  const el = $("weekRep"), cur = window.LEARN_CURRICULUM, w = wU(); if(!el || !cur || !WC) return;
  const g = gsel || PG || +ls("learn:grade") || 1, R = WC.build(E, C, cur, subj, g);
  const tile = (t, a, b, cmp) => '<div class="wtile"><span class="wt">' + esc(t) + "</span><b>" + esc(a) + '</b><span class="wd">' + esc(cmp) + "</span></div>";
  const A = R.week, B = R.prev, tm = A.min ? A.min + " " + w.min : "0 " + w.min;
  let h = '<div class="wgr" role="group" aria-label="' + esc(w.grade) + '">' + [1, 2, 3, 4, 5].map(x => '<button type="button" data-wg="' + x + '" aria-pressed="' + (x === g) + '">' +
    esc(w.grade) + " " + x + "</button>").join("") + "</div>";
  h += '<div class="wcmp">' + tile(w.thisW + " · " + w.q, A.n, B.n, A.n ? wDelta(A.n, B.n, " " + w.q) : w.noThis) +
    tile(w.right, A.acc == null ? "–" : A.acc + "%", B.acc == null ? "–" : B.acc + "%", A.acc == null ? "" : (B.acc == null ? w.noPrev : wDelta(A.acc, B.acc, "%"))) +
    tile(w.total, tm, B.min + " " + w.min, wDelta(A.min, B.min, " " + w.min)) + "</div>";
  h += '<p class="wsum"><b>' + R.total.solid + "</b> " + esc(w.of) + " " + R.total.topics + " " + esc(w.topicsK) + " " + esc(w.sum) + "</p>";
  if(!R.detail) h += '<p class="wnote">' + esc(w.detailOff) + "</p>";
  h += '<h3 class="wh">' + esc(w.sugH) + "</h3>";
  if(!R.suggestions.length) h += '<div class="empty">' + esc(w.sugNone) + "</div>";
  R.suggestions.forEach(t => {
    const tg = C.TAG[t.tag], TT = window.PARENT_WEEK_TIPS, tip = (TT && TT[lang] && TT[lang][t.id]) || (tg ? tg[4 + L()] : PW.UI[lang].gen[subj][t.id.length % 2]), why = t.drop ? w.dropK : (tg && t.status !== "new" ? tg[2 + L()] : w.why[t.status]);
    h += '<div class="wsg" data-st="' + t.status + '"><div class="wsh"><span class="ic" aria-hidden="true">' + esc(t.icon || "📘") + "</span><b>" + esc(t.name) + '</b><span class="wpill" data-st="' +
      t.status + '">' + esc(w.st[t.status]) + "</span></div><p>" + esc(why) + '</p><p class="wtip"><b>' + esc(w.tryHome) + ":</b> " + esc(tip) + "</p></div>";
  });
  h += '<h3 class="wh">' + esc(w.topicsH) + "</h3>";
  const ts = R.topics.filter(t => t.total);
  h += ts.length ? ts.map(t => {
    const a = t.wk, b = t.pw, line = a ? (a.n ? a.n + " " + w.q + " · " + a.acc + "%" : w.noThis) + (b && b.n ? " (" + b.n + " " + w.q + " · " + b.acc + "%)" : "") : "";
    return '<div class="wtp" data-st="' + t.status + '"><span class="ic" aria-hidden="true">' + esc(t.icon || "📘") + '</span><div class="wmain"><b>' + esc(t.name) + "</b>" +
      (line ? '<small>' + esc(w.thisW) + ": " + esc(line) + "</small>" : "") + '</div><span class="wpill" data-st="' + t.status + '">' + esc(w.st[t.status]) + "</span></div>";
  }).join("") : '<div class="empty">' + esc(w.none) + "</div>";
  h += '<p class="wnote">🔒 ' + esc(w.onlyYou) + "</p>";
  el.innerHTML = h;
  el.querySelectorAll("[data-wg]").forEach(b => b.onclick = () => { gsel = +b.dataset.wg; weekReport(); goals(); });
}
