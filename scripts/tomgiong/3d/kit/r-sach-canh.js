// Kệ sách trang Tài liệu: dựng khối năm ấn phẩm (hai tư thế), tấm kệ gỗ, tôm chặn sách, hũ tôm con; cùng máy quay, cùng đèn (nắng trái trên).
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U } from '/tomgionghuyhoang/js/tom3d/shared.js';
import { makeEnv } from '/tomgionghuyhoang/js/tom3d/water.js';
import { BO_MAU } from '/tomgionghuyhoang/js/tom3d/mau.js';
import { loadShrimp } from '/tomgionghuyhoang/js/tom3d/shrimp-load.js';
import { makeRig } from '/tomgionghuyhoang/js/tom3d/shrimp-rig.js';
import { napPhong, veBia } from './r-sach-bia.js';
import { AN_PHAM } from './r-sach-vat.js';
import { chup, hop, xuat, tam, PITCH } from './r-sach-anh.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PPU = 300;              // điểm ảnh cho 1 đơn vị ở khổ vẽ
const U_LON = 215, U_NHO = 135; // điểm ảnh cho 1 đơn vị ở tệp xuất
const rd = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
rd.setClearColor(0, 0);

function canh() {
  const s = new THREE.Scene();
  const nang = new THREE.DirectionalLight(0xfff0d0, 2.3); nang.position.set(-3.5, 5, 4);
  const phu = new THREE.DirectionalLight(0xcfe2ff, .35); phu.position.set(5, 1, 3);
  s.add(nang, phu, new THREE.HemisphereLight(0xfffaf0, 0x8a6a42, 1.9));
  return s;
}

async function sach(bia) {
  const ra = {};
  for (const [ten, a] of Object.entries(AN_PHAM(bia))) {
    const hai = [a.dung, a.mo].map(([yaw, lech = 0]) => {
      const s = canh(), g = a.dung3d(); g.rotation.set(0, yaw, lech, 'YXZ'); s.add(g);
      return chup(rd, s, g, PPU, 4.6);
    });
    ra[ten + '-dung'] = xuat(tam(hai[0], PPU), PPU, U_LON, U_NHO, 34, 15);
    ra[ten + '-mo'] = xuat(tam(hai[1], PPU), PPU, U_LON, U_NHO, 34, 15);
  }
  return ra;
}

/* vân gỗ tuần hoàn theo bề ngang (chu kỳ = một khung kệ) nên lặp không lộ mối */
function go(w, h, nen, van) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = nen; g.fillRect(0, 0, w, h);
  let k = 5; const r = () => (k = (k * 48271) % 2147483647) / 2147483647;
  const P = Math.PI * 2;
  for (let i = 0; i < 90; i++) {
    const y = r() * h, f1 = 1 + Math.floor(r() * 3), f2 = 4 + Math.floor(r() * 5), p1 = r() * P, p2 = r() * P, bd = 3 + r() * 14;
    g.strokeStyle = van[i % van.length]; g.lineWidth = 1 + r() * (i % 9 ? 3 : 12); g.globalAlpha = .25 + r() * .55;
    g.beginPath();
    for (let x = -8; x <= w + 8; x += 8) { const t = x / w * P, yy = y + Math.sin(t * f1 + p1) * bd + Math.sin(t * f2 + p2) * bd * .35; x < 0 ? g.moveTo(x, yy) : g.lineTo(x, yy); }
    g.stroke();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}

function ke() {
  const RONG = 8, s = canh();
  const mat = (map) => new THREE.MeshStandardMaterial({ map, roughness: .5 });
  const tren = go(2048, 460, '#c98d4e', ['#8a5427', '#a96c33', '#e3ad6c', '#74431d']), truoc = go(2048, 100, '#a96a34', ['#6e3f1b', '#8d5327', '#c68a4d', '#5d3315']);
  for (const t of [tren, truoc]) t.repeat.set(2, 1);
  const hop6 = new THREE.Mesh(new THREE.BoxGeometry(RONG * 2, .34, 1.8), [mat(truoc), mat(truoc), mat(tren), mat(truoc), mat(truoc), mat(truoc)]);
  hop6.position.y = -.17; s.add(hop6);
  // gờ trước bắt nắng
  const go1 = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, RONG * 2, 12).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf0c688, roughness: .35 }));
  go1.position.set(0, -.026, .885); s.add(go1);
  const k = chup(rd, s, null, PPU, RONG);
  const [fx, fy] = k.foot, w = RONG * PPU, x0 = fx - w / 2, y0 = fy - .3 * PPU, h = 1.5 * PPU;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  // bóng đổ mềm xuống tường dưới kệ
  const day = k.chieu(V(0, -.34, .9))[1] - y0;
  const bg = g.createLinearGradient(0, day, 0, day + .55 * PPU);
  bg.addColorStop(0, 'rgba(104,62,14,.46)'); bg.addColorStop(.3, 'rgba(120,76,20,.2)'); bg.addColorStop(1, 'rgba(120,76,20,0)');
  g.fillStyle = bg; g.fillRect(0, day - 4, w, .6 * PPU);
  g.drawImage(k.c, -x0, -y0);
  return { 'ke': xuat(c, PPU, U_LON, U_NHO, 46, 24) };
}

async function tom() {
  const W = 2600, H = 2000;
  const r2 = new THREE.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  r2.outputColorSpace = THREE.LinearSRGBColorSpace; r2.setClearColor(0, 0); r2.setSize(W, H, false);
  const mau = BO_MAU.la;
  for (const [k, v] of Object.entries(mau)) if (k[0] === 'u') U[k].value.set(...v);
  U.uRes.value.set(W, H); U.uLine.value = 1.4; U.uHor.value = 0; U.uTime.value = 3.2; U.uFogNear.value = 1000; U.uFogFar.value = 2000;
  const s = new THREE.Scene(); s.environment = makeEnv(r2).texture;
  const sun = new THREE.DirectionalLight(0xffedba, 3.6); sun.position.set(-4, 6, 4);
  const rim = new THREE.DirectionalLight(mau.rim, 2.4); rim.position.set(4, 1.5, -5);
  s.add(sun, rim, new THREE.HemisphereLight(0xfff2d8, mau.gnd, .9));
  const sh = await loadShrimp({ value: 1 }, { uHi: { value: 0 }, uHiK: { value: 0 } });
  const g = new THREE.Group(), tilt = new THREE.Group();
  sh.root.position.set(-2.1, 9.0, 7.0); tilt.add(sh.root); g.add(tilt); s.add(g);
  makeRig(sh).update(.016, { swim: .3, female: 0, reach: .2, walk: 0, flex: .2, tuck: .25, asym: .35, spread: .75 });
  g.rotation.y = -2.45 + Math.PI * 2; tilt.rotation.set(.04, 0, .05);
  const cam = new THREE.PerspectiveCamera(10, W / H, .1, 200), d = 2.3 / Math.tan(5 * Math.PI / 180);
  cam.position.set(-.3, Math.sin(PITCH) * d, Math.cos(PITCH) * d); cam.lookAt(-.3, 0, 0);
  r2.render(s, cam);
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(r2.domElement, 0, 0);
  const b = hop(c);
  // bề ngang tôm trên kệ: 2,2 đơn vị; chân chạm ở 0,3 đơn vị trên đáy khung
  const ppu = b.w / 2.2, chan = Math.round(.4 * ppu), h = b.h + chan;
  const o = document.createElement('canvas'); o.width = b.w; o.height = h;
  const q = o.getContext('2d');
  q.filter = `blur(${Math.round(ppu * .07)}px)`; q.fillStyle = 'rgba(60,32,6,.5)';
  q.beginPath(); q.ellipse(b.w * .5, b.h - ppu * .05, b.w * .34, ppu * .09, 0, 0, 7); q.fill(); q.filter = 'none';
  q.drawImage(c, -b.x, -b.y);
  return { tom: xuat(o, ppu, U_LON, U_NHO, 26, 13) };
}

async function hu() {
  const anh = (n) => new THREE.TextureLoader().loadAsync('/tomgionghuyhoang/img/kit/' + n + '.webp');
  const con = await Promise.all([1, 2, 3].map((i) => anh('pl-nho-' + i)));
  con.forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; });
  const s = canh(), g = new THREE.Group(); s.add(g);
  const tron = (pts, mat) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 72), mat);
  const kinh = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.FrontSide,
    vertexShader: 'varying vec3 vN, vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = -mv.xyz; gl_Position = projectionMatrix*mv; }',
    fragmentShader: `varying vec3 vN, vV; void main(){ vec3 n = normalize(vN), v = normalize(vV); float f = pow(1.-abs(dot(n,v)),2.);
      float soc = smoothstep(.12,.0,abs(vN.x+.58))*.75 + smoothstep(.05,.0,abs(vN.x-.72))*.45;
      gl_FragColor = vec4(mix(vec3(.16,.42,.52), vec3(1.), min(1., f*.5 + soc)), clamp(.06 + f*.55 + soc*.65, 0., 1.));
      #include <colorspace_fragment>
      }` });
  const than = [[0, .02], [.46, .02], [.56, .12], [.56, 1.08], [.5, 1.2], [.36, 1.28], [.36, 1.42], [.41, 1.45]];
  const nuoc = tron([[0, .05], [.45, .05], [.535, .14], [.535, .98], [0, .98]], new THREE.MeshStandardMaterial({ color: 0x6fb7c4, transparent: true, opacity: .5, roughness: .2, depthWrite: false }));
  nuoc.renderOrder = 1; g.add(nuoc);
  let k = 3; const r = () => (k = (k * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 13; i++) {
    const t = con[i % 3], w = .3 + r() * .14, m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * t.image.height / t.image.width),
      new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: 0xc99a6a }));
    m.position.set((r() - .5) * .68, .16 + i * .06 + r() * .05, .2 + r() * .2); m.rotation.z = (r() - .5) * .7; if (i % 2) m.scale.x = -1; m.renderOrder = 2; g.add(m);
  }
  const vo = tron(than, kinh); vo.renderOrder = 3; g.add(vo);
  const vien = new THREE.MeshStandardMaterial({ color: 0xdff1f2, roughness: .1, metalness: .2 });
  for (const [rr, y, t] of [[.405, 1.45, .028], [.55, .11, .014], [.535, .98, .006]]) { const o = new THREE.Mesh(new THREE.TorusGeometry(rr, t, 10, 90).rotateX(Math.PI / 2), vien);
    o.position.y = y; g.add(o); }
  const day = new THREE.MeshStandardMaterial({ color: 0xa23a26, roughness: .7 });
  for (const y of [1.3, 1.345]) { const o = new THREE.Mesh(new THREE.TorusGeometry(.375, .026, 10, 90).rotateX(Math.PI / 2), day); o.position.y = y; g.add(o); }
  const x = chup(rd, s, g, PPU, 2.4);
  return { hu: xuat(tam(x, PPU, 2.0), PPU, U_LON, U_NHO, 22, 11) };
}

export async function ketXuat() {
  await napPhong();
  return { ...await sach(await veBia()), ...ke(), ...await tom(), ...await hu() };
}
