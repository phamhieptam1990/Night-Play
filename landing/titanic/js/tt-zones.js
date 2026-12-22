// Khu nội thất: đọc data/zones.json, nạp động tt-int-<id>.js (chỉ giữ MỘT khu trong bộ nhớ), ẩn vỏ tàu ngoài khi vào trong
// (trời + biển vẫn vẽ phía sau cửa sổ) và nối đèn/vật phát sáng của khu vào Ngày/Hoàng hôn/Đêm (tt-tod.js qua ship.lit).
import * as THREE from 'three';

let cache = null;
export const loadZones = () => (cache ||= fetch('data/zones.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((d) => (Array.isArray(d?.zones) ? d.zones : [])).catch(() => []));
export const zoneById = (zs, id) => zs.find((z) => z.id === id);
export const zoneOfPlace = (zs, pid) => zs.find((z) => z.places?.includes(pid));
const dispose = (root) => root.traverse((o) => {
  o.geometry?.dispose?.();
  [].concat(o.material || []).forEach((m) => { Object.values(m).forEach((v) => v?.isTexture && v.dispose()); m.dispose?.(); });
});

export function createZoneHost(scene, parts, q) {
  const { ship, smoke, lights } = parts;
  let cur = null;                                                                  // { id, group, res, lit:[], amb }
  const unlit = () => { if (!cur) return; cur.lit.forEach((l) => { const i = ship.lit.indexOf(l); if (i >= 0) ship.lit.splice(i, 1); }); };
  function leave() {
    if (!cur) return; unlit(); scene.remove(cur.group, cur.amb); dispose(cur.group);
    ship.ship.visible = true; smoke.object.visible = true; cur = null;
  }
  async function enter(id, ctx = {}) {
    let mod; try { mod = await import('./tt-int-' + id + '.js'); } catch { return null; }   // chưa có tệp: khu "Sắp có"
    if (typeof mod?.build !== 'function') return null;
    leave();
    let res; try { res = mod.build(THREE, { q, mobile: q.mobile, ...ctx }); await res?.ready; } catch (e) { console.warn('Nội thất lỗi', id, e); return null; }   // ready: khu nạp glb bất đồng bộ
    if (!res?.group) return null;
    const amb = new THREE.AmbientLight('#ffe2b8', 0.2), group = res.group; group.name = 'tt-zone-' + id;
    scene.add(group, amb); ship.ship.visible = false; smoke.object.visible = false;
    const lit = [], base = new Map(), own = typeof group.userData.setTod === 'function';   // own: khu tự lo đèn/ngày-đêm qua userData.setTod
    (res.lights || []).forEach((l) => { if (!group.children.includes(l) && !l.parent) group.add(l); base.set(l, l.intensity || 1); });
    (group.userData.panes || []).forEach((p) => { p.visible = false; });                  // trời/biển thật phía sau cửa sổ thay cho ô trời giả
    let last = 1;
    const emis = (res.emissiveMats || []).map((m) => ({ m, k: m.emissiveIntensity > 0 ? m.emissiveIntensity : 1.6 }));
    lit.push({ fn: (w, f) => {                                                     // w: 0 ngày … 1 đêm; f: nhấp nháy ~1
      const fl = w > 0.5 ? 1 + (f - 1) * 2.5 : 1;                                  // đèn sợi đốt ~2400K nhấp nháy rõ hơn ngoài trời
      if (own) { amb.intensity = 0.05; const r = fl / last; last = fl; base.forEach((b, l) => { l.intensity *= r; }); return; }   // chỉ thêm nhấp nháy đêm
      amb.intensity = 0.72 - 0.56 * w; amb.color.set(w > 0.4 ? '#ffd9a0' : '#cfe0ff');
      base.forEach((b, l) => { l.intensity = b * (0.4 + 0.6 * w) * fl; });
      emis.forEach(({ m, k }) => { m.emissiveIntensity = k * (0.3 + 0.7 * w) * fl; });
    } });
    ship.lit.push(...lit); cur = { outdoor: (res.lights || []).some((l) => l.isDirectionalLight), id, group, res, lit, amb, setTod: group.userData.setTod, reset: () => { last = 1; } };
    cur.setTod?.(ctx.tod || 'night');
    return res;
  }
  // sau khi tod áp xong: giảm nắng/trăng chiếu xuyên tường để nội thất do đèn trong quyết định
  const after = () => { if (!cur || cur.outdoor) return; lights.sun.intensity *= 0.1; lights.hemi.intensity *= 0.4; };   // khu ngoài trời tự mang nắng/trăng + bán cầu
  const setTod = (n) => { if (cur?.setTod) { cur.reset(); cur.setTod(n); } };
  return { enter, leave, after, setTod, active: () => cur?.id || null, res: () => cur?.res || null };
}
