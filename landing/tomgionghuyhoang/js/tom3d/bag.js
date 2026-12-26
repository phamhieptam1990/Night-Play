// Bao nylon đựng tôm con: khoảng 1/3 nước, 2/3 khí, miệng xoắn buộc dây thun, in chữ hồng như bao của trại.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { plGeo, critterMat } from './critter.js';
import { U, BG_GLSL, rng } from './shared.js';

// [bán kính, cao]: đáy bo góc, thân căng hơi, thắt cổ, chùm miệng
const PROFILE = [[0.001, 0], [0.3, 0.005], [0.45, 0.05], [0.52, 0.15], [0.54, 0.35], [0.53, 0.6], [0.48, 0.82], [0.37, 0.98], [0.2, 1.08], [0.085, 1.13], [0.07, 1.17], [0.13, 1.24], [0.2, 1.3]];

const curve = () => new THREE.SplineCurve(PROFILE.map((p) => new THREE.Vector2(...p))).getPoints(64).map((p) => p.set(Math.max(0.001, p.x), p.y));

/** gấp nếp màng quanh cổ, vai, đáy */
function crease(g, pleat) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z);
    const neck = Math.max(0, 1 - Math.abs(y - 1.13) / 0.3) * pleat, top = Math.max(0, (y - 1.17) / 0.13) * pleat;
    const foot = Math.max(0, 1 - y / 0.2) * pleat, shoulder = Math.max(0, 1 - Math.abs(y - 1.0) / 0.2) * pleat;
    const k = 1 + Math.cos(a * 13 + y * 4) * (neck * 0.12 + top * 0.26 + shoulder * 0.035) + Math.cos(a * 9) * foot * 0.045 + Math.sin(a * 3 + y * 7) * 0.012;
    // bao đầy nước hơi bè, đáy có hai góc
    const corner = 1 + Math.max(0, 1 - y / 0.3) * Math.pow(Math.abs(Math.sin(a)), 8) * 0.14;
    p.setXYZ(i, x * k * corner, y + top * Math.sin(a * 5) * 0.035 + foot * Math.cos(a * 9) * 0.014, z * k * 0.86);
  }
  g.computeVertexNormals();
  return g;
}
const lathe = (points, seg, pleat) => {
  const pts = new THREE.SplineCurve(points.map((p) => new THREE.Vector2(...p))).getPoints(64);
  pts.forEach((p) => (p.x = Math.max(0.001, p.x)));
  return crease(new THREE.LatheGeometry(pts, seg), pleat);
};

// vùng in trên mặt trước bao: góc quét (rad) và khoảng cao
const PRINT = { half: 1.2, y0: 0.13, y1: 0.89, w: 1024, h: 610 };
const FONT = '/shared/fonts/be-vietnam-pro-700';
let fontReady;
function loadFont() {
  fontReady ||= Promise.all([['vie', 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01B0, U+0300-0303, U+0309, U+0323, U+1EA0-1EF9'], ['lat', 'U+0000-00FF, U+2000-206F']]
    .map(([k, unicodeRange]) => new FontFace('BVPBag', `url(${FONT}-${k}.woff2)`, { weight: '700', unicodeRange }).load().then((f) => document.fonts.add(f))))
    .catch(() => {});   // thiếu phông thì dùng phông máy
  return fontReady;
}

/** chữ in của trại (không có mã QR); vẽ lại sau khi phông đã nạp */
export function labelTexture() {
  const c = document.createElement('canvas');
  c.width = PRINT.w; c.height = PRINT.h;
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.userData.ready = loadFont().then(() => {
    const g = c.getContext('2d');
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    const line = (text, y, size, wide) => {
      g.font = `700 ${size}px BVPBag, "Segoe UI", Roboto, Arial, sans-serif`;
      const k = wide / g.measureText(text).width;
      g.save(); g.translate(PRINT.w / 2, y); g.scale(k, 1);
      g.strokeStyle = 'rgba(255,250,244,.85)'; g.lineWidth = size * 0.09; g.strokeText(text, 0, 0);
      g.fillStyle = '#d8104a';
      g.fillText(text, 0, 0); g.restore();
    };
    line('SẢN XUẤT GIỐNG TÔM CÀNG XANH', 90, 62, 790);
    line('HUY HOÀNG', 268, 170, 840);
    line('LẤP VÒ - ĐỒNG THÁP', 362, 66, 700);
    line('037.633.7151', 462, 100, 660);
    g.fillStyle = '#d8104a'; g.fillRect(0, 540, PRINT.w, 14);
    tex.needsUpdate = true;
  });
  return tex;
}

/** tấm chữ ôm theo mặt trước thân bao */
function printMesh(fade, tex, wet) {
  const { half, y0, y1 } = PRINT;
  const all = curve(), at = (y) => {
    const i = Math.max(1, all.findIndex((p) => p.y >= y)), a = all[i - 1], b = all[i];
    return new THREE.Vector2((a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y || 1)) * 1.006, y);
  };
  const g = new THREE.LatheGeometry(Array.from({ length: 25 }, (_, i) => at(y0 + ((y1 - y0) * i) / 24)), 48, -half, half * 2);
  const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setY(i, (p.getY(i) - y0) / (y1 - y0));
  crease(g, 1);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...U, uFade: fade, tMap: { value: tex }, uWetY: wet }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; varying vec3 vN; varying float vY; void main(){ vUv = uv; vY = (modelMatrix*vec4(position,1.)).y; vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tMap; uniform float uFade, uWetY; uniform vec3 uPondTop; varying vec2 vUv; varying vec3 vN; varying float vY;
      void main(){ vec4 t = texture2D(tMap, vUv); if (t.a < .02) discard;
        float side = abs(normalize(vN).z);
        vec3 c = t.rgb*(.82 + .22*side) + vec3(1.,.97,.9)*pow(max(dot(normalize(vN), normalize(vec3(-.55,.35,.75))),0.), 30.)*.3;
        c = mix(c, uPondTop*1.15, .26*smoothstep(uWetY+.015, uWetY-.015, vY));
        gl_FragColor = vec4(c, t.a*(.72 + .22*side)*uFade); }`,
  }));
  m.renderOrder = 8;
  return m;
}

function filmMat(fade, base, alpha, edge, wet) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uFade: fade, uBase: { value: new THREE.Color().setRGB(...base) }, uA: { value: alpha }, uEdge: { value: edge }, uWetY: wet },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN, vV, vP; varying float vY;
      void main(){ vP = position; vY = (modelMatrix*vec4(position,1.)).y; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = -mv.xyz; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: BG_GLSL + `uniform float uFade, uA, uEdge, uWetY; uniform vec3 uBase; varying vec3 vN, vV, vP; varying float vY;
      void main(){ vec3 n = normalize(vN), v = normalize(vV); if (dot(n,v) < 0.) n = -n;
        float a = atan(vP.x, vP.z);
        float wr = vn(vec2(a*7., vP.y*9.)) - .5, wr2 = vn(vec2(a*19.+3., vP.y*4.)) - .5;
        n = normalize(n + vec3(wr*.45, wr2*.3, 0.));
        float fr = pow(1. - clamp(dot(n,v),0.,1.), 2.4);
        float s1 = pow(max(dot(n, normalize(vec3(-.55,.55,.62))),0.), 38.), s2 = pow(max(dot(n, normalize(vec3(.75,.15,.55))),0.), 70.);
        vec3 c = uBase + vec3(.95,.97,.9)*(fr*uEdge) + vec3(1.,.96,.82)*(s1*.9+s2*.7);
        c = mix(c, uPondTop*1.1, .5*smoothstep(uWetY+.015, uWetY-.015, vY));
        float rim = exp(-abs(vY - uWetY)*55.);               // mặt nước ôm quanh màng
        c = mix(c, vec3(.95,.98,1.), rim*.85);
        gl_FragColor = vec4(c, clamp(uA + fr*uEdge*.65 + s1*.8 + s2*.6 + rim*.5, 0., .92)*uFade); }`,
  });
}

/** thick: màng đậm hơn cho bao nhìn từ xa; print: ảnh chữ in (labelTexture);
 *  wet: { value: cao độ mặt nước (thế giới) } khi bao thả nổi, bỏ trống là bao đặt trên cạn */
export function makeBag(fade, count = 160, seed = 5, thick = 0, print = null, wet = { value: -100 }) {
  const group = new THREE.Group(), r = rng(seed);
  const film = new THREE.Mesh(lathe(PROFILE, 110, 1), filmMat(fade, [0.87, 0.9, 0.82], 0.07 + thick * 0.2, 0.75 + thick * 0.3, wet));
  film.renderOrder = 7;
  const wp = [[0.001, 0.012], [0.29, 0.016], [0.44, 0.06], [0.51, 0.16], [0.528, 0.35], [0.527, 0.46]];
  const water = new THREE.Mesh(lathe(wp, 96, 0), filmMat(fade, [0.58, 0.6, 0.4], 0.2 + thick * 0.12, 0.45, wet));
  water.renderOrder = 3;
  const surf = new THREE.Mesh(new THREE.CircleGeometry(0.527, 64).rotateX(-Math.PI / 2), filmMat(fade, [0.86, 0.88, 0.7], 0.32, 0.6, wet));
  surf.position.y = 0.46; surf.scale.z = 0.86; surf.renderOrder = 4;
  const bandMat = new THREE.MeshStandardMaterial({ color: 0xe9dfae, roughness: 0.55, emissive: 0x4a4428, transparent: true });
  const band = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.083, 0.011, 8, 28).rotateX(Math.PI / 2), bandMat);
    t.position.y = 1.135 + i * 0.018; t.rotation.z = (i - 1) * 0.09;
    band.add(t);
  }
  const pl = new THREE.InstancedMesh(plGeo(false), critterMat(fade, 1.6), count);
  pl.renderOrder = 2; pl.frustumCulled = false;
  // tôm con dồn nhiều ở đáy bao
  const items = Array.from({ length: count }, () => ({ a: r() * 6.28, rad: Math.sqrt(r()) * 0.43, y: 0.035 + Math.pow(r(), 2.2) * 0.39, s: 0.065 + r() * 0.04, v: (r() - 0.5) * 0.5, ph: r() * 6.28 }));
  const depth = new THREE.Mesh(film.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true }));
  depth.renderOrder = 20;
  group.add(water, surf, pl, band, film, depth);
  if (print) group.add(printMesh(fade, print, wet));
  const d = new THREE.Object3D();
  return {
    group, depth,
    update() {
      const t = U.uTime.value;
      items.forEach((it, i) => {
        const a = it.a + t * it.v;
        d.position.set(Math.cos(a) * it.rad, it.y + Math.sin(t * 1.3 + it.ph) * 0.02, Math.sin(a) * it.rad * 0.86);
        d.rotation.set(0, -a - Math.sign(it.v) * Math.PI / 2, Math.sin(t * 2 + it.ph) * 0.15);
        d.scale.setScalar(it.s); d.updateMatrix(); pl.setMatrixAt(i, d.matrix);
      });
      pl.instanceMatrix.needsUpdate = true;
      bandMat.opacity = fade.value;
    },
  };
}
