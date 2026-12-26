// Mưa sao băng theo lịch thật (ngày cực đại + ZHR + điểm phát xạ đúng toạ độ thiên cầu): vệt sao băng toả ra từ radiant trên trời đêm Hà Nội, sao thật xoay theo giờ.
// Tốc độ xuất hiện tăng tượng trưng (ghi rõ) để người xem không phải chờ hàng chục giây một vệt.
import { fx } from './vt-fx.js';
import { THREE, D2R } from './vt-fx-view.js';
import { createGround } from './vt-fx-ground.js';
import { dirAzAlt, VN } from './vt-fx-astro.js';
import { L, fmtDate, fmtT } from './vt-fx-i18n.js';
import { atHour } from './vt-events-time.js';

const SHOWERS = [
  {
    id: 'quad',
    n: { vi: 'Quadrantids', en: 'Quadrantids' },
    m: 1,
    d: 3,
    zhr: 110,
    ra: 230,
    dec: 49,
    con: { vi: 'Mục Phu', en: 'Boötes' },
    par: '2003 EH1'
  },
  {
    id: 'lyr',
    n: { vi: 'Lyrids', en: 'Lyrids' },
    m: 4,
    d: 22,
    zhr: 18,
    ra: 271,
    dec: 34,
    con: { vi: 'Thiên Cầm', en: 'Lyra' },
    par: 'C/1861 G1 Thatcher'
  },
  {
    id: 'eta',
    n: { vi: 'Eta Aquariids', en: 'Eta Aquariids' },
    m: 5,
    d: 6,
    zhr: 50,
    ra: 338,
    dec: -1,
    con: { vi: 'Bảo Bình', en: 'Aquarius' },
    par: '1P/Halley'
  },
  {
    id: 'per',
    n: { vi: 'Perseids', en: 'Perseids' },
    m: 8,
    d: 12,
    zhr: 100,
    ra: 48,
    dec: 58,
    con: { vi: 'Anh Tiên', en: 'Perseus' },
    par: '109P/Swift-Tuttle'
  },
  {
    id: 'ori',
    n: { vi: 'Orionids', en: 'Orionids' },
    m: 10,
    d: 21,
    zhr: 20,
    ra: 95,
    dec: 16,
    con: { vi: 'Lạp Hộ', en: 'Orion' },
    par: '1P/Halley'
  },
  {
    id: 'leo',
    n: { vi: 'Leonids', en: 'Leonids' },
    m: 11,
    d: 17,
    zhr: 15,
    ra: 152,
    dec: 22,
    con: { vi: 'Sư Tử', en: 'Leo' },
    par: '55P/Tempel-Tuttle'
  },
  {
    id: 'gem',
    n: { vi: 'Geminids', en: 'Geminids' },
    m: 12,
    d: 14,
    zhr: 150,
    ra: 112,
    dec: 33,
    con: { vi: 'Song Tử', en: 'Gemini' },
    par: '3200 Phaethon'
  },
  {
    id: 'urs',
    n: { vi: 'Ursids', en: 'Ursids' },
    m: 12,
    d: 22,
    zhr: 10,
    ra: 217,
    dec: 76,
    con: { vi: 'Tiểu Hùng', en: 'Ursa Minor' },
    par: '8P/Tuttle'
  }
];
// đêm cực đại: từ 17:00 ngày cực đại tới 07:00 sáng hôm sau (giờ máy người xem)
const eventOf = (s, y) => {
  const day = new Date(y, s.m - 1, s.d);
  return {
    s,
    key: 'sao-bang-' + s.id + '-' + y,
    name: { vi: 'Mưa sao băng ' + s.n.vi, en: s.n.en + ' meteor shower' },
    at: atHour(day, 0, 22),
    day,
    start: atHour(day, 0, 17),
    end: atHour(day, 1, 7),
    dark: true,
    night: true,
    rank: 2,
    minor: s.zhr <= 10, // mưa sao băng rất yếu: chỉ ghi trong lịch, không lên thẻ / chấm báo
    icon: 'meteor',
    sub: { vi: 'Đêm cực đại · ZHR ~' + s.zhr + ' · ngắm nơi trời tối', en: 'Peak night · ZHR ~' + s.zhr + ' · watch from a dark place' },
    opts: { shower: s.id }
  };
};
const eventsOf = (now = new Date(), n = 3) =>
  [-1, 0, 1]
    .flatMap((k) => SHOWERS.map((s) => eventOf(s, now.getFullYear() + k)))
    .filter((e) => e.end >= now)
    .sort((a, b) => a.start - b.start)
    .slice(0, n);
const peakOf = (s, from = new Date()) => {
  let y = from.getFullYear() - 1;
  while (eventOf(s, y).end < from) y++;
  return new Date(Date.UTC(y, s.m - 1, s.d, 12));
};
// giờ đẹp nhất trong đêm cực đại: radiant cao nhất khi Mặt Trời dưới -12°
function bestTime(s, peak, o) {
  const A = window.Astronomy,
    ob = new A.Observer(o.lat, o.lon, 10);
  let best = null,
    bv = -99;
  const base = Date.UTC(peak.getUTCFullYear(), peak.getUTCMonth(), peak.getUTCDate(), 12 - 7 + 8); // 20:00 giờ VN
  for (let h = 0; h <= 10; h += 0.5) {
    const d = new Date(base + h * 3600000),
      sun = A.Horizon(d, ob, A.Equator(A.Body.Sun, d, ob, true, true).ra, A.Equator(A.Body.Sun, d, ob, true, true).dec, 'normal').altitude;
    const alt = A.Horizon(d, ob, s.ra / 15, s.dec, 'normal').altitude;
    if (sun < -12 && alt > bv) {
      bv = alt;
      best = d;
    }
  }
  return best || new Date(base + 4 * 3600000);
}
const PVS = `attribute float aA; attribute float aS; uniform float uPx; varying float vA; void main(){ vA = aA; gl_PointSize = aS * uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const PFS = `varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float k = exp(-r * r * 4.0) * vA; if (k < 0.01) discard; gl_FragColor = vec4(vec3(0.85, 0.95, 1.0) * k * 2.4, 1.0); }`;
const NT = 60,
  NM = 14;
function createMeteors(scene, radiant) {
  const pos = new Float32Array(NM * NT * 3),
    aA = new Float32Array(NM * NT),
    aS = new Float32Array(NM * NT),
    g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aA', new THREE.BufferAttribute(aA, 1));
  g.setAttribute('aS', new THREE.BufferAttribute(aS, 1));
  const U = { uPx: { value: Math.min(devicePixelRatio || 1, 2) } },
    pts = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        vertexShader: PVS,
        fragmentShader: PFS,
        uniforms: U,
        transparent: true,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
        depthWrite: false,
        depthTest: false
      })
    );
  pts.frustumCulled = false;
  pts.renderOrder = -70;
  scene.add(pts);
  const M = Array.from({ length: NM }, () => ({ on: false })),
    e = new THREE.Vector3(),
    v = new THREE.Vector3(),
    tmp = new THREE.Vector3();
  const spawn = (m) => {
    // điểm xuất phát cách radiant 8-60°, bay ra xa radiant theo vòng tròn lớn
    const a0 = (8 + Math.random() * 38) * D2R,
      ang = Math.random() * 6.283;
    e.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5);
    e.addScaledVector(radiant, -e.dot(radiant)).normalize();
    e.applyAxisAngle(radiant, ang);
    tmp.copy(radiant).multiplyScalar(Math.cos(a0)).addScaledVector(e, Math.sin(a0));
    if (tmp.y < 0.08) return false;
    Object.assign(m, {
      on: true,
      e: e.clone(),
      a: a0,
      len: (6 + Math.random() * 22) * D2R * (Math.random() < 0.07 ? 2 : 1),
      sp: 0.8 + Math.random() * 1.6,
      t: 0,
      dur: 0.35 + Math.random() * 0.7,
      br: 0.45 + Math.random() * 0.55 + (Math.random() < 0.06 ? 1.2 : 0)
    });
    return true;
  };
  return {
    U,
    pos,
    aA,
    aS,
    M,
    get active() {
      return M.filter((x) => x.on).length;
    },
    get a() {
      return Array.from(aA).filter((x) => x > 0).length;
    },
    spawn: (rate, dt) => {
      if (Math.random() < rate * dt) {
        const m = M.find((x) => !x.on);
        if (m) {
          let n = 0;
          while (n++ < 6 && !spawn(m));
        }
      }
    },
    update(dt) {
      M.forEach((m, i) => {
        const base = i * NT;
        if (m.on) m.t += dt;
        if (m.on && m.t > m.dur) m.on = false;
        for (let k = 0; k < NT; k++) {
          const idx = base + k;
          if (!m.on) {
            aA[idx] = 0;
            continue;
          }
          const f = m.t / m.dur,
            headPhi = m.a + m.len * Math.min(1, f * 1.1),
            phi = headPhi - (k / NT) * m.len * 0.55 * Math.min(1, f * 1.6 + 0.2);
          v.copy(radiant).multiplyScalar(Math.cos(phi)).addScaledVector(m.e, Math.sin(phi)).multiplyScalar(90);
          pos[idx * 3] = v.x;
          pos[idx * 3 + 1] = v.y;
          pos[idx * 3 + 2] = v.z;
          const fade = Math.sin(Math.min(1, f) * Math.PI) * Math.pow(1 - k / NT, 1.4);
          aA[idx] = fade * m.br;
          aS[idx] = (k === 0 ? 8 : 4.2 * (1 - k / NT) + 1.2) * (0.7 + m.br * 0.4);
        }
      });
      g.attributes.position.needsUpdate = true;
      g.attributes.aA.needsUpdate = true;
      g.attributes.aS.needsUpdate = true;
    },
    dispose() {
      g.dispose();
      pts.material.dispose();
      scene.remove(pts);
    }
  };
}
let S = null;
fx.dbgMet = () => S;
fx.register('sao-bang', {
  group: 'sky',
  real: true,
  title: { vi: 'Mưa sao băng', en: 'Meteor showers' },
  blurb: {
    vi: 'Lịch mưa sao băng thật (ngày cực đại, ZHR); vệt sao toả ra từ điểm phát xạ trên trời đêm Hà Nội. Số vệt được tăng tượng trưng.',
    en: "Real meteor shower calendar (peak date, ZHR); streaks radiate from the true radiant over Hanoi's night sky. Rate boosted for viewing."
  },
  async items() {
    return eventsOf(new Date(), SHOWERS.length).map((ev) => {
      const s = ev.s,
        date = peakOf(s);
      return {
        date,
        ev,
        real: true,
        title: { vi: s.n.vi + ' · ZHR ~' + s.zhr, en: s.n.en + ' · ZHR ~' + s.zhr },
        sub: {
          vi: 'Cực đại khoảng ' + fmtDate(date) + ' · radiant trong chòm ' + s.con.vi + ' · từ ' + s.par,
          en: 'Peak around ' + fmtDate(date) + ' · radiant in ' + s.con.en + ' · from ' + s.par
        },
        opts: ev.opts
      };
    });
  },
  events: eventsOf,
  when() {
    return SHOWERS.map((s) => peakOf(s));
  },
  async enter(ctx, opts) {
    const s = SHOWERS.find((x) => x.id === opts.shower) || SHOWERS.slice().sort((a, b) => peakOf(a) - peakOf(b))[0],
      peak = peakOf(s),
      o = VN.hn,
      when = bestTime(s, peak, o);
    const g = createGround(ctx, { lat: o.lat, lon: o.lon, fov: 80 });
    g.bindLook(ctx.canvas);
    g.U.uDay.value = 0;
    g.U.uSunVis.value = 0;
    const A = window.Astronomy,
      h = A.Horizon(when, new A.Observer(o.lat, o.lon, 10), s.ra / 15, s.dec, 'normal'),
      rad = dirAzAlt(h.azimuth, h.altitude);
    g.look.az = h.azimuth;
    g.look.alt = Math.max(28, Math.min(62, h.altitude + 12));
    g.look.fov = ctx.R.size.w / ctx.R.size.h < 0.85 ? 96 : 78;
    S = { s, g, rad, alt: h.altitude, m: createMeteors(g.view.scene, rad), peak };
    Object.assign(fx.clock, { min: null, max: null, date: when, rate: 90, playing: true });
  },
  update(dt, t, ctx, clock) {
    if (!S) return;
    S.g.setSky(clock.date, 1);
    S.g.stars.tick(t);
    S.m.spawn(Math.min(2.6, (S.s.zhr / 3600) * 48 + 0.25), dt);
    S.m.update(dt);
  },
  render() {
    return S ? S.g.render() : false;
  },
  status() {
    if (!S) return '';
    const s = S.s;
    return L({
      vi:
        s.n.vi +
        ' · cực đại ~' +
        fmtDate(S.peak) +
        ' · ZHR ~' +
        s.zhr +
        ' · radiant trong chòm ' +
        s.con.vi +
        ', cao ' +
        Math.round(S.alt) +
        '° · Hà Nội ' +
        fmtT(fx.clock.date) +
        ' · số vệt tăng tượng trưng',
      en:
        s.n.en +
        ' · peak ~' +
        fmtDate(S.peak) +
        ' · ZHR ~' +
        s.zhr +
        ' · radiant in ' +
        s.con.en +
        ', ' +
        Math.round(S.alt) +
        '° up · Hanoi ' +
        fmtT(fx.clock.date) +
        ' · rate boosted for viewing'
    });
  },
  exit() {
    if (!S) return;
    S.m.dispose();
    S.g.dispose();
    S = null;
  }
});
