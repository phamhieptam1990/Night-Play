// Đồ dựng bằng mã cho phim: đàn đom đóm (chủ thể) và phiến lá đỡ con vật tí hon (cảnh macro).
const rnd = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

// thân đom đóm nhỏ và mờ = MỘT lưới (thân, hai cánh; màu theo đỉnh); phần sáng là hai đốm ở đuôi bụng để cả đàn chỉ tốn vài lệnh vẽ
function flyGeometry(THREE) {
  const pos = [], col = [];
  const add = (geo, color, m) => {
    const g = geo.toNonIndexed().applyMatrix4(m), a = g.attributes.position, c = new THREE.Color(color);
    for (let i = 0; i < a.count; i++) { pos.push(a.getX(i), a.getY(i), a.getZ(i)); col.push(c.r, c.g, c.b); }
    geo.dispose(); g.dispose();
  };
  const at = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)), new THREE.Vector3(sx, sy, sz));
  add(new THREE.SphereGeometry(0.006, 8, 6), 0x4a3a20, at(0.008, 0.002, 0, 1.8));
  for (const k of [-1, 1]) add(new THREE.CircleGeometry(0.007, 7), 0x55604a, at(0.008, 0.008, 0.007 * k, 1.9, 0.7, 1, -1.2 * k));
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  out.computeVertexNormals();
  return out;
}
// đốm sáng: lõi nhỏ gần trắng, quầng hổ phách mờ dần (một sprite, một lệnh vẽ)
function lampTexture(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, col] of [[0, '255,250,215,1'], [0.13, '255,236,140,.95'], [0.24, '255,196,70,.42'], [0.55, '255,160,40,.12'], [1, '255,140,20,0']]) g.addColorStop(at, `rgba(${col})`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// đàn đom đóm trong khối 1 đơn vị, đốm sáng ấm nhấp nháy, lượn chậm. Đốm sáng vẽ đè lên thân (không có chấm đen giữa quầng)
export function fireflies(THREE, n = 11) {
  const lamp = lampTexture(THREE), holder = new THREE.Group(), geo = flyGeometry(THREE), mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  Object.assign(mat.userData, { noCut: true, noAir: true });
  const flies = [];
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group();
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: lamp, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    halo.position.x = -0.008; g.add(new THREE.Mesh(geo, mat), halo); holder.add(g);
    const home = i ? [(rnd(i, 1) - 0.5) * 0.95, (rnd(i, 2) - 0.5) * 0.6, (rnd(i, 3) - 0.5) * 0.7] : [0, 0, 0];
    flies.push({ g, halo, home, ph: rnd(i, 4) * 6.28, sp: 0.4 + rnd(i, 5) * 0.6 });
  }
  let t = 0;
  const update = (dt) => {
    t += dt * 0.4;
    for (const f of flies) {
      const [x, y, z] = f.home;
      f.g.position.set(x + Math.sin(t * f.sp + f.ph) * 0.06, y + Math.sin(t * f.sp * 1.7 + f.ph * 2) * 0.05, z + Math.cos(t * f.sp + f.ph) * 0.06);
      f.g.rotation.y = Math.sin(t * f.sp * 0.5 + f.ph) * 1.2;
      const lit = Math.pow(Math.max(0, Math.sin(t * 6 * f.sp + f.ph)), 2);
      f.halo.material.opacity = 0.1 + 0.9 * lit; f.halo.scale.setScalar(0.075 + 0.045 * lit);
    }
  };
  update(0);
  return { holder, tris: n * 110, animated: true, update, setGlow() {}, dispose() {
    holder.removeFromParent(); for (const f of flies) f.halo.material.dispose(); geo.dispose(); mat.dispose(); lamp.dispose();
  } };
}

// vân lá vẽ bằng canvas: gân giữa + gân phụ trên nền lục
function leafTexture(THREE) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#2f5220'); g.addColorStop(0.5, '#426b28'); g.addColorStop(1, '#24421a');
  x.fillStyle = g; x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(${rnd(i, 1) > 0.5 ? '190,215,110' : '30,60,15'},${0.06 + rnd(i, 2) * 0.12})`;
    x.beginPath(); x.arc(rnd(i, 3) * 512, rnd(i, 4) * 256, 1 + rnd(i, 5) * 4, 0, 6.29); x.fill(); }
  x.strokeStyle = 'rgba(170,200,100,.4)'; x.lineCap = 'round';
  x.lineWidth = 4; x.beginPath(); x.moveTo(0, 128); x.lineTo(500, 128); x.stroke();
  x.lineWidth = 1.4;
  for (let i = 30; i < 470; i += 46) for (const k of [-1, 1]) { x.beginPath(); x.moveTo(i, 128); x.quadraticCurveTo(i + 40, 128 + k * 50, i + 74, 128 + k * 112); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// host của kp-cine-stage: phiến lá rộng gấp ~6 lần con vật, cuống cắm xuống đất; con vật đứng trên mặt lá
export const leafHost = (len) => (THREE, s) => {
  const size = Math.max(0.09, len * 6), obj = new THREE.Group();
  const geo = new THREE.PlaneGeometry(1, 0.62, 24, 10), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), w = Math.pow(Math.max(0, 1 - 4 * x * x), 0.6) * (1 - 0.15 * (x + 0.5));
    p.setY(i, y * w); p.setZ(i, (y * w) ** 2 * 0.9 - x * x * 0.22);
  }
  geo.rotateX(-Math.PI / 2); geo.computeVertexNormals();
  const map = leafTexture(THREE), mat = new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide }); mat.userData.noCut = true;
  const leaf = new THREE.Mesh(geo, mat); leaf.scale.setScalar(size); leaf.rotation.y = -0.35; leaf.position.y = -size * 0.004;
  const stemMat = new THREE.MeshLambertMaterial({ color: 0x3f5a22 }); stemMat.userData.noCut = true;
  const from = new THREE.Vector3(-size * 0.48, -size * 0.06, -size * 0.17);
  const curve = new THREE.QuadraticBezierCurve3(from, new THREE.Vector3(-size * 0.75, -size * 0.2, -size * 0.3), new THREE.Vector3(-size * 0.8, -Math.max(size, s.y), -size * 0.35));
  const stemGeo = new THREE.TubeGeometry(curve, 12, size * 0.012, 6);
  obj.add(leaf, new THREE.Mesh(stemGeo, stemMat)); obj.position.set(s.x, s.y, s.z);
  return { obj, height: 0.002, radius: size * 0.5, top: 1, seat: 1, lift: 0.5, center: () => obj.position, update() {},
    dispose() { obj.removeFromParent(); for (const x of [geo, mat, map, stemGeo, stemMat]) x.dispose(); } };
};
