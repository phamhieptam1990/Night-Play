// "Đèn quét qua thì sống dậy": rọi đèn vào hoá thạch một nhịp thì thế giới thời đó mở ra quanh nó (nhãn "Dựng lại"), đưa đèn đi thì trở về đá.
import { S, onLang } from '../../kham-pha/engine/js/kp-state.js';
import { createEra } from './env/era.js';
import { FOSSIL } from './ld-cast.js';
import { freeRect } from './ld-free.js';

export function createReveal({ THREE, camera, quality, env, look }) {
  const el = document.createElement('div');
  el.className = 'ld-era';
  el.setAttribute('role', 'status');
  el.hidden = true;
  document.body.append(el);
  let era = null, mix = 0, dwell = 0, away = 0, shown = '';
  const v = new THREE.Vector3(), edge = new THREE.Vector3();
  const text = (label, on) => {
    const vi = S.lang !== 'en';
    const s = on ? `<b>${vi ? 'Dựng lại' : 'Reconstruction'}</b> ${label[vi ? 'vi' : 'en']}` : vi ? 'Rọi đèn vào hoá thạch' : 'Shine the lamp on the fossil';
    if (s !== shown) el.innerHTML = shown = s;
  };
  onLang(() => (shown = ''));
  return {
    get mix() {
      return mix;
    },
    get era() {
      return era;
    },
    // vị trí hoá thạch trên màn (uv gốc trên trái) để đèn biết chỗ nghỉ
    fossilUv(hero) {
      v.copy(hero.world).project(camera);
      return [v.x * 0.5 + 0.5, 0.5 - v.y * 0.5];
    },
    update(dt, hero, lamp, still) {
      const F = hero && FOSSIL[hero.sp.id], kind = F?.era, ready = !!(env && kind && hero.world && !document.documentElement.dataset.kpCard);
      let on = false, cx = 0.5, cy = 0.5;
      if (ready) {
        v.copy(hero.world).project(camera);
        cx = v.x * 0.5 + 0.5;
        cy = v.y * 0.5 + 0.5;
        edge.copy(hero.world).x += hero.L * 0.42;
        edge.project(camera);
        const rad = Math.max(64, Math.abs(edge.x - v.x) * 0.5 * innerWidth), sx = cx * innerWidth, sy = (1 - cy) * innerHeight;
        const d = Math.hypot(lamp[0] - sx, lamp[1] - sy);
        on = d < rad * (mix > 0.3 ? 1.35 : 0.8);
      }
      dwell = on ? dwell + dt : 0;
      away = on ? 0 : away + dt;
      if (dwell > 0.45 && (!era || era.kind !== kind || era.focus !== hero.sp.id)) {
        era?.dispose();
        era = createEra(THREE, kind, hero.sp.id, env.assets, quality.mobile);
        era.loaded = false;
        const mine = era;
        mine.ready.then(() => (mine.loaded = true));
      }
      const match = era && kind === era.kind && hero.sp.id === era.focus, want = match && era.loaded && (dwell > 0.45 || (mix > 0.02 && away < 0.5)) ? 1 : 0;
      mix += (want - mix) * (1 - Math.exp(-Math.min(dt, 0.05) * (want ? 2.2 : 3.2)));
      if (!ready) mix = 0;
      else if (still && mix > 0.5 && want) mix = 1;
      // quầng mở từ chỗ hoá thạch rồi tràn cả màn; chủ thể trượt vào giữa phần màn còn thấy
      const open = Math.min(1, mix * 1.04), full = open > 0.985;
      if (era && mix > 0.004) {
        const F2 = freeRect(), k = open * open * (3 - 2 * open);
        era.frame(camera.aspect, cx + (F2.cx - cx) * k, cy + (1 - F2.cy - cy) * k, [F2.w, F2.h]);
        era.update(dt, still);
      }
      const cover = Math.hypot(Math.max(cx, 1 - cx) * camera.aspect, Math.max(cy, 1 - cy)) + 0.15;
      look.setWorld(era, cx, cy, 0.04 + cover * Math.pow(open, 1.7), Math.min(1, mix * 1.6), full);
      if (era && mix < 0.004 && away > 8) {
        era.dispose();
        era = null;
      }
      // thế giới đã mở: cất bảng số để khung phim thoáng
      if (mix > 0.35) document.documentElement.dataset.ldEra = '1';
      else delete document.documentElement.dataset.ldEra;
      const label = ready && !document.documentElement.dataset.ldNest;
      el.hidden = !label;
      if (label) {
        el.dataset.on = mix > 0.35 ? '1' : '0';
        text(era?.label || { vi: '', en: '' }, mix > 0.35);
      }
    }
  };
}
