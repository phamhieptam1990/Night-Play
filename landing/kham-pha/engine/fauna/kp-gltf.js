// Nạp mô hình .glb thật (meshopt) cho động vật: chuẩn hoá hướng (mũi +x) + kích thước (cạnh dài nhất = 1 đơn vị), chạy AnimationMixer nếu có clip,
// không có clip thì lắc nhẹ cả thân (sway). Một mô hình = một holder dùng chung quy ước với placeAgent() của kp-behavior.js.
import * as THREE from '../lib/three.module.min.js';
import { GLTFLoader } from '../lib/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/libs/meshopt_decoder.module.js';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const ROT = { '+x': 0, '-x': Math.PI, '+z': Math.PI / 2, '-z': -Math.PI / 2 };   // quay quanh Y để hướng đầu → +x
const pending = {};
export const loadGLB = (url) => (pending[url] ||= new Promise((ok, no) => loader.load(url, ok, undefined, no)));
export const dropGLB = (url) => { delete pending[url]; };

function pickClip(clips, rx) {
  const usable = clips.filter((c) => !/bite|blink|eye|sit|sleep|preen|shake|bray/i.test(c.name));
  return (rx && clips.find((c) => rx.test(c.name))) || usable.find((c) => /swim/i.test(c.name)) || usable[0] || clips[0];
}
// opts: { forward:'+z', clip: RegExp, speed: 1, glow: 0xRRGGBB }
export function makeModel(gltf, opts = {}) {
  const wrap = new THREE.Group(), holder = new THREE.Group(), rot = ROT[opts.forward || '+x'] ?? 0;
  wrap.add(gltf.scene); wrap.rotation.y = rot; holder.add(wrap);
  wrap.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(wrap), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  const k = 1 / Math.max(size.x, size.y, size.z, 1e-6);
  wrap.scale.setScalar(k); wrap.position.set(-c.x * k, -c.y * k, -c.z * k);
  const mats = []; let tris = 0;
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
    for (const m of [].concat(o.material)) {
      if (m.transmission) { m.transmission = 0; m.transparent = true; m.opacity = Math.min(m.opacity, 0.75); }   // transmission = vẽ cảnh thêm 1 lượt (gấp đôi tam giác)
      if (m.emissive && !mats.includes(m)) { m.emissiveMap = m.map || null; m.emissive.set(0x000000); m.emissiveIntensity = 0; m.needsUpdate = true; mats.push(m); }
    }
  });
  let mixer = null; const ph = Math.random() * 6.28;
  if (gltf.animations && gltf.animations.length) {
    mixer = new THREE.AnimationMixer(gltf.scene);
    const a = mixer.clipAction(pickClip(gltf.animations, opts.clip)); a.timeScale = opts.speed || 1; a.time = Math.random() * a.getClip().duration; a.play();
  }
  const base = { y: wrap.rotation.y, z: wrap.rotation.z };
  const model = {
    holder, tris, animated: !!mixer, size: size.clone().multiplyScalar(k),
    update(dt, t) {
      if (mixer) mixer.update(dt);
      else { wrap.rotation.y = base.y + Math.sin(t * 2.2 + ph) * 0.09; wrap.rotation.z = base.z + Math.sin(t * 1.4 + ph) * 0.05; }
    },
    // glow 0..1: phát sáng theo chính ảnh của mô hình (sinh vật phát quang ở vùng tối)
    setGlow(v) {
      for (const m of mats) { m.emissiveIntensity = v; if (v > 0) m.emissive.copy(m.map ? new THREE.Color(0xffffff) : m.color); else m.emissive.set(0x000000); }
    },
    dispose() {
      holder.removeFromParent();
      gltf.scene.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.dispose();
        o.skeleton?.dispose();   // boneTexture của lưới có xương: không giải phóng thì mỗi lần mở–đóng tốn thêm một ảnh GPU
        for (const m of [].concat(o.material)) { for (const v of Object.values(m)) if (v && v.isTexture) v.dispose(); m.dispose(); }
      });
    }
  };
  return model;
}
// hình học tĩnh của mô hình đầu tiên (để vẽ đàn InstancedMesh): đã chuẩn hoá mũi +x, thân dài 2 đơn vị, kèm thuộc tính aM cho shader uốn đuôi
export function staticGeometry(gltf, forward = '+x') {
  const parts = []; gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((o) => { if (o.isMesh && !parts.length) parts.push(o); });
  const mesh = parts[0]; if (!mesh) return null;
  const g = mesh.geometry.clone();
  for (const [n, k] of [['position', 3], ['normal', 3], ['uv', 2]]) {        // glb meshopt hay lượng tử hoá (Int16 normalized) → đổi sang Float32
    const a = g.attributes[n]; if (!a) continue;
    const f = new Float32Array(a.count * k);
    for (let i = 0; i < a.count; i++) { f[i * k] = a.getX(i); f[i * k + 1] = a.getY(i); if (k > 2) f[i * k + 2] = a.getZ(i); }
    g.setAttribute(n, new THREE.BufferAttribute(f, k));
  }
  if (mesh.isSkinnedMesh) {                       // dáng đã qua xương (tư thế nghỉ), không dùng toạ độ gốc của bind pose
    mesh.skeleton.update(); const pos = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { mesh.getVertexPosition(i, v); pos.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals();
  }
  for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
  g.applyMatrix4(mesh.matrixWorld);
  g.applyMatrix4(new THREE.Matrix4().makeRotationY(ROT[forward] ?? 0));
  g.computeBoundingBox();
  const b = g.boundingBox, s = 2 / Math.max(b.max.x - b.min.x, 1e-6), c = b.getCenter(new THREE.Vector3());
  g.translate(-c.x, -c.y, -c.z); g.scale(s, s, s);
  const n = g.attributes.position.count, aM = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) aM[i * 3] = 1;
  g.setAttribute('aM', new THREE.BufferAttribute(aM, 3));
  if (!g.attributes.normal) g.computeVertexNormals();
  return { geometry: g, map: mesh.material.map || null, color: mesh.material.color ? mesh.material.color.getHex() : 0xffffff, tris: (g.index ? g.index.count : n) / 3 };
}
