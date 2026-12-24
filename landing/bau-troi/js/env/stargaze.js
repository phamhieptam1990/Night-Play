// Ngắm sao khi đêm không có loài nào bay: chòm Lạp Hộ, cụm Tua Rua, sao Thiên Lang...
// đúng vị trí tương đối trên trời (toạ độ J2000, chiếu cầu; đông ở bên trái).
import { t, onLang } from '../../../kham-pha/engine/js/kp-state.js';

// [xích kinh (giờ), xích vĩ (độ), cấp sao, màu]
const B = 0xcfe0ff, W = 0xffffff, O = 0xffc79a;
const STARS = {
  betelgeuse: [5.9195, 7.407, 0.5, O], bellatrix: [5.4189, 6.35, 1.6, B], alnitak: [5.6793, -1.943, 1.7, B], alnilam: [5.6036, -1.202, 1.7, B], mintaka: [5.5334, -0.299, 2.2, B],
  saiph: [5.7959, -9.67, 2.1, B], rigel: [5.2423, -8.202, 0.1, B], meissa: [5.5856, 9.934, 3.4, B], hatysa: [5.5905, -5.91, 2.8, B], theta: [5.5881, -5.39, 3.7, B],
  aldebaran: [4.5987, 16.509, 0.9, O], alcyone: [3.7914, 24.105, 2.9, B], atlas: [3.8194, 24.053, 3.6, B], electra: [3.7479, 24.113, 3.7, B], maia: [3.7638, 24.368, 3.9, B],
  merope: [3.7721, 23.948, 4.2, B], taygeta: [3.7535, 24.467, 4.3, B], sirius: [6.7525, -16.716, -1.4, W], procyon: [7.655, 5.225, 0.4, W]
};
const LINES = [['betelgeuse', 'bellatrix'], ['meissa', 'betelgeuse'], ['meissa', 'bellatrix'], ['betelgeuse', 'alnitak'], ['bellatrix', 'mintaka'], ['mintaka', 'alnilam'], ['alnilam', 'alnitak'],
  ['alnitak', 'saiph'], ['mintaka', 'rigel']];
const LABELS = [['bt.sky.orion', 'alnilam', -10.8], ['bt.sky.pleiades', 'alcyone', -2.6], ['bt.sky.sirius', 'sirius', -2.6]];   // [khoá chữ, sao neo, lệch lên (độ)]
const R = 900, AZ = -0.13, EL = 0.33, RA0 = 5.6 * Math.PI / 12;

export function createStargaze(THREE, scene, quality) {
  // hệ nhìn: thẳng tới tâm chòm (phương vị AZ, độ cao EL so với máy), phải = tây, lên = bắc
  const fwd = new THREE.Vector3(Math.sin(AZ) * Math.cos(EL), Math.sin(EL), -Math.cos(AZ) * Math.cos(EL));
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(right, fwd);
  const dir = (ra, dec, lift = 0) => {
    const a = ra * Math.PI / 12 - RA0, d = ((dec + lift) * Math.PI) / 180;
    return new THREE.Vector3().addScaledVector(fwd, Math.cos(d) * Math.cos(a)).addScaledVector(right, -Math.cos(d) * Math.sin(a)).addScaledVector(up, Math.sin(d)).multiplyScalar(R);
  };
  const ids = Object.keys(STARS), col = new THREE.Color(), pos = [], clr = [], size = [];
  for (const k of ids) { const [ra, dec, mag, c] = STARS[k]; pos.push(...dir(ra, dec)); col.set(c); clr.push(col.r, col.g, col.b); size.push(Math.max(3, 11 - mag * 2.1)); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(clr, 3));
  g.setAttribute('aSize', new THREE.Float32BufferAttribute(size, 1));
  const U = { uA: { value: 0 }, uPx: { value: 1 } };
  const points = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    vertexShader: 'attribute float aSize; uniform float uPx; varying vec3 vC; void main(){ vC = color; gl_PointSize = aSize * uPx * 1.7;'
      + ' gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float uA; varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = (smoothstep(.55, .25, d) + .35 * pow(max(1. - d, 0.), 2.)) * uA;'
      + ' gl_FragColor = vec4(vC * 1.25, a); }' }));
  const lg = new THREE.BufferGeometry().setFromPoints(LINES.flatMap(([a, b]) => [dir(STARS[a][0], STARS[a][1]), dir(STARS[b][0], STARS[b][1])]));
  const lines = new THREE.LineSegments(lg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float uA; void main(){ gl_FragColor = vec4(.35, .52, .9, uA * .5); }' }));
  const group = new THREE.Group(); group.add(lines, points); group.visible = false; group.traverse((o) => { o.frustumCulled = false; }); scene.add(group);
  const tags = LABELS.map(([key, star, lift]) => { const el = document.createElement('span'); el.className = 'bt-star'; el.setAttribute('aria-hidden', 'true'); document.body.append(el);
    return { el, key, at: dir(STARS[star][0], STARS[star][1], lift) }; });
  const paint = () => tags.forEach((x) => { x.el.textContent = t(x.key); }); paint(); onLang(paint);
  const v = new THREE.Vector3();
  return {
    // k = 0..1 mức hiện
    update(k, camera) {
      group.visible = k > 0.01; U.uA.value = k; U.uPx.value = quality.dpr();
      group.position.copy(camera.position);
      group.rotation.y = innerWidth < 600 && camera.aspect < 1 ? -0.17 : 0;      // màn dọc: chòm dịch sang phải, khỏi ô số liệu
      const hide = k < 0.6 || document.documentElement.dataset.kpCard === '1';
      for (const x of tags) {
        v.copy(x.at).applyEuler(group.rotation).add(camera.position).project(camera);
        const px = (v.x * 0.5 + 0.5) * innerWidth, py = (-v.y * 0.5 + 0.5) * innerHeight, w = x.el.offsetWidth / 2;
        const on = !hide && v.z < 1 && px - w > 6 && px + w < innerWidth - 6 && py > innerHeight * 0.17 && py < innerHeight * 0.66;
        x.el.style.opacity = on ? '1' : '0'; if (on) x.el.style.transform = `translate(${px - w}px, ${py}px)`;
      }
    }
  };
}
