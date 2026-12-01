/* TRƯỢT NƯỚC · luật chơi + vòng lặp. Kéo ngang để lái (tương đối), CHẠM nhanh để NHẢY. Hố/bóng: nhảy qua; ván vàng = tăng tốc; phao khiên đỡ 1 va chạm, nam châm hút sao; combo nhân điểm; cổng từ vựng. */
(function () {
  "use strict";
  const T = KC.slideT;
  const tone = (f, du, ty) => { try { const A = KC.slideAC || (KC.slideAC = new (window.AudioContext || window.webkitAudioContext)()), o = A.createOscillator(), g = A.createGain(); o.type = ty || "sine"; o.frequency.value = f; g.gain.value = .06;
    g.gain.exponentialRampToValueAtTime(.001, A.currentTime + du); o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime + du); } catch (e) {} };
  const SFX = { star: () => tone(880, .1), good: () => { tone(660, .12); setTimeout(() => tone(990, .18), 110); }, hit: () => tone(140, .3, "sawtooth"), splash: () => { try { const A = KC.slideAC || (KC.slideAC = new (window.AudioContext || window.webkitAudioContext)()); let b = KC.slideNoise; if (!b) { const n = A.sampleRate * .7 | 0; b = KC.slideNoise = A.createBuffer(1, n, A.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); } const sr = A.createBufferSource(), g = A.createGain(); g.gain.value = .12; sr.buffer = b; sr.connect(g); g.connect(A.destination); sr.start(); } catch (e) {} }, jump: () => tone(520, .12, "triangle"), boost: () => tone(300, .35, "square"), up: () => tone(1200, .15) };
  KC.slideWarm = () => { try { const A = KC.slideAC || (KC.slideAC = new (window.AudioContext || window.webkitAudioContext)()); if (A.state === "suspended") A.resume(); tone(1, .01); KC.slideNoiseWarm = 1; SFX.splash && 0; } catch (e) {} };   /* mở sẵn âm thanh lúc bấm Go (cú chạm thật) để lần đầu ăn sao/va chạm không khựng */
  KC.slidePlay = (cv, o) => {
    const M = T.build(o.g), P = { D: 0, x: .5, tx: .5, lean: 0, jt: 0, boost: 0, shield: 0, magnet: 0, fall: 0, inv: 0, hearts: 3, score: 0, combo: 0, ct: 0, t: 0, shake: 0, ok: 0, wrong: 0, stars: 0, fx: [], txt: [], hint: {}, crash: 0, drops: [], sp: 1, rider: o.rider || null, q: KC.slideQ || 0 };
    KC.slideP = P; KC.slideM = M;
    let run = true, ended = false, last = 0, raf = 0, banner = "", down = null, st0 = .5;
    const mult = () => Math.min(5, 1 + Math.floor(P.combo / 6)), say = () => {};   /* Trượt nước KHÔNG đọc giọng (giọng đọc làm khựng trên iPhone) */
    const pop = (s, x, y, col) => P.txt.push({ s: s, x: x, y: y, t: 0, col: col || "#fff" });
    const spark = (x, y, col, n) => { for (let i = 0; i < n; i++) P.fx.push({ x: x, y: y, vx: (Math.random() - .5) * 240, vy: -Math.random() * 220, l: .6, r: 3 + Math.random() * 3, c: col }); };
    const hud = () => o.onHud({ hearts: P.hearts, score: P.score, combo: P.combo, mult: mult(), cp: Math.max(0, P.ct / 2.2), shield: P.shield > 0, magnet: P.magnet, pct: Math.min(1, P.D / M.len), sp: P.sp || 1, banner: banner });
    const finish = w => { if (ended) return; ended = true; run = false; o.onEnd({ win: w, score: P.score, hearts: P.hearts, ok: P.ok, wrong: P.wrong }); };
    const hit = why => { (P.why = P.why || []).push(why || "?"); if (P.shield > 0) { P.shield = 0; P.inv = 1; pop("Shield!", P.x, .7, "#9EE3FF"); SFX.up(); hud(); return; } P.hearts--; P.fall = .9; P.inv = 2; P.combo = 0; P.shake = .35; SFX.hit(); hud(); if (P.hearts <= 0) setTimeout(() => finish(false), 700); };
    const gain = (n, wx, wy, food) => { P.combo++; P.ct = 2.2; const m = mult(); P.score += n * m; SFX.star(); spark(wx, wy, food ? "#FF8FA3" : "#FFD24D", food ? 18 : 6); if (food) { spark(wx, wy, "#7BD36B", 8); pop("Yum! +" + n * mult(), wx / cv.width, .5, "#FFE08A"); P.shake = Math.max(P.shake, .08); } if (P.combo % 6 === 0) pop("x" + mult() + "!", P.x, .55, "#FFD24D"); hud(); };
    const kx = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width; }, ky = e => { const r = cv.getBoundingClientRect(); return (e.clientY - r.top) / r.height; };
    cv.onpointerdown = e => { if (down) return;   /* ngón thứ hai: bỏ qua */ cv.setPointerCapture && cv.setPointerCapture(e.pointerId); down = { x: kx(e), y: ky(e), t: performance.now(), moved: 0, jumped: 0 }; st0 = P.tx; };
    cv.onpointermove = e => { if (!down) return; const dx = kx(e) - down.x; down.moved = Math.max(down.moved, Math.abs(dx)); P.tx = Math.max(0, Math.min(1, st0 + dx * 1.25)); P.lastIn = P.t;
      const dy = ky(e) - down.y; down.moved = Math.max(down.moved, Math.abs(dy) * .6);
      if (!down.jumped && dy < -.07 && performance.now() - down.t < 450) { down.jumped = 1; jump(); down.y = ky(e); }   /* VUỐT LÊN = nhảy (không cần nút) */ };
    cv.onpointerup = () => { if (down && !down.jumped && down.moved < .05 && performance.now() - down.t < 300) jump(); down = null;   /* chạm nhanh = nhảy (dung sai rộng hơn cho ngón tay) */ };
    /* TOUCHPAD: vuốt ngang bằng hai ngón (cuộn) = lái; vuốt lên = nhảy */
    let wj = 0; cv.addEventListener("wheel", e => { e.preventDefault(); P.tx = Math.max(0, Math.min(1, P.tx + e.deltaX * .0018)); P.lastIn = P.t; if (e.deltaY < -45 && performance.now() - wj > 700) { wj = performance.now(); jump(); } }, { passive: false });
    cv.onpointercancel = cv.onlostpointercapture = () => { down = null; };   /* hệ thống huỷ chạm → không kẹt trạng thái kéo */
    function jump() { if (P.jt <= 0 && P.fall <= 0) { P.jt = 1.0; SFX.jump(); } }
    const H = { l: 0, r: 0 }, KEYS = { ArrowLeft: "l", a: "l", A: "l", ArrowRight: "r", d: "r", D: "r" }, JK = { " ": 1, ArrowUp: 1, w: 1, W: 1 };
    const kd = e => { if (KEYS[e.key]) { H[KEYS[e.key]] = 1; e.preventDefault(); } else if (JK[e.key]) { jump(); e.preventDefault(); } }, ku = e => { if (KEYS[e.key]) H[KEYS[e.key]] = 0; };
    addEventListener("keydown", kd); addEventListener("keyup", ku); const kb = () => { H.l = 0; H.r = 0; }; addEventListener("blur", kb);
    function step(dt) {
      const w0 = T.wave(P.D); P.t += dt; if (P.shake > 0) P.shake -= dt; if (P.ct > 0 && (P.ct -= dt) <= 0) { P.combo = 0; hud(); }
      const sp = M.speed * (P.fall > 0 ? .3 : 1) * (P.boost > 0 ? 1.45 : 1) * (1 + .6 * Math.min(1, P.D / M.len)); P.sp = 1 + .6 * Math.min(1, P.D / M.len); const zn = Math.floor(P.D / M.len * 3); if (zn > (P.zn || 0)) { P.zn = zn; pop(["", "Jungle Slide!", "Night Party!"][zn] || "Faster!", .5, .42, "#FFE08A"); pop("Faster!", P.x, .55, "#FF8FA3"); SFX.boost(); P.shake = Math.max(P.shake, .15); } P.D += sp * dt; if (P.boost > 0) P.boost -= dt; if (P.shield > 0) P.shield -= 0; if (P.magnet > 0) P.magnet -= dt;
      if (P.crash > 0) P.crash -= dt;
      M.crashes.forEach(cr => { if (!cr.done && P.D >= cr.d) { cr.done = true; P.crash = 1.7; P.newCrash = true; P.shake = .55; SFX.splash(); pop("Splash!", .5, .45, "#CFF1FF"); } });
      if (P.jt > 0) P.jt -= dt;
      const w1 = T.wave(P.D); const sl = w1 - w0; if (P.fall <= 0 && P.jt <= 0 && (P.slope || 0) > 0 && sl <= 0 && w1 > 1.0) { P.jt = .6; P.score += 2 * mult(); pop("Wave!", P.x, .62, "#9EE3FF"); SFX.jump(); spark(P.x * cv.width, cv.height * .78, "#fff", 14); }
      P.slope = sl;
      if (H.l || H.r) P.lastIn = P.t;
      if (P.t - (P.lastIn || 0) > 1.0 && !down) P.tx += (T.cx(P.D) - P.tx) * Math.min(1, dt * 1.4);   /* bé thôi lái >1 giây: nhẹ nhàng quay về giữa đường (không trôi sang một bên mãi) */
      if (H.l || H.r) P.tx = Math.max(0, Math.min(1, P.tx + (H.r - H.l) * 1.15 * (P.sp || 1) * dt));
      const dx = P.tx - P.x, mv = Math.max(-1.7 * P.sp * dt, Math.min(1.7 * P.sp * dt, dx)); if (P.fall <= 0) { P.x += mv; P.lean += (mv / dt * .5 - P.lean) * Math.min(1, dt * 8); }
      if (P.fall > 0) { P.fall -= dt; if (P.fall <= 0 && P.hearts > 0) P.x = P.tx = T.cx(P.D); return; }
      if (P.inv > 0) P.inv -= dt;
      const D = P.D, air = P.jt > 0, c = T.cx(D), w = T.tw(D); if (Math.abs(P.x - c) > w / 2 + .01 && !air) { P.off = (P.off || 0) + dt; if (P.off > .4 && P.inv <= 0) { P.off = 0; return hit("edge"); } } else P.off = 0;   /* ra mép: có 0,4 giây để lái vào lại, chưa rớt ngay */
      const px = P.x * cv.width;
      M.stars.forEach(s => { if (s.got || s.d < D - 30 || s.d > D + 140) return; const sx = T.cx(s.d) + s.off * T.tw(s.d), near = Math.abs(s.d - D) < 24 && Math.abs(P.x - sx) < .065 && (!s.air || air);
        const mag = P.magnet > 0 && !s.air && Math.abs(s.d - D) < 110 && Math.abs(P.x - sx) < .22; if (near || mag) { s.got = true; P.stars++; gain(s.ic ? 3 : 1, px, (cv.height * .7), s.ic); } });
      M.ups.forEach(u => { if (!u.got && Math.abs(u.d - D) < 22 && Math.abs(P.x - (T.cx(u.d) + u.off * T.tw(u.d))) < .07) { u.got = true; SFX.up(); if (u.k === "shield") { P.shield = 1; pop("Shield!", P.x, .6, "#9EE3FF"); } else { P.magnet = 6; pop("Magnet!", P.x, .6, "#FF8FA3"); } hud(); } });
      M.pads.forEach(p => { if (!p.got && !air && Math.abs(p.d - D) < 22 && Math.abs(P.x - (T.cx(p.d) + p.off * T.tw(p.d))) < .09) { p.got = true; P.boost = 1.6; SFX.boost(); pop("Boost!", P.x, .6, "#FFD24D"); } });
      if (P.inv <= 0) { M.holes.forEach(h => { if (Math.abs(h.d - D) < h.l / 2 && Math.abs(P.x - (T.cx(h.d) + h.off * T.tw(h.d))) < h.w / 2 + .015) { if (air) { if (!h.got) { h.got = true; P.score += 2 * mult(); pop("Nice jump!", P.x, .62, "#fff"); } } else { hit("hole"); } } });
        M.balls.forEach(b => { const bx = T.cx(b.d) + b.a * T.tw(b.d) * Math.sin(P.t * b.f + b.ph); b.x = bx; if (!b.got && Math.abs(b.d - D) < 20 && Math.abs(P.x - bx) < .075 && !air) { b.got = true; hit("ball"); } }); }
      M.gates.forEach(g => { if (g.done || D < g.d) return; g.done = true; const side = P.x < T.cx(g.d) ? -1 : 1;
        if (side === g.ok) { P.ok++; P.score += 10 * mult(); SFX.good(); say("Great!"); pop("Great! +10", P.x, .55, "#7BD36B"); spark(px, (cv.height * .7), "#7BD36B", 12); } else { P.wrong++; say("Oops!"); hit("gate"); } banner = ""; hud(); });
      const nx = M.gates.find(g => !g.done && g.d - D < 520 && g.d - D > 0); let nb = nx ? "Catch the " + nx.w[1] + "!" : "";
      const nc = M.crashes.find(cr => !cr.done && cr.d - D > 0 && cr.d - D < 330); if (!nb && nc) nb = "Big wave!"; const nh = M.holes.find(h => h.d - D > 40 && h.d - D < 260); if (!nb && nh && !P.hint.jump) { nb = "Tap to JUMP!"; if (nh.d - D < 120) P.hint.jump = 1; }
      if (nb !== banner) { banner = nb; hud(); if (nx && nb) say(nb); }
      if (D >= M.len) finish(true);
    }
    function loop(ts) { if (last && ts - last > 0) { const gp = ts - last; if (gp > (KC.slideMax || 0)) KC.slideMax = gp; if (gp > 50) KC.slideJank = (KC.slideJank || 0) + 1; } const raw = (ts - (last || ts)) / 1000, dt = Math.min(.05, raw);
      if (run && raw > 0 && raw < .5) { P.fa = (P.fa || .016) * .95 + raw * .05; P.fc = (P.fc || 0) + 1; if (P.fc > 50 && P.fa > .034 && (P.q || 0) < 2) { P.q = (P.q || 0) + 1; P.fc = 0; P.fa = .016; if (o.onQuality) o.onQuality(P.q); } }   /* tự giảm chất lượng khi máy yếu (<30 khung/giây) */ last = ts; if (run) step(dt); KC.slideDraw(cv, M, P, dt); if (!(ended && !run && P.hearts > 0 && false)) raf = requestAnimationFrame(loop); }
    hud(); pop("GO!", .5, .45, "#7BD36B"); SFX.up(); raf = requestAnimationFrame(loop);
    return { stop: () => { cv.style.filter = ""; run = false; ended = true; cancelAnimationFrame(raf); removeEventListener("keydown", kd); removeEventListener("keyup", ku); removeEventListener("blur", kb); }, hold: (k, v) => { H[k] = v ? 1 : 0; }, jump: jump, pause: v => { run = !v; last = 0; } };
  };
})();
