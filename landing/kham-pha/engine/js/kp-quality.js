// Bậc chất lượng tự động (copy-tách từ landing/titanic/js/tt-quality.js, bỏ phần hậu kỳ cine): điện thoại ≤150k tam giác/khung, DPR ≤1.25.
// q.degrade tăng mỗi lần tự hạ bậc; q.listeners = hàm gọi lại để cảnh bớt cá/tia sáng. Ép bằng ?q=low|med|high; "Tiết kiệm pin" hạ thêm.
// Hạ độ phân giải khi 60 khung liền TB > 36 ms.
const TIERS = ['low', 'med', 'high'];
export function makeQuality(battery, setting = 'auto') {
  const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  const f = new URLSearchParams(location.search).get('q'), pick = TIERS.includes(f) ? f : TIERS.includes(setting) ? setting : null;
  const tier = pick || (battery ? 'low' : mobile ? 'med' : 'high');
  const q = { mobile, tier, forced: !!pick, scale: 1, degrade: 0, listeners: [], maxTris: mobile ? 150000 : 400000 };
  q.fish = { low: 30, med: 70, high: 140 }[tier];       // số cá trong đàn
  q.dpr = () => Math.min(devicePixelRatio || 1, mobile ? 1.25 : tier === 'high' ? 2 : 1.5) * q.scale;
  return q;
}
export function makeAdapt(q, onScale) {
  let acc = 0, n = 0, bad = 0, grace = 120;
  return (dt) => {
    if (q.forced || dt > 0.25) return;
    if (grace > 0) { grace--; return; }
    acc += dt; if (++n < 60) return;
    const slow = acc / n > 0.036; acc = n = 0; bad = slow ? bad + 1 : 0;
    if (bad >= 2 && q.scale > 0.56) { bad = 0; q.scale = Math.max(0.55, q.scale * 0.8); q.degrade++; grace = 60; onScale(); q.listeners.forEach((f) => f(q)); }
  };
}
