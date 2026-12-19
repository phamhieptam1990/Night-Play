/* Bộ phát cảnh nhạc: TH.musicChain(AC,dest) dựng chuỗi master (nén nhẹ, -18 dB, low-pass); TH.musicRun(AC,out,scene,opts) chạy một cảnh
   (hẹn giờ theo bước, giọng pad/sub/bass/arp/bell/kick/hat/thump). Chỉ dùng AudioContext hoặc OfflineAudioContext; không phụ thuộc DOM. */
(function () {
  var T = window.TH, CAP = 6;
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hz(root, semi) { return root * Math.pow(2, semi / 12); }
  T.musicChain = function (AC, dest) {
    var comp = AC.createDynamicsCompressor(), g = AC.createGain(), lp = AC.createBiquadFilter();
    comp.threshold.value = -24; comp.knee.value = 20; comp.ratio.value = 4; comp.attack.value = 0.05; comp.release.value = 0.4;
    g.gain.value = 0.126; /* -18 dB */
    lp.type = "lowpass"; lp.frequency.value = 6000;
    comp.connect(g); g.connect(lp); lp.connect(dest);
    return { input: comp, master: g, out: lp };
  };
  function noiseBuf(AC) {
    if (AC._thNoise) return AC._thNoise;
    var n = Math.floor(AC.sampleRate * 0.12), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0), r = rng(7);
    for (var i = 0; i < n; i++) d[i] = r() * 2 - 1;
    return (AC._thNoise = b);
  }
  T.musicRun = function (AC, out, S, o) {
    o = o || {};
    var t0 = o.t0 != null ? o.t0 : AC.currentTime + 0.1,
      R = rng(o.seed || 1), bus = AC.createGain(), live = [], nodes = [], dead = false, step = 0,
      grid = S.grid, barSteps = S.beats * grid, sd = 60 / S.bpm / grid, beat = 60 / S.bpm, barDur = S.beats * beat;
    bus.gain.setValueAtTime(0.0001, t0);
    bus.gain.linearRampToValueAtTime(S.gain, t0 + (o.fadeIn != null ? o.fadeIn : 0.3));
    bus.connect(out);
    function conc(t) {
      var c = 0;
      for (var i = 0; i < live.length; i++) if (live[i][0] <= t && t < live[i][1]) c++;
      return c;
    }
    function osc(p) {
      var ox = AC.createOscillator(), g = AC.createGain(), l = AC.createBiquadFilter(), a = Math.min(p.att, p.len * 0.4),
        hold = Math.max(p.t + a, p.t + p.len - (p.rel || 0.05));
      ox.type = p.type || "sine";
      ox.frequency.setValueAtTime(p.f, p.t);
      if (p.fEnd) ox.frequency.exponentialRampToValueAtTime(p.fEnd, p.t + (p.fT || 0.12));
      if (p.det) ox.detune.value = p.det;
      l.type = "lowpass"; l.frequency.value = p.lp || 2000; l.Q.value = 0.4;
      g.gain.setValueAtTime(0.0001, p.t);
      g.gain.linearRampToValueAtTime(p.vol, p.t + a);
      g.gain.setValueAtTime(p.vol, hold);
      g.gain.exponentialRampToValueAtTime(0.0001, p.t + p.len);
      ox.connect(l); l.connect(g); g.connect(bus);
      ox.start(p.t); ox.stop(p.t + p.len + 0.05);
      live.push([p.t, p.t + p.len]); nodes.push([ox, p.t + p.len + 0.05]);
    }
    function hat(t, v) {
      var s = AC.createBufferSource(), g = AC.createGain(), h = AC.createBiquadFilter();
      s.buffer = noiseBuf(AC); h.type = "highpass"; h.frequency.value = 7000;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      s.connect(h); h.connect(g); g.connect(bus); s.start(t); s.stop(t + 0.1);
      nodes.push([s, t + 0.1]);
    }
    function stepTime(s) { return t0 + s * sd + (s % 2 === 1 && S.swing > 0.5 ? (S.swing * 2 - 1) * sd : 0); }
    function tone(c, i) { return c[i % c.length] + 12 * Math.floor(i / c.length); }
    function doStep(s) {
      var t = stepTime(s), bi = Math.floor(s / barSteps), bs = s % barSteps, ch = S.prog[bi % S.prog.length],
        sw = S.swell ? 0.62 + 0.38 * (0.5 - 0.5 * Math.cos((2 * Math.PI * (bi % S.swell)) / S.swell)) : 1, v, i;
      if (bs === 0) {
        var P = S.pad;
        if (P) for (i = 0; i < P.n; i++) osc({ f: hz(S.root, ch[i] + 12 * (P.oct || 0)), t: t, len: barDur + Math.min(P.rel, 0.8), type: P.types[i % P.types.length], vol: P.vol * sw, lp: P.lp * (0.7 + 0.3 * sw), att: P.att, rel: P.rel, det: (i - 1) * P.det });
        if (S.sub) osc({ f: hz(S.root, ch[0] + 12 * S.sub.oct), t: t, len: barDur + 0.5, type: "sine", vol: S.sub.vol, lp: 220, att: 0.4, rel: 1 });
        if (S.thump && R() < S.thump.p && conc(t) < CAP) osc({ f: S.thump.f0, fEnd: S.thump.f1, fT: 0.5, t: t + beat * 2, len: S.thump.len, type: "sine", vol: S.thump.vol, lp: 200, att: 0.01, rel: S.thump.len - 0.01 });
      }
      if (S.bass && (i = S.bass.pat[bs % S.bass.pat.length]) >= 0) osc({ f: hz(S.root, ch[i % ch.length] + 12 * S.bass.oct), t: t, len: S.bass.len, type: S.bass.type, vol: S.bass.vol, lp: S.bass.lp, att: 0.012, rel: S.bass.len - 0.012 });
      if (S.arp && (i = S.arp.pat[bs % S.arp.pat.length]) >= 0 && conc(t) < CAP) {
        var A = S.arp, f = hz(S.root, tone(ch, i) + 12 * A.oct), lp = A.lp * (1 + (A.lfo || 0) * Math.sin((2 * Math.PI * t) / (A.lfoT || 16))), ac = bs % grid === 0 ? 1 : 0.75;
        osc({ f: f, t: t, len: A.len, type: A.type, vol: A.vol * ac * sw, lp: lp, att: A.att, rel: A.len - A.att });
        if (A.h2 && conc(t) < CAP) osc({ f: f * 2, t: t, len: A.len * 0.5, type: "sine", vol: A.vol * A.h2 * ac, lp: 5000, att: A.att, rel: A.len * 0.5 - A.att });
      }
      if (S.kick && (v = S.kick.pat[bs % S.kick.pat.length]) > 0 && conc(t) < CAP) osc({ f: S.kick.f0, fEnd: S.kick.f1, fT: 0.1, t: t, len: S.kick.len, type: "sine", vol: S.kick.vol * v, lp: 300, att: 0.004, rel: S.kick.len - 0.004 });
      if (S.hat && (v = S.hat.pat[bs % S.hat.pat.length]) > 0) hat(t, S.hat.vol * v);
      if (S.bell && bs % grid === 0 && R() < S.bell.p) {
        var B = S.bell, bt = t + R() * beat * 0.8, bf = hz(S.root, B.scale[Math.floor(R() * B.scale.length)]);
        if (conc(bt) < CAP) osc({ f: bf, t: bt, len: B.len, type: "sine", vol: B.vol * sw, lp: 4500, att: 0.012, rel: B.len - 0.012 });
        if (B.partial && conc(bt) < CAP) osc({ f: bf * 2.76, t: bt, len: B.len * 0.4, type: "sine", vol: B.vol * B.partial, lp: 6000, att: 0.012, rel: B.len * 0.4 - 0.012 });
      }
    }
    function prune(now) {
      live = live.filter(function (x) { return x[1] > now - 1; });
      nodes = nodes.filter(function (x) { return x[1] > now; });
    }
    return {
      bus: bus, stepTime: stepTime,
      schedule: function (until) {
        if (dead) return;
        while (stepTime(step) < until) doStep(step++);
        prune(AC.currentTime);
      },
      fadeOut: function (t, d) {
        bus.gain.cancelScheduledValues(t);
        bus.gain.setValueAtTime(Math.max(bus.gain.value, 0.0001), t);
        bus.gain.linearRampToValueAtTime(0.0001, t + d);
      },
      kill: function () {
        dead = true;
        nodes.forEach(function (n) { try { n[0].stop(); } catch (e) {} try { n[0].disconnect(); } catch (e) {} });
        nodes = []; live = [];
        try { bus.disconnect(); } catch (e) {}
      },
    };
  };
})();
