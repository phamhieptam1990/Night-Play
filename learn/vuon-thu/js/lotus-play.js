/* NHẢY LÁ SEN · luật chơi. Hàng lá sen nối nhau tới chân trời; bé CHẠM đúng lá mang đơn vị kế tiếp của từ (c → á) để thú nhảy tới; sai: lá chìm, mất tim; hết giờ hàng: mất tim.
   Hết từ: thú nhảy lên hoa sen, hiện hình + đọc từ. Càng về sau thời gian mỗi hàng càng ngắn. Combo nhân điểm; chạm nhanh được thưởng. Phím ←/↑/→ hoặc 1·2·3 chọn lá. */
(function (V) {
  "use strict";
  const tone = (f, du, ty) => { try { const A = V.lotusAC || (V.lotusAC = new (window.AudioContext || window.webkitAudioContext)()), o = A.createOscillator(), g = A.createGain(); o.type = ty || "sine"; o.frequency.value = f; g.gain.value = .06; g.gain.exponentialRampToValueAtTime(.001, A.currentTime + du); o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime + du); } catch (e) {} };
  const SFX = { hop: () => tone(520, .12, "triangle"), good: () => { tone(660, .12); setTimeout(() => tone(990, .2), 110); }, bad: () => tone(150, .3, "sawtooth"), win: () => { tone(523, .15); setTimeout(() => tone(659, .15), 130); setTimeout(() => tone(784, .3), 260); } };
  V.lotusPlay = (cv, o) => {
    const g = o.g, NW = 5 + g, plan = V.lotusPlan(g, NW), rows = []; let wi0 = 0;
    plan.forEach((w, wi) => { w.units.forEach((u, ui) => rows.push({ t: "pad", wi: wi, ui: ui, ans: u.ans, opts: u.opts, lane: u.lane, sunk: [0, 0, 0] })); rows.push({ t: "flower", wi: wi }); });
    const S = { rows: rows, plan: plan, pr: -1, pl: 1, cam: -1, t: 0, hearts: 3, score: 0, combo: 0, rowT: 0, hop: null, fall: 0, shake: 0, pops: [], rip: [], fx: [], fish: [], done: 0, ok: 0, slow: 0, wi: 0, ui: 0, pet: o.pet, ended: false, flash: 0, winT: 0, bonus: 0 };
    const rowTime = () => Math.max(2.6, 7.5 - S.done * .45 - g * .25);
    let run = true, raf = 0, last = 0;
    const hud = () => { const w = plan[Math.min(S.wi, NW - 1)]; o.onHud({ hearts: S.hearts, score: S.score, combo: S.combo, w: w, ui: S.ui, done: S.done, n: NW, tp: Math.max(0, S.rowT / rowTime()), got: S.got }); };
    const pop = (s, x, y, col) => S.pops.push({ s: s, x: x, y: y, t: 0, col: col || "#fff" });
    const finish = win => { if (S.ended) return; S.ended = true; run = false; if (win) SFX.win(); o.onEnd({ win: win, score: S.score, hearts: S.hearts, done: S.done, n: NW }); };
    const next = () => S.rows[S.pr + 1];
    const startRow = () => { S.rowT = rowTime(); const r = next(); if (r && r.t === "pad" && r.ui === 0) { S.wi = r.wi; S.ui = 0; hud(); o.say("Ghép chữ: " + S.plan[r.wi].w); } else if (r && r.t === "pad") { S.ui = r.ui; hud(); } };
    const lose = why => { S.hearts--; S.combo = 0; S.shake = .35; S.flash = .4; SFX.bad(); hud(); if (S.hearts <= 0) setTimeout(() => finish(false), 650); };
    const hopTo = (r, l, cb) => { S.hop = { fr: S.pr, fl: S.pl, tr: r, tl: l, t: 0, cb: cb }; SFX.hop(); };
    const choose = l => {
      if (S.hop || S.ended || S.hearts <= 0) return; const r = next(); if (!r || r.t !== "pad" || r.sunk[l]) return;
      if (l === r.lane) { const fast = S.rowT > rowTime() * .6; S.combo++; const m = Math.min(5, 1 + Math.floor(S.combo / 4)), pts = (10 + (fast ? 5 : 0)) * m; S.score += pts; S.got = r.ans; pop("+" + pts, .5, .52, fast ? "#FFD24D" : "#fff"); if (S.combo % 4 === 0) pop("x" + m + "!", .5, .4, "#FF8FA3"); SFX.good();
        hopTo(S.pr + 1, l, () => { S.pr++; S.pl = l; if (next() && next().t === "flower") setTimeout(() => hopTo(S.pr + 1, 1, flowerDone), 160); else startRow(); }); }
      else { r.sunk[l] = 1; S.rip.push({ r: S.pr + 1, l: l, t: 0 }); lose(); }
    };
    function flowerDone() { S.pr++; S.pl = 1; S.done++; S.ok++; S.score += 30; const w = S.plan[S.wi]; S.ui = w.units.length; S.celebrate = { w: w, t: 0 }; o.say(w.w); pop("Giỏi quá! +30", .5, .45, "#7BD36B"); S.got = ""; hud();
      if (S.done >= NW) { setTimeout(() => finish(true), 1500); return; } setTimeout(() => { S.celebrate = null; startRow(); }, 1700); }
    const kx = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height]; };
    cv.onpointerdown = e => { const p = kx(e), hit = V.lotusHit ? V.lotusHit(S, cv, p[0], p[1]) : -1; if (hit >= 0) choose(hit); };
    const KM = { ArrowLeft: 0, a: 0, 1: 0, ArrowUp: 1, w: 1, 2: 1, ArrowRight: 2, d: 2, 3: 2 }, kd = e => { if (KM[e.key] != null) { choose(KM[e.key]); e.preventDefault(); } }; addEventListener("keydown", kd);
    function step(dt) {
      S.t += dt; if (S.shake > 0) S.shake -= dt; if (S.flash > 0) S.flash -= dt; if (S.celebrate) S.celebrate.t += dt;
      if (S.hop) { S.hop.t += dt / .36; if (S.hop.t >= 1) { const cb = S.hop.cb; S.rip.push({ r: S.hop.tr, l: S.hop.tl, t: 0 }); S.hop = null; if (cb) cb(); } }
      const pr = S.hop ? S.hop.fr + (S.hop.tr - S.hop.fr) * Math.min(1, S.hop.t) : S.pr; S.cam += (pr - S.cam) * Math.min(1, dt * 6);
      const r = next(); if (r && r.t === "pad" && !S.hop && !S.celebrate) { S.rowT -= dt; if (S.rowT <= 0) { S.rowT = rowTime(); S.rip.push({ r: S.pr, l: S.pl, t: 0 }); lose(); } S.ht = (S.ht || 0) + dt; if (S.ht > .1) { S.ht = 0; hud(); } }
      if (Math.random() < dt * .35) S.fish.push({ x: Math.random(), z: 1 + Math.random() * 5, t: 0 });
      for (let i = S.rip.length - 1; i >= 0; i--) { S.rip[i].t += dt; if (S.rip[i].t > 1) S.rip.splice(i, 1); } for (let i = S.fish.length - 1; i >= 0; i--) { S.fish[i].t += dt; if (S.fish[i].t > 1) S.fish.splice(i, 1); }
    }
    function loop(ts) { const dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts; if (run) step(dt); V.lotusDraw(cv, S, dt); raf = requestAnimationFrame(loop); }
    V.lotusState = S; startRow(); hud(); raf = requestAnimationFrame(loop);
    return { stop: () => { run = false; S.ended = true; cancelAnimationFrame(raf); removeEventListener("keydown", kd); }, pause: v => { run = !v; last = 0; }, choose: choose };
  };
})(window.VT);
