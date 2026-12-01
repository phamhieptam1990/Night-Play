/* TRƯỢT NƯỚC · khung màn hình (cùng khung .kcx với các màn Khu Chợ), HUD (tim, sao, thanh quãng đường, câu "Catch the …!"), màn bắt đầu/kết thúc, thưởng xu, và lối vào: chạm đài phun nước. */
(function () {
  "use strict";
  const el = KC.el, say = () => {}, ico = n => PI.svg(n);
  KC.slide = back => {
    const ov = el("div", "kcx"), card = el("div", "kcx-card sl"), x = el("button", "kcx-x"), wrap = el("div", "sl-wrap"), cv = el("canvas", "sl-cv"), hudEl = el("div", "sl-hud"), cover = el("div", "sl-cover");
    x.type = "button"; x.setAttribute("aria-label", "Close"); card.appendChild(el("h2", "", "Water slide")); card.appendChild(wrap); card.appendChild(x);
    wrap.appendChild(cv); wrap.appendChild(hudEl);
    const rel = [], ctl = el("div", "sl-ctl"), AR = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    [["l", "Left", AR("M15 5l-7 7 7 7")], ["j", "Jump", AR("M6 15l6-6 6 6")], ["r", "Right", AR("M9 5l7 7-7 7")]].forEach(a => { const b = el("button", "sl-b sl-" + a[0], a[2]); b.type = "button"; b.setAttribute("aria-label", a[1]); ctl.appendChild(b);
      if (a[0] === "j") b.onpointerdown = e => { e.preventDefault(); if (G) G.jump(); };
      else { const on = v => { if (G) G.hold(a[0], v); b.classList.toggle("on", v); }; b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} on(1); }; ["pointerup", "pointerleave", "pointercancel", "lostpointercapture"].forEach(t => { b["on" + t] = () => on(0); }); b.oncontextmenu = e => e.preventDefault(); rel.push(() => on(0)); } });
    /* CHỐNG KẸT NÚT: nhả ở bất cứ đâu / mất tiêu điểm / đổi tab đều thả hết nút giữ (trước đây ngón nhấc ngoài nút → kẹt ◀, bé trượt sang trái mãi) */
    const relAll = () => rel.forEach(f => f()); ["pointerup", "pointercancel", "touchend", "touchcancel", "blur"].forEach(t => addEventListener(t, relAll)); document.addEventListener("visibilitychange", relAll);
    wrap.appendChild(ctl); wrap.appendChild(cover); ov.appendChild(card); document.body.appendChild(ov);
    let G = null, alive = true; try { KC.slideLast = localStorage.getItem("kc:slide:pet") || ""; } catch (e) {}
    const close = () => { alive = false; ["pointerup", "pointercancel", "touchend", "touchcancel", "blur"].forEach(t => removeEventListener(t, relAll)); document.removeEventListener("visibilitychange", relAll); KC.slideMusic.stop(true); if (G) G.stop(); ov.remove(); document.removeEventListener("visibilitychange", vis); if (back) back(); }; x.onclick = close;
    const vis = () => { if (G) G.pause(document.hidden); }; document.addEventListener("visibilitychange", vis);
    const fit = () => { const r = wrap.getBoundingClientRect(), touch = matchMedia("(pointer:coarse)").matches, cap = (touch ? 400 : 560) * (KC.slideQM || 1), d = Math.min(1.5, devicePixelRatio || 1, cap / Math.max(1, r.width)); cv.width = Math.max(10, r.width * d); cv.height = Math.max(10, r.height * d); }; fit();   /* điện thoại: canvas ≤ 400px ngang (CSS phóng to), vẽ ít điểm ảnh hơn nhiều */
    if (window.ResizeObserver) new ResizeObserver(fit).observe(wrap);
    hudEl.innerHTML = '<div class="sl-top"><b class="sl-h"></b><span class="sl-s"></span></div><div class="sl-row"><span class="sl-c"></span><span class="sl-sp"></span><span class="sl-p"></span></div><div class="sl-bar"><i></i></div><p class="sl-say"></p>';
    const q = k => hudEl.querySelector(k), hH = q(".sl-h"), hS = q(".sl-s"), hB = q(".sl-bar i"), hT = q(".sl-say"), hC = q(".sl-c"), hP = q(".sl-p"), hV = q(".sl-sp");
    const onHud = s => { hH.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="#FF4D6D" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg> ' + Math.max(0, s.hearts); hS.innerHTML = ico("star") + " " + s.score; hB.style.width = (s.pct * 100).toFixed(0) + "%";
      hC.style.display = s.combo > 1 ? "" : "none"; hC.textContent = "Combo " + s.combo + " · x" + s.mult; hC.style.setProperty("--p", (s.cp * 100).toFixed(0) + "%");
      hV.textContent = "Speed x" + (s.sp || 1).toFixed(1); hP.innerHTML = (s.shield ? '<i class="sh">🛡</i>' : "") + (s.magnet > 0 ? '<i class="mg">🧲</i>' : ""); hT.textContent = s.banner; hT.style.display = s.banner ? "" : "none"; };
    const onEnd = r => { KC.slideMusic.stop();
      const w = KC.wal(), st = r.win ? (r.hearts >= 3 ? 3 : r.hearts === 2 ? 2 : 1) : 0, coins = Math.max(r.win ? 3 : 1, Math.round(r.score / 4 * (r.win ? 1 : .5) * KC.mul())); w.coins += coins; KC.walSave(w);
      say(r.win ? "Splash! You did it!" : "Oh no! Try again!");
      if (/[?&]perf/.test(location.search)) { const fp = document.createElement("div"); fp.className = "sl-fps"; (typeof wrap !== "undefined" ? wrap : body).appendChild(fp); let n = 0, t0 = performance.now(); (function tk() { n++; const t = performance.now(); if (t - t0 > 1000) { fp.textContent = n + " fps · canvas " + cv.width + "x" + cv.height + " · q" + (window.KC && KC.slideQ || 0) + " · worst " + Math.round(KC.slideMax || 0) + "ms · jank " + (KC.slideJank || 0); KC.slideMax = 0; n = 0; t0 = t; } if (document.body.contains(fp)) requestAnimationFrame(tk); })(); }   /* ?perf=1 → hiện số khung hình/giây để báo lag */
    cover.className = "sl-cover on"; cover.innerHTML = '<div class="sl-card"><p class="kcx-ask">' + (r.win ? "Splash! You did it!" : "Oh no! You fell!") + '</p><div class="sl-st">' + [1, 2, 3].map(i => '<i class="' + (i <= st ? "on" : "") + '">' + ico("star") + "</i>").join("") +
        '</div><p class="kcx-sub">Score ' + r.score + " · " + ico("coin") + " +" + coins + '</p><div class="kcx-acts"></div></div>';
      const a = el("button", "kcx-clr", "Slide again"), d = el("button", "kcx-go", "Done"); a.type = d.type = "button"; d.onclick = close; a.onclick = () => { if (G) G.stop(); start(); };
      cover.querySelector(".kcx-acts").appendChild(a); cover.querySelector(".kcx-acts").appendChild(d);
    };
    const pets = KC.slideT.pets(); let pick = Math.max(0, pets.findIndex(p => p.key === (KC.slideLast || "")));
    const rider = () => { const p = pets[pick]; if (!p) return null; const im = new Image(); im.src = p.src; return { img: im, f: p.f }; };
    const start = () => { if (!alive) return; KC.slideMusic.start(); cover.className = "sl-cover"; cover.innerHTML = ""; onHud({ hearts: 3, score: 0, combo: 0, mult: 1, cp: 0, pct: 0, banner: "" }); G = KC.slidePlay(cv, { g: KC.curGrade(), onHud: onHud, onEnd: onEnd, say: say, rider: rider(), onQuality: q => { KC.slideQ = q; KC.slideQM = [1, .75, .55][q]; fit(); } }); };
    cover.className = "sl-cover on"; cover.innerHTML = '<div class="sl-card"><p class="kcx-ask">Drag to steer · tap or swipe UP to JUMP!</p><p class="kcx-sub">← → / A D steer · Space / ↑ jump · eat fruit & drinks · stars · shield</p><div class="kcx-acts"></div></div>';
    const go = el("button", "kcx-go", "Go!"); go.type = "button"; go.onclick = () => { KC.slideWarm(); say("Let's slide!"); start(); }; cover.querySelector(".kcx-acts").appendChild(go);
    const row = el("div", "sl-pets"); if (pets.length) { cover.querySelector(".sl-card").insertBefore(row, cover.querySelector(".kcx-acts")); cover.querySelector(".sl-card").insertBefore(el("p", "kcx-sub", "Pick your pet"), row);
      const paint = () => { row.innerHTML = ""; pets.slice(0, 12).forEach((p, i) => { const b = el("button", "sl-pet" + (i === pick ? " on" : ""), '<img alt="" src="' + p.src + '" style="filter:' + p.f + '">'); b.type = "button"; b.setAttribute("aria-label", p.name); b.onclick = () => { pick = i; try { localStorage.setItem("kc:slide:pet", p.key); } catch (e) {} paint(); }; row.appendChild(b); }); }; paint(); }
    else cover.querySelector(".sl-card").insertBefore(el("p", "kcx-sub", "Hatch a pet in the Pet Zoo to ride with it!"), cover.querySelector(".kcx-acts"));
  };
  /* lối vào: chạm đài phun nước ngoài cảnh (không khi đang có màn khác mở) */
  document.addEventListener("click", e => { const f = e.target.closest && e.target.closest(".plaza"); if (f && !document.querySelector(".kcx,.wk-ov")) { KC.slide(); } });
})();
