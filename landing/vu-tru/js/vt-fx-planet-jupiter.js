// Sao Mộc: Vết Đỏ Lớn (bão xoáy lớn hơn Trái Đất, tồn tại hơn 350 năm, đang co dần) và cực quang cực (màu giả: thật ra chủ yếu là tử ngoại). Ảnh nền: bản đồ Cassini.
import { fx } from './vt-fx.js';
import { THREE, createStage, litSphere, loadTex } from './vt-fx-planet-kit.js';

const GRS = '0.366, 0.395';
const mk = (id, o) => {
  let S = null;
  fx.register(id, {
    group: 'planet', real: true, title: o.title, blurb: o.blurb,
    async enter(ctx) {
      const tex = await loadTex('img/jupiter.webp'), stage = createStage(ctx, { dist: o.dist, minD: 1.18, maxD: 9, yaw: o.yaw, pitch: o.pitch, fov: 38, sun: o.sun });
      const jup = litSphere(1, tex, { rim: [0.9, 0.75, 0.55], rimK: 0.45, amb: o.amb, decl: 'uniform float uAur, uSwirl;', uniforms: { uAur: { value: o.aur }, uSwirl: { value: 1 } },
        extra: `vec2 c = vec2(${GRS}), q = (vUv - c) * vec2(1.0, 1.8); float r = length(q), in1 = 1.0 - smoothstep(0.012, 0.05, r);
          float ang = uT * 0.35 * in1; mat2 R = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)); vec2 uv2 = c + (R * ((vUv - c) * vec2(2.0, 1.0))) * vec2(0.5, 1.0);
          vec3 sw = texture2D(uMap, mix(vUv, uv2, uSwirl * in1)).rgb; col = sw; float th = atan(q.y, q.x) + log(r + 0.004) * 3.0 - uT * 0.6;
          float arm = 0.5 + 0.5 * sin(th * 2.0); col = mix(col, mix(vec3(0.82, 0.33, 0.16), vec3(0.95, 0.62, 0.42), arm), in1 * 0.55 * uSwirl);
          float ca = acos(abs(vL.y)); float ring = exp(-pow((ca - 0.3) / 0.055, 2.0)); float cr = f3(vec3(atan(vL.x, vL.z) * 3.0 + uT * 0.4, ca * 28.0, uT * 0.8)) ; float wv = 0.55 + 0.45 * sin(atan(vL.x, vL.z) * 5.0 - uT * 0.9 + cr * 4.0);
          float au = ring * (0.35 + 0.9 * cr) * wv; col = col * (1.0 - 0.55 * uAur) + vec3(0.5, 0.38, 1.0) * au * uAur * 3.2 + vec3(0.2, 0.9, 0.9) * au * au * uAur * 2.4;` });
      jup.U.uSun.value.copy(stage.sun); stage.scene.add(jup.mesh); S = { stage, jup };
    },
    update(dt, t) { if (!S) return; S.jup.U.uT.value = t; S.stage.place(dt, t); },
    render() { return S ? S.stage.render() : false; },
    status() { return o.status(); },
    exit() { if (!S) return; S.jup.dispose(); S.stage.dispose(); S = null; }
  });
};
const en = () => document.documentElement.lang === 'en';
mk('sao-moc-vet-do', { dist: 2.4, yaw: 0.73, pitch: -0.33, aur: 0, amb: 0.05, sun: [0.7, -0.1, 0.75], title: { vi: 'Vết Đỏ Lớn', en: 'Great Red Spot' },
  blurb: { vi: 'Cơn bão xoáy ngược chiều kim đồng hồ rộng hơn Trái Đất, gió tới ~430 km/h, được quan sát từ thế kỷ 17 và đang co nhỏ dần. Chuyển động xoáy trong hình là dựng minh hoạ trên bản đồ Cassini.', en: 'An anticyclonic storm wider than Earth, winds up to ~430 km/h, observed since the 17th century and slowly shrinking. The swirl animation is an illustration on a Cassini map.' },
  status: () => en() ? 'Anticyclonic storm · swirl animated (illustration) · drag to look around' : 'Bão xoáy ngược chiều kim đồng hồ · chuyển động xoáy minh hoạ · kéo để nhìn quanh' });
mk('sao-moc-cuc-quang', { dist: 3.2, yaw: 0.2, pitch: 1.45, aur: 1, amb: 0.0, sun: [0.3, 0.05, -0.95], title: { vi: 'Cực quang Sao Mộc', en: 'Jupiter\'s aurora' },
  blurb: { vi: 'Cực quang Sao Mộc mạnh hơn Trái Đất hàng trăm lần, do từ trường khổng lồ và vệ tinh Io phun hạt tích điện. Phần lớn ở tử ngoại; màu trên hình là màu giả minh hoạ (Hubble, Juno).', en: 'Jupiter\'s auroras are hundreds of times stronger than Earth\'s, driven by its huge magnetic field and charged particles from Io. Mostly ultraviolet; the colours here are false-colour illustration (Hubble, Juno).' },
  status: () => en() ? 'View over the north pole · false colour · drag to rotate' : 'Nhìn từ trên cực Bắc · màu giả · kéo để xoay' });
