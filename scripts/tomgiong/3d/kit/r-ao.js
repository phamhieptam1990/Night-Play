// Ao mặt cắt cho trang Làm ao: năm bước cải tạo, ao đang nuôi và ruộng lúa. Mỗi mục xuất bản ngang và dọc,
// cùng khung và cùng máy quay để chồng mờ sang nhau trên trang.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U, rng } from '/tomgionghuyhoang/js/tom3d/shared.js';
import { makeWater } from '/tomgionghuyhoang/js/tom3d/water.js';
import { backdrop } from '/tomgionghuyhoang/js/tom3d/backdrop.js';
import { grass } from '/tomgionghuyhoang/js/tom3d/props.js';
import { makePaddle } from '/tomgionghuyhoang/js/tom3d/paddle.js';
import { plGeo, critterMat } from '/tomgionghuyhoang/js/tom3d/critter.js';
import { shape, ground, section, surface, DEPTH, BANK } from './ao-dat.js';
import { drain, mudPile, limeOnBank, brush, secchi, rice, net } from './ao-vat.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// khung máy quay: cy = vị trí điểm ngắm theo chiều cao ảnh (hạ thấp để thấy trời và hàng cây)
const VIEW = {
  ngang: { W: 1920, H: 1080, E: 3.5, far: -6, fov: 30, hw: 4.75, pitch: 0.25, target: [0, -0.5, -1.2], cy: 0.63, out: 1600, small: 800 },
  // gần vuông: mảng hình của đoạn 5 bước (cover từ tỷ lệ 0,98 tới 1,65 vẫn còn trọn ao và vật chính)
  vuong: { W: 1440, H: 1200, E: 2.7, far: -6.2, fov: 32, hw: 3.95, pitch: 0.33, target: [0, -0.55, -1.4], cy: 0.56, out: 1320, small: 720 },
  doc: { W: 1080, H: 1920, E: 2.05, far: -6.5, fov: 36, hw: 2.5, pitch: 0.31, target: [0, -0.7, -1.3], cy: 0.53, out: 900, small: 540 },
};
const STATES = {
  'ao-1': { mud: 0.46, wet: 1, puddle: 1, moTa: 'Ao đã tháo cạn, còn bùn đáy và vũng nước đọng (hình minh hoạ)' },
  'ao-2': { mud: 0.19, wet: 0.85, puddle: 0.25, moTa: 'Ao đã vét bùn, đáy còn một lớp mỏng (hình minh hoạ)' },
  'ao-3': { mud: 0.19, crack: 1, moTa: 'Đáy ao phơi nứt chân chim (hình minh hoạ)' },
  'ao-4': { mud: 0.19, crack: 0.7, lime: 1, moTa: 'Đáy ao đã rải vôi (hình minh hoạ)' },
  'ao-5': { mud: 0.19, wet: 1, water: 1, moTa: 'Ao đầy nước màu xanh vỏ đỗ (hình minh hoạ)' },
  'ao-nuoi': { mud: 0.19, wet: 1, water: 1, moTa: 'Ao đang nuôi có giá thể, quạt nước và đĩa đo độ trong (hình minh hoạ)' },
  'ruong-lua': { mud: 0.14, wet: 1, water: 1, ruong: true, moTa: 'Ruộng lúa có mương bao và lưới rào (hình minh hoạ)' },
};

function view(v) {
  const tan = Math.tan((v.fov * Math.PI) / 360), aspect = v.W / v.H, dist = v.hw / (tan * aspect);
  const cam = new THREE.PerspectiveCamera(v.fov, aspect, 0.1, 200), t = V(...v.target);
  cam.position.set(0, Math.sin(v.pitch), Math.cos(v.pitch)).multiplyScalar(dist).add(t);
  cam.lookAt(t);
  cam.setViewOffset(v.W, v.H, 0, v.H * (0.5 - v.cy), v.W, v.H);
  cam.updateMatrixWorld(true);
  return cam;
}

function sky(scene, cam, v) {
  const h = V(cam.position.x, cam.position.y, -500).project(cam);
  U.uLine.value = -0.25; U.uHor.value = (h.y + 1) / 2;
  const water = makeWater(scene);
  water.bubbles.visible = false; water.motes.visible = false;
  scene.add(backdrop({ value: 1 }, BANK - 0.18, v.far - 3.2));
}

function scenery(sh, v, cfg, ten) {
  const g = new THREE.Group(), fade = { value: 1 }, E = sh.E, r = rng(5), points = {};
  // cỏ trên đỉnh bờ
  const areas = [];
  for (const s of [-1, 1]) for (const [z0, z1] of [[-1.2, -0.05], [-3, -1.2], [-5.6, -3]]) {
    const a = s * E * 1.16, b = s * (E * 1.16 + 3);
    areas.push([Math.min(a, b), Math.max(a, b), z0, z1, BANK - 0.03]);
  }
  areas.push([-E * 1.6, 0, v.far - 1.6, v.far - 0.2, BANK - 0.03], [0, E * 1.6, v.far - 1.6, v.far - 0.2, BANK - 0.03]);
  g.add(grass(areas, 1700, fade, [13, 30], 13));

  const floor = (x, z) => sh.hard(x, z) + sh.mud(x, z, cfg.mud);
  const narrow = v.W < v.H;
  if (!sh.ruong) {
    points.bo = V(-E * 1.07, BANK - 0.05, -0.02);
    points.bun = V(E * -0.3, -DEPTH + cfg.mud * 0.5, 0.01);
    points.day = V(E * 0.18, floor(E * 0.18, -1.9), -1.9);
  }
  points.mucNuoc = V(E * 0.45, 0, -0.02);
  if (ten === 'ao-1') { const d = drain(sh, fade); g.add(d.group); points.ong = d.at; }
  if (ten === 'ao-2') { const p = mudPile(E, fade); g.add(p.group); points.bunVet = p.at; }
  if (ten === 'ao-3') points.nut = V(E * -0.12, floor(E * -0.12, -0.9), -0.9);
  if (ten === 'ao-4') { const l = limeOnBank(E, fade); g.add(l.group); points.voi = V(E * 0.1, floor(E * 0.1, -1.5), -1.5); points.baoVoi = l.at; }
  if (ten === 'ao-nuoi') {
    const piles = [[-E * 0.45, -0.75], [E * 0.02, -1.0], [E * 0.48, -0.65]];
    for (const [x, z] of piles) g.add(brush(x, floor(x, z), z, fade, r));
    points.giaThe = V(piles[0][0], floor(...piles[0]) + 0.5, piles[0][1]);
    const sx = E * (narrow ? 0.34 : 0.27), s = secchi(sx, -0.6, -0.4, fade);
    g.add(s.group); points.dia = s.disk; points.matNuoc = V(sx, 0, -0.4);
    const wheel = narrow ? [-E * 0.3, -3.6] : [-E * 0.42, -3.4];
    const pd = makePaddle(fade);
    pd.group.position.set(wheel[0], 0.04, wheel[1]); pd.group.scale.setScalar(narrow ? 0.72 : 0.9);
    g.add(pd.group); points.quat = V(wheel[0], 0.55, wheel[1]);
    cfg.wheel = [wheel[0], wheel[1] + 0.2];
    const pl = new THREE.InstancedMesh(plGeo(false), critterMat(fade, 1.3, [0.9, 0.7, 0.4]), 34), d = new THREE.Object3D();
    for (let i = 0; i < 34; i++) {
      const [px, pz] = piles[i % 3], x = px + (r() - 0.5) * 1.1;
      d.position.set(x, floor(x, pz) + 0.05 + r() * r() * 0.55, pz + (r() - 0.3) * 0.6);
      d.rotation.y = r() < 0.5 ? r() - 0.5 : Math.PI + r() - 0.5;
      d.scale.setScalar(0.24 + r() * 0.1); d.updateMatrix(); pl.setMatrixAt(i, d.matrix);
    }
    pl.renderOrder = 8; pl.frustumCulled = false;
    g.add(pl);
  }
  if (sh.ruong) {
    g.add(rice(sh, cfg.mud, fade), net(sh, fade));
    points.muongTrai = V(-E * 0.88, 0, 0.01); points.muongPhai = V(-E * 0.56, 0, 0.01);
    points.muongMat = V(E * 0.72, 0, 0.01); points.muongDay = V(E * 0.72, floor(E * 0.72, 0), 0.01);
    points.lua = V(E * 0.02, 0.35, -0.7); points.luoi = V(E * 0.62, BANK + 0.44, v.far - 0.3);
  }
  return { group: g, points };
}

// hàng cây phía sau bờ nhoè nhẹ cho ao nổi lên
function blurFar(K, src, cam, v, far) {
  const edge = ((1 - V(0, BANK, far).project(cam).y) / 2) * v.H;
  const soft = K.canvas2d(v.W, v.H), g = soft.getContext('2d');
  g.filter = `blur(${v.W / 420}px)`;
  g.drawImage(src, 0, 0);
  g.filter = 'none'; g.globalCompositeOperation = 'destination-in';
  const m = g.createLinearGradient(0, edge - v.H * 0.05, 0, edge - v.H * 0.01);
  m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = m; g.fillRect(0, 0, v.W, v.H);
  src.getContext('2d').drawImage(soft, 0, 0);
  return src;
}

function shoot(K, ten, huong) {
  const v = VIEW[huong], cfg = { ...STATES[ten] };
  const { scene, sun, rim, fill } = K.stage(v.W, v.H);
  sun.color.setHex(0xffdfa8); sun.intensity = 3; rim.color.setHex(0xffc88a); rim.intensity = 2;
  fill.color.setHex(0xf2e4c8); fill.groundColor.setHex(0x5a4222); fill.intensity = 1.3;
  if (huong === 'vuong') { sun.intensity = 3.6; fill.intensity = 1.9; }
  const cam = view(v), sh = shape({ E: v.E, far: v.far, ruong: cfg.ruong });
  sky(scene, cam, v);
  const s = scenery(sh, v, cfg, ten);
  scene.add(ground(sh, cfg), section(sh, cfg), s.group);
  if (cfg.water) scene.add(surface(sh, cfg.wheel));
  scene.updateMatrixWorld(true);
  const src = blurFar(K, K.grab(scene, cam), cam, v, v.far);
  return K.finish(src, { cam, points: s.points, box: { x: 0, y: 0, w: v.W, h: v.H }, out: v.out, small: v.small, kb: 158, kbS: 58, moTa: cfg.moTa });
}

export const items = Object.fromEntries(Object.keys(STATES).flatMap((ten) => {
  const goc = [ten, async (K) => ({ [ten + '-ngang']: shoot(K, ten, 'ngang'), [ten + '-doc']: shoot(K, ten, 'doc') })];
  return /^ao-\d$/.test(ten) ? [goc, [ten + '-vuong', async (K) => ({ [ten + '-vuong']: shoot(K, ten, 'vuong') })]] : [goc];
}));
