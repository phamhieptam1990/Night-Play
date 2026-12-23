// Nạp tượng cherub quét thật từ models/cherub.glb (cherub-low.glb ở nấc thấp) thay bản thủ tục; không có tệp / lỗi tải: giữ bản thủ tục.
// Nguồn: "Cherub Statue" của JM3D, CC-BY-4.0 (ghi công ở docs/titanic-ref/NGUON.md và trang Titanic). Tệp: ~8k tam giác, gốc ở chân (y=0), cao ~1 m.
// Tượng gốc là em bé ngồi ôm gối trên khối cầu (không đứng giơ tay) nên đuốc ghép thủ tục đặt sau vai: cán đồng + đài + ngọn lửa thuỷ tinh.
import { GLTFLoader } from '../lib/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/libs/meshopt_decoder.module.js';

export function loadCherubGlb(K, P, tr, procedural) {
  const T = K.THREE, url = new URL(K.low ? '../models/cherub-low.glb' : '../models/cherub.glb', import.meta.url).href;
  fetch(url, { method: 'HEAD' })
    .then((r) => (r.ok ? new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url) : null))
    .then((gl) => {
      if (!gl) return;
      gl.scene.updateMatrixWorld(true);
      let geo = null, src = null, mw = null;
      gl.scene.traverse((o) => { if (o.isMesh && !geo) { src = o.material; geo = o.geometry.clone(); mw = o.matrixWorld.clone(); } });
      if (!geo) return;
      Object.keys(geo.attributes).forEach((n) => {   // tệp lượng tử hoá i16: đổi về float trước khi biến đổi
        const a = geo.attributes[n], f = new Float32Array(a.count * a.itemSize);
        for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) f[i * a.itemSize + c] = [a.getX, a.getY, a.getZ, a.getW][c].call(a, i);
        geo.setAttribute(n, new T.BufferAttribute(f, a.itemSize));
      });
      geo.applyMatrix4(mw);
      geo.scale(0.5, 0.5, 0.5);
      geo.rotateY(Math.PI);   // mặt quay +z
      geo.computeBoundingBox();
      geo.translate(-0.12, -geo.boundingBox.min.y, 0);
      const bronze = P.bronze.clone();
      Object.assign(bronze, { color: new T.Color('#5a3d18'), metalness: 0.85, roughness: 0.35, emissive: new T.Color('#120a03'), emissiveIntensity: 0.4, normalMap: src.normalMap || null, aoMap: src.aoMap || null });
      const lathe = (pts) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), 10);
      const torch = K.merge([
        [new T.CylinderGeometry(0.014, 0.02, 0.8, 8), 0.3, 0.65, -0.05],
        [lathe([[0.01, 0], [0.04, 0.04], [0.06, 0.1], [0.05, 0.11], [0.01, 0.1]]), 0.3, 1.04, -0.05]
      ]);
      const flame = lathe([[0.01, 0], [0.04, 0.03], [0.06, 0.1], [0.05, 0.18], [0.02, 0.26], [0.004, 0.32]]).translate(0.3, 1.14, -0.05);
      procedural.forEach((m) => { m.parent && m.parent.remove(m); m.geometry.dispose(); });
      K.inst(geo, bronze, tr);
      K.inst(torch, P.bronze, tr);
      K.inst(flame, P.lampGlass, tr);
    })
    .catch(() => {});
}
