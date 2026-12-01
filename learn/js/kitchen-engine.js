/* LÕI BẾP dùng chung (Khu Chợ + Vườn Thú): kéo/chạm nguyên liệu vào NỒI, bước chop thả lên THỚT rồi chạm cắt, bước cook bấm Start/Stop đúng vùng xanh. Kitchen.start(card, o) dựng giao diện trong thẻ `card`.
   o = { steps, tier, speak(text), full (lời đọc cả công thức), stepText(step), label(id), pool [id nguyên liệu gây nhiễu], goCls, L:{start,stop,tapBoard,again,perfect,shelf}, gate(box, done(wrong)) (tuỳ chọn, hỏi trước mỗi bước), finish(info) } */
(function (root) {
  "use strict";
  const PI = root.PI, ico = n => PI.svg(n), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  root.Kitchen = { start(card, o) {
    const steps = o.steps, tier = o.tier || 1, L = o.L; let cur = 0, prog = 0, mistakes = 0, sel = "", boardN = 0, taps = 0, tm = 0, t0 = 0, locked = false;
    const SL = !!o.slides, pane = n => { if (!SL) return; card.querySelector(".kk-s1").classList.toggle("on", n === 1); card.querySelector(".kk-s2").classList.toggle("on", n === 2); [].forEach.call(card.querySelectorAll(".kk-dots i"), (d, k) => d.classList.toggle("on", k === n - 1)); card.classList.toggle("kk-at1", n === 1); };   /* o.slides: HAI SLIDE: 1 = câu hỏi mở tủ, 2 = kéo món làm theo thực đơn */
    const HEAD = '<div class="kk-steps"></div><p class="kk-say"></p>', GATE = '<div class="kk-gate"></div>', REST = '<div class="kk-stage"><div class="kk-zone" data-zone="board"><i class="kk-lab">' + ico("board") + '</i><div class="kk-on"></div></div><div class="kk-zone kk-pot" data-zone="pot"><i class="kk-lab">' + ico("pot") + '</i><div class="kk-in"></div></div></div><div class="kk-cook"></div><div class="kk-shelf"></div>';
    card.insertAdjacentHTML("beforeend", SL ? '<div class="kk-dots"><i></i><i class="on"></i></div><div class="kk-sl kk-s1">' + GATE + '</div><div class="kk-sl kk-s2 on">' + HEAD + REST + "</div>" : HEAD + GATE + REST);
    const $ = s => card.querySelector(s), stepsEl = $(".kk-steps"), sayEl = $(".kk-say"), gateBox = $(".kk-gate"), board = $('[data-zone="board"]'), pot = $('[data-zone="pot"]'), potIn = $(".kk-in"), boardOn = $(".kk-on"), cook = $(".kk-cook"), shelf = $(".kk-shelf");
    const need = Array.from(new Set(steps.filter(s => s.item).map(s => s.item))), extra = (o.pool || []).filter(v => need.indexOf(v) < 0);
    const items = need.concat(extra.sort(() => Math.random() - .5).slice(0, Math.max(2, 8 - need.length))).sort(() => Math.random() - .5);
    const cs = () => steps[cur], speak = t => { try { o.speak(t); } catch (e) {} };
    /* CHỈ HIỆN KHUNG ĐÍCH của bước: bước cho vào nồi → chỉ nồi (to, viền đỏ nhấp nháy); bước cắt → thớt (đích) + nồi mờ; bước nấu → chỉ nồi. Không còn hai khung giống nhau mà chỉ kéo vào một. */
    const zones = () => { const st = cs(), sg = card.querySelector(".kk-stage"), cut = !!st && st.t === "chop"; board.classList.toggle("kk-off", !cut); board.classList.toggle("kk-tgt", cut); pot.classList.toggle("kk-tgt", !!st && !cut); pot.classList.toggle("kk-dim", cut); if (sg) sg.classList.toggle("one", !cut); };
    const paint = () => { stepsEl.innerHTML = steps.map((s, i) => '<span class="' + (i < cur ? "done" : i === cur ? "now" : "") + '">' + (i < cur ? ico("check") : s.t === "cook" ? ico("pot") : ico(s.item)) + (tier < 4 || i === cur ? "<b>" + (s.n > 1 ? "×" + s.n : "") + "</b>" : "") + "</span>").join(""); ; zones();};
    const speakStep = () => { const s = cs(); if (!s) return; const t = o.stepText(s); sayEl.textContent = t; speak(t); };
    const wrong = z => { mistakes++; (z || card).classList.add("shk"); setTimeout(() => (z || card).classList.remove("shk"), 400); speak(L.again + " " + o.stepText(cs())); };
    const begin = () => { speakStep(); if (cs().t === "cook") cookUi(); };
    const startStep = () => { if (!o.gate) return setTimeout(begin, 350); locked = true; card.classList.add("kk-gating"); pane(1); o.gate(gateBox, w => { mistakes += w ? 1 : 0; gateBox.innerHTML = ""; locked = false; card.classList.remove("kk-gating"); pane(2); begin(); }, cur, steps[cur]); };   /* đang trả lời câu mở tủ: ẩn bong bóng lời cho đỡ cao */
    const next = () => { cur++; prog = 0; boardN = 0; taps = 0; boardOn.innerHTML = ""; cook.innerHTML = ""; paint(); if (cur >= steps.length) return fin(); startStep(); };
    const markSel = () => [].forEach.call(shelf.children, b => b.classList.toggle("on", b.dataset.id === sel));
    const drop = (id, z) => {
      const s = cs(); if (!s || !z || locked) return; sel = ""; markSel();
      if (s.t === "add" && z === "pot" && id === s.item) { prog++; potIn.insertAdjacentHTML("beforeend", '<span class="pop">' + ico(id) + "</span>"); speak(o.label(id)); pot.classList.add("bump"); setTimeout(() => pot.classList.remove("bump"), 300); if (prog >= s.n) setTimeout(next, 400); }
      else if (s.t === "chop" && z === "board" && id === s.item && boardN < s.n) { boardN++; boardOn.insertAdjacentHTML("beforeend", '<span class="pop">' + ico(id) + "</span>"); speak(o.label(id)); if (boardN >= s.n) sayEl.textContent = L.tapBoard; }
      else wrong(z === "pot" ? pot : board);
    };
    board.addEventListener("click", () => { const s = cs(); if (locked || !s || s.t !== "chop" || boardN < s.n || sel) return; taps++; board.classList.add("chop"); setTimeout(() => board.classList.remove("chop"), 160);
      if (taps >= 3 * s.n) { boardOn.innerHTML = ""; for (let i = 0; i < s.n; i++) potIn.insertAdjacentHTML("beforeend", '<span class="pop sm">' + ico(s.item) + "</span>"); setTimeout(next, 300); } });
    [board, pot].forEach(z => z.addEventListener("click", () => { if (sel) drop(sel, z.dataset.zone); }));
    items.forEach(id => {
      const b = el("button", "kk-ing", ico(id) + "<b>" + o.label(id) + "</b>"); b.type = "button"; b.dataset.id = id; shelf.appendChild(b);
      b.addEventListener("pointerdown", e => {
        if (locked) return; e.preventDefault(); const sx = e.clientX, sy = e.clientY; let fl = null;
        const mv = ev => { if (!fl && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) { fl = el("span", "kk-fl", ico(id)); document.body.appendChild(fl); } if (fl) { fl.style.left = ev.clientX + "px"; fl.style.top = ev.clientY + "px"; } };
        const up = ev => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
          if (fl) { fl.remove(); const z = document.elementsFromPoint(ev.clientX, ev.clientY).find(n => n.dataset && n.dataset.zone); drop(id, z ? z.dataset.zone : ""); if (!z) wrong(); }
          else { sel = sel === id ? "" : id; markSel(); speak(o.label(id)); } };
        addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up);
      });
    });
    function cookUi() {
      const n = cs().n, T = n / .75; cook.innerHTML = '<div class="bar"><i class="zn" style="left:60%;width:30%"></i><i class="fl"></i></div><button type="button" class="' + o.goCls + ' kk-go">' + L.start + '</button><span class="kk-sec"></span>';
      const go = cook.querySelector(".kk-go"), fl = cook.querySelector(".fl"), sec = cook.querySelector(".kk-sec"); let on = false;
      const stop = t => { pot.classList.remove("hot"); const f = t / T; if (f >= .6 && f <= .9) { speak(L.perfect); go.disabled = true; setTimeout(next, 500); } else { wrong(pot); on = false; fl.style.width = "0"; sec.textContent = ""; go.textContent = L.start; } };
      go.onclick = () => { if (locked) return; if (!on) { on = true; t0 = Date.now(); go.textContent = L.stop; pot.classList.add("hot"); clearInterval(tm); tm = setInterval(() => { const t = (Date.now() - t0) / 1000; fl.style.width = Math.min(100, t / T * 100) + "%"; sec.textContent = Math.floor(t) + " s"; if (t > T + .5) { clearInterval(tm); stop(t); } }, 60); } else { clearInterval(tm); stop((Date.now() - t0) / 1000); } };
    }
    function fin() { clearInterval(tm); const stars = mistakes === 0 ? 3 : mistakes <= 3 ? 2 : 1; shelf.remove(); gateBox.remove(); cook.remove(); if (SL) { pane(2); [].forEach.call(card.querySelectorAll(".kk-s1,.kk-dots"), e => e.remove()); } stepsEl.innerHTML = ""; o.finish({ stars: stars, mistakes: mistakes, stage: card.querySelector(".kk-stage"), say: sayEl }); }
    paint(); setTimeout(() => { sayEl.textContent = o.full; speak(o.full); setTimeout(startStep, 900); }, 300);
    return { stop() { clearInterval(tm); } };
  } };
})(window);
