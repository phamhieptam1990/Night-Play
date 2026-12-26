// Mở /bau-troi/#<id>: id loài → tới tầng độ cao của loài + mở thẻ; id tầng (5 tầng) → đặt độ cao; id khu quan sát → chọn khu. Nghe cả hashchange.
import { ZONES } from './bt-zones.js';

export function initHash(species, zones, api) {
  const regions = new Set((zones.encounters || []).map((e) => e.id)); regions.add('vn');
  async function apply(e) {
    const id = decodeURIComponent(location.hash.slice(1)); if (!id) return;
    const sp = species.find((s) => s.id === id), z = ZONES.find((x) => x.id === id);
    if (sp) { if (api.cine.species?.id !== sp.id) await api.goTo(sp, false); }
    else if (z) { api.card.close(); api.bar.set(Math.round((z.from + z.to) / 2)); }
    else if (regions.has(id)) { api.card.close(); await api.setRegion(id); }
  }
  window.addEventListener('hashchange', apply);
  return apply();
}
