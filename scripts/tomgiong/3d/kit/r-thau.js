// Thau nước trong cho "Thuần mấy giờ" (trang Tính nhanh): vỏ thau, khối nước, mặt nước là ba lớp cùng khung để mực nước lên xuống bằng CSS;
// thêm hình hai thau (mặn, ngọt) làm vật chọn việc. Hình minh hoạ.
import * as THREE from '/vu-tru/lib/three.module.min.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const RT = 0.8, RD = 0.68, CAO = 1.3, DAY = 0.08, DINH = 1.12;
const ban = (y) => RD + (RT - RD) * (y / CAO);
const VS = 'varying vec3 vN, vV, vP; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = -mv.xyz; vP = position; gl_Position = projectionMatrix*mv; }';
const mat = (than, uniforms = {}, them = {}) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms, vertexShader: VS,
  fragmentShader: `uniform vec3 uC; varying vec3 vN, vV, vP; void main(){ vec3 n = normalize(vN), v = normalize(vV); if (dot(n,v) < 0.) n = -n;
    float f = pow(1. - max(dot(n,v),0.), 2.); vec3 l = normalize(vec3(-.5,.7,.6)); float d = max(dot(n,l),0.), s = pow(max(dot(n, normalize(l+v)),0.), 40.); ${than} }`,
  ...them,
});
const ong = (r0, r1, h, y, m) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 96, 1, true), m); o.position.y = y + h / 2; return o; };
const dia = (r, y, m) => { const o = new THREE.Mesh(new THREE.CircleGeometry(r, 96).rotateX(-Math.PI / 2), m); o.position.y = y; return o; };

export function vo() {
  const g = new THREE.Group();
  const kinh = mat(`float soc = smoothstep(.09,.0,abs(vN.x+.62)) * .5 + smoothstep(.04,.0,abs(vN.x-.74)) * .28;
    gl_FragColor = vec4(mix(vec3(.62,.82,.95), vec3(1.), min(1., f + soc + s)), clamp(.03 + f*.55 + soc*.6 + s*.5, 0., 1.));`, {}, { side: THREE.FrontSide });
  const vien = mat('gl_FragColor = vec4(vec3(.74,.9,1.)*(.55 + .5*d) + s*.6, .92);', {}, { transparent: false, depthWrite: true });
  g.add(ong(RD, RT, CAO, 0, kinh));
  for (const [r, y, t] of [[RT, CAO, 0.035], [RD, 0.015, 0.02]]) { const o = new THREE.Mesh(new THREE.TorusGeometry(r, t, 16, 120).rotateX(Math.PI / 2), vien); o.position.y = y; g.add(o); }
  return g;
}
export function nuoc(c) {
  const uC = { value: V(...c) };
  const than = mat(`float h = clamp((vP.y + .6)/1.2, 0., 1.);
    gl_FragColor = vec4(uC*(.45 + .45*d + .35*h) + f*.28 + s*.2, .74 + f*.2);`, { uC });
  return ong(ban(DAY) - 0.035, ban(DINH) - 0.035, DINH - DAY, DAY, than);
}
export function matNuoc(c) {
  const uC = { value: V(...c) };
  const m = mat(`float r = length(vP.xz)/${(ban(DINH) - 0.035).toFixed(3)}; float gon = .5 + .5*sin(r*26. + vP.x*5.);
    float loa = smoothstep(.55,.0,length(vP.xz - vec2(-.28,-.2)));
    gl_FragColor = vec4(uC*(1.12 + .1*gon) + loa*.3 + smoothstep(.93,1.,r)*.45, .93);`, { uC }, { side: THREE.DoubleSide });
  return dia(ban(DINH) - 0.035, DINH, m);
}
const NGOT = [0.24, 0.6, 0.9], MAN = [0.12, 0.62, 0.55];

export const items = {
  thau: async (K) => {
    const W = 1600, H = 1800, { scene } = K.stage(W, H);
    const phan = { 'thau-vo': vo(), 'thau-nuoc': nuoc(NGOT), 'thau-mat': matNuoc(NGOT) };
    scene.add(...Object.values(phan)); scene.updateMatrixWorld(true);
    const cam = K.camera(W, H, { target: [0, CAO / 2, 0], hw: 0.92, hh: 0.98, pitch: 0.3 });
    const points = { day: V(0, DAY, 0), dinh: V(0, DINH, 0) };
    const shots = Object.keys(phan).map((ten) => {
      for (const [t, o] of Object.entries(phan)) o.visible = t === ten;
      return [ten, K.grab(scene, cam)];
    });
    const box = K.alphaBox(shots[0][1], 0.02);
    return Object.fromEntries(shots.map(([ten, c]) => [ten, K.finish(c, { cam, points, box, out: 640, small: 320, kb: 60, kbS: 24, moTa: 'Thau nước trong, lớp ' + ten.slice(5), extra: { cungKhung: 'thau-vo' } })]));
  },
  'thau-hai': async (K) => {
    const W = 1800, H = 1400, { scene } = K.stage(W, H);
    [[-0.86, MAN, 1], [0.86, NGOT, 0.66]].forEach(([x, c, muc]) => {
      const g = new THREE.Group(), n = nuoc(c), m = matNuoc(c), cao = (DINH - DAY) * muc;
      n.scale.y = muc; n.position.y = DAY + cao / 2; m.position.y = DAY + cao; m.scale.set(ban(DAY + cao) / ban(DINH), 1, ban(DAY + cao) / ban(DINH));
      n.renderOrder = 1; m.renderOrder = 2;
      const v = vo(); v.traverse((o) => { o.renderOrder = 3; });
      g.add(n, m, v); g.position.x = x; scene.add(g);
    });
    scene.updateMatrixWorld(true);
    const cam = K.camera(W, H, { target: [0, CAO / 2, 0], hw: 1.95, hh: 1.2, pitch: 0.3 });
    return { 'thau-hai': K.finish(K.grab(scene, cam), { cam, out: 640, small: 320, kb: 60, kbS: 24, moTa: 'Hai thau nước mặn và ngọt (hình minh hoạ)' }) };
  },
};
