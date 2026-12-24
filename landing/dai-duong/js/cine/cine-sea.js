// Phần riêng của biển khi quay phim: độ sâu, sinh cảnh, âm nền, đèn tàu, độ trong của nước. Engine phim chỉ gọi qua các móc này.
import { glowFactor } from '../dd-light.js';

export function createSeaWorld({ scene, ambient }) {
  const baseNear = scene.look?.uniforms?.uDdNear.value ?? 11;
  let prevDepth = 12, baseDens = null, lamp = null;
  // sinh cảnh + ánh nước hắt theo loài đang quay; null = trả cảnh chung về như cũ
  function biome(p) {
    scene.env?.biome?.(p?.biome); scene.look?.setBiome?.(p?.biome);
    const U = scene.look?.uniforms; if (U) U.uDdFill.value = !p ? 0 : p.depth < 200 ? 0.85 : 0;
    if (!p) scene.env?.cut?.(0);
  }
  // rãnh sâu: cân trắng đèn tàu hơi lạnh (đáy khỏi nâu ấm); chỉ trong phim, thoát thì trả lại
  function lampCool() { const c = scene.look?.uniforms?.uDdLampCol.value; if (!c) return; lamp ||= c.clone(); c.setRGB(0.62, 0.86, 1.08).multiplyScalar(6.6); }
  function lampBack() { if (lamp) scene.look.uniforms.uDdLampCol.value.copy(lamp); }
  return {
    // mở phim lần đầu: nhớ độ sâu người xem đang đứng
    remember() { prevDepth = scene.depth; },
    // trước mỗi loài mới
    reset: lampBack,
    enter(plan) {
      ambient.setDepth(plan.depth); baseDens = null;
      biome(plan);
      scene.setDepth(plan.depth, false);
      if (plan.depth >= 6000) lampCool();
    },
    // vùng có đáy: chờ js/env dựng xong (tối đa 3,5 s) rồi mới đặt con vật
    async floorReady(plan, alive) {
      const d = plan.depth;
      if (['open', 'polar'].includes(plan.biome) || !(d < 40 || (d > 2200 && d < 2800) || d > 4000)) return;
      for (let i = 0; i < 35 && alive(); i++) { scene.env?.settle?.(); if (scene.env?.heightAt(0, -5) != null) break; await new Promise((ok) => setTimeout(ok, 100)); }
    },
    ready(plan) { scene.env?.biome?.(plan.biome); },
    glow: (plan, sp) => glowFactor(plan.depth) * (sp.bioluminescent ? 0.6 : 0.22),
    // mỗi khung: nước giữa máy và con vật đủ trong
    camera(dist, plan) {
      const U = scene.look?.uniforms;
      if (!U) return;
      if (baseDens == null) baseDens = U.uDdDens.value;
      scene.env?.cut?.(Math.max(dist * 1.1, Math.min(3.5, dist + 1.5)));   // vật đáy chắn giữa máy và con vật thì tan đi
      U.uDdDens.value = Math.min(baseDens, (plan.depth > 600 ? 0.2 : 0.55) / Math.max(1, dist));
      U.uDdNear.value = Math.max(baseNear, dist * 0.8);   // chỗ con vật đứng không bị nước nuốt, hậu cảnh vẫn tan
    },
    leave() { if (scene.look?.uniforms) scene.look.uniforms.uDdNear.value = baseNear; lampBack(); biome(null); },
    restore() { scene.setDepth(prevDepth, false); ambient.setDepth(prevDepth); }
  };
}
