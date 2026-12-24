// Nhật thực thật: 5 lần tới + 2 lần nổi tiếng. Góc không gian (bóng Mặt Trăng chạy trên địa cầu, tính bằng hình học thật từng điểm ảnh)
// + góc mặt đất (Hà Nội / TP.HCM / điểm tâm bóng). Danh sách và độ che % tính bằng astronomy-engine, không bịa.
import { fx } from './vt-fx.js';
import { THREE, createView, loadTex, geoVec, bindOrbit, orbitPlace, fitDist, gstRad, llToLocal, localToLL, reduce } from './vt-fx-view.js';
import { createGlobe } from './vt-fx-globe.js';
import { createStars } from './vt-fx-stars.js';
import { createEclipseGround } from './vt-fx-eclipse-ground.js';
import { solarList, solarAt, shadowAxis, SOLAR_KIND, VN } from './vt-fx-astro.js';
import { L, fmtDT, fmtT } from './vt-fx-i18n.js';
import { atHour } from './vt-events-time.js';

const HOUR = 3600000;
let S = null; // trạng thái cảnh hiện tại

function vnText(info) {
  const f = (o, nm) => {
    const l = info[o];
    if (!l || !l.visible) return null;
    const pct = (l.obsc * 100).toFixed(l.obsc < 0.1 ? 1 : 0),
      t = fmtT(l.peak);
    return {
      vi: nm.vi + ': che tối đa ' + pct + '% lúc ' + t + (l.alt < 0 ? ' (Mặt Trời đã lặn, chỉ thấy phần đầu)' : ''),
      en: nm.en + ': up to ' + pct + '% at ' + t + (l.alt < 0 ? ' (sunset, only the start)' : '')
    };
  };
  const a = f('hn', VN.hn.name),
    b = f('hcm', VN.hcm.name),
    j = (k) =>
      [a, b]
        .filter(Boolean)
        .map((x) => x[k])
        .join(' · ');
  return a || b ? { vi: j('vi'), en: j('en') } : { vi: 'Không thấy từ Việt Nam', en: 'Not visible from Vietnam' };
}
const itemOf = (g, past) => {
  const k = SOLAR_KIND[g.kind] || SOLAR_KIND.partial;
  return {
    date: g.date,
    past: !!past,
    real: true,
    title: { vi: 'Nhật thực ' + k.vi, en: 'Solar eclipse (' + k.en + ')' },
    sub: vnText(g),
    opts: { peak: g.date.getTime(), kind: g.kind, lat: g.lat, lon: g.lon, hn: g.hn && g.hn.visible, hnPeak: g.hn && +g.hn.peak, hcm: g.hcm && g.hcm.visible, hcmPeak: g.hcm && +g.hcm.peak }
  };
};

// khoảng xem: thấy từ Việt Nam thì theo giờ bắt đầu/kết thúc tại Hà Nội, TP.HCM; không thì ±3 giờ quanh cực đại toàn cầu
const eventsOf = (now = new Date(), n = 3) =>
  solarList(new Date(now.getTime() - 86400000), n + 1)
    .map((g) => {
      const it = itemOf(g),
        seen = [g.hn, g.hcm].filter((x) => x && x.visible),
        at = g.date,
        h = at.getHours();
      return {
        key: 'nhat-thuc-' + at.toISOString().slice(0, 10),
        name: it.title,
        at,
        day: atHour(at, 0, 0),
        start: seen.length ? new Date(Math.min(...seen.map((x) => +x.begin))) : new Date(at.getTime() - 3 * 3600000),
        end: seen.length ? new Date(Math.max(...seen.map((x) => +x.end))) : new Date(at.getTime() + 3 * 3600000),
        night: h >= 17 || h < 4,
        rank: seen.length ? 5 : 1,
        icon: 'solar',
        sub: seen.length
          ? { vi: 'Thấy từ Việt Nam · không nhìn thẳng Mặt Trời', en: 'Visible from Vietnam · never look at the Sun directly' }
          : { vi: 'Không thấy từ Việt Nam · xem mô phỏng', en: 'Not visible from Vietnam · watch the simulation' },
        detail: it.sub,
        opts: it.opts
      };
    })
    .filter((e) => e.end >= now)
    .slice(0, n);

async function buildSpace(ctx, info) {
  const view = createView(ctx, 38, 0.05, 3e5),
    globe = await createGlobe({ eclipse: true }),
    stars = createStars({ milky: true });
  view.scene.add(stars.group);
  view.scene.add(globe.group);
  stars.group.matrixAutoUpdate = true;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.03, 0.036, 48),
    new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthTest: false })
  );
  ring.renderOrder = 5;
  view.scene.add(ring);
  // đường đi của tâm bóng (cố định theo Trái Đất) ±3 giờ
  const pts = [];
  for (let m = -180; m <= 180; m += 4) {
    const d = new Date(info.peak + m * 60000),
      a = shadowAxis(d);
    if (!a.hit) continue;
    pts.push(
      a.p
        .clone()
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), -gstRad(d))
        .multiplyScalar(1.003)
    );
  }
  if (pts.length > 1) {
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0xffd54a, transparent: true, opacity: 0.85, depthTest: true })
    );
    globe.earth.add(line);
  }
  const st = { yaw: 0, pitch: 0.3, dist: fitDist(ctx, 3.3), minD: 1.6, maxD: 12, user: false },
    off = bindOrbit(ctx.canvas, st);
  return {
    view,
    globe,
    ring,
    st,
    off,
    stars,
    dispose() {
      off();
      globe.dispose();
      view.dispose();
    }
  };
}
function placeSpace(ctx, sp, date, dt) {
  const sunV = geoVec(window.Astronomy.Body.Sun, date),
    moonV = geoVec(window.Astronomy.Body.Moon, date),
    ax = shadowAxis(date);
  sp.globe.setTime(date, sunV, moonV);
  const dir = ax.p.clone().normalize();
  sp.ring.visible = ax.hit;
  sp.ring.position.copy(dir).multiplyScalar(1.004);
  sp.ring.lookAt(dir.clone().multiplyScalar(2));
  const st = sp.st;
  if (!st.user) {
    const ty = Math.atan2(dir.x, dir.z),
      tp = Math.asin(dir.y) * 0.95,
      k = reduce() ? 1 : 1 - Math.exp(-dt * 2.2);
    let dy = ty - st.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    st.yaw += dy * k;
    st.pitch += (tp - st.pitch) * k;
  }
  orbitPlace(sp.view.camera, st);
  sp.globe.U.uTime.value += dt;
  const ll = ax.hit ? localToLL(dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -gstRad(date))) : null;
  S.ll = ll;
}
function viewsOf(o) {
  const v = [{ id: 'space', label: { vi: 'Không gian', en: 'Space' } }];
  if (o.kind !== 'partial' && o.lat != null) {
    v.push({
      id: 'ground-c',
      label: { vi: o.kind === 'annular' ? 'Vành lửa' : 'Toàn phần', en: o.kind === 'annular' ? 'Ring of fire' : 'Totality' }
    });
    v.push({ id: 'ground-cw', label: { vi: 'Trời đêm', en: 'Wide sky' } });
  }
  if (o.hn) v.push({ id: 'ground-hn', label: { vi: 'Hà Nội', en: 'Hanoi' } });
  if (o.hcm) v.push({ id: 'ground-hcm', label: { vi: 'TP.HCM', en: 'HCMC' } });
  return v;
}
function setView(id, ctx) {
  if (S.ground) {
    S.ground.dispose();
    S.ground = null;
  }
  S.view = id;
  const o = S.opts;
  if (id !== 'space') {
    const where =
      id === 'ground-hn'
        ? { ...VN.hn }
        : id === 'ground-hcm'
          ? { ...VN.hcm }
          : { lat: o.lat, lon: o.lon, name: { vi: 'Tâm bóng tối', en: 'Path centre' } };
    S.ground = createEclipseGround(ctx, where, id === 'ground-cw' ? 'wide' : 'auto');
    S.where = where;
  }
  const c = id === 'ground-hn' ? o.hnPeak || o.peak : id === 'ground-hcm' ? o.hcmPeak || o.peak : o.peak,
    win = id === 'space' ? 180 : 150;
  fx.clock.min = c - win * 60000;
  fx.clock.max = c + win * 60000;
  if (id !== 'space') {
    const ctr = id === 'ground-c' || id === 'ground-cw';
    fx.clock.rate = ctr ? 90 : 300;
    fx.clock.date = new Date(c - (ctr ? 55 : 110) * 60000);
  } else {
    fx.clock.rate = 420;
    fx.clock.date = new Date(c - 100 * 60000);
  }
  fx.clock.playing = true;
}
fx.register('nhat-thuc', {
  group: 'sky',
  real: true,
  title: { vi: 'Nhật thực', en: 'Solar eclipse' },
  blurb: {
    vi: 'Nhật thực thật theo lịch thiên văn: xem bóng Mặt Trăng quét qua Trái Đất, rồi đứng dưới bóng tối để thấy nhật hoa.',
    en: "Real eclipses from astronomical data: watch the Moon's shadow sweep Earth, then stand in it and see the corona."
  },
  async items() {
    const now = new Date(),
      up = eventsOf(now, 5).map((ev) => ({ date: ev.at, ev, real: true, title: ev.name, sub: ev.detail, opts: ev.opts })),
      past = [new Date('2017-08-01'), new Date('2024-04-01')].map((d) => itemOf(solarAt(d), true));
    return [...up, ...past];
  },
  events: eventsOf,
  when() {
    return eventsOf(new Date(), 5).map((e) => e.at);
  },
  summary(up) {
    const it = up.find((i) => i.opts.hn || (i.opts.hcm && i.opts.kind !== 'x'));
    if (!it) return null;
    return {
      vi: fmtDT(it.date).replace(' (giờ VN)', '') + ' · ' + L({ vi: it.title.vi, en: '' }) + ' · ' + it.sub.vi,
      en: fmtDT(it.date) + ' · ' + it.title.en + ' · ' + it.sub.en
    };
  },
  views: viewsOf,
  setView(id, ctx) {
    setView(id, ctx);
  },
  async enter(ctx, opts) {
    let o = { ...opts };
    if (o.at) {
      const g = solarAt(new Date(new Date(o.at).getTime() - 3 * 86400000));
      o = { ...itemOf(g).opts, view: o.view };
    } else if (!o.peak) {
      o = { ...eventsOf(new Date(), 1)[0].opts, view: o.view };
    }
    S = { opts: o, ground: null, view: 'space', info: { peak: o.peak }, ll: null };
    S.space = await buildSpace(ctx, S.info);
    const want = opts.view && viewsOf(o).some((v) => v.id === opts.view) ? opts.view : 'space';
    setView(want, ctx);
  },
  update(dt, t, ctx, clock) {
    if (!S || !S.space) return;
    const d = clock.date;
    if (S.view === 'space') placeSpace(ctx, S.space, d, dt);
    else if (S.ground) S.ground.update(d, dt);
  },
  render() {
    if (!S || !S.space) return false;
    if (S.view === 'space') return S.space.view.render();
    return S.ground ? S.ground.render() : false;
  },
  status() {
    if (!S) return '';
    const d = fx.clock.date,
      o = S.opts,
      k = SOLAR_KIND[o.kind] || SOLAR_KIND.partial;
    if (S.view === 'space')
      return L({
        vi:
          'Nhật thực ' +
          k.vi +
          ' · ' +
          fmtDT(d) +
          (S.ll
            ? ' · bóng tối ở ' + S.ll.lat.toFixed(1) + '°, ' + S.ll.lon.toFixed(1) + '° (vòng vàng phóng to)'
            : ' · bóng nửa tối quét qua cực'),
        en:
          'Solar eclipse (' +
          k.en +
          ') · ' +
          fmtDT(d) +
          (S.ll ? ' · shadow at ' + S.ll.lat.toFixed(1) + '°, ' + S.ll.lon.toFixed(1) + '° (ring enlarged)' : '')
      });
    const g = S.ground;
    if (!g) return '';
    const st = g.st,
      pct = (st.obsc * 100).toFixed(st.obsc > 0.99 ? 2 : 0),
      w = L(S.where.name || { vi: 'điểm này', en: 'here' });
    return L({
      vi: w + ' · ' + fmtDT(d) + ' · Mặt Trời bị che ' + pct + '%' + (st.obsc > 0.9999 && st.total ? ' · TOÀN PHẦN' : ''),
      en: w + ' · ' + fmtDT(d) + ' · Sun covered ' + pct + '%' + (st.obsc > 0.9999 && st.total ? ' · TOTALITY' : '')
    });
  },
  exit() {
    if (!S) return;
    if (S.ground) S.ground.dispose();
    if (S.space) S.space.dispose();
    S = null;
  }
});
fx.dbgEcl = () => S;
