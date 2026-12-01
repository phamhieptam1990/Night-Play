/* NHẢY LÁ SEN · khung màn hình (V.panel toàn màn), HUD (tim, điểm, thẻ từ có hình + ô chữ, thanh giờ, combo), chọn thú từ bộ sưu tập, màn bắt đầu/kết thúc, thưởng. Ô vào: Nhà thú con (act-hub.js). */
(function (V) {
  "use strict";
  const el = V.el;
  V.lotus = back => {
    const P = V.panel("Nhảy lá sen", back), body = P.body; P.ov.firstChild.classList.add("lt");
    const cv = el("canvas", "lt-cv"), hud = el("div", "lt-hud"), cover = el("div", "lt-cover on"); body.appendChild(cv); body.appendChild(hud); const jb = el("button", "lt-jump", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg><b>Nhảy xa</b>'); jb.type = "button"; jb.setAttribute("aria-label", "Nhảy xa"); jb.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); if (G) G.leap(); }; body.appendChild(jb); body.appendChild(cover);
    const pets = V.babies().map(b => ({ key: b.key, name: b.name, src: V.NB + b.art + ".svg", f: V.TONE[b.tone] ? V.TONE[b.tone].f : "none" })); let pick = 0, G = null, alive = true;
    try { const k = localStorage.getItem("vt:lotus:pet"); const i = pets.findIndex(p => p.key === k); if (i >= 0) pick = i; } catch (e) {}
    const fit = () => { const r = body.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(10, r.width * d); cv.height = Math.max(10, r.height * d); }; fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(body);
    const close = () => { alive = false; if (G) G.stop(); P.close(); }; P.ov.querySelector(".gf-back").onclick = close;
    hud.innerHTML = '<div class="lt-top"><b class="lt-h"></b><span class="lt-s"></span></div><div class="lt-bar"><i></i></div><span class="lt-c"></span>';
    const q = k => hud.querySelector(k);
    const onHud = s => { q(".lt-h").innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="#FF4D6D" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg> ' + Math.max(0, s.hearts);
      q(".lt-s").textContent = "★ " + s.score; jb.style.setProperty("--cd", ((s.cd || 0) * 100).toFixed(0) + "%"); jb.classList.toggle("wait", (s.cd || 0) > 0); q(".lt-bar i").style.width = (s.pct * 100).toFixed(0) + "%"; q(".lt-c").style.display = s.combo > 1 || s.fever ? "" : "none"; q(".lt-c").textContent = s.fever ? "🔥 FEVER x2 · " + s.combo : "Combo " + s.combo; };
    const rider = () => { const p = pets[pick]; if (!p) return null; const im = new Image(); im.src = p.src; return { img: im, f: p.f }; };
    const onEnd = r => { const f = V.walAdd("food", Math.max(1, Math.round(r.score / 25))), so = V.walAdd("soap", r.win ? 2 : 0), st = r.win ? (r.hearts >= 3 ? 3 : r.hearts === 2 ? 2 : 1) : 0;
      V.say(r.win ? "Giỏi quá, con ghép đúng hết rồi!" : "Chưa được rồi, thử lại nhé!"); document.querySelector(".gf-w") && 0;
      cover.className = "lt-cover on"; cover.innerHTML = '<div class="lt-box"><p class="hx-ask">' + (r.win ? "Giỏi quá!" : "Chưa qua ao rồi") + '</p><div class="lt-st">' + [1, 2, 3].map(i => '<i class="' + (i <= st ? "on" : "") + '">★</i>').join("") + '</div><p class="ac-sub">Điểm ' + r.score + " · sao " + Math.round(r.stars) + " · +🍖" + f + (so ? " +🧼" + so : "") + '</p><div class="lt-acts"></div></div>';
      const a = el("button", "hx-ok", "Chơi lại"), d = el("button", "hx-ok lt-done", "Xong"); a.type = d.type = "button"; d.onclick = close; a.onclick = () => { if (G) G.stop(); start(); }; cover.querySelector(".lt-acts").appendChild(a); cover.querySelector(".lt-acts").appendChild(d); };
    const start = () => { if (!alive) return; cover.className = "lt-cover"; cover.innerHTML = ""; G = V.lotusPlay(cv, { g: V.curGrade(), pet: rider(), onHud: onHud, onEnd: onEnd, say: V.say }); };
    if (/[?&]perf/.test(location.search)) { const fp = document.createElement("div"); fp.className = "lt-fps"; (typeof wrap !== "undefined" ? wrap : body).appendChild(fp); let n = 0, t0 = performance.now(); (function tk() { n++; const t = performance.now(); if (t - t0 > 1000) { fp.textContent = n + " fps · canvas " + cv.width + "x" + cv.height + " · q" + (window.KC && KC.slideQ || 0); n = 0; t0 = t; } if (document.body.contains(fp)) requestAnimationFrame(tk); })(); }   /* ?perf=1 → hiện số khung hình/giây để báo lag */
    cover.innerHTML = '<div class="lt-box"><p class="hx-ask">Nhảy lá sen, ăn sao, né vật cản!</p><p class="ac-sub">Chạm TRÁI · GIỮA · PHẢI (hoặc ← →) đổi hàng · nút ▲ hoặc Space nhảy xa qua vật cản</p><div class="lt-pets"></div><div class="lt-acts"></div></div>';
    const row = cover.querySelector(".lt-pets"), paint = () => { row.innerHTML = ""; pets.slice(0, 12).forEach((p, i) => { const b = el("button", "lt-pet" + (i === pick ? " on" : ""), '<img alt="" src="' + p.src + '" style="filter:' + p.f + '">'); b.type = "button"; b.setAttribute("aria-label", p.name); b.onclick = () => { pick = i; try { localStorage.setItem("vt:lotus:pet", p.key); } catch (e) {} paint(); }; row.appendChild(b); }); }; paint();
    const go = el("button", "hx-ok", "Bắt đầu!"); go.type = "button"; go.onclick = () => { V.say("Nhảy lá sen nào!"); start(); }; cover.querySelector(".lt-acts").appendChild(go);
  };
})(window.VT);
