"use strict";
/* Đấu Toán Đánh Quái — luồng ván: chọn đúng → sóc lao tới đánh (mạnh theo bậc combo), quái mất máu / bị hạ gục / quái mới; chọn sai hay hết giờ → quái phản công nhẹ, combo về 0, mất 1 tim. */
const wait = ms => new Promise(r => setTimeout(r, ms));
const tierOf = c => c >= 7 ? 4 : c >= 5 ? 3 : c >= 3 ? 2 : c >= 2 ? 1 : 0;       /* bậc đòn đánh theo combo */
const DMG = [1, 1, 1.5, 1.5, 2];
function pts(id) { const f = $("field").getBoundingClientRect(), r = $(id).getBoundingClientRect(); return { x: r.left - f.left + r.width / 2, y: r.top - f.top + r.height * .48, w: r.width,
  f }; }
function anim(el, kf, o) { try { return el.animate(kf, Object.assign({ fill: "none" }, o)).finished.catch(() => {}); } catch (e) { return wait(o.duration); } }
const REDUCED = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const tf = (b, dx, dy, rot, sc) => "translate(" + (b.x + (dx || 0)) + "px," + (b.y + (dy || 0)) + "px) rotate(" + (rot || 0) + "deg) scale(" + b.s * (sc || 1) + ")";
const ctr = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
async function cineIn() {        /* đúng → ẩn bảng câu hỏi, phóng 2 nhân vật ra GIỮA màn để đánh cận cảnh */
  const Z = { x: 0, y: 0, s: 1 }, cn = { me: Z, foe: Z, skip: REDUCED() }; if (cn.skip) return cn;
const d = $("duel"), dr = d.getBoundingClientRect(), A = $("me").getBoundingClientRect(), B = $("foe").getBoundingClientRect(), ca = ctr(A), cb = ctr(B), cx = dr.left + dr.width / 2,
    cy = dr.top + dr.height * .5;
const port = dr.height > dr.width, S = Math.min(dr.width * .5 / A.width, dr.height * .62 / A.height, 2.2), off = dr.width * (port ? .2 : .2), dy = port ? dr.height * .08 : 0,
    Sf = Math.min(S * A.width / B.width * .95, dr.width * .5 / B.width);
  cn.me = { x: cx - off - ca.x, y: cy + dy - ca.y, s: S }; cn.foe = { x: cx + off - cb.x, y: cy - dy - cb.y, s: Sf };
  d.classList.add("fly", "cine"); sfx.step();
await Promise.all([anim($("me"), [{ transform: "none" }, { transform: tf(cn.me) }], { duration: 320, easing: "cubic-bezier(.2,1.1,.3,1)", fill: "forwards" }), anim($("foe"),
    [{ transform: "none" }, { transform: tf(cn.foe) }], { duration: 320, easing: "cubic-bezier(.2,1.1,.3,1)", fill: "forwards" })]);
  return cn;
}
async function cineOut(cn, foeGone) {
  const me = $("me"), foe = $("foe"), d = $("duel"); d.classList.remove("cine");
if (!cn.skip) await Promise.all([anim(me, [{ transform: tf(cn.me) }, { transform: "none" }], { duration: 360, easing: "ease-in-out" }), foeGone ? wait(360) : anim(foe,
    [{ transform: tf(cn.foe) }, { transform: "none" }], { duration: 360, easing: "ease-in-out" })]);
  me.getAnimations().forEach(x => x.cancel()); foe.getAnimations().forEach(x => x.cancel()); d.classList.remove("fly"); me.classList.remove("atk");
}
async function dash(tier, cn) {  /* sóc lao tới đánh trúng quái; tier càng cao thì nhảy cung / xoay vòng */
const me = $("me"), a = me.getBoundingClientRect(), b = $("foe").getBoundingClientRect(), dx = Math.max(8, ctr(b).x - ctr(a).x - a.width * .6), j = tier >= 1 ? a.width * (.2 +
    tier * .07) : 0, sp = tier >= 3 ? 360 : 0, B = cn.me;
  const kf = [{ transform: tf(B) }];
  if (tier >= 1) kf.push({ transform: tf(B, dx * .5, -j, sp ? sp / 2 : -8), offset: .5 });
  kf.push({ transform: tf(B, dx, tier >= 1 ? -j * .2 : 0, sp, 1.08 + tier * .04) });
  me.classList.add("atk"); await anim(me, kf, { duration: tier >= 3 ? 220 : 180, easing: "cubic-bezier(.5,0,.9,.4)", fill: "forwards" });
  return { dx, sp };
}
function retreat(d, cn) { return anim($("me"), [{ transform: tf(cn.me, d.dx, 0, d.sp, 1.1) }, { transform: tf(cn.me, -6, 0, 0, .98), offset: .7 }, { transform: tf(cn.me) }], { duration: 280,
  easing: "ease-out", fill: "forwards" });
  }
function recoil(cn, tier) { const B = cn.foe, w = $("foe").getBoundingClientRect().width * (.16 + tier * .05);
return anim($("foe"), [{ transform: tf(B) }, { transform: tf(B, w, -w * .3, 10 + tier * 6, .94), offset: .3 }, { transform: tf(B) }], { duration: 400 + tier * 40, easing: "ease-out",
    fill: "forwards" });
  }
async function foeLunge() {      /* quái phản công nhẹ: lao về phía sóc rồi lùi lại */
  const foe = $("foe"), a = pts("me"), b = pts("foe"), dx = -(b.x - a.x - a.w * .55);
await anim(foe, [{ transform: "none" }, { transform: "translate(" + dx * .12 + "px,0) scale(.95,1.05)", offset: .25 }, { transform: "translate(" + dx + "px,-6%) scale(1.06)",
    offset: .55 }, { transform: "none" }], { duration: 480, easing: "ease-in-out" });
}
async function choose(k) {
  const g = Q_API.G; if (!g || g.over || busy || paused) return; busy = true; clearInterval(tmr); sfx.pick();
  const q = g.qs[g.qi], btn = $("ans").children[k];
  if (k === q.ci) return hitFlow(g, btn);
  btn.classList.add("bad"); btn.disabled = true; g.combo = 0; g.mis++; cmbShow(g); await hurtFlow(g, T("ouch"));
  if (g.over) return; busy = false; updHud(); g.L.time ? startTimer(g) : 0;
}
async function hurtFlow(g, say) {
  await foeLunge(); g.me--; renderHearts(g); sfx.no(); if (window.NPFx) NPFx.buzz(40); FX.hurt(say); updHud();
  if (g.me <= 0) await lose(g);
}
function timeUp(g) {
  if (busy || g.over) return; busy = true; clearInterval(tmr); g.combo = 0; g.mis++; cmbShow(g);
  hurtFlow(g, T("miss")).then(() => { if (g.over || g.won === false) return; g.qi++; showQ(g); });
}
async function hitFlow(g, btn) {
  btn.classList.add("ok"); g.combo++; g.best = Math.max(g.best, g.combo);
const tier = tierOf(g.combo), vis = Math.min(4, tier + (g.form >= 3 ? 1 : 0)), dmg = DMG[tier], sp = g.L.time ? Math.max(0, 1 - (performance.now() - tStart) / (g.L.time * 1000)) : .4,
    gain = 80 + Math.min(g.combo - 1, 8) * 10 + Math.round(sp * 30);
  const cn = await cineIn(), d = await dash(vis, cn); g.score += gain; g.hp -= dmg; const dead = g.hp <= .001;
  FX.hit(vis, pts("foe"), g.combo, gain, dead); $("foe").classList.add("hurt"); setBar(g); cmbShow(g); updHud();
  const back = retreat(d, cn); if (vis >= 3) await wait(110);
  if (dead) { await Promise.all([back, koFlow(g, cn)]); await cineOut(cn, true); }
  else { await Promise.all([back, recoil(cn, vis)]); await wait(vis >= 3 ? 420 : 200); $("foe").classList.remove("hurt"); await cineOut(cn, false); }
  if (g.over) return; if (!dead) { g.qi++; return showQ(g); }
  if (g.m + 1 >= g.L.m) return win(g);
  g.m++; g.hp = g.L.h; g.qi++; spawn(g, true); setBar(g, true); updHud(); await wait(380); showQ(g);
}
async function koFlow(g, cn) {
  const p = pts("foe"), foe = $("foe"), B = cn.foe, W = p.f.width; FX.ko(p);
await anim(foe, [{ transform: tf(B), opacity: 1 }, { transform: tf(B, W * .22, -W * .12, 220, .8), opacity: 1, offset: .5 }, { transform: tf(B, W * .6, -W * .4, 640, .15), opacity: 0 }],
    { duration: 640, easing: "ease-in", fill: "forwards" });
  foe.getAnimations().forEach(x => x.cancel()); foe.style.visibility = "hidden"; foe.classList.remove("hurt");
  $("me").animate([{ transform: tf(cn.me) }, { transform: tf(cn.me, 0, -30, 0, 1.06), offset: .4 }, { transform: tf(cn.me) }], { duration: 420, easing: "ease-out" });
}
function stars(g) { return g.mis <= 1 ? 3 : g.mis <= 3 ? 2 : 1; }
async function win(g) {
  g.won = true; busy = true; memSave(g); FX.finale(); await wait(1100);
  g.info = T("info", { k: g.L.m, n: g.L.m, c: g.best }); finish({ score: g.score + g.me * 40, stars: stars(g) });
}
async function lose(g) {
  g.won = false; busy = true; memSave(g); clearInterval(tmr); const me = $("me");
  await anim(me, [{ transform: "none" }, { transform: "rotate(-70deg) translate(-10%,8%)" }], { duration: 420, easing: "ease-in", fill: "forwards" });
  foeCheer(); await wait(700); g.info = T("info.l", { k: g.m, n: g.L.m }); finish({ score: g.score, stars: 0 });
}
function foeCheer() { $("foe").animate([{ transform: "none" }, { transform: "translateY(-14%)" }, { transform: "none" }, { transform: "translateY(-14%)" }, { transform: "none" }],
  { duration: 700 });
  }
for (const l of ["vi", "en"]) { const d = Q.dict[l], w = d["end.h"]; Object.defineProperty(d, "end.h", { get() { const g = Q_API.G; return g && g.won === false ? this["end.h0"] : w; } }); }
addEventListener("keydown", e => {
  const g = Q_API.G; if (!g || g.over || $("arena").hidden || paused) return; const d = +e.key; if (d >= 1 && d <= 3) choose(d - 1);
});
addEventListener("resize", () => { if (Q_API.G) $("me") && $("me").getAnimations().forEach(x => x.cancel()); });
