/* NHẢY LÁ SEN · luật chơi. Cá sấu rượt phía sau: khoảng cách (gap) tụt dần theo thời gian; chạm đúng lá → thú nhảy tới + đẩy cá sấu ra xa; chạm sai → lá chìm + cá sấu áp sát; gap = 0 → bị đớp (mất tim).
   Mỗi từ: các hàng ghép chữ (c → á), rồi hàng NHẬN MẶT CHỮ (chọn từ đúng với hình), rồi nhảy lên hoa sen (hình + đọc từ). Chuồn chuồn vàng bay qua: chạm lấy thưởng. Đúng liên tiếp ≥6 → FEVER (điểm ×2). Phím ←/↑/→ hoặc 1·2·3. */
(function (V) {
  "use strict";
  const tone = (f, du, ty) => { try { const A = V.lotusAC || (V.lotusAC = new (window.AudioContext || window.webkitAudioContext)()), o = A.createOscillator(), g = A.createGain(); o.type = ty || "sine"; o.frequency.value = f; g.gain.value = .06; g.gain.exponentialRampToValueAtTime(.001, A.currentTime + du); o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime + du); } catch (e) {} };
  const SFX = { hop: () => tone(520, .12, "triangle"), good: () => { tone(660, .12); setTimeout(() => tone(990, .2), 110); }, bad: () => tone(150, .3, "sawtooth"), win: () => { tone(523, .15); setTimeout(() => tone(659, .15), 130); setTimeout(() => tone(784, .3), 260); }, bite: () => tone(110, .4, "square"), fly: () => tone(1320, .15), fever: () => { tone(784, .12); setTimeout(() => tone(1046, .25), 100); } };
  V.lotusPlay = (cv, o) => {
    const g = o.g, NW = 5 + g, plan = V.lotusPlan(g, NW), rows = [];
    plan.forEach((w, wi) => { w.units.forEach((u, ui) => rows.push({ t: "pad", wi: wi, ui: ui, ans: u.ans, opts: u.opts, lane: u.lane, sunk: [0, 0, 0] })); rows.push({ t: "pad", kind: "word", wi: wi, ui: w.units.length, ans: w.wordRow.ans, opts: w.wordRow.opts, lane: w.wordRow.lane, sunk: [0, 0, 0] }); rows.push({ t: "flower", wi: wi }); });
    /* CHẠY LIÊN TỤC: pos = vị trí (số hàng) của thú, tăng đều; thú nhảy từ lá này sang lá kế (vòng cung theo phần lẻ của pos); chạm trái/giữa/phải để đổi hàng. Tới hàng r thì chấm: đúng lá → điểm, sai → lá chìm + mất tim. */
    const S = { rows: rows, plan: plan, pos: -1.6, lane: 1, lx: 1, cam: -1.6, t: 0, hearts: 3, score: 0, combo: 0, pause: 0, shake: 0, pops: [], rip: [], fish: [], done: 0, wi: 0, ui: 0, pet: o.pet, ended: false, flash: 0, fever: 0, fly: null, flyT: 4, stars: 0, slow: 0, last: -2, got: 0, hint: g <= 2 ? 3.2 : g === 3 ? 2.2 : 0 };   /* hint: số hàng phía trước có vòng sáng chỉ LÁ AN TOÀN (lớp thấp nhiều, lớp cao ít/không) */
    let run = true, raf = 0, lastT = 0;
    const hud = () => o.onHud({ hearts: S.hearts, score: S.score, combo: S.combo, w: plan[Math.min(S.wi, NW - 1)], ui: S.ui, done: S.done, n: NW, kind: S.kind, fever: S.fever > 0 });
    const pop = (s, x, y, col) => S.pops.push({ s: s, x: x, y: y, t: 0, col: col || "#fff" });
    const pts = n => n * (S.fever > 0 ? 2 : 1), finish = win => { if (S.ended) return; S.ended = true; run = false; if (win) SFX.win(); o.onEnd({ win: win, score: S.score, hearts: S.hearts, done: S.done, n: NW, stars: S.stars }); };
    const lose = () => { S.hearts--; S.combo = 0; S.fever = 0; S.shake = .35; S.flash = .4; S.slow = .7; SFX.bad(); hud(); if (S.hearts <= 0) setTimeout(() => finish(false), 650); };
    const setLane = l => { if (S.ended || S.pause > 0) return; S.lane = Math.max(0, Math.min(2, l)); };
    const focus = () => { const r = S.rows[Math.floor(S.pos) + 1]; if (r && (r.wi !== S.wi || r.ui !== S.ui || (r.kind || "") !== S.kind) && r.t === "pad") { const nw = r.wi !== S.wi; S.wi = r.wi; S.ui = r.ui; S.kind = r.kind || ""; hud(); if (nw && r.ui === 0) o.say(plan[r.wi].w); } };
    function arrive(r) {   /* thú chạm hàng r */
      const row = S.rows[r]; if (!row) return;
      if (row.t === "flower") { S.done++; S.score += pts(30); const w = plan[row.wi]; S.ui = w.units.length; S.kind = "done"; S.celebrate = { w: w, t: 0 }; S.pause = 1.5; S.lane = 1; o.say("Giỏi quá! " + w.w); pop("Giỏi quá! +" + pts(30), .5, .45, "#7BD36B"); SFX.good(); hud(); if (S.done >= NW) setTimeout(() => finish(true), 1500); return; }
      const l = Math.round(S.lx);
      if (l === row.lane) { S.combo++; const m = Math.min(5, 1 + Math.floor(S.combo / 4)), add = pts((row.kind === "word" ? 20 : 10) * m); S.score += add; pop("+" + add, .5, .55, S.fever > 0 ? "#FFD24D" : "#fff"); SFX.good();
        if (S.combo === 6) { S.fever = 1; pop("FEVER! x2", .5, .38, "#FFD24D"); SFX.fever(); } else if (S.combo > 6 && S.combo % 4 === 0) pop("x" + m + "!", .5, .4, "#FF8FA3"); hud(); }
      else { row.sunk[l] = 1; S.rip.push({ r: r, l: l, t: 0 }); lose(); }
    }
    const kx = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height]; };
    cv.onpointerdown = e => { const p = kx(e), W = cv.width, H = cv.height;
      if (S.fly) { const f = S.fly, fx = f.x * W, fy = H * .3 * (.35 + .4 * f.y); if (Math.hypot(p[0] - fx, p[1] - fy) < W * .1) { S.fly = null; S.stars++; S.score += pts(15); pop("+" + pts(15) + " ✦", fx / W, fy / H + .08, "#FFD24D"); SFX.fly(); hud(); return; } }
      setLane(p[0] < W * .36 ? 0 : p[0] > W * .64 ? 2 : 1); };
    const KM = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }, KA = { 1: 0, 2: 1, 3: 2, ArrowUp: 1, w: 1 };
    const kd = e => { if (KM[e.key]) { setLane(S.lane + KM[e.key]); e.preventDefault(); } else if (KA[e.key] != null) { setLane(KA[e.key]); e.preventDefault(); } }; addEventListener("keydown", kd);
    function step(dt) {
      S.t += dt; if (S.shake > 0) S.shake -= dt; if (S.flash > 0) S.flash -= dt; if (S.celebrate) S.celebrate.t += dt; if (S.slow > 0) S.slow -= dt;
      S.lx += (S.lane - S.lx) * Math.min(1, dt * 12);
      if (S.pause > 0) { S.pause -= dt; if (S.pause <= 0) { S.celebrate = null; focus(); } }
      else { const v = (1.1 + g * .06 + S.done * .07 + (S.fever > 0 ? .25 : 0)) * (S.slow > 0 ? .55 : 1); S.pos += v * dt; const fl = Math.floor(S.pos); while (S.last < fl) { S.last++; if (S.last >= 0) arrive(S.last); if (S.pause > 0) break; } focus(); }
      S.cam += (S.pos - S.cam) * Math.min(1, dt * 10);
      if (S.fly) { S.fly.t += dt / 3.2; if (S.fly.t >= 1) S.fly = null; else S.fly.x = S.fly.dir > 0 ? S.fly.t * 1.2 - .1 : 1.1 - S.fly.t * 1.2; } else { S.flyT -= dt; if (S.flyT <= 0) { S.flyT = 5 + Math.random() * 4; S.fly = { t: 0, dir: Math.random() < .5 ? 1 : -1, y: Math.random(), x: 0 }; } }
      if (Math.random() < dt * .35) S.fish.push({ x: Math.random(), z: 1 + Math.random() * 5, t: 0 });
      for (let i = S.rip.length - 1; i >= 0; i--) { S.rip[i].t += dt; if (S.rip[i].t > 1) S.rip.splice(i, 1); } for (let i = S.fish.length - 1; i >= 0; i--) { S.fish[i].t += dt; if (S.fish[i].t > 1) S.fish.splice(i, 1); }
    }
    function loop(ts) { const dt = Math.min(.05, (ts - (lastT || ts)) / 1000); lastT = ts; if (run) step(dt); V.lotusDraw(cv, S, dt); raf = requestAnimationFrame(loop); }
    V.lotusState = S; focus(); S.wi = 0; S.ui = 0; hud(); o.say(plan[0].w); raf = requestAnimationFrame(loop);
    return { stop: () => { run = false; S.ended = true; cancelAnimationFrame(raf); removeEventListener("keydown", kd); }, pause: v => { run = !v; lastT = 0; }, lane: setLane };
  };
})(window.VT);
