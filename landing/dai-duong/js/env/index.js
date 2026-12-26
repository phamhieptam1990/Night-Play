// Đáy biển theo độ sâu: rạn (0–200 m), ống khói thuỷ nhiệt (~2.500 m), đồng bằng vực thẳm (4.000–6.000 m), rãnh sâu (6.000 m+).
// Mỗi vùng dựng khi sắp tới, trồi/chìm mượt theo độ sâu, đi xa thì thả bộ nhớ. createEnv({THREE,scene,quality,patch}) → {setDepth, update, heightAt, ready}
import { createAssets } from './assets.js';
import { disposeGroup } from './build.js';
import { buildReef, reefKeys } from './reef.js';
import { focusPart } from './focus.js';
import { envCut } from './materials.js';

const lazy = (path, fn, keys) => ({ build: async (ctx) => (await import(path))[fn](ctx), keys });
// off(d): nền lệch bao nhiêu mét so với chỗ đứng (âm = chìm khỏi khung); near(d): có nên dựng sẵn không
const ZONES = [
  { id: 'reef', build: buildReef, keys: reefKeys(), off: (d) => -Math.pow(Math.max(0, d - 28), 0.86) * 0.6, near: (d) => d < 420, show: (d) => d < 100, keep: -22 },
  { id: 'vent', ...lazy('./vent.js', 'buildVent', ['t:da-vach', 't:cat']),
    off: (d) => -Math.max(0, 2200 - d, d - 2800) * 0.12, near: (d) => d > 1700 && d < 3300, show: (d) => d > 1950 && d < 3050 },
  { id: 'abyss', ...lazy('./deep.js', 'buildAbyss', ['t:cat', 't:da-vach']),
    off: (d) => -(Math.max(0, 4000 - d) * 0.12 + Math.max(0, d - 5850) * 0.25), near: (d) => d > 3500 && d < 6300, show: (d) => d > 3750 && d < 6000 },
  { id: 'trench', ...lazy('./trench.js', 'buildTrench', ['t:cat', 't:da-vach']), off: (d) => -Math.max(0, 6150 - d) * 0.25, near: (d) => d > 5500, show: (d) => d > 6000 }
];

export function createEnv({ THREE, scene, quality, patch }) {
  const assets = createAssets(THREE), time = { value: 0 }, live = new Map();
  let depth = 12, first = true, done, spot = null, biome = null;
  const open = (z) => (biome === 'open' || biome === 'polar') && z.id === 'reef';   // phim loài biển khơi/vùng cực: nước mở, không đáy rạn
  const ready = new Promise((r) => { done = r; });
  async function load(z) {
    const slot = { zone: z, y: z.off(depth), part: null, dead: false };
    live.set(z.id, slot);
    try {
      const part = await z.build({ THREE, quality, patch, assets, time });
      if (slot.dead) { disposeGroup(part.group); return; }
      slot.part = part; slot.y = z.off(depth); part.group.position.y = slot.y; part.group.visible = z.show(depth) || slot.y > (z.keep ?? -34); part.update?.(0, 0, slot.y); scene.add(part.group);
      if (spot) focusPart(THREE, part, spot);
      part.biome?.(biome);
    } catch (e) { console.warn('env ' + z.id + ':', e.message); live.delete(z.id); }
    done();
  }
  function drop(id) { const s = live.get(id); if (!s) return; s.dead = true; if (s.part) disposeGroup(s.part.group); live.delete(id); }
  let timer = 0, rt = 0, aspect = innerWidth / innerHeight;
  function sync() {
    for (const z of ZONES) {
      if (z.near(depth) && !live.has(z.id)) load(z);
      else if (!z.near(depth)) drop(z.id);
    }
    assets.keep(new Set([...live.values()].flatMap((s) => s.zone.keys)));
    if (!live.size) done();
  }
  const rebuild = () => { for (const id of [...live.keys()]) drop(id); sync(); };
  quality.listeners.push(rebuild);
  addEventListener('resize', () => {   // đổi hướng màn hình: bố cục theo tỉ lệ khung nên dựng lại
    clearTimeout(rt); rt = setTimeout(() => { const w = innerWidth / innerHeight; if (Math.abs(w - aspect) > 0.2) { aspect = w; rebuild(); } }, 400);
  });
  return {
    ready,
    // số liệu riêng của đáy biển (kiểm bằng máy)
    stats() {
      let tris = 0, calls = 0;
      for (const s of live.values()) if (s.part?.group.visible) s.part.group.traverse((o) => {
        if (!o.isMesh && !o.isPoints) return; calls++; if (o.isMesh) tris += ((o.geometry.index?.count || o.geometry.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1);
      });
      return { tris: Math.round(tris), calls, zones: [...live.keys()] };
    },
    setDepth(m) {
      depth = m;
      if (first) { first = false; sync(); return; }
      clearTimeout(timer); timer = setTimeout(sync, 180);   // chờ ngừng kéo rồi mới dựng/thả
    },
    update(dt, t) {
      time.value = t;
      for (const s of live.values()) {
        if (!s.part) continue;
        const goal = s.zone.off(depth);
        s.y += (goal - s.y) * (1 - Math.exp(-Math.min(dt, 0.05) * 3)); if (Math.abs(goal - s.y) < 0.02) s.y = goal;
        const g = s.part.group; g.position.y = s.y; g.visible = !open(s.zone) && (s.zone.show(depth) || s.y > (s.zone.keep ?? -34));   // sâu hơn nữa thì đã tan trong nước
        if (g.visible) s.part.update?.(dt, t, s.y);
      }
    },
    // phim từng loài: gom vật đáy quanh chỗ quay; null = trả về như cũ
    // đưa đáy về đúng chỗ ngay (phim che màn khi chuyển): không thì đặt con vật lúc sàn còn đang trồi lên
    settle() {
      for (const s of live.values()) if (s.part) {
        s.y = s.zone.off(depth); s.part.group.position.y = s.y; s.part.group.visible = !open(s.zone) && (s.zone.show(depth) || s.y > (s.zone.keep ?? -34));
      }
    },
    // phim từng loài: sinh cảnh theo dữ liệu loài; null = rạn nhiệt đới như cảnh chung
    biome(name) { biome = name || null; for (const s of live.values()) s.part?.biome?.(biome); },
    cut(d) { envCut.value = d; },
    focus(next) { spot = next; for (const s of live.values()) if (s.part) focusPart(THREE, s.part, spot); },
    heightAt(x, z) {
      for (const s of live.values()) if (s.part && !open(s.zone) && s.zone.show(depth) && s.y > -6) return s.part.heightAt(x, z) + s.y;
      return null;
    }
  };
}
