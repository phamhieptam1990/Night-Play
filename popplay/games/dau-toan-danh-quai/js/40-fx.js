"use strict";
/* Đấu Toán Đánh Quái — hiệu ứng ĐÁNH TRÚNG + COMBO (DOM + CSS, không canvas, số hạt có trần để iPhone không lag):
bậc 0 tia chớp + hạt sao nhỏ · bậc 1 thêm vòng xung kích + chữ COMBO x2 · bậc 2 thêm chùm tia sáng + rung màn nhẹ · bậc 3 thêm vệt chém, vòng đôi, rung mạnh,
     dừng khựng · bậc 4 chớp trắng cả sân + hào quang.
   Hạ gục quái: chữ K.O., pháo hoa 3 điểm, sao thưởng. Âm thanh: WebAudio (không giọng đọc). */
const FXC = ["#ffe14d", "#ff7a3d", "#ff4d8d", "#5ee0ff", "#9d6bff", "#6bff9a"];
const SPARK = '<svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="M0-48L9-14L44-22L16-2L40 30L6 16L-2 48L-12 14L-46 26L-20 0L-44-26L-8-14Z" fill="var(--hit,#fff3a0)" stroke="var(--hit2,#ff8a3d)" stroke-width="5" stroke-linejoin="round"/></svg>';
function fxEl(cls, x, y, css, html, life) {
  const f = $("fxl"); if (!f) return null; while (f.childElementCount > 60) f.firstChild.remove();
const e = document.createElement("i"); e.className = "fx " + cls; e.style.left = x + "px"; e.style.top = y + "px"; if (css) e.style.cssText += css; if (html) e.innerHTML = html;
    f.appendChild(e); setTimeout(() => e.remove(), life || 900); return e;
}
function noise(d, v, f) {
  const c = audio(); if (!c) return; try {
    const n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; fl.type = "lowpass"; fl.frequency.value = f; g.gain.value = v; s.connect(fl);
      fl.connect(g); g.connect(c.destination); s.start();
  } catch (e) {}
}
function burst(x, y, n, rad, kind, col) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283 + i, r = rad * (.55 + Math.random() * .6), c = col || FXC[(Math.random() * FXC.length) | 0];
fxEl("pt " + kind, x, y, "--dx:" + Math.cos(a) * r + "px;--dy:" + Math.sin(a) * r + "px;--rot:" + (Math.random() * 540 - 270) + "deg;--c:" + c + ";--sz:" + (kind === "dot" ? 1.2 +
      Math.random() : .8 + Math.random() * .8), kind === "star" ? STAR : "", 900);
  }
}
const FX = {
  hit(tier, p, combo, gain, dead) {
    const x = p.x, y = p.y, u = p.w / 100;
    fxEl("spark", x, y, "--s:" + (1 + tier * .28), SPARK, 480);
    if (tier >= 1) fxEl("ring", x, y, "--s:" + (1.1 + tier * .3), "", 620);
    if (tier >= 2) fxEl("rays", x, y, "--s:" + (1 + tier * .22), "", 780);
    if (tier >= 3) { fxEl("ring r2", x, y, "--s:" + (1.6 + tier * .2), "", 760); fxEl("slash", x, y, "--rot:" + (-32 + Math.random() * 16) + "deg", "", 460); }
    burst(x, y, 3 + tier * 3 + (dead ? 4 : 0), u * (32 + tier * 12), "star");
    if (tier >= 2) burst(x, y, 4 + tier * 2, u * 40, "dot");
    fxEl("dmg", x, y - p.w * .45, "--c:" + FXC[tier % FXC.length], "+" + gain, 900);
const d = $("duel"); if (d && tier >= 2) { d.classList.remove("sk1", "sk2"); void d.offsetWidth; d.classList.add(tier >= 3 ? "sk2" : "sk1");
      setTimeout(() => d && d.classList.remove("sk1", "sk2"), 420); }
    const fl = $("field"); if (tier >= 4) fxEl("flash", 50, 50, "", "", 380), $("me").classList.add("aura"); else $("me").classList.remove("aura");
if (fl && tier >= 1 && combo >= 2) { const w = T("word")[Math.min(combo, 5)] || "";
      fxEl("ctext t" + tier, p.f.width / 2, p.f.height * (dead ? .2 : .3), "", "<b>" + T("combo") + " x" + combo + "</b>" + (w ? "<small>" + w + "</small>" : ""), 1100); }
    noise(.1 + tier * .035, .22 + tier * .03, 1500 + tier * 700); tone(150 + tier * 40, .14, "square", .07); if (combo >= 2) sfx.combo(combo);
    if (window.NPFx) NPFx.buzz(tier >= 3 ? 30 : 12);
  },
  hurt(say) {
    const m = $("me"), p = pts("me"); m.classList.remove("ouch"); void m.offsetWidth; m.classList.add("ouch"); setTimeout(() => m.classList.remove("ouch"), 520);
    fxEl("spark small", p.x, p.y, "--s:.7", SPARK, 420); if (say) fxEl("say", p.x, p.y - p.w * .55, "", say, 900); fxEl("flash red", 50, 50, "", "", 380);
  },
  ko(p) {
    fxEl("ctext ko", p.f.width / 2, p.f.height * .42, "", "<b>" + T("ko") + "</b>", 1300); sfx.win();
[[0, 0], [-.7, -.5], [.7, -.45]].forEach((o, i) => setTimeout(() => { const x = p.x + o[0] * p.w, y = p.y + o[1] * p.w; fxEl("ring", x, y, "--s:" + (1.6 - i * .2), "", 600); burst(x, y,
      11, p.w * (.95 - i * .1), i ? "dot" : "star"); noise(.14, .18, 3200); }, i * 170));
    fxEl("coin", p.x, p.y, "", STAR, 1000); this.setCombo(0);
  },
  finale() {
const f = $("field").getBoundingClientRect();
for (let i = 0; i < 5; i++) setTimeout(() => { const x = f.width * (.15 + Math.random() * .7), y = f.height * (.15 + Math.random() * .5); burst(x, y, 12, f.width * .22,
        i % 2 ? "dot" : "star"); fxEl("ring", x, y, "--s:1.4", "", 600); noise(.12, .14, 3600); }, i * 190);
  },
  evolve(f) {          /* tiến hoá: chớp trắng, đổi dạng ngay lúc sáng nhất, vòng sáng + sao + chữ TIẾN HOÁ */
const m = $("me"), p = pts("me"); anim(m, [{ filter: "brightness(1)" }, { filter: "brightness(9) saturate(0)", offset: .4 }, { filter: "brightness(1.3)" }], { duration: 760,
      easing: "ease-in-out" });
    setTimeout(() => { if ($("me")) { setHero(f); if (!HELPER) LS.set(K("form"), f); } }, 330);
setTimeout(() => { const q = pts("me"); fxEl("ring", q.x, q.y, "--s:2.2", "", 700); fxEl("ring r2", q.x, q.y, "--s:3", "", 800); fxEl("rays", q.x, q.y, "--s:1.6", "", 800); burst(q.x,
      q.y, 18, q.w * 1.2, "star"); burst(q.x, q.y, 10, q.w, "dot");
      fxEl("ctext t3", q.f.width / 2, q.f.height * .3, "", "<b>" + T("evo") + "</b><small>" + formName(f) + "</small>", 1300); sfx.win(); noise(.2, .2, 3000); }, 340);
  },
setCombo(n) { const c = $("cmb"); if (!c) return; if (n < 2) { c.className = "cmb"; return; } c.textContent = "x" + n; c.className = "cmb on t" + tierOf(n); c.classList.remove("bump");
    void c.offsetWidth; c.classList.add("bump"); }
};
function cmbShow(g) { FX.setCombo(g.combo); if (g.combo < 2 && $("me")) $("me").classList.remove("aura"); }
