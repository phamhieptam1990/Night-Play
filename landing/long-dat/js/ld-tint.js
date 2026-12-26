// Nhuộm lại mô hình "loài gần" cho đúng màu loài thật (giữ sáng/tối của ảnh da, chỉ đổi sắc): dơi quả Leschenault lông nâu xám (mô hình có cổ cam),
// chuột đồng lông nâu vàng (mô hình chuột đen). Chỗ da hồng (tai, chân, đuôi) giữ nguyên.
const TINT = {
  'song-bat1': { rgb: [1.2, 0.93, 0.68], gain: 0.95, lift: 0.004, keep: 0.12 },
  'chuot-dong': { rgb: [1.28, 1.0, 0.72], gain: 1.8, lift: 0.03, keep: 0.0 }
};
// Lớp lông dạng thẻ của mô hình chuột mất mặt nạ trong suốt, hiện thành các tấm vuông và một tam giác ở đuôi: ẩn đi, còn lớp thân có ảnh lông.
const HIDE = { 'chuot-dong': 'blackrat_fur' };
export function tint(holder, id) {
  if (HIDE[id]) holder.traverse((o) => { if (o.isMesh && o.material?.name === HIDE[id]) o.visible = false; });
  const k = TINT[id];
  if (!k) return;
  holder.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      if (m.userData.ldTint) continue;
      m.userData.ldTint = true;
      const prev = m.onBeforeCompile;
      m.onBeforeCompile = (sh, r) => {
        prev?.call(m, sh, r);
        sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  {
    float l = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722));
    float skin = smoothstep(.04, .12, diffuseColor.r - diffuseColor.g) * smoothstep(.02, .08, diffuseColor.b - diffuseColor.g * .7);
    vec3 fur = vec3(${k.rgb.join(', ')}) * (l * ${k.gain.toFixed(3)} + ${k.lift.toFixed(3)});
    diffuseColor.rgb = mix(mix(fur, diffuseColor.rgb, ${k.keep.toFixed(3)}), diffuseColor.rgb, skin);
  }`);
      };
      m.customProgramCacheKey = () => 'ld-tint-' + id;
      m.needsUpdate = true;
    }
  });
}
// Xương trong đá: nhuốm màu đá, bớt bóng (cảnh chung và phim dùng chung). F = mục trong FOSSIL (ld-cast).
export function stoneTint(THREE, holder, F) {
  holder.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      // bản quét/bộ xương màu gần đen thì bỏ ảnh, tô thẳng màu xương trong đá
      if (F.bone) {
        m.map = null;
        m.emissiveMap = null;
        m.color?.set(F.tint);
      } else {
        m.color?.multiply(new THREE.Color(F.tint));
        if (F.gain) m.color?.multiplyScalar(F.gain);   // ảnh bề mặt bản quét quá tối
      }
      if ('roughness' in m) m.roughness = 0.85;
      if ('metalness' in m) m.metalness = 0;
      m.needsUpdate = true;
    }
  });
}
