// Bối cảnh riêng của phim sát đất, thay cho mặt đất phẳng:
//  - ngày (ong, bướm, chuồn, chim ruồi): vườn hoa chụp cận, lá và hoa có khối nhiều lớp, xa thì nhoè, nắng xuyên từng vệt;
//  - đêm (dơi): trăng, rặng cây chìm trong sương, sương trôi nhiều lớp.
// Dựng theo đơn vị D = khoảng cách máy tới con vật, nên loài to nhỏ đều cùng bố cục; vật thể chỉ nằm ngoài vòng máy quay.
import * as THREE from '../../../kham-pha/engine/lib/three.module.min.js';
import { rng } from '../env/util.js';
import { leaf, flower, treeline, moon, puff, texture } from './bt-cine-leaves.js';

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S3 = new THREE.Vector3(), C = new THREE.Color();
const HAZE = new THREE.Color('#a9b86a');
const basic = (o) => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false, toneMapped: false, ...o });
const soft = (o) => basic({ transparent: true, depthWrite: false, ...o });
// lá cong: mặt phẳng uốn theo chiều dài và gập nhẹ theo gân, gốc ở (0,0)
function blade() {
  const g = new THREE.PlaneGeometry(0.5, 1, 2, 4).translate(0, 0.5, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getY(i) ** 2 * 0.28 - Math.abs(p.getX(i)) * 0.3);
  return g;
}
function cards(group, geo, mat, list, order) {
  const m = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach((it, i) => {
    Q.setFromEuler(E.set(it.rx, it.ry, it.rz, 'YXZ'));
    m.setMatrixAt(i, M.compose(P.set(it.x, it.y, it.z), Q, S3.setScalar(it.s))); m.setColorAt(i, C.set(it.c));
  });
  m.frustumCulled = false; m.renderOrder = order; group.add(m); return m;
}
// một bụi: lá toả quanh gốc + vài bông hoa trên đầu cành
function clump(r, leaves, blooms, cx, cy, cz, size, tone) {
  const greens = tone ? ['#2f5a24', '#46752c', '#5d8a30', '#82a83c'] : ['#234a22', '#33602a', '#4b7a30', '#6e9a38'];
  for (let i = 0; i < 16; i++) leaves.push({ x: cx + r(-0.3, 0.3) * size, y: cy + r(-0.3, 0.35) * size, z: cz + r(-0.3, 0.3) * size,
    rx: r(0.25, 1.25), ry: r(0, 6.283), rz: r(-0.5, 0.5), s: r(0.45, 0.95) * size, c: greens[(r() * 4) | 0] });
  const petal = ['#ffffff', '#ffd35c', '#ff9ec2', '#c9a8ff', '#ff8a5c'][(r() * 5) | 0];
  if (r() < 0.6) for (let i = 0; i < 4; i++) blooms.push({ x: cx + r(-0.45, 0.45) * size, y: cy + r(0.3, 0.75) * size, z: cz + r(-0.45, 0.45) * size,
    rx: r(-1.3, -0.5), ry: r(0, 6.283), rz: r(0, 6.283), s: r(0.2, 0.36) * size, c: petal });
}

// đốm sáng ngoài tiêu cự và một vệt nắng
function bokeh() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.65, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return c;
}
function beam() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const x = c.getContext('2d');
  for (let i = 0; i < 64; i++) {
    const g = x.createLinearGradient(0, 0, 0, 256), a = Math.sin((i / 63) * Math.PI) ** 3;
    g.addColorStop(0, `rgba(255,236,180,${a})`); g.addColorStop(1, 'rgba(255,236,180,0)'); x.fillStyle = g; x.fillRect(i, 0, 1, 256);
  }
  return c;
}

function day(mobile) {
  const group = new THREE.Group(), r = rng(31), tex = { leaf: leaf(), flower: flower(6), puff: puff() };
  // nền nhoè: trời ấm ở trên, tán lá tối dần xuống dưới, đốm nắng lọt qua lá
  const sky = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vD;
float h(vec3 p){ return fract(sin(dot(p, vec3(17.1, 31.7, 11.3))) * 43758.5453); }
float n(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  float y = vD.y, a = n(vD * 4.), b = n(vD * 9. + 7.);
  vec3 col = mix(vec3(.03, .09, .04), vec3(.16, .3, .09), smoothstep(-.8, -.05, y));
  col = mix(col, vec3(.62, .66, .34), smoothstep(-.08, .2, y + (a - .5) * .25));
  col = mix(col, vec3(.95, .8, .52), smoothstep(.12, .34, y)); col = mix(col, vec3(.36, .58, .8), smoothstep(.34, .85, y));
  col *= .8 + .42 * a * smoothstep(.45, -.05, y) + .2 * (1. - smoothstep(.45, -.05, y));
  col += vec3(.5, .55, .18) * smoothstep(.72, .95, b) * smoothstep(.25, -.1, y) * .7;
  float sun = max(dot(vD, normalize(vec3(.55, .34, -.76))), 0.);
  col += vec3(1., .8, .45) * (pow(sun, 8.) * .5 + pow(sun, 60.) * .5);
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
}` }));
  sky.renderOrder = -20; sky.frustumCulled = false; group.add(sky);
  const layers = [
    // [số bụi, bán kính gần, xa, đáy, đỉnh, cỡ, độ nhoè, độ đục]
    [mobile ? 30 : 46, 5.5, 9, -3.4, -1.2, 2.0, 9, 0.95],
    [mobile ? 20 : 30, 3.0, 4.6, -2.2, -1.0, 1.15, 3, 1],
    [mobile ? 16 : 26, 0.0, 2.6, -2.0, -1.45, 0.8, 1, 1]
  ];
  const geo = blade(), quad = new THREE.PlaneGeometry(1, 1);
  layers.forEach(([n, r0, r1, y0, y1, size, blur, opacity], k) => {
    const leaves = [], blooms = [];
    for (let i = 0; i < n; i++) {
      const a = (i + r(-0.4, 0.4)) / n * 6.283 * (k === 2 ? 5 : 1), d = r(r0, r1);
      clump(r, leaves, blooms, Math.cos(a) * d, r(y0, y1), Math.sin(a) * d, size * r(0.75, 1.25), k !== 0);
    }
    if (k === 0) for (const l of [...leaves, ...blooms]) l.c = C.set(l.c).lerp(HAZE, 0.3).getHex();   // lớp xa ngả màu sương nắng
    const look = (map) => (blur > 1 ? soft({ map, opacity }) : basic({ map, alphaTest: 0.5 }));
    cards(group, geo, look(texture(tex.leaf, blur)), leaves, -10 + k * 2);
    cards(group, quad, look(texture(tex.flower, blur)), blooms, -9 + k * 2);
  });
  // bokeh đốm nắng và vệt nắng xiên
  const dots = [];
  for (let i = 0; i < 34; i++) {
    const a = r(0, 6.283), d = r(6, 9);
    dots.push({ x: Math.cos(a) * d, y: r(-1.8, 1.4), z: Math.sin(a) * d, rx: 0, ry: -a - Math.PI / 2, rz: 0, s: r(0.25, 0.8), c: '#fff0b0' });
  }
  cards(group, quad, soft({ map: texture(bokeh()), opacity: 0.3, blending: THREE.AdditiveBlending }), dots, -3);
  const rays = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.283 + r(-0.2, 0.2), d = r(3.6, 6);
    rays.push({ x: Math.cos(a) * d, y: r(0.4, 1.4), z: Math.sin(a) * d, rx: 0, ry: -a - Math.PI / 2, rz: r(0.35, 0.6), s: r(4, 6), c: '#ffe8b0' });
  }
  cards(group, new THREE.PlaneGeometry(0.22, 1), soft({ map: texture(beam()), opacity: 0.2, blending: THREE.AdditiveBlending }), rays, -2);
  return { group, update() {} };
}

function night() {
  const group = new THREE.Group(), r = rng(47), mist = texture(puff());
  const ring = (radius, h, y, map, color, opacity, order, repeat) => {
    map.wrapS = THREE.RepeatWrapping; map.repeat.set(repeat, 1);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, h, 48, 1, true), soft({ map, color, opacity, side: THREE.BackSide }));
    m.position.y = y; m.renderOrder = order; m.frustumCulled = false; group.add(m);
  };
  // hai lớp rặng cây: xa nhạt trong sương, gần sẫm có viền trăng
  ring(16, 4.2, -4.7, texture(treeline(3, 0.3, false)), 0x1d3566, 0.9, -12, 3);
  ring(10, 3.4, -5.0, texture(treeline(8, 0.34, true)), 0x0b1830, 1, -10, 2);
  // đáy: thảm sương đặc che mặt đất
  const floor = document.createElement('canvas'); floor.width = floor.height = 256;
  const fx = floor.getContext('2d'), g = fx.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, '#fff'); g.addColorStop(0.75, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)');
  fx.fillStyle = g; fx.fillRect(0, 0, 256, 256);
  const sea = new THREE.Mesh(new THREE.CircleGeometry(20, 48).rotateX(-Math.PI / 2), soft({ map: texture(floor), color: 0x1c3058 })); sea.position.y = -5.2; sea.renderOrder = -15; group.add(sea);
  const banks = [];
  for (let i = 0; i < 56; i++) {
    const a = r(0, 6.283), far = i % 2, d = far ? r(11, 14) : r(5.5, 8.5);
    banks.push({ x: Math.cos(a) * d, y: far ? r(-4.6, -3.2) : r(-4.4, -3.3), z: Math.sin(a) * d, rx: 0, ry: -a - Math.PI / 2, rz: 0, s: far ? r(3, 5) : r(2, 3.6), c: i % 3 ? '#6f8cc4' : '#93abd8' });
  }
  const drift = new THREE.Group(); group.add(drift);
  cards(drift, new THREE.PlaneGeometry(2, 0.7), soft({ map: mist, opacity: 0.34 }), banks, -8);
  const disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture(moon()), transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  disc.renderOrder = -14; group.add(disc);
  return { group, moon: disc, update(dt) { drift.rotation.y += dt * 0.012; } };
}

export function createGarden(scene) {
  const built = {};
  let cur = null, unit = 0;
  return {
    show(kind, mobile) {
      this.hide();
      cur = built[kind] ||= kind === 'day' ? day(mobile) : night(mobile);
      unit = 0; scene.add(cur.group); cur.group.visible = false;
    },
    hide() { if (cur) scene.remove(cur.group); cur = null; },
    // mỗi khung: đặt quanh con vật, xoay theo "hướng thế giới" để cú lượn có thị sai; trăng giữ ở góc trên bên phải khung
    update(dt, root, camera, dist, spin) {
      if (!cur) return;
      unit ||= Math.max(dist, 0.2);
      cur.group.visible = true; cur.group.position.copy(root.position); cur.group.scale.setScalar(unit); cur.group.rotation.y = spin;
      cur.update(dt);
      if (cur.moon) {
        const d = 13 * unit, t = Math.tan((camera.fov * Math.PI) / 360);
        P.set(t * d * camera.aspect * 0.52, t * d * 0.46, -d).applyQuaternion(camera.quaternion).add(camera.position);
        cur.group.updateMatrixWorld(); cur.moon.position.copy(cur.group.worldToLocal(P)); cur.moon.scale.setScalar(t * 13 * 0.42);
      }
    }
  };
}
