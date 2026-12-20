// Trạm vũ trụ quốc tế (ISS): vị trí thật từ wheretheiss.at (công cộng, không cần khoá) bay quanh địa cầu cùng vệt quỹ đạo ±45 phút.
// Lỗi mạng thì hàng này tự ẩn (probe). Địa cầu quay theo giờ thật; kéo đồng hồ để xem ISS đi trước/sau.
import { fx } from './vt-fx.js';
import { THREE, createView, geoVec, bindOrbit, orbitPlace, fitDist, llToLocal, localToLL, gstRad, reduce } from './vt-fx-view.js';
import { createGlobe } from './vt-fx-globe.js';
import { createStars } from './vt-fx-stars.js';
import { L, tx, fmtT } from './vt-fx-i18n.js';

const API = 'https://api.wheretheiss.at/v1/satellites/25544';
let S = null;
const get = async (url, ms = 5000) => {
  const ac = new AbortController(),
    to = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch(url, { signal: ac.signal });
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } finally {
    clearTimeout(to);
  }
};
async function track(centerSec) {
  const ts = [];
  for (let i = -5; i < 5; i++) ts.push(Math.round(centerSec + i * 540 + 270));
  return (await get(API + '/positions?units=kilometers&timestamps=' + ts.join(','), 7000)).map((p) => ({
    t: p.timestamp * 1000,
    lat: p.latitude,
    lon: p.longitude,
    alt: p.altitude,
    v: p.velocity
  }));
}
const slerp = (a, b, k) => {
  const w = Math.acos(Math.max(-1, Math.min(1, a.dot(b))));
  if (w < 1e-5) return a.clone();
  return a
    .clone()
    .multiplyScalar(Math.sin((1 - k) * w) / Math.sin(w))
    .addScaledVector(b, Math.sin(k * w) / Math.sin(w));
};
const rOf = (alt) => 1 + alt / 6371;
function at(tr, ms) {
  // vị trí (đơn vị, hệ cố định theo Trái Đất) tại thời điểm ms theo đường quỹ đạo đã tải
  if (!tr || tr.length < 2) return null;
  let i = 0;
  while (i < tr.length - 2 && ms > tr[i + 1].t) i++;
  const a = tr[i],
    b = tr[i + 1],
    k = Math.max(0, Math.min(1.2, (ms - a.t) / (b.t - a.t))),
    va = llToLocal(a.lat, a.lon, 1),
    vb = llToLocal(b.lat, b.lon, 1);
  const v = slerp(va, vb, k);
  return { p: v.multiplyScalar(rOf(a.alt + (b.alt - a.alt) * k)), alt: a.alt + (b.alt - a.alt) * k, v: a.v };
}
fx.register('iss', {
  group: 'sky',
  real: true,
  title: { vi: 'Trạm vũ trụ ISS', en: 'International Space Station' },
  blurb: {
    vi: 'Vị trí thật của ISS (7,7 km/giây) bay quanh Trái Đất, kèm vệt quỹ đạo.',
    en: 'The real ISS position (7.7 km/s) circling Earth, with its orbit trail.'
  },
  async probe() {
    try {
      await get(API, 4000);
      return true;
    } catch (e) {
      return false;
    }
  },
  async items() {
    return [
      {
        title: { vi: 'ISS bây giờ', en: 'ISS now' },
        sub: { vi: 'Dữ liệu trực tiếp từ wheretheiss.at', en: 'Live data from wheretheiss.at' },
        opts: {}
      }
    ];
  },
  async enter(ctx, opts) {
    const now = Date.now(),
      tr = await track(now / 1000),
      view = createView(ctx, 40, 0.05, 3e5),
      globe = await createGlobe({}),
      stars = createStars({ milky: true });
    view.scene.add(stars.group);
    view.scene.add(globe.group);
    const mk = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    globe.earth.add(mk);
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.03, 0.036, 40),
      new THREE.MeshBasicMaterial({ color: 0x9fd4ff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthTest: false })
    );
    halo.renderOrder = 5;
    globe.earth.add(halo);
    const pts = [];
    for (let i = 0; i < tr.length - 1; i++)
      for (let k = 0; k < 14; k++) {
        const a = llToLocal(tr[i].lat, tr[i].lon, 1),
          b = llToLocal(tr[i + 1].lat, tr[i + 1].lon, 1);
        pts.push(slerp(a, b, k / 14).multiplyScalar(rOf(tr[i].alt)));
      }
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x7fc8ff, transparent: true, opacity: 0.8 })
    );
    globe.earth.add(line);
    const st = { yaw: 0, pitch: 0.3, dist: fitDist(ctx, 3.6), minD: 1.6, maxD: 12, user: false };
    S = { view, globe, stars, mk, halo, line, tr, st, off: bindOrbit(ctx.canvas, st), last: now, ll: null, live: true };
    Object.assign(fx.clock, { min: tr[0].t, max: tr[tr.length - 1].t, date: new Date(now), rate: 14, playing: true });
    S.timer = setInterval(async () => {
      try {
        S.tr = await track(Date.now() / 1000);
        S.live = true;
      } catch (e) {
        S.live = false;
      }
    }, 240000);
  },
  update(dt, t, ctx, clock) {
    if (!S) return;
    const a = window.Astronomy,
      d = clock.date,
      r = at(S.tr, d.getTime());
    S.globe.setTime(d, geoVec(a.Body.Sun, d));
    S.stars.tick(t);
    if (!r) return;
    S.mk.position.copy(r.p);
    S.halo.position.copy(r.p);
    S.halo.lookAt(
      r.p
        .clone()
        .multiplyScalar(2)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), gstRad(d))
    );
    S.halo.lookAt(S.halo.position.clone().multiplyScalar(2));
    S.ll = localToLL(r.p);
    S.alt = r.alt;
    S.v = r.v;
    const wd = r.p
        .clone()
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), gstRad(d))
        .normalize(),
      st = S.st;
    if (!st.user) {
      const k = reduce() ? 1 : 1 - Math.exp(-dt * 1.6);
      let dy = Math.atan2(wd.x, wd.z) - st.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      st.yaw += dy * k;
      st.pitch += (Math.asin(wd.y) * 0.9 - st.pitch) * k;
    }
    orbitPlace(S.view.camera, st);
  },
  render() {
    return S ? S.view.render() : false;
  },
  status() {
    if (!S || !S.ll) return '';
    const n = (x, p) => Math.abs(x).toFixed(p);
    return L({
      vi:
        'ISS · ' +
        fmtT(fx.clock.date) +
        ' · ' +
        n(S.ll.lat, 1) +
        '°' +
        (S.ll.lat >= 0 ? 'B' : 'N') +
        ', ' +
        n(S.ll.lon, 1) +
        '°' +
        (S.ll.lon >= 0 ? 'Đ' : 'T') +
        ' · cao ' +
        Math.round(S.alt) +
        ' km · ' +
        Math.round(S.v).toLocaleString('vi-VN') +
        ' km/h' +
        (S.live ? '' : ' · mất kết nối, dùng quỹ đạo cũ'),
      en:
        'ISS · ' +
        fmtT(fx.clock.date) +
        ' · ' +
        n(S.ll.lat, 1) +
        '°' +
        (S.ll.lat >= 0 ? 'N' : 'S') +
        ', ' +
        n(S.ll.lon, 1) +
        '°' +
        (S.ll.lon >= 0 ? 'E' : 'W') +
        ' · altitude ' +
        Math.round(S.alt) +
        ' km · ' +
        Math.round(S.v).toLocaleString('en-GB') +
        ' km/h' +
        (S.live ? '' : ' · offline, using last orbit')
    });
  },
  exit() {
    if (!S) return;
    clearInterval(S.timer);
    S.off();
    S.globe.dispose();
    S.view.dispose();
    S = null;
  }
});
