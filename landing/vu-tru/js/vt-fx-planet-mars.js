// Sao Hỏa: bão bụi toàn cầu (sự kiện thật 2018: bắt đầu cuối tháng 5, bao phủ cả hành tinh giữa tháng 6, tàu Opportunity mất liên lạc ngày 10/6/2018). Diễn tiến dựng theo mô phỏng.
import { fx } from './vt-fx.js';
import { THREE, createStage, litSphere, loadTex } from './vt-fx-planet-kit.js';

let S = null;
const dustAt = (t) => { const p = (t % 40) / 40; return p < 0.4 ? Math.pow(p / 0.4, 1.4) : p < 0.62 ? 1 : Math.max(0.08, 1 - (p - 0.62) / 0.3); };
fx.register('sao-hoa-bao-bui', {
  group: 'planet', real: true, title: { vi: 'Bão bụi toàn cầu Sao Hỏa', en: 'Global dust storm on Mars' },
  blurb: { vi: 'Năm 2018 một cơn bão bụi nuốt cả Sao Hỏa trong vài tuần, che kín Mặt Trời tới mức tàu Opportunity (chạy bằng pin Mặt Trời) mất liên lạc ngày 10/6/2018. Diễn tiến trên hình là dựng minh hoạ.', en: 'In 2018 a dust storm swallowed all of Mars within weeks, blocking the Sun so much that the solar-powered Opportunity rover lost contact on 10 June 2018. The progression shown is an illustration.' },
  async enter(ctx) {
    const tex = await loadTex('img/mars.webp'), stage = createStage(ctx, { dist: 4.2, minD: 1.4, maxD: 10, yaw: 0.6, pitch: 0.2, spin: 0.03 });
    const mars = litSphere(1, tex, { rim: [1.0, 0.55, 0.3], rimK: 0.7, decl: 'uniform float uDust;', uniforms: { uDust: { value: 0 } },
      extra: `float fld = f3(vL * 3.1 + vec3(0.0, uT * 0.03, 0.0)) * 0.72 + 0.28 * f3(vL * 9.0 - vec3(uT * 0.05)); float m = smoothstep(1.0 - uDust * 1.25, 1.12 - uDust * 1.25 + 0.3, fld + 0.12 * uDust);
        float sw = f3(vec3(vL.x * 5.0 + uT * 0.08, vL.y * 22.0, vL.z * 5.0)); vec3 dc = vec3(0.82, 0.5, 0.27) * (0.75 + 0.5 * sw); col = mix(col, dc, clamp(m * 0.95, 0.0, 0.96) * smoothstep(0.0, 0.15, uDust));
        col += vec3(0.55, 0.25, 0.1) * 0.08 * uDust;` });
    mars.U.uSun.value.copy(stage.sun); stage.scene.add(mars.mesh); S = { stage, mars };
  },
  update(dt, t) { if (!S) return; S.mars.U.uT.value = t; S.mars.U.uDust.value = dustAt(t); S.stage.place(dt, t); },
  render() { return S ? S.stage.render() : false; },
  status() { const pct = Math.round((S ? S.mars.U.uDust.value : 0) * 100), en = document.documentElement.lang === 'en';
    return en ? 'Dust covering the planet: ' + pct + '% · illustration of the 2018 storm · drag to rotate' : 'Bụi phủ hành tinh: ' + pct + '% · minh hoạ cơn bão 2018 · kéo để xoay'; },
  exit() { if (!S) return; S.mars.dispose(); S.stage.dispose(); S = null; }
});
