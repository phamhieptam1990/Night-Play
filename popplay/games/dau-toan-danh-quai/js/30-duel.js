"use strict";
/* Đấu Toán Đánh Quái — dựng sân đấu (sóc bên trái, quái bên phải, thanh máu, bảng phép tính 3 nút), hiển thị câu hỏi, đồng hồ mỗi câu, lưu/khôi phục ván. Luồng đánh/đỡ ở 35-flow.js, hiệu ứng ở 40-fx.js. */
const HERO_IMG = "../../../shared/art/mascot-pop-dau-toan-danh-quai.svg";
let tmr = 0, tStart = 0, busy = false, UPL = 0;     /* UPL: số bậc "up" của cấp 3 khi chơi từ thanh level (0..7) */
Q.start = function (g) {
  const li = levelIdx(g.lv, g.daily || g.ch ? 0 : UPL), L = LEVELS[li], kinds = shuffle([0, 1, 2, 3, 4]), pals = shuffle([0, 1, 2, 3, 4]);
  Object.assign(g, { li, L, qs: buildQuestions(g.t, li, L.m * L.h + 6, memGet(g)), qi: 0, m: 0, hp: L.h, me: L.hp, combo: 0, best: 0, score: 0, mis: 0, won: null, mons: [] });
  for (let i = 0; i < L.m; i++) g.mons.push({ k: kinds[i % 5], p: pals[i % 5] });
  $("stage").innerHTML = '<div class="duel" id="duel"><div class="field" id="field"><div class="bg"></div><div class="dim"></div><div class="fHud"><div class="hearts" id="hearts"></div>' +
    '<div class="foeHud"><b id="eName"></b><div class="bar"><u id="eGhost"></u><i id="eBar"></i></div></div></div><div class="cmb" id="cmb"></div>' +
    '<div class="fighter me" id="me"><div class="in" id="meArt"></div><div class="sh"></div></div>' +
    '<div class="fighter foe" id="foe"><div class="in" id="foeArt"></div><div class="sh"></div></div><div class="fxl" id="fxl"></div></div>' +
    '<div class="qpanel"><div class="qcard" id="qcard"><b id="qtxt"></b><i class="tb" id="tb"></i></div><div class="ans" id="ans"></div></div></div>';
  $("play").classList.remove("over"); const seen = BOOT_H || g.daily ? heroForm() : LS.get(K("form"), 0), form = heroForm(); g.form = form;
  setHero(Math.min(seen, form)); renderHearts(g); spawn(g, false); setBar(g, true); showQ(g);
if (form > seen && !HELPER) { busy = true; clearInterval(tmr); setTimeout(() => { if (Q_API.G === g && !g.over) FX.evolve(form); }, 300);
    setTimeout(() => { if (Q_API.G === g && !g.over) { busy = false; startTimer(g); } }, 1900); }
};
function setHero(f) {
const me = $("me"); $("meArt").innerHTML = heroHTML(f); me.style.setProperty("--hs", FORM_SCALE[f]); const c = FORM_COL[f], fl = $("field"); fl.style.setProperty("--hit", c[0]);
    fl.style.setProperty("--hit2", c[1]); fl.dataset.form = f;
}
Q.hud = g => ["⚔ " + Math.min(g.m + 1, g.L.m) + "/" + g.L.m, "❤️ " + g.me + (g.combo >= 2 ? " 🔥" + g.combo : "")];
Q.snap = g => ({ m: g.m, hp: g.hp, me: g.me, c: g.combo, qi: g.qi, s: g.score, x: g.mis, b: g.best });
Q.restore = (g, x) => {
  const I = (v, a, z, d) => Number.isFinite(+v) ? Math.max(a, Math.min(z, +v)) : d;
  g.m = I(x.m, 0, g.L.m - 1, 0); g.hp = I(x.hp, .5, g.L.h, g.L.h); g.me = I(x.me, 1, g.L.hp, g.L.hp); g.combo = I(x.c, 0, 99, 0); g.qi = I(x.qi, 0, g.qs.length - 1, 0);
  g.score = I(x.s, 0, 9999, 0); g.mis = I(x.x, 0, 99, 0); g.best = I(x.b, 0, 99, 0); renderHearts(g); spawn(g, false); setBar(g, true); cmbShow(g); showQ(g);
};
Q.relang = g => { if (!g.over && $("eName")) { $("eName").textContent = foeName(g); qShow(g.qs[g.qi]); } };
const memGet = g => g.daily || g.ch || HELPER ? [] : LS.get(K("mem" + g.t), []);
function memSave(g) { if (g.daily || g.ch || HELPER) return; const old = LS.get(K("mem" + g.t), []); LS.set(K("mem" + g.t), old.concat(g.qs.slice(0, g.qi + 1).map(sig)).slice(-80)); }
function qShow(q) {         /* câu hỏi (vi/en) + hình SVG nếu có; câu dài thì chữ nhỏ, xuống dòng */
const t = q.q[LANG] || q.q.vi, b = $("qtxt"); b.textContent = t; b.className = t.length > 15 ? "long" : ""; if (q.svg) { b.insertAdjacentHTML("beforeend", q.svg); b.classList.add("hasv");
    }
}
const foeName = g => T("foe") + " " + (MON_NAME[LANG] || MON_NAME.vi)[g.mons[g.m].k];
function renderHearts(g) {
  let h = ""; for (let i = 0; i < g.L.hp; i++) h += '<span class="' + (i < g.me ? "on" : "off") + '">' + HEART + "</span>"; $("hearts").innerHTML = h;
}
function spawn(g, anim) {
const mo = g.mons[g.m], f = $("foe"); $("foeArt").innerHTML = monsterSVG(mo.k, mo.p, g.li < 3 ? 0 : g.li < 6 ? 1 : 2); f.className = "fighter foe" + (g.li === 9 ? " boss" : "");
    f.style.visibility = ""; f.style.setProperty("--fs", (.9 + g.li * .03).toFixed(2)); $("eName").textContent = foeName(g);
if (anim) { $("foe").animate([{ transform: "translateX(120%) scale(.6)", opacity: 0 }, { transform: "translateX(-6%) scale(1.06)", opacity: 1, offset: .7 }, { transform: "none",
  opacity: 1 }], { duration: 560, easing: "ease-out" });
    sfx.step(); }
}
function setBar(g, instant) {
  const f = Math.max(0, g.hp / g.L.h) * 100; $("eBar").style.width = f + "%";
  if (instant) { $("eGhost").style.transition = "none"; $("eGhost").style.width = f + "%"; void $("eGhost").offsetWidth; $("eGhost").style.transition = ""; }
  else setTimeout(() => { const e = $("eGhost"); if (e) e.style.width = f + "%"; }, 380);
}
function showQ(g) {
  if (g.over) return; busy = false; clearInterval(tmr); if (g.qi >= g.qs.length) g.qs.push(...buildQuestions(g.t, g.li, 6));
  const q = g.qs[g.qi]; qShow(q); const a = $("ans"); a.innerHTML = "";
q.opts.forEach((o, k) => { const b = document.createElement("button"); b.type = "button"; b.className = "ab"; b.textContent = o; b.setAttribute("aria-label",
    String(o)); if (String(o).length > 3) b.classList.add("sm"); b.onclick = () => choose(k); a.appendChild(b); });
  $("qcard").classList.remove("pop"); void $("qcard").offsetWidth; $("qcard").classList.add("pop"); updHud(); startTimer(g);
}
function startTimer(g) {
  clearInterval(tmr); tStart = performance.now(); const tb = $("tb"); if (!tb) return;
  if (!g.L.time) { tb.style.display = "none"; return; }
  tb.style.display = "block"; tb.style.transform = "scaleX(1)"; tb.classList.toggle("fast", g.L.time < 2);
  tmr = setInterval(() => {
    if (paused || busy || g.over) { tStart += 40; return; }
    const f = 1 - (performance.now() - tStart) / (g.L.time * 1000); tb.style.transform = "scaleX(" + Math.max(0, f) + ")"; if (f <= 0) timeUp(g);
  }, 40);
}
