// Phần riêng của rừng khi quay phim: ngày/đêm, độ cao (băng cây, sương), vén lá, tan lá chắn ống kính, con vật đi vài bước rồi đứng,
// loài đêm: mắt sáng trong tối rồi bước ra. kp-cine chỉ gọi qua các móc world.
import { S } from '../../../kham-pha/engine/js/kp-state.js';
import { TRUNK_X } from './rx-cine-config.js';

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const EYED = new Set(['thu', 'chim', 'bo-sat', 'luong-cu']);

export function createWorld({ scene, leaves, stats }) {
  const { THREE, camera } = scene.R, U = scene.look.uniforms, v = new THREE.Vector3(), c = new THREE.Vector3();
  let prev = null, sub = null, plan = null, sp = null, t = 0, walked = 0, eyePts = null;
  const target = { boost: 1, base: 0 };
  // điểm mắt ước lượng: nhóm đỉnh ở phần đầu (mũi +x), lấy tâm rồi tách sang hai bên
  function findEyes(body, box) {
    body.updateMatrixWorld(true);
    const inv = body.matrixWorld.clone().invert(), sx = box.max[0] - box.min[0];
    let n = 0, y = 0, z = 0, x = 0, zw = 0;
    body.traverse((o) => {
      if (!o.isMesh) return;
      const count = o.geometry.attributes.position.count, step = Math.max(1, Math.floor(count / 1500));
      o.skeleton?.update();
      for (let i = 0; i < count; i += step) {
        o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld).applyMatrix4(inv);
        if (v.x < box.max[0] - sx * 0.16) continue;
        n++; x += v.x; y += v.y; z += v.z; zw += Math.abs(v.z);
      }
    });
    if (!n) return null;
    const w = Math.max(sx * 0.02, (zw / n) * 0.7);
    return [1, -1].map((k) => new THREE.Vector3(x / n + sx * 0.02, y / n + (box.max[1] - box.min[1]) * 0.03, z / n + w * k));
  }
  const clear = () => { U.uRxCut.value.w = 0; leaves.eyes(null); sub = null; eyePts = null; };
  return {
    // "mặt đất" cho máy quay: đậu trên cành thì máy không tụt xuống ngang mặt cành (cành che mất chân, thân)
    floorAt(x, z) { return plan?.hab === 'perch' && Math.abs(z - plan.spot.z) < 3 ? plan.spot.y + 0.06 : scene.env?.heightAt(x, z) ?? null; },
    // gọi bởi models.react khi chủ thể vừa dựng xong
    subject(info) { sub = info; stats.len = info.len; eyePts = plan?.night && EYED.has(sp.group) && !plan.tiny ? findEyes(info.parts[0].body, info.box) : null; return target; },
    remember() { prev = { h: scene.height, night: scene.night }; },
    // giờ của trang trước khi vào phim (loài hoạt động cả ngày lẫn đêm theo giờ này, không theo loài vừa xem)
    baseNight(active) { return active && prev ? prev.night : scene.night; },
    reset() { clear(); plan = null; },
    enter(p, s) {
      plan = p; sp = s;
      if (scene.night !== p.night) scene.setNight(p.night);
      scene.filmStage(p.spot.y, TRUNK_X); scene.env?.showFront(false);
      leaves.close(p.night && p.hab !== 'swarm' && !!p.model, !p.model && s.id !== 'dom-dom');
      t = 0; walked = 0; target.boost = 1;
    },
    async floorReady() {},
    ready() { leaves.open(); t = 0; },
    // đêm: con vật giữ chút sáng theo chính màu da để không chìm vào tối
    glow: (p) => (p.night ? 0.16 : 0.03),
    camera(_dist, _plan, frameDt) {
      if (!sub || !plan) return;
      const dt = Math.min(0.05, frameDt); t += dt;   // cùng dt với con vật
      const body = sub.parts[0].body, root = body.parent, box = sub.box, len = sub.len, still = S.reduceMotion;
      // đi: bước ra vài giây rồi đứng lại (clip chậm gần như đứng), lâu lâu lại nhích vài bước
      if (plan.walk && !still) {
        const cyc = (t % 26), pace = t < 9 ? 1 - sm(6, 9, t) : sm(16, 17, cyc) * (1 - sm(20, 21, cyc));
        const far = Math.min(3, len * 1.5), left = Math.max(0, 1 - walked / far);   // gần hết quãng thì chậm dần, không khựng
        const step = pace * Math.min(1.1, len * 0.22) * Math.min(1, left * 3) * dt;
        walked += step; root.position.x += Math.cos(root.rotation.y) * step; root.position.z -= Math.sin(root.rotation.y) * step;
        target.boost = plan.idle ?? 0.1 + 0.8 * pace;
      } else target.boost = plan.idle ?? (still ? 0.3 : plan.hab === 'fly' || plan.hab === 'swarm' || plan.tiny ? 1 : plan.hab === 'floor' ? 0.12 : 0.4);
      if (plan.hab === 'fly' && !still) body.position.y = Math.sin(t * 1.4) * len * 0.07;
      if (plan.hab === 'hang') root.position.y = plan.spot.y - box.max[1] + 0.08;   // hai tay ôm cành, thân treo phía dưới
      // đêm: từ trong tối bước ra (lùi sau rồi tiến tới chỗ đứng), màn tối tan, mắt sáng tắt dần
      if (plan.night && plan.hab !== 'swarm') {
        const k = still ? 1 : sm(1.6, 5.2, t);
        if (plan.floor && !plan.tiny) body.position.x = -(1 - k) * len * 0.45;
        leaves.dark(0.93 * (1 - sm(1.4, 5.4, t)));
      }
      root.updateMatrixWorld(true);
      // hình nón tan lá: từ máy tới tâm con vật
      c.set((box.min[0] + box.max[0]) / 2 + body.position.x, (box.min[1] + box.max[1]) / 2, (box.min[2] + box.max[2]) / 2); root.localToWorld(c);
      const r = Math.max(box.max[0] - box.min[0], box.max[1] - box.min[1], box.max[2] - box.min[2]) * 0.55;
      U.uRxCut.value.set(c.x, c.y, c.z, Math.max(0.03, r));
      // không cắt mặt đất (y = 0) và mặt cành dưới chân
      const low = Math.min(0.14, Math.max(0.025, (box.max[1] - box.min[1]) * 0.2));   // vật thấp (rắn) thì lá thấp cũng phải tan
      U.uRxCutY.value = plan.hab === 'floor' && !plan.tiny ? low : plan.hab === 'perch' ? plan.spot.y + 0.14 : plan.hab === 'hang' ? plan.spot.y - 0.9 : -999;
      if (eyePts) {
        const op = 1 - sm(4.2, 6.5, t), dist = camera.position.distanceTo(c);
        const at = eyePts.map((e) => {
          v.copy(e); v.x += body.position.x; root.localToWorld(v).project(camera);
          return v.z < 1 ? [(v.x * 0.5 + 0.5) * innerWidth, (-v.y * 0.5 + 0.5) * innerHeight] : null;
        });
        leaves.eyes(at, Math.max(4, Math.min(11, (len / dist) * 34)), still ? 0 : op);
      }
    },
    leave() { clear(); plan = null; scene.env?.showFront(true); },
    restore() { if (!prev) return; if (scene.night !== prev.night) scene.setNight(prev.night); scene.setHeight(prev.h, false); }
  };
}
