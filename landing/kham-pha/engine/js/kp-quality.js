// Bậc chất lượng tự động (copy-tách từ landing/titanic/js/tt-quality.js, bỏ phần hậu kỳ cine): điện thoại ≤150k tam giác/khung, DPR ≤1.25.
// q.degrade tăng mỗi lần tự hạ bậc; q.listeners = hàm gọi lại để cảnh bớt cá/tia sáng. Ép bằng ?q=low|med|high; "Tiết kiệm pin" hạ thêm.
// Hạ độ phân giải khi vài đợt 60 khung liền TB quá ngưỡng: máy tính 21 ms (3 đợt), trên 36 ms (mọi máy, 2 đợt). Trong dải 21-36 ms phải thử trước:
// hạ một bậc mà khung không nhanh hơn (màn 30 Hz, tiết kiệm pin khoá 30 fps, nghẽn ở CPU) thì trả lại độ nét và thôi hạ.
const TIERS = ['low', 'med', 'high'];
export function makeQuality(battery, setting = 'auto') {
  const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  const f = new URLSearchParams(location.search).get('q'), pick = TIERS.includes(f) ? f : TIERS.includes(setting) ? setting : null;
  const tier = pick || (battery ? 'low' : mobile ? 'med' : 'high');
  const q = { mobile, tier, forced: !!pick, scale: 1, degrade: 0, listeners: [], maxTris: mobile ? 150000 : 400000 };
  q.fish = { low: 30, med: 70, high: 140 }[tier];       // số cá trong đàn
  q.dpr = () => Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.5) * q.scale;
  return q;
}
export function makeAdapt(q, onScale) {
  const HEAVY = 0.036, limit = q.mobile ? HEAVY : 0.021;
  const win = [];
  let bad = 0, grace = 120, trial = null, stuck = false;
  const set = (scale, degrade) => { q.scale = scale; q.degrade = degrade; grace = 60; onScale(); q.listeners.forEach((f) => f(q)); };
  return (dt) => {
    if (q.forced || dt > 0.25) return;
    if (grace > 0) { grace--; return; }
    win.push(dt); if (win.length < 60) return;
    // bỏ 6 khung chậm nhất: khựng lúc nạp mô hình / biên dịch shader không phải cớ để giảm độ nét
    const avg = win.sort((a, b) => a - b).slice(0, 54).reduce((a, b) => a + b, 0) / 54; win.length = 0;
    if (trial) {
      const t = trial; trial = null;
      if (avg > t.avg * 0.92 && avg <= HEAVY) { stuck = true; set(t.scale, t.degrade); return; }
    }
    bad = avg > HEAVY || (!stuck && avg > limit) ? bad + 1 : 0;
    if (bad >= (avg > HEAVY ? 2 : 3) && q.scale > 0.56) {
      bad = 0; trial = avg <= HEAVY ? { avg, scale: q.scale, degrade: q.degrade } : null;
      set(Math.max(0.55, q.scale * 0.8), q.degrade + 1);
    }
  };
}
