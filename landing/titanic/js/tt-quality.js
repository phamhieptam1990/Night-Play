// Bậc chất lượng tự động: điện thoại (≤150k tam giác/khung, DPR ≤1.25), máy tính; Tiết kiệm pin hạ thêm. Hậu kỳ: off | low | med | high; ép bằng ?q=.
const TIERS = ['off', 'low', 'med', 'high'];
export function makeQuality(battery) {
  const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 700, f = new URLSearchParams(location.search).get('q'), forced = TIERS.includes(f) ? f : null;
  const tier = forced || (battery ? 'low' : mobile ? 'med' : 'high');
  const q = { mobile, tier, forced: !!forced, base: mobile ? 'med' : 'high', plights: battery ? 0 : mobile ? 2 : 4, lamps: mobile ? 12 : 24, oct: mobile ? 3 : 5, smoke: mobile ? 40 : 70,
    bloom: tier === 'med' || tier === 'high' };
  q.shadow = tier === 'high' ? 2048 : tier === 'med' && !mobile ? 1024 : 0;
  q.dpr = (b) => Math.min(devicePixelRatio || 1, b ? 1 : mobile ? 1.25 : tier === 'off' ? 2 : 1.5);   // có hậu kỳ: RT half-float nên hạ trần DPR máy tính
  return q;
}
