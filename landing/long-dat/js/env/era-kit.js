// Đồ nghề cảnh "Dựng lại": ảnh lá/sương/bóng vẽ bằng canvas, trời có mây và quầng mặt trời, mặt đất có chất, núi 3D xa dần, sương lớp, tia nắng, bóng tiếp đất.
import { rng, fbm, grid } from './util.js';

function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}
const tex = (THREE, c, srgb = true) => {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
// tàu lá kép (gốc ở trái, ngọn ở phải): sống lá + lá chét; needle = kim lá tùng bách dày và mảnh
export function leafTexture(THREE, needle, seed = 3) {
  const r = rng(seed);
  return tex(THREE, canvas(256, 128, (x) => {
    x.lineCap = 'round';
    const n = needle ? 46 : 22;
    for (let i = 0; i < n; i++) {
      const t = i / n, px = 4 + t * 236, len = (needle ? 46 : 58) * (1 - t * t * 0.8) * r(0.8, 1.1);
      for (const s of [-1, 1]) {
        const v = Math.round(r(170, 250));
        x.strokeStyle = x.fillStyle = `rgb(${v},${v},${Math.round(v * 0.9)})`;
        x.save();
        x.translate(px, 64);
        x.rotate(s * (needle ? r(0.6, 1.0) : r(0.85, 1.15)));
        if (needle) {
          x.lineWidth = 5;
          x.beginPath();
          x.moveTo(0, 0);
          x.lineTo(len, 0);
          x.stroke();
        } else {
          x.beginPath();
          x.ellipse(len / 2, 0, len / 2, 6.5 * (1 - t * 0.5), 0, 0, 7);
          x.fill();
        }
        x.restore();
      }
    }
    x.strokeStyle = '#b8a888';
    x.lineWidth = 4;
    x.beginPath();
    x.moveTo(0, 64);
    x.lineTo(246, 64);
    x.stroke();
  }));
}
// đốm mềm (bóng tiếp đất, hạt) và mảng sương loang
export function dotTexture(THREE) {
  return tex(THREE, canvas(128, 128, (x) => {
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.55, 'rgba(255,255,255,.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  }));
}
function mistTexture(THREE) {
  return tex(THREE, canvas(256, 64, (x, w, h) => {
    const img = x.createImageData(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const u = i / w, v = j / h, n = fbm(u * 9, v * 4) * (1 - u) + fbm((u - 1) * 9, v * 4) * u;
        img.data.set([255, 255, 255, Math.max(0, Math.min(1, (n - 0.25) * 2)) * Math.pow(Math.sin(Math.PI * v), 1.6) * 255], (j * w + i) * 4);
      }
    x.putImageData(img, 0, 0);
  }));
}
// trời: dải màu + quầng mặt trời + mây loang (vẽ một lần, làm nền)
export function skyTexture(THREE, stops, sunAt, sunColor, clouds) {
  return tex(THREE, canvas(512, 512, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    stops.forEach(([at, col]) => g.addColorStop(at, col));
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    if (clouds) {
      const r = rng(8);
      for (let i = 0; i < 260; i++) {
        const cx = r(0, w), cy = fbm(cx * 0.02, i) * h * 0.46, rr = r(14, 46);
        if (fbm(cx * 0.012 + 4, cy * 0.03) < 0.5) continue;
        const c = x.createRadialGradient(cx, cy, 0, cx, cy, rr);
        c.addColorStop(0, `rgba(${clouds},.34)`);
        c.addColorStop(1, `rgba(${clouds},0)`);
        x.fillStyle = c;
        x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
      }
    }
    const s = x.createRadialGradient(sunAt[0] * w, sunAt[1] * h, 0, sunAt[0] * w, sunAt[1] * h, w * 0.42);
    s.addColorStop(0, `rgba(${sunColor},.95)`);
    s.addColorStop(0.12, `rgba(${sunColor},.55)`);
    s.addColorStop(1, `rgba(${sunColor},0)`);
    x.fillStyle = s;
    x.fillRect(0, 0, w, h);
  }));
}
// mặt đất gồ ghề: màu loang hai lớp + ảnh quét (nếu có) + pháp tuyến
export function ground(THREE, height, D, map, nor, mobile) {
  const c1 = new THREE.Color(D.ground[0]), c2 = new THREE.Color(D.ground[1]), c = new THREE.Color();
  const g = grid(THREE, mobile ? 56 : 110, mobile ? 46 : 90, (u, v) => {
    // dồn ô lưới về phía trước, nơi nhìn gần
    const x = (u - 0.5) * 130, z = 34 - Math.pow(v, 1.25) * 114;
    c.copy(c1).lerp(c2, Math.min(1, Math.max(0, (fbm(x * 0.22, z * 0.22) - 0.42) * 3.2))).multiplyScalar(0.78 + fbm(x * 0.9, z * 0.9) * 0.44);
    return [x, height(x, z), z, x * 0.14, z * 0.14, c.r, c.g, c.b];
  });
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 });
  if (map) {
    m.map = map.clone();
    m.map.userData.own = true;
    m.map.needsUpdate = true;
  }
  if (nor) {
    m.normalMap = nor.clone();
    m.normalMap.userData.own = true;
    m.normalMap.needsUpdate = true;
    m.normalScale.set(1.8, 1.8);
  }
  return new THREE.Mesh(g, m);
}
// dãy núi có khối (lưới độ cao), sương làm mờ theo khoảng cách
export function mountains(THREE, z, tall, color, seed, snow) {
  const c = new THREE.Color(color), w = new THREE.Color(snow ?? color), k = new THREE.Color();
  const g = grid(THREE, 90, 9, (u, v) => {
    const x = (u - 0.5) * 220, ridge = Math.sin(Math.PI * v), n = fbm(x * 0.06 + seed, v * 3 + seed), y = ridge * Math.max(0.06, n * 1.9 - 0.45) * tall - 0.6;
    k.copy(c).lerp(w, snow ? Math.min(1, Math.max(0, (y - tall * 0.34) / (tall * 0.2) + (fbm(x * 0.3, v * 9) - 0.5))) : 0).multiplyScalar(0.85 + fbm(x * 0.2, v * 7) * 0.3);
    return [x, y, z + 9 - v * 18 + (fbm(x * 0.1, v * 5) - 0.5) * 4, u, v, k.r, k.g, k.b];
  });
  return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
}
// các lớp sương loang đứng cách nhau theo chiều sâu; trả hàm trôi
export function mist(THREE, scene, color, layers) {
  const base = mistTexture(THREE), list = [];
  for (const [z, y, h, op] of layers) {
    const map = base.clone();
    map.wrapS = THREE.RepeatWrapping;
    map.needsUpdate = true;
    map.repeat.x = 1.6;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(110, h), new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity: op, depthWrite: false, fog: false }));
    m.position.set(0, y, z);
    m.renderOrder = 2;
    scene.add(m);
    list.push(m);
  }
  base.dispose();
  return (t) => list.forEach((m, i) => (m.material.map.offset.x = t * (0.006 + i * 0.002) * (i % 2 ? -1 : 1) + i * 0.37));
}
// tia sáng xiên (mảng cộng màu mềm)
export function rays(THREE, scene, color, n, opacity, z0, z1) {
  const map = tex(THREE, canvas(64, 256, (x) => {
    const g = x.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 256);
    x.globalCompositeOperation = 'destination-in';
    const v = x.createLinearGradient(0, 0, 0, 256);
    v.addColorStop(0, 'rgba(0,0,0,1)');
    v.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = v;
    x.fillRect(0, 0, 64, 256);
  }));
  const r = rng(31), list = [];
  for (let i = 0; i < n; i++) {
    const mat = new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity: opacity * r(0.5, 1), depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r(1.2, 4), 30), mat);
    m.position.set(r(-20, 20), 10, r(z0, z1));
    m.rotation.z = 0.32 + r(-0.04, 0.04);
    m.renderOrder = 3;
    m.userData.o = mat.opacity;
    scene.add(m);
    list.push(m);
  }
  return (t) => list.forEach((m, i) => (m.material.opacity = m.userData.o * (0.75 + 0.25 * Math.sin(t * 0.5 + i * 2.1))));
}
// bóng tiếp đất: đĩa mờ tối; trả mesh (đặt vị trí/cỡ bên ngoài)
export function blobs(THREE, n, opacity = 0.55) {
  const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const m = new THREE.MeshBasicMaterial({ map: dotTexture(THREE), color: 0x000000, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  const im = new THREE.InstancedMesh(g, m, n);
  im.frustumCulled = false;
  im.renderOrder = 1;
  return im;
}
