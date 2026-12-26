// Bay cùng đàn: mỗi lúc MỘT chủ thể (hoặc một đàn) bay ngay cạnh máy quay, thêm vài con rất nhỏ ở xa. Chỉ loài có mô hình đúng loài / họ hàng rất gần mới được thả.
// Máy quay là một con chim nên chủ thể gần như đứng yên trên khung hình còn thế giới lướt qua; cả đàn nghiêng và đổi hướng cùng nhau theo `bank`.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';
import { makeBird, makeFlock } from './bt-bird.js';
import { range, wingM, displayLen, activeNow, modelId, FLOCKS } from './bt-data.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const _p = new THREE.Vector3(), _d = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _qa = new THREE.Quaternion(), _s = new THREE.Vector3();
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const YAW = Math.atan2(0.62, 0.79);   // hướng bay: sang phải và ra xa (nhìn thấy hông + lưng)
// hướng của mô hình (mũi +x): quay quanh Y theo yaw, rồi chúc/ngóc (pitch) và nghiêng cánh (roll) quanh thân
const orient = (q, yaw, pitch, roll) => q.setFromAxisAngle(Y, yaw).multiply(_qa.setFromAxisAngle(Z, pitch)).multiply(_qa.setFromAxisAngle(X, roll));

const HEAVY = 'dai-bang-dau-trang';   // bản hoạt hình ~45 lệnh vẽ: trên điện thoại chỉ làm chủ thể (một mình), không làm con ở xa

export function createCrowd({ root, camera, quality, store, species }) {
  let list = [], empty = false, held = new Set(), heroId = null, bankNow = 0;
  const lag = new Float32Array(128);   // lịch sử nghiêng theo bước 1/60 giây (không theo số khung hình): con sau đổi hướng trễ hơn con trước
  let lagAcc = 0;
  // dựng lại (đổi độ nét, mô hình vừa tải xong) thì giữ pha bay và đội hình cũ, không thì con vật nhảy sang chỗ khác
  const phases = new Map(), flocks = new Map();
  const clear = () => { for (const e of list) { root.remove(e.obj); e.flock && root.remove(e.flock); } list = []; };
  const tan = () => Math.tan((camera.fov * Math.PI) / 360);
  // điểm trên màn hình (NDC) ở khoảng cách d, theo máy quay gốc (không rung)
  function anchor(nx, ny, d, out) {
    const t = tan(), pitch = camera.userData.pitch || 0, y = ny * t * d, z = -d;
    return out.set(nx * t * camera.aspect * d, y * Math.cos(pitch) + z * Math.sin(pitch), z * Math.cos(pitch) - y * Math.sin(pitch) + 10);
  }
  const distFor = (L, frac) => Math.min(16, Math.max(1.15, L / (2 * tan() * camera.aspect * frac)));
  function add(sp, role, i) {
    const bird = makeBird(sp, store); if (!bird) return false;
    const e = { sp, role, i, bird, obj: bird.obj, L: displayLen(wingM(sp)), ph: phases.get(sp.id) ?? rnd(0, 9), world: new THREE.Vector3() };
    phases.set(sp.id, e.ph);
    bird.size(e.L); root.add(e.obj);
    const fl = role === 'hero' && FLOCKS[sp.id];
    if (fl) {
      // đàn cũng phải nằm trong ngân sách tam giác (mô hình nặng thì ít con)
      const want = Math.round((quality.mobile ? fl.n[0] : fl.n[1]) * Math.max(0.5, 1 - 0.15 * quality.degrade)), cap = Math.floor((quality.mobile ? 30000 : 140000) / Math.max(bird.tris, 1));
      const n = Math.min(want, cap), mesh = n > 0 ? makeFlock(sp, store, n) : null;
      if (mesh) {
        e.flock = mesh; e.form = fl.f; root.add(mesh);
        const old = flocks.get(sp.id);
        e.off = old?.length === n ? old : Array.from({ length: n }, (_, k) => {
          if (fl.f !== 'v') return [rnd(-3.6, 3), rnd(-0.7, 2), rnd(-12, -3.5), rnd(0, 9), rnd(0.75, 1)];
          // chữ V: đầu đàn ở xa phía trước, chủ thể là một con ở cánh gần máy; lùi dần theo hai cánh
          // cánh phía máy chỉ có một con (rồi tới chủ thể), còn lại nối dài cánh xa để không con nào chắn ống kính
          const side = k === 2 ? 1 : -1, rk = k === 0 ? 0 : k === 1 ? 1 : k === 2 ? 1 : k - 1;
          return [rk, k === 0 ? 0 : side, 0, k * 1.7, 1];
        });
        flocks.set(sp.id, e.off);
      }
    }
    list.push(e); return true;
  }
  return {
    // h = độ cao (m); trả số loài đang hiện
    // solo = chế độ bay: người chơi là chủ thể, loài khác chỉ ở xa
    rebuild(h, night, allow, solo = false) {
      const shown = new Set(list.map((e) => e.sp.id));
      clear();
      const w = Math.max(30, h * 0.04);
      const pool = species.filter((sp) => { const r = range(sp), id = modelId(sp); return id && !sp.stand && !held.has(id) && allow(sp) && activeNow(sp, night) && r.max >= h - w && r.min <= h + w; });
      const ready = pool.filter((sp) => store.get(modelId(sp)));
      // chủ thể: giữ con đang theo nếu còn hợp lệ, không thì ưu tiên loài Việt Nam
      const order = ready.map((sp) => ({ sp, k: (sp.id === heroId ? 5 : shown.has(sp.id) ? 3 : 0) + (range(sp).min <= h && range(sp).max >= h ? 1.5 : 0) + (sp.region === 'vn' ? 0.35 : 0) + Math.random() })).sort((a,
        b) => b.k - a.k).map((o) => o.sp);
      const used = new Set();
      for (const sp of solo ? [] : order) { if (add(sp, 'hero', 0)) { used.add(modelId(sp)); heroId = sp.id; break; } }
      let far = 0;
      const big = quality.mobile && list.some((e) => modelId(e.sp) === HEAVY);
      for (const sp of order) { if (big || far >= (quality.mobile ? 1 : 2) + +solo || quality.degrade > 1) break; if (quality.mobile && modelId(sp) === HEAVY) continue;
        if (!used.has(modelId(sp)) && add(sp, 'far', far)) { used.add(modelId(sp)); far++; } }
      empty = list.length === 0; return list.length;
    },
    // bank = độ nghiêng cả đàn (rad), still = giảm chuyển động
    update(dt, t, bank = 0, still = false) {
      bankNow += (bank - bankNow) * (1 - Math.exp(-dt * 3));
      for (lagAcc = Math.min(lagAcc + dt, 0.5); lagAcc >= 1 / 60; lagAcc -= 1 / 60) { lag.copyWithin(1, 0); lag[0] = bankNow; }
      const part = lagAcc * 60, ago = (n) => lag[n] + (lag[n - 1] - lag[n]) * part;
      const k = still ? 0.12 : 1, tall = camera.aspect < 1;
      for (const e of list) {
        const sp = e.sp, T = t * k + e.ph;
        let dx = 0, dy = 0, pitch = 0, roll = -bankNow * 1.3, yaw = YAW;
        if (sp.flight === 'vo-canh') { dx = Math.sin(T * 0.31) * 0.22; dy = Math.sin(T * 2.1) * 0.05 + Math.sin(T * 0.53) * 0.1; }
        else if (sp.flight === 'luon') { dx = Math.sin(T * 0.34) * 0.4; dy = Math.sin(T * 0.51) * 0.16; roll += Math.sin(T * 0.34 + 1.3) * 0.32 * k; yaw += Math.cos(T * 0.34) * 0.18; }
        // mọi đường bay phải liên tục cả vị trí, góc lẫn vận tốc: gãy góc hay lật dấu là con chim giật
        else if (sp.flight === 'bo-nhao') {   // cứ 11 giây bổ nhào 4 giây; vào và ra êm
          const c = (T % 11) - 7, x = c > 0 ? c / 4 : 0, u = Math.sin(x * Math.PI) ** 2;
          dy = -u * 0.75 + Math.sin(T * 0.6) * 0.08; dx = u * 0.45; pitch = -Math.sin(x * Math.PI * 2) * u * 0.6 * k;
        } else if (sp.flight === 'lo-lung') {   // đứng trên không rồi lướt sang chỗ khác
          const s = Math.floor(T / 1.7), r = Math.min(1, (T / 1.7 - s) * 2), f = r * r * (3 - 2 * r), n = (i) => Math.sin(i * 91.7) * 0.5;
          dx = n(s - 1) + (n(s) - n(s - 1)) * f; dy = (n(s + 4) * f + n(s + 3) * (1 - f)) * 0.6; pitch = 0.12;
        } else {   // lướt (cá chuồn, sóc bay): nhấp nhô dài, mũi theo dốc
          dy = Math.sin(T * 0.9) ** 2 * 0.7 - 0.3; pitch = Math.sin(T * 1.8) * 0.16 * k;
        }
        if (e.role === 'hero') {
          const d = distFor(e.L, tall ? (e.flock ? 0.5 : 0.55) : (e.flock ? 0.2 : 0.25));
          anchor(e.flock && tall ? -0.16 : -0.08, tall ? -0.1 : -0.08, d, _p);
        } else {
          const d = distFor(e.L, tall ? 0.1 : 0.05) * 1.3;
          anchor((e.i ? -0.5 : 0.36) + Math.sin(T * 0.09) * 0.22, (e.i ? 0.34 : 0.24) + Math.sin(T * 0.13) * 0.06, d, _p);
          yaw += e.i ? 0.25 : -0.15;
        }
        _p.x += dx * e.L * 0.6; _p.y += dy * e.L * 0.6;
        e.obj.position.copy(_p); orient(e.obj.quaternion, yaw, pitch, roll); e.bird.update(dt * (still ? 0.35 : 1), t); e.world.copy(_p);
        if (!e.flock) continue;
        const F = e.off, fx = Math.cos(yaw), fz = -Math.sin(yaw), sx = -fz, sz = fx, L = e.L;
        // đàn V: chủ thể giữ vị trí số 2 cánh phải; đầu đàn tính ngược từ đó
        const lx = _p.x + (fx * 4.4 - sx * 3.4) * L, ly = _p.y + 1.3 * L, lz = _p.z + (fz * 4.4 - sz * 3.4) * L;
        for (let i = 0; i < F.length; i++) {
          const o = F[i], late = ago(Math.min(127, 8 + i * 5));
          if (e.form === 'v') { const [rk, side] = o; _d.set(lx - (fx * 2.2 - sx * 1.7 * side) * rk * L, ly - rk * 0.65 * L + Math.sin(T * 1.6 + o[3]) * 0.07 * L,
            lz - (fz * 2.2 - sz * 1.7 * side) * rk * L); }
          else _d.set(_p.x + (o[0] + Math.sin(T * 0.9 + o[3]) * 0.3) * L, _p.y + (o[1] + Math.sin(T * 1.4 + o[3] * 2) * 0.22) * L + (-bankNow + late) * o[0] * L, _p.z + o[2] * L);
          orient(_q, yaw + Math.sin(T * 0.7 + o[3]) * 0.06, pitch, -late * 1.3 + (roll + bankNow * 1.3) * 0.8);
          _s.setScalar((L / 3.6) * o[4]);
          e.flock.setMatrixAt(i, _m.compose(_d, _q, _s));
        }
        e.flock.instanceMatrix.needsUpdate = true;
      }
    },
    // loài gần điểm chạm nhất trên màn hình (px), hoặc null
    pick(cx, cy) {
      let best = null, bd = 1e9;
      for (const e of list) {
        _p.copy(e.world).project(camera);
        const sx = (_p.x * 0.5 + 0.5) * innerWidth, sy = (-_p.y * 0.5 + 0.5) * innerHeight, d = Math.hypot(sx - cx, sy - cy), r = e.role === 'hero' ? innerWidth * 0.3 : 48;
        if (_p.z < 1 && d < r && d < bd) { bd = d; best = e.sp; }
      }
      return best;
    },
    hold: (ids) => { held = new Set(ids); },
    hero: () => list.find((e) => e.role === 'hero') || null,
    count: () => list.length, get empty() { return empty; }, clear
  };
}
