"use strict";
/* Đấu Từ Đánh Quái — ván đấu: sân trên (hero + quái + thanh máu), bảng câu hỏi + 3 nút đáp án dưới.
   ĐÚNG: ẩn bảng hỏi, hero và quái PHÓNG TO ra GIỮA khung, hero tung đòn (hiệu ứng trúng + combo ở 30-fx.js), quái chớp trắng/văng/mất máu,
     rồi thu về sân trên và hiện câu mới. SAI: quái phản công nhẹ, combo về 0.
   Hết tim thì thua (0 sao); hạ hết quái thì thắng. Câu sinh sẵn theo hạt giống (20-quiz.js). Không giọng đọc. */
let FORCE_IDX = null, tmrI = 0, evoPlayed = false;
const wait = ms => new Promise(r => setTimeout(r, ms));
const alive = g => Q_API.G === g && !g.over;
const unlockedIdx = () => (window.NPLevel && NPLevel.unlocked ? NPLevel.unlocked() : 0) | 0;
const heartSvg = (on) => '<svg viewBox="0 0 24 24" class="ht' + (on ? "" : " lost") + '"><path d="M12 21C5 15 2 11.500 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 3.500-3 7-10 13z" fill="'
  + (on ? "#FF4D6D" : "#B9B4C8") + '" stroke="#8A1F3A" stroke-width="1.800" stroke-linejoin="round"/></svg>';
const hpOf = (g, j) => g.L.h + (j === g.L.m - 1 ? 1 : 0);
function memKeys() { return new Set(LS.get(K("seen"), [])); }
function pickSeed(g, t, idx, n) {              /* free-play: thử 5 hạt giống, chọn ván ít trùng câu vừa chơi nhất (hạt giống vẫn quyết định ván → thách đấu giống hệt) */
  if (g.daily || g.ch || BOOT_H) return;
  const mem = memKeys(); let best = g.seed, bs = 1e9;
  for (let k = 0; k < 5; k++) { const s = k ? Math.floor(MR() * 1e9) : g.seed; RNG = mulberry32(s); const c = buildQuestions(t,
    idx, n).filter(q => mem.has(q.key)).length; if (c < bs) { bs = c; best = s; } }
  g.seed = best; RNG = mulberry32(best);
}
Q.start = function (g) {
  let idx = FORCE_IDX; FORCE_IDX = null;
  if (idx == null && BOOT_H && HS && HS.x && Number.isInteger(HS.x.idx)) idx = Math.max(0, Math.min(9, HS.x.idx));
  if (idx == null) idx = g.lv < 3 ? g.lv - 1 : Math.max(2, Math.min(9, unlockedIdx()));
  const L = LEVELS[idx], n = L.m * L.h + 1 + L.hp + 1;
  pickSeed(g, g.t, idx, n); RNG = mulberry32(g.seed);
  Object.assign(g, { idx, L, qs: buildQuestions(g.t, idx, n), qi: 0, mi: 0, mhp: hpOf({ L }, 0), hp: L.hp, combo: 0, maxCombo: 0, pts: 0, wrong: 0, kills: 0, busy: true, lost: false });
  const form = formOfIdx(Math.max(unlockedIdx(), idx)), seen = LS.get(K("form"), 0), evo = !HELPER && form > seen;
  g.form = evo ? seen : form;
  $("stage").className = "";   /* gỡ "done"/"cine" của ván trước (không gỡ thì ván/level kế bị ẩn bảng câu hỏi) */
  $("stage").innerHTML = '<div class="bt" id="bt"><div class="hw f' + g.form + '" id="heroW"><div class="hearts" id="hearts"></div><div class="hero" id="hero">'
    + heroSvg(g.form) + '</div><div class="cmb" id="cmb"></div></div>' +
    '<div class="mw" id="monW"><div class="mhp"><i class="gh" id="mhg"></i><i class="rd" id="mhr"></i></div><div class="mnm" id="mnm"></div><div class="mon" id="mon"></div></div></div>' +
    '<div class="qp" id="qp"><div class="tmr"><i id="tmr"></i></div><div class="qpic" id="qpic"></div><div class="qpr" id="qpr"></div><div class="qbig" id="qbig"></div><div '
      + 'class="qvi" id="qvi"></div></div>' +
    '<div class="ans" id="ans"><button type="button"></button><button type="button"></button><button type="button"></button></div><div id="fxl"></div>';
  [...$("ans").children].forEach((b, i) => { b.onclick = () => answer(i); });
  spawnMon(g, false); drawHearts(g); showQ(g);
  if (evo) { g.busy = true; setTimeout(() => evolve(g, form), 450); }
};
const addKey = q => { const m = LS.get(K("seen"), []); m.push(q.key); LS.set(K("seen"), m.slice(-90)); };
function spawnMon(g, anim) {
  const j = g.mi, boss = j === g.L.m - 1, d = monsterFor(g.idx, j, boss), el = $("mon");
  el.className = "mon" + (boss ? " boss" : "") + (anim ? " enter" : ""); el.innerHTML = monsterSvg(d.shape, d.pal, d.fierce + (boss ? 1 : 0));
  $("monW").style.setProperty("--ms", (.8 + g.idx * .045) * (boss ? 1.14 : 1)); $("mnm").textContent = MNAME[LANG][d.shape] + (boss ? " ★" : "");
  g.mmax = hpOf(g, j); g.mhp = g.mmax; setHp(g, true);
}
function setHp(g, snap) {
  const f = Math.max(0, g.mhp / g.mmax); $("mhr").style.width = (f * 100) + "%"; $("mhg").style.transition = snap ? "none" : ""; $("mhg").style.width = (f * 100) + "%";
  if (snap) { void $("mhg").offsetWidth; $("mhg").style.transition = ""; }
}
function drawHearts(g) { let h = ""; for (let i = 0; i < g.L.hp; i++) h += heartSvg(i < g.hp); $("hearts").innerHTML = h; }
function setCmb(g, bump) {
  const e = $("cmb"), t = comboTier(g.combo); e.className = "cmb" + (g.combo >= 2 ? " on t" + t : "") + (bump ? " pop" : "");
  e.innerHTML = g.combo >= 2 ? '<svg viewBox="0 0 24 24"><path d="M12 2C13 7 19 9 19 15a7 7 0 0 1-14 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3-1-6 1-9z" fill="#FF8A1F" stroke="#B0420A" '
    + 'stroke-width="1.600" stroke-linejoin="round"/></svg><b>x'
    + g.combo + "</b>" : "";
  $("hero").classList.toggle("aura", g.combo >= 5);
}
function picHtml(p) {
  if (!p) return ""; const n = p.n || 1, src = "../../../shared/art/learn/icons/" + p.icon + ".svg";
  return '<div class="pg n' + (n > 6 ? 3 : n > 3 ? 2 : n > 1 ? 1 : 0) + '">' + Array.from({ length: n }, () => '<img src="' + src + '" alt="" draggable="false">').join("") + "</div>";
}
function showQ(g) {
  const q = g.qs[g.qi]; $("qpic").innerHTML = picHtml(q.pic); $("qpic").hidden = !q.pic;
  $("qpr").textContent = T(q.p); $("qbig").textContent = q.big || ""; $("qbig").hidden = !q.big; $("qbig").className = "qbig " + q.f + (q.big && q.big.length > 22 ? " long" : "");
  $("qvi").textContent = (q.f === "letter" || q.f === "scramble") ? q.vi || "" : q.vi || ""; $("qvi").hidden = !$("qvi").textContent;
  const mx = Math.max(...q.opts.map(o => o.length)); [...$("ans").children].forEach((b, i) => { b.textContent = q.opts[i];
    b.className = "ab" + (mx > 14 ? " xs" : mx > 9 ? " sm" : ""); b.disabled = false; });
  $("stage").classList.remove("cine"); g.busy = false; updHud(); startTimer(g);
}
function stopTimer() { clearInterval(tmrI); tmrI = 0; }
function startTimer(g) {
  stopTimer(); const bar = $("tmr"), T0 = g.L.time * 1000; bar.style.transition = "none"; bar.style.transform = "scaleX(1)"; $("qp").classList.toggle("timed", !!T0); if (!T0) return;
  g.left = T0; let t0 = performance.now(); void bar.offsetWidth; bar.style.transition = "transform .1s linear";
  tmrI = setInterval(() => { const now = performance.now(), dt = now - t0; t0 = now; if (!alive(g) || g.busy) return;
    if (paused) return; g.left -= dt; bar.style.transform = "scaleX(" + Math.max(0, g.left / T0) + ")"; if (g.left <= 0) answer(-1);
    }, 100);
}
function answer(i) {
  const g = Q_API.G; if (!g || g.over || g.busy || paused) return; g.busy = true; stopTimer(); const q = g.qs[g.qi], btn = [...$("ans").children]; btn.forEach(b => { b.disabled = true; });
  btn[q.ci].classList.add("ok"); if (i >= 0 && i !== q.ci) btn[i].classList.add("bad"); if (!HELPER && !g.daily && !g.ch) addKey(q);
  if (i === q.ci) correct(g); else miss(g, i < 0);
}
async function correct(g) {
  g.combo++; g.maxCombo = Math.max(g.maxCombo, g.combo); g.pts += 10 + Math.min(g.combo, 8) * 3; g.mhp--; const kill = g.mhp <= 0; sfx.ok(); setCmb(g, true); updHud();
  await cine(g, kill); if (!alive(g)) return;
  if (kill) { g.kills++; g.pts += 40; g.mi++; if (g.mi >= g.L.m) return win(g); spawnMon(g, true); }
  g.qi++; showQ(g);
}
async function cine(g, kill) {
  const st = $("stage"), hw = $("heroW"), mw = $("monW"), rm = RM(), hero = $("hero"), mon = $("mon"), form = g.form;
  const h0 = pt(hw), m0 = pt(mw), S = st.getBoundingClientRect(), s = rm ? 1 : Math.min(2.2, S.width * .58 / h0.w, S.height * .6 / h0.h);
  const L = fxl().getBoundingClientRect(), cy = L.height * .42;
  if (!rm) {
    const setT = (el, c, o) => { el.style.setProperty("--tx", (L.width * c - o.x) + "px"); el.style.setProperty("--ty", (cy - o.y) + "px"); el.style.setProperty("--ts", s); };
    setT(hw, .3, h0); setT(mw, .7, m0);
    st.classList.add("cine"); await wait(400); if (!alive(g)) return;
  }
  const strikes = g.combo >= 6 ? 3 : g.combo >= 3 ? 2 : 1, tier = comboTier(g.combo);
  for (let k = 0; k < strikes; k++) {
    const last = k === strikes - 1, hp = pt(hero), mp = pt(mon); hero.style.setProperty("--lx", ((mp.x - hp.x) * .55) + "px");
      hero.classList.remove("lunge"); void hero.offsetWidth; hero.classList.add("lunge");
    await wait(rm ? 60 : 150); if (!alive(g)) return;
    mon.classList.remove("hit"); void mon.offsetWidth; mon.classList.add("hit"); mp.w = mon.getBoundingClientRect().width;
    if (last) { setHp(g); fxHit(pt(hero), pt(mon), form, g.combo); } else { sfx.step(); particles(pt(mon), 7, 70,
      palette(form, tier), false); ring(pt(mon), palette(form, tier)[0], 0, 120); shake(2); }
    await wait(rm ? 160 : last ? 480 : 260); if (!alive(g)) return;
  }
  mon.classList.remove("hit");
  if (kill) {
    mon.classList.add("ko"); fireworks({ w: L.width, h: L.height }); sfx.win(); await wait(rm ? 300 : 520); if (!alive(g)) return;
  }
  if (!rm) { st.classList.remove("cine"); await wait(380); }
  [hw, mw].forEach(el => ["--tx", "--ty", "--ts"].forEach(k => el.style.removeProperty(k)));
  return true;
}
async function miss(g, timeout) {
  g.combo = 0; g.wrong++; g.hp--; sfx.no(); if (window.NPFx) NPFx.buzz(30); setCmb(g, false); updHud(); const mon = $("mon"), hero = $("hero");
  if (timeout) toast(T("lose.t"), 700, "warn");
  const mp = pt(mon), hp = pt(hero); mon.style.setProperty("--ax", (hp.x - mp.x) * .6 + "px"); mon.classList.remove("atk"); void mon.offsetWidth; mon.classList.add("atk");
  await wait(RM() ? 80 : 230); if (!alive(g)) return; hero.classList.remove("hurt"); void hero.offsetWidth; hero.classList.add("hurt"); vignette("#ff4040"); drawHearts(g);
  sparkMini(hp); await wait(RM() ? 200 : 620); if (!alive(g)) return; mon.classList.remove("atk");
  if (g.hp <= 0) return lose(g);
  g.qi++; showQ(g);
}
const sparkMini = p => particles(p, 6, 50, ["#ff6b6b", "#fff"], false);
function win(g) {
  g.pts += 60 + g.hp * 10; const st = g.wrong <= 1 ? 3 : g.wrong <= 3 ? 2 : 1; $("hero").classList.add("cheer"); sfx.win(); updHud();
  setTimeout(() => { if (!alive(g)) return; g.info = T("info", { k: g.kills, m: g.L.m }); finish({ score: g.pts, stars: st }); $("enH").textContent = T("win"); endTweaks(g); }, RM() ? 500 : 1100);
}
function lose(g) {
  g.lost = true; $("hero").classList.add("down"); setTimeout(() => { if (!alive(g)) return; g.info = T("info", { k: g.kills,
    m: g.L.m }); finish({ score: g.pts, stars: 0 }); $("enH").textContent = T("lose"); endTweaks(g); }, 800);
}
function endTweaks(g) { $("stage").classList.add("done"); if (g.idx >= 3) $("shareBtn").hidden = true; }
async function evolve(g, form) {
  const hw = $("heroW"), hero = $("hero"); hero.classList.add("evo"); const p = pt(hero); evolveFx(p); await wait(RM() ? 100 : 520); if (!alive(g)) return;
  hero.innerHTML = heroSvg(form); hw.className = "hw f" + form; g.form = form; LS.set(K("form"), form); floatText({ x: fxl().clientWidth / 2,
    y: p.y - p.h * .5 }, T("evo") + " " + T("frm")[form], "evt");
  await wait(RM() ? 200 : 900); hero.classList.remove("evo"); g.busy = false;
}
Q.hud = g => ["👾 " + Math.min(g.mi + 1, g.L.m) + "/" + g.L.m + (g.idx >= 3 ? " · " + T("lvl", { n: g.idx + 1 }) : ""), "⭐ " + g.pts];
Q.snap = g => ({ idx: g.idx, qi: g.qi, mi: g.mi, mhp: g.mhp, hp: g.hp, c: g.combo, p: g.pts, w: g.wrong, k: g.kills });
Q.restore = (g, x) => {
  const I = (v, a, z, d) => Number.isInteger(v) && v >= a && v <= z ? v : d;
  g.qi = I(x.qi, 0, g.qs.length - 1, 0); g.mi = I(x.mi, 0, g.L.m - 1, 0); g.hp = I(x.hp, 1, g.L.hp, g.L.hp); g.combo = I(x.c,
    0, 99, 0); g.pts = I(x.p, 0, 9999, 0); g.wrong = I(x.w, 0, 99, 0); g.kills = I(x.k, 0, g.L.m, 0);
  spawnMon(g, false); g.mhp = I(x.mhp, 1, g.mmax, g.mmax); setHp(g, true); drawHearts(g); setCmb(g, false); showQ(g);
};
Q.relang = g => { if (!g.over) { showQ(g); $("mnm").textContent = MNAME[LANG][monsterFor(g.idx, g.mi, g.mi === g.L.m - 1).shape] + (g.mi === g.L.m - 1 ? " ★" : ""); } };
addEventListener("keydown", e => { const i = "123".indexOf(e.key); if (i >= 0 && Q_API.G && !Q_API.G.over) answer(i); });
