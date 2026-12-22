// Bộ màu theo Ngày / Hoàng hôn / Đêm và máy trạng thái chuyển mượt (lerp) nối vào trời, biển, đèn tàu, khói, sao, trăng. Giảm chuyển động thì đổi ngay.
import * as THREE from 'three';
import { mergeGrade, GRADE_COLS, GRADE_NUMS } from './tt-grade.js';

export const TOD = {
  day: {
    top: '#3a6aa8', hor: '#c4d6e4', sea: '#173f5c', sun: '#fff1d6', sunI: 3.1, dir: [0.45, 0.62, 0.5], hemiS: '#cfe6ff', hemiG: '#355e7a', hemiI: 0.72,
    win: 0, stars: 0, mw: 0, sunVis: 1, moon: 0, fog: 0.00022, cloud: 0.55, cloudCol: '#ffffff', calm: 0.8, glint: 1.0
  },
  dusk: {
    top: '#3a3470', hor: '#f29a58', sea: '#3a3d50', sun: '#ff9a5a', sunI: 1.5, dir: [-0.85, 0.12, 0.5], hemiS: '#ffb08a', hemiG: '#2a2f4a', hemiI: 0.6,
    win: 0.7, stars: 0.3, mw: 0.1, sunVis: 1, moon: 0, fog: 0.00032, cloud: 0.5, cloudCol: '#ffb78f', calm: 0.6, glint: 1.0
  },
  night: {
    top: '#02030a', hor: '#0e1c3a', sea: '#0a1830', sun: '#9db8f0', sunI: 1.3, dir: [0.35, 0.55, -0.6], hemiS: '#5a74b8', hemiG: '#101a30', hemiI: 1.0,
    win: 1, stars: 1, mw: 1, sunVis: 0, moon: 70, fog: 0.0003, cloud: 0.22, cloudCol: '#1b2540', calm: 0.3, glint: 0.35
  }
};
mergeGrade(TOD);
const C = (hex) => new THREE.Color(hex), V = (a) => new THREE.Vector3(...a);
const COLS = ['top', 'hor', 'sea', 'sun', 'hemiS', 'hemiG', 'cloudCol', ...GRADE_COLS],
  NUMS = ['sunI', 'hemiI', 'win', 'stars', 'mw', 'sunVis', 'moon', 'fog', 'cloud', 'calm', 'glint', ...GRADE_NUMS];

export function makeTodState(scene, sky, lights, sea, ship, smoke) {
  const n = TOD.night, cur = { dir: V(n.dir) }; COLS.forEach((k) => (cur[k] = C(n[k]))); NUMS.forEach((k) => (cur[k] = n[k]));
  let to = n, flick = 1, moonOn = true;                                         // moonOn=false: đêm không trăng (14/4/1912), ẩn trăng và hạ ánh sáng định hướng
  scene.fog = new THREE.FogExp2(cur.hor, cur.fog); scene.background = null;
  const apply = () => {
    const u = sky.u, s = sea.u;
    u.top.value.copy(cur.top); u.hor.value.copy(cur.hor); u.sunDir.value.copy(cur.dir).normalize(); u.sunCol.value.copy(cur.sun); u.sunVis.value = cur.sunVis;
    u.mid.value.copy(cur.mid); u.cloud.value = cur.cloud; u.cloudCol.value.copy(cur.cloudCol); u.mwK.value = cur.mw;
    scene.fog.color.copy(cur.hor); scene.fog.density = cur.fog;
    s.uTop.value.copy(cur.top); s.uHor.value.copy(cur.hor); s.uSunDir.value.copy(u.sunDir.value); s.uSunCol.value.copy(cur.sun); s.uSea.value.copy(cur.sea);
    s.uSunVis.value = cur.sunVis; s.uStars.value = cur.stars; s.uMw.value = cur.mw; s.uGlint.value = cur.glint; s.uCalm.value = cur.calm; s.uFog.value = cur.fog; s.uLamp.value = cur.win * flick;
    lights.sun.color.copy(cur.sun); lights.sun.intensity = cur.sunI * (moonOn || cur.sunVis > 0.5 ? 1 : 0.3); lights.sun.position.copy(cur.dir).multiplyScalar(400);
    lights.hemi.color.copy(cur.hemiS); lights.hemi.groundColor.copy(cur.hemiG); lights.hemi.intensity = cur.hemiI;
    ship.lit.forEach((l) => (l.fn ? l.fn(cur.win, flick) : (l.mat.emissiveIntensity = cur.win * l.k * flick)));
    sky.stars.material.opacity = cur.stars; sky.orb.material.color.copy(cur.sun).lerp(C('#e8eefc'), 0.6); sky.orb.scale.setScalar(Math.max(0.001, cur.moon));
    sky.orb.visible = cur.moon > 1 && moonOn; sky.orb.position.copy(cur.dir).normalize().multiplyScalar(2500);
    smoke?.setLight(cur.hemiS, cur.hemiI, cur.sun, cur.sunI); if (smoke) smoke.u.uGlow.value = cur.win;
  };
  return {
    cur, setMoon(on) { moonOn = on; apply(); },
    set(name, instant) { to = TOD[name] || TOD.night; if (instant) this.step(1e3, true, 1); },
    step(dt, instant, f = 1) {
      flick = f; const k = instant ? 1 : 1 - Math.exp(-dt * 2.6);
      COLS.forEach((c) => cur[c].lerp(C(to[c]), k)); NUMS.forEach((c) => (cur[c] += (to[c] - cur[c]) * k)); cur.dir.lerp(V(to.dir), k);
      apply();
    }
  };
}
