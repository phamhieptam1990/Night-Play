// Đèn pin: lớp tối phủ cảnh (độ tối theo độ sâu, ld-zones.darkAt) với một vùng sáng mềm theo ngón tay/chuột; không chạm thì đèn tự quét chậm (tắt khi "Giảm chuyển động").
// Loài chỉ nhìn rõ trong vùng sáng và chỉ chạm được khi nằm trong vùng sáng; mắt thú/dơi phản sáng là hai chấm vàng nằm TRÊN lớp tối (nhắc rằng ở đó có con vật).
import { S } from '../../kham-pha/engine/js/kp-state.js';

export function createLight(crowd) {
  const el = document.createElement('div');
  el.className = 'ld-dark';
  el.setAttribute('aria-hidden', 'true');
  document.body.append(el);
  const eyeEls = [];
  let dk = 0,
    boost = 1,
    lx = innerWidth / 2,
    ly = innerHeight * 0.46,
    tx = lx,
    ty = ly,
    idle = 0,
    lr = 150,
    last = '';
  const cv = document.getElementById('kp-canvas'),
    aim = (e) => {
      tx = e.clientX;
      ty = e.clientY;
      idle = 0;
    };
  cv.addEventListener('pointerdown', (e) => {
    aim(e);
    lx = tx;
    ly = ty;
  });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' || e.buttons) aim(e);
  });
  const eye = (i) => eyeEls[i] || (eyeEls[i] = Object.assign(document.body.appendChild(document.createElement('i')), { className: 'ld-eye' }));
  const api = {
    set dark(v) {
      dk = v;
    },
    set boost(v) {
      boost = v;
    },
    get radius() {
      return lr;
    },
    get pos() {
      return [lx, ly];
    },
    get amount() {
      return dk * boost;
    },
    // gate cho crowd.pick: ngoài vùng tối thì cho chạm tự do
    allows: (sx, sy) => dk * boost < 0.3 || Math.hypot(sx - lx, sy - ly) < lr * 1.08,
    update(dt, t) {
      lr = Math.max(105, Math.min(200, Math.min(innerWidth, innerHeight) * 0.3));
      idle += dt;
      if (idle > 3 && !S.reduceMotion) {
        tx = innerWidth / 2 + Math.sin(t * 0.37) * innerWidth * 0.3;
        ty = innerHeight * 0.5 + Math.sin(t * 0.53 + 1) * innerHeight * 0.2;
      } else if (idle > 3) {
        tx = innerWidth / 2;
        ty = innerHeight * 0.48;
      }
      const k = 1 - Math.exp(-dt * 6);
      lx += (tx - lx) * k;
      ly += (ty - ly) * k;
      const a = Math.min(0.96, dk * boost * 0.96),
        key = `${lx | 0},${ly | 0},${lr | 0},${a.toFixed(2)}`;
      if (key !== last) {
        last = key;
        el.style.setProperty('--lx', lx.toFixed(0) + 'px');
        el.style.setProperty('--ly', ly.toFixed(0) + 'px');
        el.style.setProperty('--lr', lr.toFixed(0) + 'px');
        el.style.setProperty('--la', a.toFixed(3));
      }
      el.style.opacity = a > 0.01 ? 1 : 0;
      const eyes = a > 0.3 && !document.documentElement.dataset.kpCard ? crowd.eyeScreens() : [];
      eyes.forEach((s, i) => {
        const e = eye(i),
          lit = Math.hypot(s.x - lx, s.y - ly) < lr,
          tw = 0.55 + 0.25 * Math.sin(t * 2.3 + i * 1.7);
        e.style.transform = `translate(${(s.x - 2.5).toFixed(0)}px, ${(s.y - 2.5).toFixed(0)}px)`;
        e.style.setProperty('--g', s.r.toFixed(0) + 'px');
        e.style.opacity = lit ? 1 : tw;
        e.dataset.lit = lit ? '1' : '0';
        e.hidden = false;
      });
      for (let i = eyes.length; i < eyeEls.length; i++) eyeEls[i].hidden = true;
    }
  };
  return api;
}
