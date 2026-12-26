// Mở /long-dat/#<id>: id loài → tới tầng/độ sâu của loài + mở phim của loài; id tầng (4 tầng) → đặt độ sâu giữa tầng; id điểm gặp → chọn điểm đó. Nghe cả hashchange.
import { ZONES, posOf, dOf } from './ld-zones.js';

export function initHash(species, zones, api) {
  const regions = new Set((zones.encounters || []).map((e) => e.id));
  async function apply() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const sp = species.find((s) => s.id === id),
      z = ZONES.find((x) => x.id === id);
    if (sp) await api.openHash(sp);
    else if (z) {
      api.film.close();
      api.card.close();
      api.bar.set(posOf(z.id, dOf(z, 0.5)));
    } else if (regions.has(id)) {
      api.card.close();
      await api.setRegion(id);
    }
  }
  window.addEventListener('hashchange', apply);
  return apply();
}
