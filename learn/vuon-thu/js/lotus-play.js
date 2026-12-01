/* NHẢY LÁ SEN · luật chơi. Cá sấu rượt phía sau: khoảng cách (gap) tụt dần theo thời gian; chạm đúng lá → thú nhảy tới + đẩy cá sấu ra xa; chạm sai → lá chìm + cá sấu áp sát; gap = 0 → bị đớp (mất tim).
   Mỗi từ: các hàng ghép chữ (c → á), rồi hàng NHẬN MẶT CHỮ (chọn từ đúng với hình), rồi nhảy lên hoa sen (hình + đọc từ). Chuồn chuồn vàng bay qua: chạm lấy thưởng. Đúng liên tiếp ≥6 → FEVER (điểm ×2). Phím ←/↑/→ hoặc 1·2·3. */
(function (V) {
  "use strict";
  const tone = (f, du, ty) => { try { const A = V.lotusAC || (V.lotusAC = new (window.AudioContext || window.webkitAudioContext)()), o = A.createOscillator(), g = A.createGain(); o.type = ty || "sine"; o.frequency.value = f; g.gain.value = .06; g.gain.exponentialRampToValueAtTime(.001, A.currentTime + du); o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime + du); } catch (e) {} };
  const SFX = { hop: () => tone(520, .12, "triangle"), good: () => { tone(660, .12); setTimeout(() => tone(990, .2), 110); }, bad: () => tone(150, .3, "sawtooth"), win: () => { tone(523, .15); setTimeout(() => tone(659, .15), 130); setTimeout(() => tone(784, .3), 260); }, bite: () => tone(110, .4, "square"), fly: () => tone(1320, .15), star: n => tone(880 * Math.pow(1.06, Math.min(12, n || 0)), .09),   /* càng combo cao tiếng càng cao */ fever: () => { tone(784, .12); setTimeout(() => tone(1046, .25), 100); } };
  /* tạo đường: mỗi hàng 3 lá; k = "ok" | "rot" (lá hỏng, chìm) | "hole" (lỗ nước); luôn có ≥1 lá ok; càng về sau càng nhiều lá hỏng. item trên lá ok: star | gem | heart | boost */
  const makeRows = (NR) => { const rows = [], R = Math.random; for (let i = 0; i < NR; i++) {
    const p = i / NR, bad = i < 3 ? 0 : R() < .5 + .3 * p ? 1 : 2, k = ["ok", "ok", "ok"], idx = [0, 1, 2].sort(() => R() - .5);
    for (let j = 0; j < bad; j++) { const q = R(); k[idx[j]] = q < .3 ? "croc" : q < .5 ? "rock" : q < .65 ? "urchin" : q < .82 ? "rot" : "hole"; }   /* vật cản trên lá: cá sấu, đá, nhím nước; lá hỏng; lỗ nước */
    const item = [null, null, null], oks = [0, 1, 2].filter(l => k[l] === "ok");
    oks.forEach(l => { if (R() < .55) item[l] = "star"; });
    if (i % 12 === 7) item[oks[0]] = "gem"; else if (i % 17 === 10) item[oks[oks.length - 1]] = "heart"; else if (i % 9 === 4 && !item.some(Boolean)) item[oks[0]] = "boost";
    rows.push({ t: "pad", k: k, item: item, got: [0, 0, 0], sunk: [0, 0, 0] }); } return rows; };
  V.lotusPlay = (cv, o) => {
    const g = o.g, NR = 36 + g * 6, rows = makeRows(NR);
    /* CHẠY LIÊN TỤC: pos = vị trí (số hàng) của thú; thú nhảy lá này sang lá kế; chạm trái/giữa/phải đổi hàng. Tới hàng r: lá hỏng/lỗ → mất tim; lá tốt → ăn vật phẩm. */
    const S = { rows: rows, pos: -2.2, lane: 1, lx: 1, cam: -2.2, t: 0, hearts: 5, score: 0, combo: 0, ct: 0, shake: 0, pops: [], rip: [], fish: [], fx: [], rings: [], flys: [], burst: [], pulse: 0, pet: o.pet, ended: false, flash: 0, fever: 0, boost: 0, fly: null, flyT: 4, stars: 0, slow: 0, last: -3, diff: 1, NR: NR, count: 0, leap: null, leapCD: 0, hy: 0 };
    let run = true, raf = 0, lastT = 0;
    const hud = () => o.onHud({ cd: Math.max(0, S.leapCD / 1.8), hearts: S.hearts, score: S.score, combo: S.combo, fever: S.fever > 0, pct: Math.max(0, Math.min(1, S.pos / NR)) });
    const pop = (s, x, y, col) => S.pops.push({ s: s, x: x, y: y, t: 0, col: col || "#fff" });
    const pts = n => n * (S.fever > 0 ? 2 : 1) * Math.min(5, 1 + Math.floor(S.combo / 5)), finish = win => { if (S.ended) return; S.ended = true; run = false; if (win) SFX.win(); o.onEnd({ win: win, score: S.score, hearts: S.hearts, stars: S.stars, n: NR }); };
    const lose = () => { S.diff = Math.max(.55, S.diff * .85); S.hearts--; S.combo = 0; S.fever = 0; S.shake = .35; S.flash = .4; S.slow = .7; SFX.bad(); hud(); if (S.hearts <= 0) setTimeout(() => finish(false), 650); };
    const setLane = l => { if (!S.ended) S.lane = Math.max(0, Math.min(2, l)); };
    const eat = (n, label, col, kind) => { S.combo++; S.ct = 2.4; S.count++; if (S.combo === 8) { S.fever = 1; pop("FEVER! x2", .5, .36, "#FFD24D"); SFX.fever(); } const a = pts(n); S.score += a; S.diff = Math.min(1.25, S.diff + .01); pop(label + a, .5, .55, col || "#fff"); SFX.star(S.combo); S.burst.push({ k: kind || "star" }); hud(); };
    function arrive(r) {
      const row = S.rows[r]; if (!row) return; if (S.leap && r === S.leap.skip) { if (row.k.some(q => q !== "ok")) { S.score += pts(5); pop("+" + pts(5), .5, .5, "#CFF1FF"); } return; } const l = Math.round(S.lx), k = row.k[l];
      if (k !== "ok") { row.sunk[l] = 1; S.rip.push({ r: r, l: l, t: 0 }); pop(k === "hole" ? "Tõm!" : k === "rot" ? "Lá hỏng!" : "Úi!", .5, .5, "#CFF1FF"); lose(); return; }
      const it = row.item[l]; if (!it || row.got[l]) { if (S.ct > 0) S.ct = Math.max(S.ct, .6); return; } row.got[l] = 1;
      if (it === "star") { S.stars++; eat(5, "+"); } else if (it === "gem") { S.stars += 3; eat(25, "💎 +", "#8EE8FF", "gem"); } else if (it === "heart") { S.hearts = Math.min(5, S.hearts + 1); pop("+1 ♥", .5, .5, "#FF8FA3"); SFX.fever(); S.burst.push({ k: "heart" }); hud(); } else if (it === "boost") { S.boost = 2; pop("Tăng tốc!", .5, .5, "#FFD24D"); SFX.fever(); S.burst.push({ k: "boost" }); }
    }
    /* NHẢY XA: bay qua hàng kế tiếp (không chấm hàng bị bỏ qua → né vật cản); hồi chiêu 1,8 giây */
    const leap = () => { if (S.ended || S.leap || S.leapCD > 0) return; const from = S.pos, sk = Math.floor(S.pos) + 1; S.leap = { from: from, to: sk + 1, skip: sk }; S.leapCD = 1.8; SFX.hop(); pop("Nhảy xa!", .5, .6, "#CFF1FF"); };
    const kx = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height]; };
    /* ĐIỀU KHIỂN CẢM ỨNG: chạm = vào hàng theo vùng trái/giữa/phải; NHẤN GIỮ + KÉO ngang = hàng chạy theo ngón; VUỐT LÊN = nhảy xa (không cần nút) */
    let dn = null; const zone = (x, W) => x < W * .36 ? 0 : x > W * .64 ? 2 : 1;
    cv.onpointerdown = e => { if (dn) return;   /* ngón thứ hai: bỏ qua */ const p = kx(e), W = cv.width, H = cv.height; cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
      if (S.fly) { const f = S.fly, fx = f.x * W, fy = H * .3 * (.35 + .4 * f.y); if (Math.hypot(p[0] - fx, p[1] - fy) < W * .1) { S.fly = null; S.stars++; S.score += pts(15); pop("+" + pts(15) + " ✦", fx / W, fy / H + .08, "#FFD24D"); SFX.fly(); hud(); return; } }
      dn = { x: p[0], y: p[1], t: performance.now(), jumped: 0 }; setLane(zone(p[0], W)); };
    cv.onpointermove = e => { if (!dn) return; const p = kx(e), W = cv.width, H = cv.height; if (Math.abs(p[0] - dn.x) > W * .03) setLane(zone(p[0], W));
      if (!dn.jumped && (dn.y - p[1]) > H * .07 && performance.now() - dn.t < 450) { dn.jumped = 1; leap(); } };
    /* TOUCHPAD: vuốt ngang bằng hai ngón (cuộn) = đổi hàng; vuốt lên = nhảy xa */
    let wa = 0, wj = 0; cv.addEventListener("wheel", e => { e.preventDefault(); wa += e.deltaX; if (Math.abs(wa) > 70) { setLane(S.lane + (wa > 0 ? 1 : -1)); wa = 0; } if (e.deltaY < -45 && performance.now() - wj > 700) { wj = performance.now(); leap(); } }, { passive: false });
    cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = () => { dn = null; };
    const KM = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }, KA = { 1: 0, 2: 1, 3: 2 }, KJ = { ArrowUp: 1, w: 1, " ": 1 };
    const kd = e => { if (KM[e.key]) { setLane(S.lane + KM[e.key]); e.preventDefault(); } else if (KA[e.key] != null) { setLane(KA[e.key]); e.preventDefault(); } else if (KJ[e.key]) { leap(); e.preventDefault(); } }; addEventListener("keydown", kd);
    function step(dt) {
      S.t += dt; if (S.shake > 0) S.shake -= dt; if (S.flash > 0) S.flash -= dt; if (S.slow > 0) S.slow -= dt; if (S.boost > 0) S.boost -= dt; if (S.ct > 0 && (S.ct -= dt) <= 0) { S.combo = 0; hud(); }
      S.lx += (S.lane - S.lx) * Math.min(1, dt * 12);
      const v = (.7 + g * .05 + S.pos / NR * .5 + (S.fever > 0 ? .1 : 0) + (S.boost > 0 ? .8 : 0)) * S.diff * (S.slow > 0 ? .5 : 1); S.pos += v * dt;
      const fl = Math.floor(S.pos); while (S.last < fl) { S.last++; if (S.last >= 0) arrive(S.last); }
      if (S.boost > 0) { const r = S.rows[Math.floor(S.pos) + 1]; if (r) r.item.forEach((it, l) => { if (it === "star" && !r.got[l] && r.k[l] === "ok") { r.got[l] = 1; S.stars++; eat(5, "+"); } }); }   /* tăng tốc: hút sao */
      if (S.leapCD > 0) S.leapCD -= dt; const lp = S.leap; if (lp) { const pr = (S.pos - lp.from) / (lp.to - lp.from); if (pr >= 1) S.leap = null; S.hy = lp ? Math.sin(Math.min(1, Math.max(0, pr)) * Math.PI) * 1.9 : 0; } else S.hy = Math.sin((S.pos - Math.floor(S.pos)) * Math.PI);
      S.cam += (S.pos - S.cam) * Math.min(1, dt * 10); if (S.pos >= NR + .5 && !S.ended) finish(true);
      if (S.fly) { S.fly.t += dt / 3.2; if (S.fly.t >= 1) S.fly = null; else S.fly.x = S.fly.dir > 0 ? S.fly.t * 1.2 - .1 : 1.1 - S.fly.t * 1.2; } else { S.flyT -= dt; if (S.flyT <= 0) { S.flyT = 5 + Math.random() * 4; S.fly = { t: 0, dir: Math.random() < .5 ? 1 : -1, y: Math.random(), x: 0 }; } }
      if (Math.random() < dt * .35) S.fish.push({ x: Math.random(), z: 1 + Math.random() * 5, t: 0 });
      for (let i = S.rip.length - 1; i >= 0; i--) { S.rip[i].t += dt; if (S.rip[i].t > 1) S.rip.splice(i, 1); } for (let i = S.fish.length - 1; i >= 0; i--) { S.fish[i].t += dt; if (S.fish[i].t > 1) S.fish.splice(i, 1); }
      S.ht = (S.ht || 0) + dt; if (S.ht > .15) { S.ht = 0; hud(); }
    }
    function loop(ts) { const dt = Math.min(.05, (ts - (lastT || ts)) / 1000); lastT = ts; if (run) step(dt); V.lotusDraw(cv, S, dt); raf = requestAnimationFrame(loop); }
    V.lotusState = S; hud(); raf = requestAnimationFrame(loop);
    return { stop: () => { run = false; S.ended = true; cancelAnimationFrame(raf); removeEventListener("keydown", kd); }, pause: v => { run = !v; lastT = 0; }, lane: setLane, leap: leap };
  };
})(window.VT);
