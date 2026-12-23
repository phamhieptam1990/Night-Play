// Bậc chất lượng tự động: điện thoại (≤150k tam giác/khung, DPR ≤1.25), máy tính; Tiết kiệm pin hạ thêm. Hậu kỳ: off | low | med | high; ép bằng ?q=.
const TIERS = ['off', 'low', 'med', 'high'];
export function makeQuality(battery) {
  const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 700, f = new URLSearchParams(location.search).get('q'), forced = TIERS.includes(f) ? f : null;
  const tier = forced || (battery ? 'low' : mobile ? 'med' : 'high');
  const q = { mobile, tier, forced: !!forced, base: mobile ? 'med' : 'high', plights: battery ? 0 : mobile ? 2 : 4, lamps: mobile ? 12 : 24, oct: mobile ? 3 : 5, smoke: mobile ? 40 : 70,
    bloom: tier === 'med' || tier === 'high' };
  q.shadow = tier === 'high' ? 2048 : tier === 'med' && !mobile ? 1024 : 0;
  q.scale = 1;   // nấc 2 tự hạ: nhân vào DPR khi hậu kỳ đã ở bậc thấp nhất mà vẫn chậm (makeAdapt)
  q.dpr = (b) => Math.min(devicePixelRatio || 1, b ? 1 : mobile ? 1.25 : tier === 'off' ? 2 : 1.5) * q.scale;   // có hậu kỳ: RT half-float nên hạ trần DPR máy tính
  return q;
}
// Tự hạ chất lượng khi chậm: cine.tick đã hạ bậc hậu kỳ (high→med→low); khi cine đã ở low/off mà 60 khung vẫn TB > 36 ms (<28 fps) thì giảm độ phân giải ×0.8 (tối thiểu 0.55). Không chạy khi ép ?q=.
export function makeAdapt(q, cine, onScale) {
  let acc = 0, n = 0, bad = 0, grace = 120;
  return (dt) => {
    if (q.forced || dt > 0.25) return;                                              // khung bị treo (đổi tab, tải khu) không tính
    if (grace > 0) { grace--; return; }
    acc += dt; if (++n < 60) return; const slow = acc / n > 0.036; acc = n = 0; bad = slow ? bad + 1 : 0;
    if (bad >= 2 && (cine.tier === 'low' || cine.tier === 'off') && q.scale > 0.56) { bad = 0; q.scale = Math.max(0.55, q.scale * 0.8); grace = 60; onScale(); }
  };
}
