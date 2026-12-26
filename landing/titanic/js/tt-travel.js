// Dịch chuyển điện ảnh ≤1,2 s: bay camera tới điểm nhìn đẹp (ngoại thất) hoặc bay tới cửa vào, mờ dần, rồi vào khu nội thất và chuyển sang đi bộ.
// Có nút Bỏ qua; Giảm chuyển động thì cắt thẳng. tt-map.js chỉ dùng canGo/goTo (đăng ký qua bind) nên không kéo theo mã 3D.
const api = { impl: null };
export const bind = (impl) => { api.impl = impl; };
export const canGo = (p) => !!(p && p.map && Number.isFinite(p.map.x) && p.group !== 'xac-tau');
export const goTo = (p) => api.impl?.go(p);
// bản đồ 2D (x: 0 mũi - 1000 đuôi; y: 0 đỉnh ống khói - 200 keel, mực nước 148) -> toạ độ tàu (m)
export const placePoint = (p) => ({ x: 134.5 - p.map.x * 0.269, y: Math.max(3, (148 - p.map.y) * 0.33), z: 0 });
const ease = (k) => k * k * (3 - 2 * k), dAng = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

const zoneEv = (id) => window.dispatchEvent(new CustomEvent('tt:zone', { detail: { id } }));   // cho âm thanh/tường thuật (tt-audio.js)
export function createTravel({ scene, ui, host, walk, zones, tod, reduce, closeSheet, pickName, onTitle }) {
  const st = scene.st, tg = scene.target, ext = scene.ext;
  let job = null;
  const fin = () => { job = null; ext.hold = false; ui.skip(false); ui.fx(0, 0); };
  async function advance(s) { await s.end?.(); }
  function run(steps) {
    if (job) return; ext.hold = true; scene.camera.cancel(); ui.skip(true); job = { steps, i: 0, t: 0, wait: false };
  }
  ext.tick = (dt) => {
    if (!job || job.wait) return;
    const s = job.steps[job.i]; job.t += dt; const k = s.dur > 0 ? Math.min(1, job.t / s.dur) : 1; s.fn?.(ease(k));
    if (k < 1) return;
    job.wait = true;
    advance(s).then(() => { job.i++; job.t = 0; job.wait = false; if (job.i >= job.steps.length) fin(); }, () => fin());
  };
  async function skip() {
    if (!job) return; const j = job; j.wait = true;
    for (let i = j.i; i < j.steps.length; i++) { j.steps[i].fn?.(1); try { await j.steps[i].end?.(); } catch { break; } }
    fin();
  }
  const red = () => reduce();
  const fly = (to, dur) => {
    const f = { yaw: st.yaw, pitch: st.pitch, dist: st.dist, x: tg.x, y: tg.y, z: tg.z }, dy = dAng(f.yaw, to.yaw);
    return { dur: red() ? 0 : dur, fn: (k) => {
      st.yaw = f.yaw + dy * k; st.pitch = f.pitch + (to.pitch - f.pitch) * k; st.dist = f.dist + (to.dist - f.dist) * k; st.zoomed = true; st.vy = st.vp = 0;
      tg.set(f.x + (to.x - f.x) * k, f.y + (to.y - f.y) * k, f.z + (to.z - f.z) * k); if (!red()) ui.fx(0, 6 * Math.sin(Math.PI * k));
    }, end: () => ui.fx(0, 0) };
  };
  const fade = (from, to, dur, end) => ({ dur: red() ? 0 : dur, fn: (k) => ui.fx(from + (to - from) * k, 0), end });
  const view = (pt, dist) => ({ yaw: 1.2, pitch: 0.2, dist, x: pt.x, y: pt.y, z: pt.z });
  const exteriorOf = (z) => view({ x: z.entry.x, y: Math.max(5, z.entry.y), z: z.entry.z }, 80);   // khu dưới mực nước: camera nhìn vào mạn tàu trên mặt nước

  // đi qua cửa từ khu `from`: đặt người chơi ngay trước cửa nối về khu đó (nhìn vào trong phòng), không thì dùng spawn
  function spawnFrom(res, from) {
    const d = from && (res.doors || []).find((o) => o.to === from.id || from.places?.includes(o.to)); if (!d) return res.spawn;
    const dx = res.spawn.x - d.x, dz = res.spawn.z - d.z, l = Math.hypot(dx, dz) || 1;
    return { x: d.x + (dx / l) * 1.7, y: d.y, z: d.z + (dz / l) * 1.7, yaw: Math.atan2(dz, dx) };
  }
  const frames = (n) => new Promise((ok) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : ok()); f(); });
  // nạp người và biên dịch shader khi màn còn tối (khung dài không rơi vào lúc đang bước); chờ tối đa 2,5 s
  const prepare = () => Promise.race([Promise.resolve(scene.prepareCrowd?.()).then(() => frames(3)), new Promise((ok) => setTimeout(ok, 2500))]).catch(() => {});
  async function openZone(z, from) {
    ui.toast(ui.loading(), 1200);
    const res = await host.enter(z.id, { tod: tod() }); ui.hideToast();
    if (!res) { ui.toast(ui.soon()); return false; }
    walk.start(spawnFrom(res, from), res.walk); ui.walking(true, pickName(z)); onTitle(pickName(z)); zoneEv(z.id); await prepare(); return true;
  }
  function toZone(z, from) {
    const inside = walk.on(), same = host.active() === z.id;
    const steps = [];
    if (!inside) steps.push(fly(exteriorOf(z), 0.6));
    steps.push(fade(inside ? 0 : 0, 1, inside ? 0.22 : 0.25, async () => { if (same) { const r = host.res(); walk.start(r.spawn, r.walk); } else await openZone(z, from); }));
    steps.push(fade(1, 0, 0.3));
    run(steps);
  }
  function toExterior(z) {
    run([fade(0, 1, 0.22, () => {
      ui.walking(false); walk.stop(); onTitle(null); host.leave(); zoneEv(null); const v = exteriorOf(z); Object.assign(st, { yaw: v.yaw, pitch: v.pitch, dist: v.dist, zoomed: true }); tg.set(v.x, v.y, v.z);
    }), fade(1, 0, 0.3)]);
  }
  function toPlace(p) {
    const v = view(placePoint(p), p.group === 'ngoai-that' ? 80 : 95);
    if (walk.on()) { run([fade(0, 1, 0.22, () => { ui.walking(false); walk.stop(); onTitle(null); host.leave(); zoneEv(null); Object.assign(st, { yaw: 1.2, pitch: 0.2, dist: 160, zoomed: true }); tg.set(v.x, v.y, v.z); }), fade(1, 0, 0.3)]); return; }
    run([fly(v, 1.1)]);
  }
  api.impl = {
    go(p) {
      if (job) { skip(); return; } closeSheet();
      const z = zones().find((q) => q.places?.includes(p.id)); if (z) toZone(z); else toPlace(p);
    },
    goZone(z, from) { if (!job) toZone(z, from); }, exit(z) { if (!job) toExterior(z); }, skip, busy: () => !!job
  };
  return api.impl;
}
