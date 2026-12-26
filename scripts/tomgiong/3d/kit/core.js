// Lõi trang kết xuất: máy vẽ nền trong suốt, đèn giống phim, cắt sát theo alpha, nén webp theo trần dung lượng.
// Thêm hình mới (vd ao cắt lớp): viết r-*.js xuất `items`, rồi thêm vào MODULES.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U } from '/tomgionghuyhoang/js/tom3d/shared.js';
import { makeEnv } from '/tomgionghuyhoang/js/tom3d/water.js';
import { BO_MAU } from '/tomgionghuyhoang/js/tom3d/mau.js';

const MODULES = ['r-shrimp.js', 'r-pl.js', 'r-larva.js', 'r-bag.js', 'r-nen.js', 'r-voi.js', 'r-dan.js', 'r-ao.js', 'r-ao2.js', 'r-sang.js', 'r-thau.js'];

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setClearColor(0x000000, 0);
const envRT = makeEnv(renderer);

// bộ màu đang kết xuất; hình không chia theo bộ giữ màu xanh lá như đợt đầu
let mau = BO_MAU.la;
function doiMau(id) {
  mau = BO_MAU[id];
  for (const [k, v] of Object.entries(mau)) if (k[0] === 'u') U[k].value.set(...v);
}
doiMau('la');
/** màu nền đậm của bộ (= --sau), dùng khi phủ tối trên canvas 2D */
const sau = (a, k = 1) => `rgba(${mau.uSau.map((v) => Math.round(v * 255 * k)).join(',')},${a})`;

/** cảnh mới với bộ đèn dưới nước của phim; uRes đặt theo khổ vẽ */
function stage(W, H) {
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  U.uRes.value.set(W, H); U.uLine.value = 1.4; U.uHor.value = 0; U.uTime.value = 3.2;
  U.uFogNear.value = 1000; U.uFogFar.value = 2000;
  const scene = new THREE.Scene();
  scene.environment = envRT.texture;
  const sun = new THREE.DirectionalLight(0xffedba, 3.4); sun.position.set(-4, 6, 3);
  const rim = new THREE.DirectionalLight(mau.rim, 4.2); rim.position.set(4, 1.5, -5);
  const fill = new THREE.HemisphereLight(mau.sky, mau.gnd, 0.55);
  scene.add(sun, rim, fill);
  return { scene, sun, rim, fill };
}

/** máy quay nhìn target, khung rộng 2*hw x 2*hh */
function camera(W, H, { target = [0, 0, 0], hw = 2, hh = 1.4, pitch = 0.08, yaw = 0, fov = 22 } = {}) {
  const cam = new THREE.PerspectiveCamera(fov, W / H, 0.1, 200);
  const tan = Math.tan((fov * Math.PI) / 360), dist = Math.max(hh / tan, hw / (tan * (W / H)));
  const t = new THREE.Vector3(...target);
  cam.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(dist).add(t);
  cam.lookAt(t); cam.updateMatrixWorld(true);
  return cam;
}

function canvas2d(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function alphaBox(src, pad) {
  const { width: w, height: h } = src, d = src.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 8) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < 0) throw new Error('hình rỗng');
  const cut = x0 <= 0 || y0 <= 0 || x1 >= w - 1 || y1 >= h - 1;
  const p = Math.round((x1 - x0) * pad);
  return { x: x0 - p, y: y0 - p, w: x1 - x0 + 1 + p * 2, h: y1 - y0 + 1 + p * 2, cut };
}

/** thu nhỏ từng nửa để mép mịn (2D canvas trộn theo alpha nhân sẵn nên không viền tối) */
function scaled(src, box, outW) {
  const outH = Math.round((outW * box.h) / box.w);
  let cur = canvas2d(box.w, box.h);
  cur.getContext('2d').drawImage(src, -box.x, -box.y);
  while (cur.width > outW * 2) {
    const n = canvas2d(Math.ceil(cur.width / 2), Math.ceil(cur.height / 2));
    n.getContext('2d').drawImage(cur, 0, 0, n.width, n.height);
    cur = n;
  }
  const out = canvas2d(outW, outH), g = out.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(cur, 0, 0, outW, outH);
  return out;
}

/** gom alpha theo bậc 6: kênh alpha webp nén không mất dữ liệu nên hạt nhiễu làm tệp phình */
function flatten(c) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 250 ? 255 : Math.round(d[i] / 6) * 6;
  g.putImageData(im, 0, 0);
}

/** nén webp dưới trần KB: hạ chất lượng trước, hết thì hạ khổ */
function encode(src, box, outW, kb) {
  for (let w = outW; w > 120; w = Math.round(w * 0.9)) {
    const c = scaled(src, box, w);
    flatten(c);
    for (const q of [0.92, 0.86, 0.8, 0.72, 0.64, 0.56]) {
      const url = c.toDataURL('image/webp', q), bytes = (url.length - url.indexOf(',') - 1) * 0.75;
      if (bytes <= kb * 1000) return { url, w: c.width, h: c.height, kb: Math.round(bytes / 100) / 10, q };
    }
  }
  throw new Error('không nén được');
}

/** chụp cảnh thành canvas 2D */
function grab(scene, cam) {
  renderer.render(scene, cam);
  const c = canvas2d(renderer.domElement.width, renderer.domElement.height);
  c.getContext('2d').drawImage(renderer.domElement, 0, 0);
  return c;
}

/** out: rộng bản lớn; small: rộng bản nhỏ; points: {tên: Vector3 (thế giới)}; box: dùng lại khung cắt */
function finish(src, { out = 1600, small = 640, kb = 160, kbS = 60, pad = 0.012, box, cam, points = {}, moTa, extra }) {
  const b = box || alphaBox(src, pad);
  const W = Math.min(out, b.w), diem = {};
  for (const [k, v] of Object.entries(points)) {
    const p = v.clone().project(cam);
    diem[k] = [(((p.x + 1) / 2) * src.width - b.x) / b.w, (((1 - p.y) / 2) * src.height - b.y) / b.h].map((n) => Math.round(n * 1000) / 10);
  }
  return { lon: encode(src, b, W, kb), nho: encode(src, b, Math.min(small, W), kbS), diem, moTa, extra, cut: !box && b.cut, box: b };
}

const K = { THREE, U, renderer, stage, camera, grab, finish, alphaBox, encode, canvas2d, sau };
const items = {};
for (const m of MODULES) Object.assign(items, (await import('/__tmp/' + m)).items);
window.kitNames = Object.keys(items);
/** một mục có thể trả về nhiều hình: { tênHình: kết quả } */
window.kitRender = async (name, id = 'la') => {
  doiMau(id);
  const out = await items[name](K);
  for (const k in out) delete out[k].box;
  return out;
};
window.kitReady = true;
