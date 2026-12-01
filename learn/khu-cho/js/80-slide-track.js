/* TRƯỢT NƯỚC · dữ liệu đường: đường cong theo quãng đường d; hố (nhảy qua), bóng đu đưa, ván tăng tốc, sao (hàng, rắn, vòng cung trên hố), phao khiên/nam châm, cổng từ vựng. Thuần tính toán. */
(function () {
  "use strict";
  const S = KC.slideT = {}, R = (a, b) => a + Math.random() * (b - a);
  S.cx = d => .5 + .14 * Math.sin(d / 190) + .055 * Math.sin(d / 73 + 1.3);
  S.tw = d => Math.max(.36, .52 - d / 9000);
  S.rnd = R;
  S.wave = d => Math.sin(d / 110) + .6 * Math.sin(d / 47 + 2);   /* độ cao sóng (−1,6..1,6): đường nhấp nhô như sóng biển */
  S.WORDS = [["apple", "apple"], ["juice", "juice"], ["cake", "cake"], ["milk", "milk"], ["cookie", "cookie"], ["banana", "banana"], ["pizza", "pizza"], ["tea", "tea"]];
  /* thú con đã nở trong bộ sưu tập Vườn Thú (vt:pf:<pf>:eggs) → [{key,src,f,name}] ; chưa có thì mảng rỗng */
  S.pets = () => { try { const pf = String(localStorage.getItem("learn:pf") || "1").replace(/[^A-Za-z0-9_-]/g, "") || "1", o = JSON.parse(localStorage.getItem("vt:pf:" + pf + ":eggs") || "null") || {}, F = ["none", "saturate(1.35) brightness(1.06)", "hue-rotate(210deg) saturate(1.7) brightness(1.08)"];
    return Object.keys(o).filter(k => o[k] && o[k].h && /^[a-z0-9-]+$/.test(o[k].h.art || "")).map(k => ({ key: k, src: "../nha-bi/art/" + o[k].h.art + ".svg", f: F[o[k].h.tone | 0] || "none", name: o[k].h.name || "Pet" })); } catch (e) { return []; } };
  S.build = g => {
    const len = 6200 + g * 900, o = { crashes: [], len: len, speed: 150 + g * 12, stars: [], holes: [], balls: [], pads: [], ups: [], gates: [] };
    for (let d = 600; d < len - 500; d += 1000) {
      const i = Math.floor(Math.random() * S.WORDS.length); let j = (i + 1 + Math.floor(Math.random() * 7)) % S.WORDS.length;
      o.gates.push({ d: d, ok: Math.random() < .5 ? -1 : 1, w: S.WORDS[i], bad: S.WORDS[j], done: false });
    }
    for (let d = 800 + R(0, 300); d < len - 400; d += R(950, 1400)) if (!o.gates.some(t => Math.abs(t.d - d) < 220)) o.crashes.push({ d: d, done: false });   /* sóng lớn đập vào camera */
    const near = (d, r) => o.gates.some(t => Math.abs(t.d - d) < r);
    const free = (d, r) => !near(d, 190) && !o.holes.some(h => Math.abs(h.d - d) < r) && !o.balls.some(b => Math.abs(b.d - d) < r) && !o.pads.some(p => Math.abs(p.d - d) < r);
    for (let d = 420; d < len - 260; d += R(300, 470) - g * 10) {
      if (near(d, 190)) continue;
      const k = Math.random();
      if (k < .4) { o.holes.push({ d: d, off: R(-.3, .3), w: .14, l: 70 }); for (let a = -2; a <= 2; a++) o.stars.push({ d: d + a * 26, off: o.holes[o.holes.length - 1].off, air: true, y: 1 - Math.abs(a) * .18, got: false }); }
      else if (k < .72) o.balls.push({ d: d, a: R(.12, .26), f: R(1.2, 2.2), ph: R(0, 6), got: false });
      else o.pads.push({ d: d, off: R(-.25, .25) });
    }
    for (let d = 700; d < len - 300; d += R(900, 1300)) if (free(d, 80)) o.ups.push({ d: d, off: R(-.25, .25), k: Math.random() < .5 ? "shield" : "magnet", got: false });
    for (let d = 140; d < len - 100;) {
      const pat = ["line", "snake", "line"][Math.floor(Math.random() * 3)], n = 6 + Math.floor(Math.random() * 4), o0 = R(-.25, .25);
      for (let i = 0; i < n; i++) { const dd = d + i * 56; if (free(dd, 50)) o.stars.push({ d: dd, off: pat === "snake" ? .25 * Math.sin(i * .9) : o0, got: false }); }
      d += n * 56 + R(160, 320);
    }
    return o;
  };
})();
