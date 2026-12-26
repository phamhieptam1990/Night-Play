// Uốn thân cho mô hình tĩnh (không có clip): đỉnh được đẩy trong hệ chuẩn hoá của con vật (mũi +x, dài 1) nên đúng chiều dù lưới xoay kiểu gì.
const WAVE = {
  fish: 'p.z += sin(p.x * 6.5 + uT) * 0.05 * pow(clamp(0.32 - p.x, 0.0, 1.0), 1.4);',
  whale: 'p.y += sin(p.x * 4.6 + uT * 0.6) * 0.055 * pow(clamp(0.3 - p.x, 0.0, 1.0), 1.5);',
  flap: 'float w = clamp(abs(p.z) * 1.6, 0.0, 1.0); p.y += sin(uT * 0.55 - abs(p.z) * 3.2) * 0.13 * w * w; p.y += sin(p.x * 4.0 + uT * 0.55) * 0.012;',
  soft: 'float s = 1.0 + sin(uT * 0.7 + p.x * 5.0) * 0.045; p.y *= s; p.z *= s; p.y += sin(uT * 0.5 + p.x * 9.0) * 0.012;'
};
export function undulate(THREE, model, kind, uni) {
  const code = WAVE[kind];
  if (!code) return;
  const holder = model.holder; holder.updateMatrixWorld(true);
  const inv = holder.matrixWorld.clone().invert();
  holder.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh) return;
    const to = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), from = to.clone().invert();
    const one = (src) => {
      const m = src.clone();
      m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, uni, { uTo: { value: to }, uFrom: { value: from } });
        sh.vertexShader = 'uniform float uT;\nuniform mat4 uTo, uFrom;\n' + sh.vertexShader.replace('#include <begin_vertex>',
          `#include <begin_vertex>\n{ vec3 p = (uTo * vec4(transformed, 1.0)).xyz; ${code} transformed = (uFrom * vec4(p, 1.0)).xyz; }`);
      };
      m.customProgramCacheKey = () => 'cine-' + kind;
      return m;
    };
    o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
  });
}
